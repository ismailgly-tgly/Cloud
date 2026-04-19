import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PBN Manager",
  description: "Private Blog Network Management System",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
