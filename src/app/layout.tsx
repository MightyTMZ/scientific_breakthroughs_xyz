import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scientific Breakthroughs XYZ | A Field Guide to Human Curiosity",
  description:
    "Explore more than a thousand discoveries, inventions, and ideas that reshaped our understanding of the world.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
