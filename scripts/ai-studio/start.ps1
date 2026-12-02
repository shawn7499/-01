param([switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$pairing = 'http://127.0.0.1:8796/'
$comfy = 'http://127.0.0.1:8194/system_stats'
$workspaceStudio = Join-Path $env:USERPROFILE 'Documents/New project/comfy-local-studio/launch.ps1'

function Test-Endpoint($Url) {
    try { return (Invoke-WebRequest -Uri $Url -TimeoutSec 3).StatusCode -eq 200 }
    catch { return $false }
}

if (!(Test-Endpoint $comfy) -and (Test-Path -LiteralPath $workspaceStudio)) {
    & $workspaceStudio -NoBrowser
}

if (!(Test-Endpoint 'http://127.0.0.1:11434/api/tags')) {
    $ollama = Get-Command ollama.exe -ErrorAction SilentlyContinue
    if ($ollama) { Start-Process -FilePath $ollama.Source -ArgumentList 'serve' -WindowStyle Hidden }
}

if (!(Test-Endpoint $pairing)) {
    $node = (Get-Command node.exe).Source
    $process = Start-Process -FilePath $node -WorkingDirectory $PSScriptRoot -ArgumentList 'worker.mjs' -WindowStyle Hidden -PassThru
    for ($i = 0; $i -lt 20; $i++) {
        if ((Test-Endpoint $pairing) -or $process.HasExited) { break }
        Start-Sleep -Milliseconds 250
    }
    if (!(Test-Endpoint $pairing)) { throw 'AI Studio worker could not start.' }
}
Write-Output "AI Studio pairing: $pairing"
if (!$NoBrowser) { Start-Process $pairing }
