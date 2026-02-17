import type { Metadata } from "next";
import { AuthProvider } from "@/lib/auth-context";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nutinme - Zimbabwe's Marketplace",
  description:
    "Buy and sell anything in Zimbabwe. Electronics, vehicles, property, fashion, and more.",
  keywords: [
    "Zimbabwe",
    "marketplace",
    "buy",
    "sell",
    "classifieds",
    "Harare",
    "Bulawayo",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
