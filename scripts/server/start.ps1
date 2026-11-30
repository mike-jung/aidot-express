# Forward all bootstrap options to the bundled Node runtime, without requiring
# Node.js, npm or application dependencies to be installed on the destination PC.
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
try {
    $node = Join-Path $PSScriptRoot 'runtime/node.exe'
    $run = Join-Path $PSScriptRoot 'app/scripts/server/run.mjs'
    & $node $run @args
    exit $LASTEXITCODE
} catch { Write-Error $_; exit 1 }
