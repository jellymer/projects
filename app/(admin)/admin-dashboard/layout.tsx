"use client";

import "../../globals.css";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Geist, Geist_Mono, Inter, Lora } from "next/font/google";
import { LayoutDashboard, Box, Boxes, ShoppingBag, BarChart3, Users, History, LogOut, Menu, ChevronLeft, AlertTriangle, PackageX, Store, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AuthProvider, useAuth } from "@/context/auth";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { fetchStockAlertCounts } from "./actions";
import { getUnreadNotificationsCount } from "./notifications/actions";
import { AdminAIWidget } from "@/components/google/ai-widget";

const menuItems = [
  { href: "/admin-dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin-dashboard/products-management", icon: Box, label: "Products" },
  { href: "/admin-dashboard/inventory", icon: Boxes, label: "Inventory" },
  { href: "/admin-dashboard/orders", icon: ShoppingBag, label: "Orders" },
  { href: "/admin-dashboard/reports", icon: BarChart3, label: "Reports" },
  { href: "/admin-dashboard/customer", icon: Users, label: "Customers" },
  { href: "/admin-dashboard/audit-trail", icon: History, label: "Audit Logs" },
  { href: "/admin-dashboard/notifications", icon: Bell, label: "Notifications" },
];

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

function AdminHeaderAndContent({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [criticalCount, setCriticalCount] = useState<number | null>(null);
  const [outOfStockCount, setOutOfStockCount] = useState<number | null>(null);
  const [unreadNotesCount, setUnreadNotesCount] = useState<number>(0); // <--- State for unread alerts
  const pathname = usePathname();
  const router = useRouter();
  
  const auth = useAuth();
  const currentUser = auth?.currentUser;

  const accountName =
    currentUser?.displayName ||
    currentUser?.email?.split("@")[0] ||
    "Admin User";

  useEffect(() => {
    const getCounts = async () => {
      try {
        const [stockRes, noteRes] = await Promise.all([
          fetchStockAlertCounts(),
          getUnreadNotificationsCount()
        ]);

        if (stockRes?.success) {
          setCriticalCount(stockRes.criticalCount);
          setOutOfStockCount(stockRes.outOfStockCount);
        }
        if (noteRes?.success) {
          setUnreadNotesCount(noteRes.count);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard metrics:", err);
      }
    };
    
    getCounts();
  }, [pathname]);

  const handleLogout = async () => {
    try {
      if (auth?.logout) {
        await auth.logout();
      }
      toast.success("Logged out successfully");
      router.push("/");
    } catch (error: any) {
      toast.error("Error logging out", { description: error.message });
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-zinc-950">
      {/* Sidebar */}
      <aside
        className={cn(
          "sticky top-0 z-30 flex h-screen flex-col border-r border-zinc-800 bg-zinc-900 text-zinc-100 shadow-xl transition-all duration-300 print:hidden",
          sidebarOpen ? "w-64" : "w-16",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-zinc-800/80 px-4">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                N
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-wide text-zinc-100">
                  Ni-Q Admin
                </span>
                <span className="text-[10px] text-zinc-400">Management Suite</span>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-zinc-800 text-white shadow-sm border-l-2 border-primary"
                    : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200",
                )}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon className={cn("h-4 w-4 shrink-0", isActive && "text-primary")} />
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800/80 p-3 space-y-1">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "w-full justify-start gap-3 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100",
              !sidebarOpen && "justify-center px-0",
            )}
            title={!sidebarOpen ? "Back to Store" : undefined}
          >
            <Store className="h-4 w-4 shrink-0 text-emerald-400" />
            {sidebarOpen && <span>Back to Store</span>}
          </Link>

          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-colors",
              !sidebarOpen && "justify-center px-0",
            )}
            onClick={handleLogout}
            title={!sidebarOpen ? "Logout" : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/95 backdrop-blur px-6 shadow-sm print:hidden">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">
              Welcome back, <span className="font-semibold text-foreground capitalize">{accountName}</span>
            </span>
          </div>

          {/* Header Actions & Stock/Notification Badges */}
          <div className="flex items-center gap-3">
            {/* Notification Bell Shortcut */}
            <Link
              href="/admin-dashboard/notifications"
              className="relative inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 transition-colors dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              title="View System Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotesCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {unreadNotesCount > 9 ? "9+" : unreadNotesCount}
                </span>
              )}
            </Link>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />

            <Badge 
              variant="outline" 
              className="flex items-center gap-1.5 border-amber-300 bg-amber-50/80 px-3 py-1 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>Critical:</span>
              <span className="font-bold">{criticalCount !== null ? criticalCount : "..."}</span>
            </Badge>

            <Badge 
              variant="destructive" 
              className="flex items-center gap-1.5 px-3 py-1"
            >
              <PackageX className="h-3.5 w-3.5" />
              <span>Out of Stock:</span>
              <span className="font-bold">{outOfStockCount !== null ? outOfStockCount : "..."}</span>
            </Badge>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8">{children}</main>
        <AdminAIWidget />
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable, loraHeading.variable)}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AuthProvider>
          <AdminHeaderAndContent>{children}</AdminHeaderAndContent>
          <Toaster richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}