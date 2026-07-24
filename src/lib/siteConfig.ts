export const siteConfig = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.randomtravelnotes.com",
  title: "Random Travel Notes",
  description:
    "Travel notes from around the world: cities, food, culture, and practical tips from my journeys, shared to help you plan your own.",
  author: {
    name: "Sherif Alghali",
    email: "hello@randomtravelnotes.com",
    url: "https://www.randomtravelnotes.com/about/",
    // Stable identifier so every Person reference across this site resolves to a
    // single entity; the sameAs cluster ties it to the other Sherif Alghali
    // properties (this is the primary lever for owning the name in search).
    id: "https://www.randomtravelnotes.com/about/#person",
    image:
      "https://www.gravatar.com/avatar/b239e2358011f37ce580cd48035a3bdb2569c9cafdaf260860256147dfb2cc95?s=400",
    website: "https://www.sherifalghali.com",
    linkedin: "https://www.linkedin.com/in/salghali/",
    youtube: "https://www.youtube.com/channel/UCnw0FK2CsGXRvq81kWtmtLw",
    github: "https://github.com/ThoughtLazer",
    bluesky: "https://bsky.app/profile/thoughtlazer.bsky.social",
    gravatar: "https://gravatar.com/sherifalghali",
    sameAs: [
      "https://www.sherifalghali.com",
      "https://www.linkedin.com/in/salghali/",
      "https://www.youtube.com/channel/UCnw0FK2CsGXRvq81kWtmtLw",
      "https://github.com/ThoughtLazer",
      "https://bsky.app/profile/thoughtlazer.bsky.social",
      "https://gravatar.com/sherifalghali",
    ],
  },
  analytics: {
    // GA4 Measurement ID (format G-XXXXXXXXXX). Public value, safe to commit.
    // Empty string disables analytics (the component renders nothing).
    gaId: "G-0TVHPSCPXT",
    // Azure Application Insights (shared resource across all Sherif sites). The
    // connection string is a client-side value by design, safe to commit. Each
    // site tags its telemetry with a distinct cloud role name so one Workbook
    // can slice by site. Empty string disables App Insights.
    appInsightsConnectionString:
      "InstrumentationKey=21b09191-b522-48fb-bb1b-7398fb2dee37;IngestionEndpoint=https://southcentralus-3.in.applicationinsights.azure.com/;LiveEndpoint=https://southcentralus.livediagnostics.monitor.azure.com/;ApplicationId=315f555b-1398-43cd-9fe8-75e1f83c15a4",
    appInsightsCloudRole: "randomtravelnotes.com",
  },
} as const;
