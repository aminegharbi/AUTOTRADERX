# Registry TLS troubleshooting

If you see TLS errors like "x509: certificate signed by unknown authority" when pulling images from a private registry, use the helper script `fix-insecure-registry.ps1` to either install a CA for the registry or (for testing only) mark the registry as insecure.

Usage examples (run PowerShell as Administrator):

- Install a CA for the registry (recommended):
```
.\fix-insecure-registry.ps1 -RegistryHost docker-registry-production.d24a988e385e0074d717b6bdaea58f0d.r2.cloudflarestorage.com -CAPath C:\path\to\ca.crt -InstallCA
```

- Mark the registry as insecure (temporary, less secure):
```
.\fix-insecure-registry.ps1 -RegistryHost docker-registry-production.d24a988e385e0074d717b6bdaea58f0d.r2.cloudflarestorage.com -UseInsecure
```

Notes:
- Installing a CA copies the file to `C:\ProgramData\Docker\certs.d\<registry-host>\ca.crt` and attempts to restart Docker.
- Marking a registry insecure edits `C:\ProgramData\Docker\config\daemon.json` and restarts Docker; this disables TLS verification for that hostname and should only be used for testing.
- If Docker Desktop doesn't restart via the service, restart the Docker Desktop app manually.

Security: prefer installing a CA into the system trust or Docker's `certs.d` over using `insecure-registries`.
