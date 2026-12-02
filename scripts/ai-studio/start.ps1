param([switch]$NoBrowser, [string]$PoolIp, [switch]$RestartWorker, [switch]$LocalOnly)

$ErrorActionPreference = 'Stop'
$pairing = 'http://127.0.0.1:8796/'
$comfy = 'http://127.0.0.1:8194/system_stats'
$workspaceStudio = Join-Path $env:USERPROFILE 'Documents/New project/comfy-local-studio/launch.ps1'
$state = Join-Path $env:LOCALAPPDATA 'WickAIStudio'
$configPath = Join-Path $state 'pool.json'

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

if ($LocalOnly -and $PoolIp) { throw 'Choose either -LocalOnly or -PoolIp.' }
if ($PoolIp) {
    $address = [Net.IPAddress]::Parse($PoolIp)
    $bytes = $address.GetAddressBytes()
    $isPrivate = $bytes.Length -eq 4 -and ($bytes[0] -in 10,127 -or
        ($bytes[0] -eq 192 -and $bytes[1] -eq 168) -or
        ($bytes[0] -eq 172 -and $bytes[1] -in (16..31)) -or
        ($bytes[0] -eq 100 -and $bytes[1] -in (64..127)))
    if (!$isPrivate -or !(Get-NetIPAddress -IPAddress $PoolIp -ErrorAction SilentlyContinue)) {
        throw 'Choose an IPv4 address assigned to this PC on a private LAN or private mesh.'
    }
    New-Item -ItemType Directory -Path $state -Force | Out-Null
    $certPath = Join-Path $state 'pool-cert.pem'
    $keyPath = Join-Path $state 'pool-key.pem'
    if (!(Test-Path -LiteralPath $certPath) -or !(Test-Path -LiteralPath $keyPath)) {
        $rsa = [Security.Cryptography.RSA]::Create(2048)
        try {
            $request = [Security.Cryptography.X509Certificates.CertificateRequest]::new('CN=wick-studio', $rsa,
                [Security.Cryptography.HashAlgorithmName]::SHA256, [Security.Cryptography.RSASignaturePadding]::Pkcs1)
            $san = [Security.Cryptography.X509Certificates.SubjectAlternativeNameBuilder]::new()
            $san.AddDnsName('wick-studio')
            $request.CertificateExtensions.Add($san.Build())
            $certificate = $request.CreateSelfSigned([DateTimeOffset]::Now.AddMinutes(-5), [DateTimeOffset]::Now.AddYears(1))
            [IO.File]::WriteAllText($certPath, $certificate.ExportCertificatePem())
            [IO.File]::WriteAllText($keyPath, $rsa.ExportPkcs8PrivateKeyPem())
        } finally { $rsa.Dispose() }
    }
    $prior = if (Test-Path -LiteralPath $configPath) { Get-Content -Raw -LiteralPath $configPath | ConvertFrom-Json }
    $secret = if ($prior.secret) { $prior.secret } else { [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32)) }
    @{ host = $PoolIp; port = 8797; secret = $secret } | ConvertTo-Json -Compress | Set-Content -LiteralPath $configPath -Encoding utf8
}

if (!$LocalOnly -and (Test-Path -LiteralPath $configPath)) { $env:STUDIO_POOL_CONFIG = $configPath }
else { [Environment]::SetEnvironmentVariable('STUDIO_POOL_CONFIG', $null, 'Process') }

if ($RestartWorker -or $PoolIp -or $LocalOnly) {
    $listener = Get-NetTCPConnection -State Listen -LocalAddress 127.0.0.1 -LocalPort 8796 -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($listener) {
        $workerProcess = Get-CimInstance Win32_Process -Filter "ProcessId=$($listener.OwningProcess)"
        if ($workerProcess.Name -ne 'node.exe' -or $workerProcess.CommandLine -notmatch '(?:^|[\\/\s"])worker\.mjs(?:$|[\s"])') {
            throw 'Port 8796 is owned by a different program.'
        }
        Stop-Process -Id $listener.OwningProcess
        Wait-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue
    }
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
