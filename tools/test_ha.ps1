[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Za-z0-9._-]+@[A-Za-z0-9.:-]+$')]
    [string]$Target,

    [Parameter(Mandatory = $true)]
    [string]$IdentityFile,

    [switch]$LiveTemporaryAuthorized,

    [switch]$LiveDisableEnableAuthorized,

    [switch]$Isolated,

    [string]$HostKeyAlias,

    [string[]]$TestNames = @('test_integration', 'test_passkey', 'test_migration', 'test_management')
)

$ErrorActionPreference = 'Stop'
if ($LiveDisableEnableAuthorized -and -not $LiveTemporaryAuthorized) {
    throw 'Disable/enable requires authorization to create and clean up the temporary test access.'
}
if ($Isolated -and $LiveTemporaryAuthorized) { throw 'Isolated checks cannot run physical access tests.' }
$repository = Split-Path -Parent $PSScriptRoot
$component = Join-Path $repository 'custom_components\yale_access_manager'
$sources = @{}
foreach ($file in Get-ChildItem -LiteralPath $component -Filter '*.py') {
    $module = 'yale_access_manager' + $(if ($file.Name -ne '__init__.py') { '.' + $file.BaseName } else { '' })
    $sources[$module] = @{ package = $file.Name -eq '__init__.py'; source = Get-Content -LiteralPath $file.FullName -Raw -Encoding utf8 }
}
foreach ($file in Get-ChildItem -LiteralPath (Join-Path $repository 'tests') -Filter 'test_*.py') {
    $sources[$file.BaseName] = @{ package = $false; source = Get-Content -LiteralPath $file.FullName -Raw -Encoding utf8 }
}
if ($LiveTemporaryAuthorized) {
    $sources['live_temporary_check'] = @{ package = $false; source = Get-Content -LiteralPath (Join-Path $repository 'tests\live_temporary_check.py') -Raw -Encoding utf8 }
}
$assets = @{}
foreach ($file in Get-ChildItem -LiteralPath $component -Recurse -File | Where-Object { $_.Extension -in '.json', '.yaml', '.js' }) {
    $relative = [IO.Path]::GetRelativePath($repository, $file.FullName).Replace('\', '/')
    $assets[$relative] = Get-Content -LiteralPath $file.FullName -Raw -Encoding utf8
}
$assets['hacs.json'] = Get-Content -LiteralPath (Join-Path $repository 'hacs.json') -Raw -Encoding utf8
$assets['blueprints/automation/yale_access_manager/on_demand_guest.yaml'] = Get-Content -LiteralPath (Join-Path $repository 'blueprints/automation/yale_access_manager/on_demand_guest.yaml') -Raw -Encoding utf8
$runner = Get-Content -LiteralPath (Join-Path $repository 'tools\run_checks.py') -Raw -Encoding utf8
$encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($runner))
$remoteCommand = "sudo -n docker exec -e PYTHONDONTWRITEBYTECODE=1 -i homeassistant python3 -B -c `"import base64; exec(base64.b64decode('$encoded'))`""
if ($Isolated) {
    # The production container and its dependencies remain untouched. --rm removes the writable layer.
    $remoteCommand = "sudo -n docker run --rm -i -e PYTHONDONTWRITEBYTECODE=1 --entrypoint /bin/sh `$(sudo -n docker inspect -f '{{.Image}}' homeassistant) -c `"python3 -m pip install --quiet --no-cache-dir webauthn==2.7.0 yalexs==9.2.13 && exec python3 -B -c \`"import base64; exec(base64.b64decode('$encoded'))\`"`""
}
$sshOptions = @('-i', $IdentityFile, '-o', 'IdentitiesOnly=yes', '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes', '-o', 'ConnectTimeout=10')
if ($HostKeyAlias) { $sshOptions += @('-o', "HostKeyAlias=$HostKeyAlias") }
@{ sources = $sources; assets = $assets; test_names = $TestNames; authorized_live_temporary_test = [bool]$LiveTemporaryAuthorized; authorized_disable_enable_test = [bool]$LiveDisableEnableAuthorized } | ConvertTo-Json -Depth 100 -Compress |
    ssh @sshOptions $Target $remoteCommand
if ($LASTEXITCODE -ne 0) { throw 'Yale native checks failed.' }
