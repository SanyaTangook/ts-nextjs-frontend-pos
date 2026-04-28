import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import Link from "next/link";
import { CartProvider } from "@/lib/cart-context";
import "./globals.css";

const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "POS System",
  description: "Point of Sale",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={mono.variable}>
        <CartProvider>
          <nav>
            <div className="nav-inner">
              <span className="nav-logo">◈ POS</span>
              <div className="nav-links">
                <Link href="/">หน้าขาย</Link>
                <Link href="/products">สินค้า</Link>
                <Link href="/transactions">ประวัติ</Link>
              </div>
            </div>
          </nav>
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}