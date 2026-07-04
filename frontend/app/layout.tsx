import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { THEME_STORAGE_KEY } from "@/components/ThemeToggle";
import { SiteHeader } from "@/components/SiteHeader";
import { BackgroundGrid } from "@/components/BackgroundGrid";
import "./globals.css";

// Runs before first paint (blocking, in <head>) so the correct theme applies
// immediately — no flash of the wrong theme while React hydrates.
const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    var isDark = stored === "dark" || (stored !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    if (isDark) document.documentElement.classList.add("dark");
  } catch (e) {}
})();
`;

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "SnapSend",
  description: "Share a secret once. Encrypted in your browser, never readable by the server.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="relative min-h-full flex flex-col bg-bg text-text"
      >
        {/*
          `beforeInteractive` is the Next.js-blessed way to run a script ahead
          of hydration (it's injected into the initial HTML and executed
          before the page becomes interactive). Using this instead of a raw
          <script> in a hand-rolled <head> avoids Next.js's own head
          management disagreeing with React about the document tree.
        */}
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <BackgroundGrid />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
