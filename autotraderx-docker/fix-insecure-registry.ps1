<#
.SYNOPSIS
  Helper to add a registry CA to Docker trust or mark a registry as insecure on Windows.

.DESCRIPTION
  Copies a CA file to Docker's certs.d directory for a registry and restarts Docker,
  or updates Docker's daemon.json to add an insecure registry entry. Requires Administrator.

.EXAMPLES
  # Install CA for registry
  .\fix-insecure-registry.ps1 -RegistryHost example.registry.local -CAPath C:\temp\ca.crt -InstallCA

  # Mark registry as insecure (temporary)
  .\fix-insecure-registry.ps1 -RegistryHost example.registry.local -UseInsecure
#>

param(
    [Parameter(Mandatory=$true)]
    [string]$RegistryHost,

    [Parameter(Mandatory=$false)]
    [string]$CAPath,

    [switch]$InstallCA,
    [switch]$UseInsecure
)

function Ensure-Admin {
    $current = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($current)
    if (-not $principal.IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)) {
        Write-Error "This script must be run as Administrator."
        exit 1
    }
}

function Restart-DockerService {
    Write-Host "Restarting Docker service..."
    try {
        Restart-Service -Name com.docker.service -Force -ErrorAction Stop
        Write-Host "Docker service restarted."
    } catch {
        Write-Warning "Could not restart com.docker.service. If you're using Docker Desktop, please restart it manually."
    }
}

Ensure-Admin

if ($InstallCA) {
    if (-not $CAPath) {
        Write-Error "-CAPath is required when using -InstallCA"
        exit 1
    }
    if (-not (Test-Path $CAPath)) {
        Write-Error "CA file not found at: $CAPath"
        exit 1
    }

    $destDir = Join-Path -Path 'C:\ProgramData\Docker\certs.d' -ChildPath $RegistryHost
    if (-not (Test-Path $destDir)) { New-Item -ItemType Directory -Path $destDir -Force | Out-Null }
    $destFile = Join-Path -Path $destDir -ChildPath 'ca.crt'
    Copy-Item -Path $CAPath -Destination $destFile -Force
    Write-Host "Copied CA to $destFile"
    Restart-DockerService
    Write-Host "Done. Try your docker pull/push again."
}

if ($UseInsecure) {
    $daemonPath = 'C:\ProgramData\Docker\config\daemon.json'
    $data = @{}
    if (Test-Path $daemonPath) {
        try { $json = Get-Content $daemonPath -Raw | ConvertFrom-Json } catch { $json = $null }
        if ($json) { $data = $json | ConvertTo-Json -Depth 100 | ConvertFrom-Json }
    }

    if (-not $data.insecure-registries) {
        $data | Add-Member -MemberType NoteProperty -Name 'insecure-registries' -Value @()
    }

    if ($data.'insecure-registries' -contains $RegistryHost) {
        Write-Host "$RegistryHost already present in insecure-registries"
    } else {
        $list = @($data.'insecure-registries') + $RegistryHost
        $data.'insecure-registries' = $list
        $data | ConvertTo-Json -Depth 100 | Set-Content -Path $daemonPath -Encoding UTF8
        Write-Host "Added $RegistryHost to insecure-registries in $daemonPath"
    }
    Restart-DockerService
    Write-Warning "Registry marked insecure. This disables TLS verification for that host — use only for testing."
}

if (-not $InstallCA -and -not $UseInsecure) {
    Write-Host "No action specified. Use -InstallCA or -UseInsecure."
}
