import type { Metadata } from "next";
import { Bricolage_Grotesque, Space_Grotesk, Caveat } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-bricolage",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-space",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  title: "CoverGrail — Pre-Grading Scanner for Comic Collectors",
  description:
    "Know your comic's grade before you pay $50 to find out. Manual scoring rubric + AI-powered photo analysis using the CGC 10-point scale.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${spaceGrotesk.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
