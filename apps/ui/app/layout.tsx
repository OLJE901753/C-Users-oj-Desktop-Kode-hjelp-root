import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";

// Using system fonts to avoid next/font issues

export const metadata: Metadata = {
  title: "HITEC",
  description: "By the people, for the people.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
        <script dangerouslySetInnerHTML={{__html:`if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{})})}`}} />
      </body>
    </html>
  );
}
