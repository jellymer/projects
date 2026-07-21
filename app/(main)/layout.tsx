import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Lora } from "next/font/google";
import "../globals.css";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { AuthProvider } from "@/context/auth";
import AuthButtons from "@/components/custom/auth-buttons";
import { HomeIcon } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { Footer } from "@/components/custom/footer";

const loraHeading = Lora({subsets:['latin'],variable:'--font-heading'});

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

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
      <body className="min-h-full flex flex-col">

            <AuthProvider>
            <nav className="bg-sky-950 text-white p-5 h-24 flex items-center justify-between">
                <Link href="/" className="text-3xl tracking-widest flex gap-2 items-center uppercase">
                  <HomeIcon/>
                  <span>
                    NiQ Cleaning Solutions
                  </span>
                </Link>
                  <ul className="flex gap-6 items-center">
                    <li>
                      <Link href="/product" className="uppercase tracking-widest hover:underline">Shop</Link>
                    </li>
                    <li>
                      <AuthButtons/>
                    </li> 
                  </ul>
              </nav>

              {/*Main Body*/}
              <main>{children}</main>
              <Toaster richColors closeButton />
              {/*Footer*/}
              <footer><Footer/></footer> 
          </AuthProvider>
      </body>
    </html>
  );
}
