import type { Metadata } from "next";
import { Layout } from "@/components/layout/Layout";
import "./globals.css";

export const metadata: Metadata = {
  title: "Repq1 - Repository Intelligence",
  description: "GitHub repository intelligence platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}
