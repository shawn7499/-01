param(
    [Parameter(Mandatory)] [string]$OutputFile,
    [string]$NodeArchive = (Join-Path $env:TEMP 'wick-node-v24.23.0-win-x64.zip')
)

$ErrorActionPreference = 'Stop'
$expected = '7f8cb5585b380e593928948c25f94dedea987f5f5a8d51fbbf3b2a1511cc8772'
if (!(Test-Path -LiteralPath $NodeArchive)) {
    Invoke-WebRequest -Uri 'https://nodejs.org/dist/v24.23.0/node-v24.23.0-win-x64.zip' -OutFile $NodeArchive -TimeoutSec 60
}
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $NodeArchive).Hash -ne $expected) {
    throw 'Official Node.js archive checksum mismatch.'
}
if (Test-Path -LiteralPath $OutputFile) { throw 'Use a new output filename.' }

$root = Join-Path $env:TEMP ('wick-gpu-package-' + [guid]::NewGuid().ToString('N'))
$dist = Join-Path $root 'Wick-GPU-Node'
try {
    New-Item -ItemType Directory -Path $dist -Force | Out-Null
    Expand-Archive -LiteralPath $NodeArchive -DestinationPath $root
    $runtime = Join-Path $root 'node-v24.23.0-win-x64'
    Copy-Item -LiteralPath (Join-Path $runtime 'node.exe'), (Join-Path $runtime 'LICENSE') -Destination $dist
    foreach ($file in 'Start-GPU-Node.cmd', 'node-agent.mjs', 'engine.mjs', 'graphs.mjs', 'node-setup.md') {
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $dist
    }
    Compress-Archive -LiteralPath $dist -DestinationPath $OutputFile
} finally {
    if (Test-Path -LiteralPath $root) {
        $resolved = (Resolve-Path -LiteralPath $root).ProviderPath
        $tempRoot = (Resolve-Path -LiteralPath $env:TEMP).ProviderPath
        if ((Split-Path -Parent $resolved) -eq $tempRoot -and (Split-Path -Leaf $resolved) -like 'wick-gpu-package-*') {
            Remove-Item -LiteralPath $resolved -Recurse -Force
        }
    }
}
