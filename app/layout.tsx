import type { Metadata, Viewport } from "next";
import "./globals.css";

const description =
  "Finn Waring is a London based fashion and portrait photographer, working in and out of the studio, across film and digital.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.finnwaring.com"),
  title: "Finn Waring, Photographer",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Finn Waring, Photographer",
    description,
    type: "website",
    images: [{ url: "/images/share.jpg", width: 1200, height: 630 }],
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
        <script dangerouslySetInnerHTML={{ __html: splashOncePerSession }} />
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href="https://use.typekit.net/mmh4xqz.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
