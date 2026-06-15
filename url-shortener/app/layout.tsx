import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SlickLink | Premium URL Shortener & Analytics",
  description: "Shorten long links, create custom aliases, and track clicks in real-time with an elegant analytics dashboard.",
  keywords: ["url shortener", "link management", "analytics dashboard", "click tracking", "short URL"],
  authors: [{ name: "SlickLink Developer" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="min-h-full flex flex-col font-sans premium-bg">
        {children}
      </body>
    </html>
  );
}

