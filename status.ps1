$root = $PSScriptRoot
$state = Join-Path $root '.cache/managed-processes.json'
$saved = if (Test-Path $state) { Get-Content $state -Raw | ConvertFrom-Json } else { $null }
foreach ($name in 'backend','frontend') {
    $entry = if ($saved) { $saved.$name } else { $null }
    $process = if ($entry) { Get-Process -Id $entry.pid -ErrorAction SilentlyContinue } else { $null }
    $running = [bool]($process -and $process.StartTime.ToString('o') -eq $entry.started)
    Write-Host "$name managed: $running $(if($running){"PID $($entry.pid)"})"
}
try { $health = Invoke-RestMethod 'http://127.0.0.1:8000/api/v1/health' -TimeoutSec 2; Write-Host "Backend health: $($health.status)" } catch { Write-Host 'Backend health: unavailable' }
try { $ai = Invoke-RestMethod 'http://127.0.0.1:8000/api/v1/ai/status' -TimeoutSec 2; Write-Host "AI status: $($ai.mode)" } catch { Write-Host 'AI status: unavailable' }
try { $ready = Invoke-WebRequest 'http://127.0.0.1:8000/api/v1/ready' -TimeoutSec 2 -UseBasicParsing; Write-Host "Database/RAG readiness: HTTP $($ready.StatusCode)" } catch { Write-Host 'Database/RAG readiness: unavailable' }
Write-Host 'Frontend: http://localhost:4200  Backend: http://localhost:8000'
