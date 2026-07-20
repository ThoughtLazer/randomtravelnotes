# Photo import pipeline

Turns a folder of labeled photos into web-optimized, metadata-stripped images in
Azure Blob Storage, and records a local manifest (label -> URL + date) used to
place them into posts.

## Source layout

Photos must be nested as `Country/City/Label.jpg`:

```
Photo Imports/
  Colombia/Bogota/City View.JPEG
  Mexico/Mexico City/City View.JPEG
```

The label becomes the image slug (`City View.JPEG` -> `city-view.jpg`), and the
blob path becomes `country/city/label.jpg` (e.g. `colombia/bogota/city-view.jpg`).

## What it does per image

1. Reads EXIF (date, GPS, camera) for the **local** manifest only.
2. Auto-orients, caps the longest edge at 2000px, re-encodes to progressive JPEG
   (quality 82) and **strips all metadata, GPS included**.
3. Uploads to the blob container with `Content-Type: image/jpeg`.

`.photo-staging/` and `photo-manifest.json` are gitignored — the manifest holds
the original GPS locally and must never be committed.

## Upload method: Azure PowerShell (not the az CLI)

The `az` CLI is broken on this machine (missing `win32file` DLL), so uploads go
through the `Az.Storage` PowerShell module instead. The Node script processes
images locally; `scripts/upload-photos.ps1` does the upload.

## One-time Azure setup (already done for `randomtravelstaticsite`)

The account must allow anonymous blob access with the `photos` container public
at the "blob" level. This was set via the portal / Az PowerShell:

```powershell
Set-AzStorageAccount -ResourceGroupName staticsites-rg -Name <account> -AllowBlobPublicAccess $true
# then, with a key context:
Set-AzStorageContainerAcl -Name photos -Permission Blob -Context $ctx
```

Account facts: resource group `staticsites-rg`, region `southcentralus`.

## Run (two steps)

```powershell
# 1. Process locally: resize, strip metadata, build manifest + .photo-staging/
npm run photos -- --source "C:/Users/SherifAlghali/OneDrive/Documents/Personal Projects/Photo Imports" --account <account> --no-upload

# 2. Authenticate (device code; the tenant's Conditional Access allows it) and upload
Connect-AzAccount -DeviceCode
pwsh scripts/upload-photos.ps1
```

`upload-photos.ps1` reads the account/container from `.env`, fetches the account
key via the logged-in context (shared-key upload, no RBAC role needed), and
uploads everything under `.photo-staging/`.

## After upload

Add the blob host to the site's CSP `img-src` in
`public/staticwebapp.config.json`, then reference image URLs from
`photo-manifest.json` as `featuredImage` (frontmatter) or inline Markdown.
