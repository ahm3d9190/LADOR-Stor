import type { Metadata } from "next";
import { Cairo, Montserrat, Cinzel_Decorative } from "next/font/google"; // الخطوط الجديدة
import "./globals.css";
import AIChatbot from "@/components/AIChatbot";
import ToastContainer from "@/components/ToastContainer";

const cairo = Cairo({ 
  subsets: ["arabic"],
  variable: '--font-cairo',
  weight: ['400', '700', '900']
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: '--font-montserrat',
});

const cinzel = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ['400', '700', '900'],
  variable: '--font-cinzel',
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export const metadata: Metadata = {
  title: {
    default: "LADOR Luxury Store | فخامة لادور",
    template: "%s | LADOR Luxury"
  },
  description: "المتجر الأول للساعات والمجوهرات الفاخرة في اليمن - ماركات عالمية وأناقة لا مثيل لها",
  keywords: ["ساعات", "مجوهرات", "اليمن", "لادور", "luxury", "watches", "jewelry", "Yemen", "Lador"],
  authors: [{ name: "LADOR" }],
  openGraph: {
    title: "LADOR Luxury Store | فخامة لادور",
    description: "المتجر الأول للساعات والمجوهرات الفاخرة في اليمن",
    url: "https://lador-store.com",
    siteName: "LADOR",
    images: [
      {
        url: "/logo-official.jpg",
        width: 800,
        height: 600,
      },
    ],
    locale: "ar_YE",
    type: "website",
  },
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.ico",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${montserrat.variable} ${cinzel.variable}`} suppressHydrationWarning>
      <body className="antialiased bg-black text-white selection:bg-secondary selection:text-black" suppressHydrationWarning>
        {children}
        <AIChatbot />
        <ToastContainer />
      </body>
    </html>
  );
}
