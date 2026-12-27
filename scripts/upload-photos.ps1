# Uploads processed images from .photo-staging/ to Azure Blob Storage using the
# Azure PowerShell module (Az.Storage). Use this instead of the az CLI, which is
# broken on this machine (missing win32file DLL).
#
# Prereq: run the processing step first to populate .photo-staging/ and the
# manifest:
#   npm run photos -- --source "<Photo Imports dir>" --account randomtravelstaticsite --no-upload
#
# Then authenticate once (the tenant's Conditional Access allows device code):
#   Connect-AzAccount -DeviceCode
#
# Then run this:
#   pwsh scripts/upload-photos.ps1
#
# Account/container default from .env (AZURE_STORAGE_ACCOUNT, AZURE_CONTAINER).

param(
  [string]$Account,
  [string]$Container
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent
Set-Location $repo

# Load account/container from .env if not passed.
if ((-not $Account -or -not $Container) -and (Test-Path .env)) {
  Get-Content .env | ForEach-Object {
    if ($_ -match '^AZURE_STORAGE_ACCOUNT=(.+)$' -and -not $Account) { $Account = $Matches[1].Trim() }
    if ($_ -match '^AZURE_CONTAINER=(.+)$' -and -not $Container) { $Container = $Matches[1].Trim() }
  }
}
if (-not $Account) { throw "No storage account (pass -Account or set AZURE_STORAGE_ACCOUNT in .env)" }
if (-not $Container) { $Container = 'photos' }

$staging = Join-Path $repo '.photo-staging'
if (-not (Test-Path $staging)) { throw "No .photo-staging/ — run the processing step first (npm run photos ... --no-upload)" }

# Requires an active Az context (Connect-AzAccount). Fetch the key via the
# management plane so uploads use shared-key data-plane auth (no RBAC role needed).
if (-not (Get-AzContext)) { throw "Not logged in. Run: Connect-AzAccount -DeviceCode" }
$acctObj = Get-AzStorageAccount | Where-Object { $_.StorageAccountName -eq $Account }
if (-not $acctObj) { throw "Storage account '$Account' not found in the current subscription" }
$key = (Get-AzStorageAccountKey -ResourceGroupName $acctObj.ResourceGroupName -Name $Account)[0].Value
$ctx = New-AzStorageContext -StorageAccountName $Account -StorageAccountKey $key

$files = Get-ChildItem -Path $staging -Recurse -File -Include *.jpg, *.mp4
Write-Host "Uploading $($files.Count) file(s) to $Account/$Container ..."
foreach ($f in $files) {
  $blob = $f.FullName.Substring($staging.Length + 1).Replace('\', '/')
  $type = if ($f.Extension -eq '.mp4') { 'video/mp4' } else { 'image/jpeg' }
  Set-AzStorageBlobContent -File $f.FullName -Container $Container -Blob $blob `
    -Context $ctx -Properties @{ ContentType = $type } -Force | Out-Null
  Write-Host "  up: https://$Account.blob.core.windows.net/$Container/$blob"
}
Write-Host "Done."
