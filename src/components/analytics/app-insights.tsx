"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/siteConfig";

// Azure Application Insights (Real User Monitoring) for the static export.
// The SDK is dynamic-imported so it is code-split out of the initial bundle and
// only loaded client-side. enableAutoRouteTracking handles SPA navigations, so
// no manual route tracking is needed. Every telemetry item is tagged with this
// site's cloud role name so the shared resource's Workbook can split by site.
export function AppInsights() {
  useEffect(() => {
    const connectionString = siteConfig.analytics.appInsightsConnectionString;
    if (!connectionString || typeof window === "undefined") return;

    const w = window as unknown as { __aiLoaded?: boolean; appInsights?: unknown };
    if (w.__aiLoaded) return;
    w.__aiLoaded = true;

    let cancelled = false;
    import("@microsoft/applicationinsights-web")
      .then(({ ApplicationInsights }) => {
        if (cancelled) return;
        const ai = new ApplicationInsights({
          config: {
            connectionString,
            enableAutoRouteTracking: true,
            autoTrackPageVisitTime: true,
            enableUnhandledPromiseRejectionTracking: true,
          },
        });
        ai.loadAppInsights();
        ai.addTelemetryInitializer((envelope) => {
          envelope.tags = envelope.tags || {};
          envelope.tags["ai.cloud.role"] = siteConfig.analytics.appInsightsCloudRole;
        });
        ai.trackPageView();
        w.appInsights = ai;
      })
      .catch(() => {
        // Never let analytics loading break the page.
        w.__aiLoaded = false;
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
