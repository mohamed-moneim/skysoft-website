import Script from "next/script";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";

/**
 * Vercel Web Analytics loads only when the site runs on Vercel (turn it on in Vercel → Analytics).
 * Google Analytics 4 loads only if NEXT_PUBLIC_GA_ID is set.
 */
export default function Analytics() {
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <>
      {process.env.VERCEL && <VercelAnalytics />}
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
    </>
  );
}
