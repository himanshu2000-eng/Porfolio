$ErrorActionPreference = 'Stop'

$backendDirectory = $PSScriptRoot
$python = Join-Path $backendDirectory '.venv\Scripts\python.exe'
$log = Join-Path $backendDirectory 'live_eval_2026-12-21.log'
$report = Join-Path (Split-Path $backendDirectory -Parent) 'AI_RAG_FINAL_VALIDATION_REPORT.md'
$lockPath = Join-Path $backendDirectory 'live_eval_2026-12-21.lock'
$startedPath = Join-Path $backendDirectory 'live_eval_2026-12-21.started'
$targetUtc = [datetime]::SpecifyKind([datetime]'2026-12-21T13:35:00', [DateTimeKind]::Utc)

Set-Location -LiteralPath $backendDirectory

function Write-Log([string]$message) {
    $message | Out-File -LiteralPath $log -Append -Encoding utf8
}

function Test-Prerequisites {
    try {
        & $python -c "from sqlalchemy import text; from app.persistence.database import get_engine; c=get_engine().connect(); c.execute(text('SELECT 1')); c.close()" 2>$null | Out-Null
        if ($LASTEXITCODE -ne 0) { return $false }
        return [bool](Test-NetConnection -ComputerName openrouter.ai -Port 443 -InformationLevel Quiet) -and [bool](Test-NetConnection -ComputerName generativelanguage.googleapis.com -Port 443 -InformationLevel Quiet)
    } catch {
        return $false
    }
}

function Wait-For-Prerequisites {
    for ($attempt = 1; $attempt -le 12; $attempt++) {
        if (Test-Prerequisites) {
            Write-Log "PostgreSQL and cloud APIs available at $([datetime]::UtcNow.ToString('o'))"
            return
        }
        if ($attempt -lt 12) { Start-Sleep -Seconds 30 }
    }
    throw 'PostgreSQL or cloud API connectivity unavailable after 12 checks; no live request started for this window.'
}

function Write-Observed-Results {
    $marker = '## Automated post-renewal observations (2026-12-21 UTC)'
    if ((Get-Content -LiteralPath $report -Raw).Contains($marker)) { return }
    $cases = @(
        Get-Content -LiteralPath $log | Where-Object { $_.StartsWith('{"case":') } |
            ForEach-Object { $_ | ConvertFrom-Json }
    )
    $lines = @(
        '', $marker, '',
        'These are raw, validated API observations from the scheduled local run. Factual correctness and citation relevance still require review; deterministic answers are excluded from LLM success counts.',
        '',
        '| Case | Status / mode | Expected source cited | Selected model | Generation / first token / wall ms |',
        '| --- | --- | --- | --- | --- |'
    )
    foreach ($case in $cases) {
        $lines += "| $($case.case) | $($case.answer_status) / $($case.answer_mode) | $($case.expected_source_cited) | $($case.selected_model) | $($case.generation_ms) / $($case.first_token_ms) / $($case.wall_ms) |"
    }
    $lines += @(
        '',
        "Completed case records: $($cases.Count)/8. The [local sanitized response log](backend/live_eval_2026-12-21.log) contains each validated answer, citation format, punctuation flag and source ID.",
        '',
        'A missing expected source, `citation_missing`, `citation_invalid`, `claim_unsupported`, provider error or incomplete case is a validation failure. The exact root cause of a generated-answer failure requires review of the guarded status and approved source evidence. No production-readiness conclusion follows automatically from these records.',
        ''
    )
    $lines | Out-File -LiteralPath $report -Append -Encoding utf8
}

$lockHandle = $null
try {
    try {
        $lockHandle = [System.IO.File]::Open($lockPath, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
    } catch [System.IO.IOException] {
        Write-Log 'Duplicate runner blocked by exclusive lock; no live request made.'
        exit 0
    }

    $nowUtc = [datetime]::UtcNow
    if ($nowUtc -lt $targetUtc -or $nowUtc.Date -ne $targetUtc.Date) {
        Write-Log "Runner invoked outside 2026-12-21 13:35-23:59 UTC; no live request made at $($nowUtc.ToString('o'))"
        exit 1
    }
    if (Test-Path -LiteralPath $startedPath) {
        Write-Log 'A prior scheduled evaluation already started; duplicate execution blocked.'
        exit 0
    }
    Write-Log "Scheduled evaluation started at $($nowUtc.ToString('o'))"
    Wait-For-Prerequisites
    Write-Log 'Read-only quota preflight for window 1; requiring capacity for all 8 cases.'
    & $python -m app.rag.evaluate_live --window 1 --required-capacity 8 2>&1 | Out-File -LiteralPath $log -Append -Encoding utf8
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Window 1 preflight failed with exit code $LASTEXITCODE; no live execution started."
        exit $LASTEXITCODE
    }
    [System.IO.File]::WriteAllText($startedPath, [datetime]::UtcNow.ToString('o'))
    Write-Log 'Executing window 1 with the existing testclient identity.'
    & $python -m app.rag.evaluate_live --window 1 --execute 2>&1 | Out-File -LiteralPath $log -Append -Encoding utf8
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Window 1 stopped with exit code $LASTEXITCODE; window 2 will not run."
        Write-Observed-Results
        exit $LASTEXITCODE
    }
    Start-Sleep -Seconds 25
    Wait-For-Prerequisites
    Write-Log 'Read-only quota preflight for window 2.'
    & $python -m app.rag.evaluate_live --window 2 2>&1 | Out-File -LiteralPath $log -Append -Encoding utf8
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Window 2 preflight failed with exit code $LASTEXITCODE; no window 2 live request made."
        Write-Observed-Results
        exit $LASTEXITCODE
    }
    Write-Log 'Executing window 2 with the existing testclient identity.'
    & $python -m app.rag.evaluate_live --window 2 --execute 2>&1 | Out-File -LiteralPath $log -Append -Encoding utf8
    Write-Log "Window 2 exit code $LASTEXITCODE at $([datetime]::UtcNow.ToString('o'))"
    Write-Observed-Results
    exit $LASTEXITCODE
} catch {
    Write-Log "Evaluation stopped: $($_.Exception.Message)"
    Write-Observed-Results
    exit 1
} finally {
    if ($null -ne $lockHandle) { $lockHandle.Dispose() }
}
