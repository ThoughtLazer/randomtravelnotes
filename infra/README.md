# Infrastructure - Azure Static Web Apps + Front Door

The site is a static export deployed to an **Azure Static Web App** (Standard tier) and served through **Azure Front Door Standard** at `randomtravelnotes.com`.

```
GitHub push ─► GitHub Actions ─► Static Web App ◄─ origin ─ Azure Front Door ◄─ visitors
                                                                    ▲
                                                    custom domain: www.randomtravelnotes.com
```

## 1. Provision Azure resources

```bash
az group create -n rg-randomtravelnotes -l eastus2
az deployment group create -g rg-randomtravelnotes -f infra/main.bicep
```

Note the deployment outputs - you'll need `frontDoorId`, `staticWebAppDefaultHostname`, `frontDoorEndpointHostname`, and `customDomainValidationToken`.

## 2. Wire up GitHub Actions

1. In the Azure portal, open the Static Web App → **Manage deployment token** and copy it.
2. In GitHub: repo **Settings → Secrets and variables → Actions** → add secret
   `AZURE_STATIC_WEB_APPS_API_TOKEN` with that value.
3. Push to `main`. The workflow (`.github/workflows/azure-static-web-apps.yml`)
   builds `npm run build` (Next.js static export to `out/`) and uploads it.

## 3. Validate the custom domain on Front Door

Front Door needs two DNS records on `randomtravelnotes.com`:

| Record | Name | Value |
| --- | --- | --- |
| `TXT` | `_dnsauth.www` | `customDomainValidationToken` output |
| `CNAME` | `www` | `frontDoorEndpointHostname` output |

For the apex (`randomtravelnotes.com`) use an **A / ALIAS** record to the Front Door
endpoint (Azure DNS supports alias records to Front Door), or redirect apex → `www`.

Once the TXT record propagates, the managed TLS certificate is issued automatically.

## 4. Lock the Static Web App to Front Door only (recommended)

So visitors can't bypass Front Door by hitting the `*.azurestaticapps.net` hostname
directly, uncomment the `forwardingGateway` block in
[`public/staticwebapp.config.json`](../public/staticwebapp.config.json) and set
`X-Azure-FDID` to the `frontDoorId` output:

```json
"forwardingGateway": {
  "requiredHeaders": { "X-Azure-FDID": "<frontDoorId output>" },
  "allowedForwardedHosts": ["www.randomtravelnotes.com"]
}
```

Front Door injects the `X-Azure-FDID` header on every request, so the SWA will
reject anything that didn't come through your Front Door profile.

## Notes

- Front Door must front a **Standard**-tier Static Web App (Free tier can't be an origin).
- A WAF policy can be attached to the Front Door endpoint later for managed rule sets;
  it's intentionally left out here to keep the baseline simple.
