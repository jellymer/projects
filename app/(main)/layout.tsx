import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Lora } from "next/font/google";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/context/auth";
import { Toaster } from "@/components/ui/sonner";
import { FooterMain } from "@/components/custom/customerPageParts/footer-main";
import "../globals.css";
import { NavigationBar } from "@/components/custom/customerPageParts/navigation-bar";

const loraHeading = Lora({ subsets: ['latin'], variable: '--font-heading' });
const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NiQ Cleaning Solutions",
  description: "NiQ Online Store",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable, loraHeading.variable)}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AuthProvider>
          <NavigationBar />
          <main className="flex-1">
            {children}
            </main>
          <Toaster richColors closeButton />
          <FooterMain />
        </AuthProvider>
      </body>
    </html>
  );
}