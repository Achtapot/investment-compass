import type { Metadata } from "next";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider }  from "@/contexts/AuthContext";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Investment Compass — Narrative Intelligence Engine",
  description: "Real-time investment signal detection across SEC filings, financial news, and social sources.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="alabaster" suppressHydrationWarning>
      <body>
        <AuthProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
