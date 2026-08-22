import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "HAVOC | eFootball Knockout Tournament",
    template: "%s | HAVOC",
  },
  description:
    "HAVOC is a competitive eFootball knockout tournament organized by RAZEUS7 [RZ7].",
  icons: {
    icon: "/favicon.ico",
    apple: "/brand/rz7-icon-192.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
