import type { Metadata } from "next";
import { Inter, Cairo } from "next/font/google";
import "./globals.css";
import { Providers } from "~/components/providers";
import { getServerSession } from "next-auth";
import { authOptions } from "~/lib/auth";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  title: "SmartCanvas AI - نظام التصميم الذكي الشامل",
  description: "منصة تصميم احترافية مدعومة بالذكاء الاصطناعي لإنشاء التصاميم الجرافيكية والشعارات والمواد التسويقية",
  keywords: ["تصميم", "ذكاء اصطناعي", "جرافيك", "شعارات", "كانفا", "تصميم عربي"],
  authors: [{ name: "SmartCanvas AI" }],
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
  openGraph: {
    title: "SmartCanvas AI - نظام التصميم الذكي الشامل",
    description: "منصة تصميم احترافية مدعومة بالذكاء الاصطناعي",
    type: "website",
    locale: "ar_SA",
    alternateLocale: "en_US",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="ar" dir="rtl" className={`${inter.variable} ${cairo.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#000000" />
      </head>
      <body className="font-cairo antialiased">
        <Providers session={session}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
