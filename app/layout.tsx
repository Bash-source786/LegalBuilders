import type { Metadata } from "next";
import "./globals.css";
import "./public.css";
import SiteFooter from "@/components/site-footer";

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://precedent.up.railway.app"),
  title: "Precedent — A place to build what law needs next",
  description:
    "A problem-first legal-building community for law students, SQE candidates, trainees, paralegals, clinic volunteers and builders.",
  icons: { icon: "/precedent-mark.svg" },
  openGraph: { type: "website", siteName: "Precedent", title: "Precedent — Law has enough opinions. It needs builders.", description: "A problem-first community for law students, trainees and early-career lawyers who build.", images: [{ url: "/precedent-logo.svg" }] },
  twitter: { card: "summary_large_image", title: "Precedent — Law has enough opinions. It needs builders.", description: "A problem-first community for law students, trainees and early-career lawyers who build.", images: ["/precedent-logo.svg"] },
};

const themeScript = `(function(){try{var saved=localStorage.getItem("precedent-theme");var prefers=window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=saved==="light"||saved==="dark"?saved:(prefers?"dark":"light")}catch(_){document.documentElement.dataset.theme="light"}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}<SiteFooter /></body>
    </html>
  );
}
