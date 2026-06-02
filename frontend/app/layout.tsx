import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Composure — DeFi Trading Psychology Game",
  description: "Your heart rate IS the market. Stay calm or get liquidated.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" style={{ height: '100%', background: '#000', overflow: 'hidden' }}>
      <body style={{ height: '100%', margin: 0, padding: 0, overflow: 'hidden' }}>
        {children}
      </body>
    </html>
  );
}
