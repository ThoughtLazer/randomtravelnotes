import { siteConfig } from "@/lib/siteConfig";

// GA4 via gtag.js, rendered as plain script tags directly into the static HTML
// (not next/script, which on a static export only emits a preload link and
// defers init to client runtime injection that doesn't reliably fire). GA4
// Enhanced Measurement tracks SPA history navigations automatically, so no
// manual route tracking is needed here.
export function GoogleAnalytics() {
  const gaId = siteConfig.analytics.gaId;
  if (!gaId) {
    return null;
  }
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
        }}
      />
    </>
  );
}
