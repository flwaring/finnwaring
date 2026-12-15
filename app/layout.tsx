import type { Metadata, Viewport } from "next";
import "./globals.css";
import { webpFallbackScript } from "./components/Photo";
import { description, shareImage } from "./settings";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.finnwaring.com"),
  title: "Finn Waring, Photographer",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Finn Waring, Photographer",
    description,
    type: "website",
    images: [{ url: shareImage, width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#fafafa",
};

const splashOncePerSession = `try{if(navigator.webdriver||location.pathname!=="/"||sessionStorage.getItem("fw-splash")){document.documentElement.dataset.splash="seen"}else{sessionStorage.setItem("fw-splash","1")}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${splashOncePerSession};${webpFallbackScript}` }} />
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href="https://use.typekit.net/mmh4xqz.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
