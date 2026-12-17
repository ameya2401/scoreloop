import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "ScoreLoop | Fix What Is Holding Your Credit Back",
  description:
    "Identify what is holding your credit profile back, separate habits from report errors, and act on clear priorities.",
  icons: {
    icon: "/images/scoreloop-symbol.jpeg",
    shortcut: "/images/scoreloop-symbol.jpeg",
    apple: "/images/scoreloop-symbol.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white text-black antialiased selection:bg-[#ECFCCB] selection:text-black">
        {children}
      </body>
    </html>
  );
}
