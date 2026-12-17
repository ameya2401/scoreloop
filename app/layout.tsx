import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScoreLoop | Credit Improvement Action Workspace",
  description:
    "Identify what is holding your credit profile back, act on priorities, and track credit report follow-through.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
