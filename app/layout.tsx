import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lawcraft — A place to build what law needs next",
  description:
    "An independent collaboration platform for legal projects, practical resources and people building the future of law.",
  icons: { icon: "/lawcraft-mark.jpg" },
};

const themeScript = `(function(){try{var saved=localStorage.getItem("lawcraft-theme");var prefers=window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=saved==="light"||saved==="dark"?saved:(prefers?"dark":"light")}catch(_){document.documentElement.dataset.theme="light"}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
