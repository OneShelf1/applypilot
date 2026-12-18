import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { themeScript } from "@/components/theme";
import { Toaster } from "@/components/toaster";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: { default: "ApplyPilot — Apply smarter, never blindly", template: "%s · ApplyPilot" },
  description: "Find jobs that fit, draft honest cover letters that cite your resume, and approve every send yourself.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen text-sm leading-normal">
        <StoreProvider>
          {children}
          <Toaster />
        </StoreProvider>
      </body>
    </html>
  );
}
