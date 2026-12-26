# Safe cleanup recommendations — 2026-12-26

`D:\Workspace\Porfolio\backend\model-cache` is the obsolete project FastEmbed cache, measured at 67,181,330 bytes. Its code references were removed. Automatic approval review rejected the attempted recursive deletion, so it remains intact. After reviewing its contents, the owner may run `Remove-Item -LiteralPath 'D:\Workspace\Porfolio\backend\model-cache' -Recurse -Force` in PowerShell. This is potential D: savings only, not actual savings.

Shared paths were left untouched: `C:\Users\Lenovo\AppData\Local\Docker` (29,016,170,932 bytes), `C:\Users\Lenovo\.cache\huggingface` (91,587,935 bytes), and roaming Docker data (771,060 bytes). Their ownership/use by other projects is unverified. No shared cleanup command is recommended.
