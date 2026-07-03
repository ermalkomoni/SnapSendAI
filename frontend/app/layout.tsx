import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { ThemeToggle, THEME_STORAGE_KEY } from "@/components/ThemeToggle";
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

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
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
        <ThemeToggle />
        {children}
      </body>
    </html>
  );
}
