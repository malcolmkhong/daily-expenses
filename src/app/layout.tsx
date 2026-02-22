import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import AppLoader from "@/components/app-loader";

export const metadata: Metadata = {
  title: "Daily Expenses Tracker",
  description: "Track your daily expenses with smart receipt scanning",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Daily Expenses",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Providers>
          <AppLoader>{children}</AppLoader>
        </Providers>
      </body>
    </html>
  );
}
