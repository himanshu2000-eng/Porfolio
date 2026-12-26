$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$env:UV_CACHE_DIR = Join-Path $root '.cache/uv'
$env:NPM_CONFIG_CACHE = Join-Path $root '.cache/npm'
$env:TEMP = Join-Path $root '.cache/temp'
$env:TMP = $env:TEMP
New-Item -ItemType Directory -Force $env:UV_CACHE_DIR,$env:NPM_CONFIG_CACHE,$env:TEMP | Out-Null
if (-not (Get-Command uv -ErrorAction SilentlyContinue)) { throw 'uv is required.' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js is required.' }
$nodeMajor = [int]((node --version).TrimStart('v').Split('.')[0])
if ($nodeMajor -ne 26) { throw 'Node.js 26 is required.' }
Push-Location (Join-Path $root 'backend')
try {
    uv sync --locked --python 3.13
    if ($LASTEXITCODE -ne 0) { throw 'Backend dependency installation failed.' }
} finally { Pop-Location }
Push-Location (Join-Path $root 'frontend')
try {
    npm.cmd ci
    if ($LASTEXITCODE -ne 0) { throw 'Frontend dependency installation failed.' }
} finally { Pop-Location }
if (-not ((Test-Path (Join-Path $root '.env')) -or (Test-Path (Join-Path $root 'backend/.env')))) {
    Write-Warning 'Copy .env.example to .env and configure PostgreSQL and cloud API credentials.'
}
Write-Host 'Dependencies installed. Configure an external/native PostgreSQL server and run .\start.ps1.'
