$state = Join-Path $PSScriptRoot '.cache/managed-processes.json'
if (-not (Test-Path $state)) { Write-Host 'No managed services recorded.'; return }
$saved = Get-Content $state -Raw | ConvertFrom-Json
foreach ($entry in @($saved.frontend,$saved.backend)) {
    if (-not $entry) { continue }
    $process = Get-Process -Id $entry.pid -ErrorAction SilentlyContinue
    if ($process -and $process.StartTime.ToString('o') -eq $entry.started) {
        Stop-Process -Id $entry.pid
        Write-Host "Stopped managed process $($entry.pid)."
    }
}
Remove-Item -LiteralPath $state
