import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, Martian_Mono } from "next/font/google";
import "./globals.css";

const heading = Funnel_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const text = Funnel_Sans({
  variable: "--font-text",
  subsets: ["latin"],
  display: "swap",
});

// Only for real code and the terminal.
const code = Martian_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const title = "Muhammad Adeel | Full Stack Developer: MERN, Java and Flutter";
const description =
  "Portfolio of Muhammad Adeel, a full stack developer building web platforms with React and Node.js, desktop software in Java, and mobile apps with Flutter.";

export const metadata: Metadata = {
  metadataBase: new URL('https://adeelkhan.online'),
  alternates: {
    canonical: 'https://adeelkhan.online/',
  },
  title,
  description,
  keywords: [
    "Muhammad Adeel",
    "Full Stack Developer",
    "MERN Stack",
    "Java Developer",
    "Flutter Developer",
    "React",
    "Next.js",
    "Express.js",
    "MongoDB",
    "Software Engineer",
    "Portfolio",
  ],
  authors: [{ name: "Muhammad Adeel" }],
  creator: "Muhammad Adeel",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    url: 'https://adeelkhan.online/',
    title,
    description,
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
    title,
    description,
    images: ["/Adeel.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a1317" },
    { media: "(prefers-color-scheme: light)", color: "#e6eeec" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Applied before paint to prevent theme flash (FOUC)
const themeInitScript = `
(function () {
  // Deep links go straight to their section.
  if (location.hash) document.documentElement.classList.add('skip-intro');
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
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <noscript>
          <style>{`.intro{display:none!important}`}</style>
        </noscript>
      </head>
      <body
        className={`${heading.variable} ${text.variable} ${code.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
