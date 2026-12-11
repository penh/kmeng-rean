import type { Metadata, Viewport } from "next";
import { Kantumruy_Pro } from "next/font/google";
import { AudioUnlocker } from "@/components/ui/AudioUnlocker";
import "./globals.css";

const kantumruy = Kantumruy_Pro({
  subsets: ["khmer", "latin"],
  variable: "--font-kantumruy",
  display: "swap",
});

export const metadata: Metadata = {
  title: "រៀន ក ខ គ — ហ្គេមសិក្សាសម្រាប់កុមារ",
  description: "ហ្គេមរៀនអក្សរខ្មែរ ពណ៌ សត្វ ភ្លើងស្តុប ចរាចរណ៍ និងលេខខ្មែរ សម្រាប់កុមារ",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#fde68a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="km" className={kantumruy.variable}>
      <body>
        <AudioUnlocker />
        {children}
      </body>
    </html>
  );
}
