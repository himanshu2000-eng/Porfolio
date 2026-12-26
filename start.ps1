$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$state = Join-Path $root '.cache/managed-processes.json'
if (Test-Path $state) {
    $prior = Get-Content $state -Raw | ConvertFrom-Json
    foreach ($entry in @($prior.backend,$prior.frontend)) {
        if ($entry -and (Get-Process -Id $entry.pid -ErrorAction SilentlyContinue)) {
            throw 'A managed portfolio service is already running. Use .\status.ps1.'
        }
    }
}
$python = Join-Path $root 'backend/.venv/Scripts/python.exe'
if (-not (Test-Path $python)) { throw 'Run .\setup.ps1 first.' }
if (-not (Test-Path (Join-Path $root 'frontend/node_modules'))) { throw 'Run .\setup.ps1 first.' }
foreach ($port in 8000,4200) {
    if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) {
        throw "Port $port is in use. Stop its owner or choose an unused port."
    }
}
$env:UV_CACHE_DIR = Join-Path $root '.cache/uv'
$env:NPM_CONFIG_CACHE = Join-Path $root '.cache/npm'
$env:TEMP = Join-Path $root '.cache/temp'
$env:TMP = $env:TEMP
New-Item -ItemType Directory -Force (Join-Path $root '.cache/logs'),$env:TEMP | Out-Null
$backend = Start-Process -FilePath $python -ArgumentList '-m','uvicorn','app.main:app','--host','127.0.0.1','--port','8000' -WorkingDirectory (Join-Path $root 'backend') -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $root '.cache/logs/backend.out.log') -RedirectStandardError (Join-Path $root '.cache/logs/backend.err.log')
try {
    $node = (Get-Command node -ErrorAction Stop).Source
    $cli = Join-Path $root 'frontend/node_modules/@angular/cli/bin/ng.js'
    $frontend = Start-Process -FilePath $node -ArgumentList $cli,'serve','--host','127.0.0.1' -WorkingDirectory (Join-Path $root 'frontend') -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $root '.cache/logs/frontend.out.log') -RedirectStandardError (Join-Path $root '.cache/logs/frontend.err.log')
    @{ backend = @{ pid=$backend.Id; started=$backend.StartTime.ToString('o') }; frontend = @{ pid=$frontend.Id; started=$frontend.StartTime.ToString('o') } } | ConvertTo-Json | Set-Content $state
} catch {
    Stop-Process -Id $backend.Id -ErrorAction SilentlyContinue
    throw
}
Write-Host 'Frontend: http://localhost:4200  Backend: http://localhost:8000/api/v1/health'
