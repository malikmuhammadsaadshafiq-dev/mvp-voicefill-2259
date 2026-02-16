import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VoiceFill - Hands-Free Form Filling",
  description: "Fill web forms hands-free using browser-native speech recognition with intelligent field mapping",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-outfit bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 min-h-screen text-gray-800 antialiased">
        {children}
      </body>
    </html>
  );
}