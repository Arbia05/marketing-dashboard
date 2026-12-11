import "./globals.css";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import Shell from "@/components/Shell";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
export const metadata = { title: "Marketing Analytics Dashboard | Kelompok 5" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={font.variable}>
      <body className="font-sans antialiased"><Shell>{children}</Shell></body>
    </html>
  );
}
