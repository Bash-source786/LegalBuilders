import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "Lawcraft — A place to build what law needs next",
 description: "An independent collaboration platform for legal projects, practical resources and people building the future of law.",
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body>{children}</body></html>;
}