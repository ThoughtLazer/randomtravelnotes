// Random Travel Notes - Azure infrastructure
//
// Provisions:
//   1. An Azure Static Web App (Standard tier - required to front with Front Door)
//   2. An Azure Front Door Standard profile: endpoint, origin group, origin,
//      route, and the custom domain for randomtravelnotes.com.
//
// The GitHub Actions workflow deploys the built site into the Static Web App;
// this template only provisions the hosting + edge in front of it.
//
// Deploy:
//   az group create -n rg-randomtravelnotes -l eastus2
//   az deployment group create -g rg-randomtravelnotes -f infra/main.bicep

@description('Base name used to derive resource names.')
param baseName string = 'randomtravelnotes'

@description('Location for the Static Web App. Front Door itself is a global resource.')
@allowed([
  'eastus2'
  'westus2'
  'centralus'
  'westeurope'
  'eastasia'
])
param staticWebAppLocation string = 'eastus2'

@description('Custom domain served by Front Door (www).')
param customDomain string = 'www.randomtravelnotes.com'

var staticWebAppName = 'stapp-${baseName}'
var frontDoorProfileName = 'afd-${baseName}'
var frontDoorEndpointName = 'fde-${baseName}'
var originGroupName = 'og-static-web-app'
var originName = 'origin-static-web-app'
var routeName = 'route-default'
var customDomainResourceName = replace(customDomain, '.', '-')

// ---------------------------------------------------------------------------
// Static Web App (Standard tier so it can sit behind Front Door)
// ---------------------------------------------------------------------------
resource staticWebApp 'Microsoft.Web/staticSites@2023-12-01' = {
  name: staticWebAppName
  location: staticWebAppLocation
  sku: {
    name: 'Standard'
    tier: 'Standard'
  }
  properties: {
    // The repository is wired to the SWA deployment token used by GitHub Actions;
    // no build config is needed here because the site is deployed as prebuilt content.
    allowConfigFileUpdates: true
  }
}

// ---------------------------------------------------------------------------
// Front Door Standard
// ---------------------------------------------------------------------------
resource frontDoorProfile 'Microsoft.Cdn/profiles@2023-05-01' = {
  name: frontDoorProfileName
  location: 'global'
  sku: {
    name: 'Standard_AzureFrontDoor'
  }
}

resource frontDoorEndpoint 'Microsoft.Cdn/profiles/afdEndpoints@2023-05-01' = {
  parent: frontDoorProfile
  name: frontDoorEndpointName
  location: 'global'
  properties: {
    enabledState: 'Enabled'
  }
}

resource originGroup 'Microsoft.Cdn/profiles/originGroups@2023-05-01' = {
  parent: frontDoorProfile
  name: originGroupName
  properties: {
    loadBalancingSettings: {
      sampleSize: 4
      successfulSamplesRequired: 3
      additionalLatencyInMilliseconds: 50
    }
    healthProbeSettings: {
      probePath: '/'
      probeRequestType: 'HEAD'
      probeProtocol: 'Https'
      probeIntervalInSeconds: 100
    }
  }
}

resource origin 'Microsoft.Cdn/profiles/originGroups/origins@2023-05-01' = {
  parent: originGroup
  name: originName
  properties: {
    hostName: staticWebApp.properties.defaultHostname
    originHostHeader: staticWebApp.properties.defaultHostname
    httpPort: 80
    httpsPort: 443
    priority: 1
    weight: 1000
    enabledState: 'Enabled'
    enforceCertificateNameCheck: true
  }
}

resource frontDoorCustomDomain 'Microsoft.Cdn/profiles/customDomains@2023-05-01' = {
  parent: frontDoorProfile
  name: customDomainResourceName
  properties: {
    hostName: customDomain
    tlsSettings: {
      certificateType: 'ManagedCertificate'
      minimumTlsVersion: 'TLS12'
    }
  }
}

resource route 'Microsoft.Cdn/profiles/afdEndpoints/routes@2023-05-01' = {
  parent: frontDoorEndpoint
  name: routeName
  dependsOn: [
    origin // origin must exist before the route references the origin group
  ]
  properties: {
    originGroup: {
      id: originGroup.id
    }
    customDomains: [
      {
        id: frontDoorCustomDomain.id
      }
    ]
    supportedProtocols: [
      'Http'
      'Https'
    ]
    patternsToMatch: [
      '/*'
    ]
    forwardingProtocol: 'HttpsOnly'
    linkToDefaultDomain: 'Enabled'
    httpsRedirect: 'Enabled'
  }
}

// ---------------------------------------------------------------------------
// Outputs - used to finish DNS + the Static Web App lock-down (see infra/README.md)
// ---------------------------------------------------------------------------
output staticWebAppName string = staticWebApp.name
output staticWebAppDefaultHostname string = staticWebApp.properties.defaultHostname
output frontDoorEndpointHostname string = frontDoorEndpoint.properties.hostName
output frontDoorId string = frontDoorProfile.properties.frontDoorId
output customDomainValidationToken string = frontDoorCustomDomain.properties.validationProperties.validationToken
