import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import JsonLd from "@/components/JsonLd";
import "./globals.css";

const displayFont = Space_Grotesk({
  variable: "--font-display-src",
  subsets: ["latin"],
  display: "swap",
});

const bodyFont = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const monoFont = JetBrains_Mono({
  variable: "--font-mono-src",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Muhammad Adeel — Full Stack MERN & Java Developer",
  description:
    "Portfolio of Muhammad Adeel, a Software Engineer building modern, scalable, and user-focused applications with the MERN stack and Java.",
  keywords: [
    "Muhammad Adeel",
    "Full Stack Developer",
    "MERN Stack",
    "Java Developer",
    "React",
    "Next.js",
    "Express.js",
    "MongoDB",
    "Software Engineer",
    "Portfolio",
  ],
  authors: [{ name: "Muhammad Adeel" }],
  creator: "Muhammad Adeel",
  // No metadataBase / canonical: no canonical deployment URL exists in
  // the repo, so none is invented. Until the real domain is known, the
  // relative OG image below resolves against Next's localhost fallback
  // (build warning only) — set the real domain when it is known.
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Muhammad Adeel — Full Stack MERN & Java Developer",
    description:
      "Building modern, scalable, and user-focused applications. Transforming complex problems into elegant, highly usable software products.",
    type: "website",
    // public/Adeel.png verified on disk: 1254 x 1254 PNG portrait.
    images: [
      {
        url: "/Adeel.png",
        width: 1254,
        height: 1254,
        alt: "Muhammad Adeel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Muhammad Adeel — Full Stack MERN & Java Developer",
    description:
      "Building modern, scalable, and user-focused applications. Transforming complex problems into elegant, highly usable software products.",
    images: ["/Adeel.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0f15" },
    { media: "(prefers-color-scheme: light)", color: "#f5f7f9" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Applied before paint to prevent theme flash (FOUC)
const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    var theme = stored || (prefersLight ? 'light' : 'dark');
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <JsonLd />
      </head>
      <body
        className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable} antialiased bg-background text-text font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
