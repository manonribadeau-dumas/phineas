import type { Metadata } from "next";
import { Gloock, Poppins } from "next/font/google";
import "./globals.css";
import ClientGate from "@/components/ClientGate";
import DemoPanel from "@/components/DemoPanel";

const gloock = Gloock({ weight: "400", subsets: ["latin"], variable: "--font-gloock" });
const poppins = Poppins({ weight: ["300", "400", "500", "600"], subsets: ["latin"], variable: "--font-poppins" });

export const metadata: Metadata = {
  title: "Phineas · Know your brain, and make the most of it.",
  description: "A personal cognitive check-up for leaders, built for prevention.",
  icons: { icon: "/logo.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${gloock.variable} ${poppins.variable}`}>
      <body className="min-h-screen">
        <ClientGate>
          {children}
          <DemoPanel />
        </ClientGate>
      </body>
    </html>
  );
}
