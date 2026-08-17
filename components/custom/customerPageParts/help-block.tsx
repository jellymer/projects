"use client";

import Link from "next/link";
import { Rocket, ShoppingCart, CreditCard, Truck, User, Info, CheckCircle2, Clock, Package, XCircle, Mail, Phone } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buttonVariants } from "@/components/ui/button";

const sections = [
  { id: "getting-started", title: "Getting Started", icon: Rocket },
  { id: "ordering", title: "Placing Orders", icon: ShoppingCart },
  { id: "payment", title: "Payment Guide", icon: CreditCard },
  { id: "tracking", title: "Order Tracking", icon: Truck },
  { id: "account", title: "Account Management", icon: User },
];

export default function HelpBlock() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 space-y-2 text-center md:text-left">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Help Center</h1>
        <p className="text-muted-foreground">
          Everything you need to know about shopping, payment, and tracking with Ni-Q Cleaning Solutions.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-4">
        <aside className="md:col-span-1">
          <div className="sticky top-6 space-y-2 rounded-xl border bg-card p-4 shadow-sm">
            <h2 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Guide Navigation
            </h2>
            <nav className="space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <Link
                    key={section.id}
                    href={`#${section.id}`}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
                  >
                    <Icon className="h-4 w-4 text-primary" />
                    <span>{section.title}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="space-y-8 md:col-span-3">
          <Card id="getting-started" className="scroll-mt-6 shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center gap-2">
                <Rocket className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl">Getting Started</CardTitle>
              </div>
              <CardDescription>
                New to Ni-Q Cleaning Solutions? Here is how to quickly make your first order.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  "Create an account or browse as guest",
                  "Explore our product catalog",
                  "Add preferred items to cart",
                  "Proceed to checkout",
                  "Provide accurate delivery details",
                  "Choose payment method & confirm",
                ].map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 rounded-lg border p-3 bg-card">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {idx + 1}
                    </span>
                    <span className="text-sm text-foreground">{step}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card id="ordering" className="scroll-mt-6 shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl">Placing Orders</CardTitle>
              </div>
              <CardDescription>
                Follow these simple steps when purchasing items from our catalog.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <ol className="relative border-l border-muted pl-6 space-y-4">
                {[
                  "Go to the Store catalog page.",
                  "Filter categories or use search to find cleaning agents.",
                  "Click a product to view sizes, stock, and detailed specifications.",
                  "Select quantity and click 'Add to Cart'.",
                  "Open your cart and click 'Proceed to Checkout'.",
                  "Fill in delivery details and select payment method.",
                  "Review item summary and place order.",
                ].map((item, index) => (
                  <li key={index} className="relative">
                    <span className="absolute -left-7.75 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-background border border-primary text-[10px] font-bold text-primary">
                      {index + 1}
                    </span>
                    <p className="text-sm text-muted-foreground">{item}</p>
                  </li>
                ))}
              </ol>

              <Alert variant="default" className="border-primary/20 bg-primary/5">
                <Info className="h-4 w-4 text-primary" />
                <AlertTitle className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Order Agreement Notice
                </AlertTitle>
                <AlertDescription className="text-xs text-muted-foreground">
                  You must agree to our Terms and Conditions during checkout prior to final order confirmation.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          <Card id="payment" className="scroll-mt-6 shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl">Payment Guide</CardTitle>
              </div>
              <CardDescription>
                Select your preferred payment channel below for step-by-step instructions.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <Tabs defaultValue="gcash" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="gcash">GCash</TabsTrigger>
                  <TabsTrigger value="paymaya">PayMaya</TabsTrigger>
                  <TabsTrigger value="bank">Bank Transfer</TabsTrigger>
                </TabsList>
                
                <TabsContent value="gcash" className="mt-4 space-y-2 rounded-lg border p-4 bg-muted/10">
                  <h4 className="font-semibold text-sm">Paying via GCash</h4>
                  <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">
                    <li>Select GCash at checkout.</li>
                    <li>Log in to your GCash portal upon redirection.</li>
                    <li>Confirm the exact order amount.</li>
                    <li>Wait for instant redirection back to store receipt.</li>
                  </ol>
                </TabsContent>

                <TabsContent value="paymaya" className="mt-4 space-y-2 rounded-lg border p-4 bg-muted/10">
                  <h4 className="font-semibold text-sm">Paying via PayMaya / Maya</h4>
                  <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">
                    <li>Select PayMaya as your payment option.</li>
                    <li>Enter account details or scan QR code.</li>
                    <li>Authorize transaction in your app.</li>
                  </ol>
                </TabsContent>

                <TabsContent value="bank" className="mt-4 space-y-2 rounded-lg border p-4 bg-muted/10">
                  <h4 className="font-semibold text-sm">Paying via Bank Transfer</h4>
                  <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">
                    <li>Select Bank Transfer option at checkout.</li>
                    <li>Transfer total order amount to our designated account.</li>
                    <li>Upload transaction proof or reference receipt under &quot;My Orders&quot;.</li>
                  </ol>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card id="tracking" className="scroll-mt-6 shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl">Order Tracking & Statuses</CardTitle>
              </div>
              <CardDescription>
                Track package progress anytime from your account dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-lg border p-3">
                  <Clock className="h-5 w-5 text-amber-500 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400">
                        Pending
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Order logged, waiting for payment confirmation.</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border p-3">
                  <Package className="h-5 w-5 text-blue-500 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400">
                        Processing
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Payment verified, preparing items for dispatch.</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border p-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        Delivered
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Order delivered to shipping address.</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border p-3">
                  <XCircle className="h-5 w-5 text-zinc-500 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">Cancelled</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Order was cancelled prior to dispatch.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card id="account" className="scroll-mt-6 shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl">Account Management</CardTitle>
              </div>
              <CardDescription>
                Create an account to streamline future purchases and track histories.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Account Perks</h4>
                <div className="grid gap-2 sm:grid-cols-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2 rounded-md bg-muted/40 p-2.5">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> Saved cart across devices
                  </div>
                  <div className="flex items-center gap-2 rounded-md bg-muted/40 p-2.5">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> Instant order history lookup
                  </div>
                  <div className="flex items-center gap-2 rounded-md bg-muted/40 p-2.5">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> Express checkout process
                  </div>
                  <div className="flex items-center gap-2 rounded-md bg-muted/40 p-2.5">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> Live shipment notifications
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5 shadow-sm">
            <CardContent className="flex flex-col items-center justify-between gap-4 p-6 sm:flex-row text-center sm:text-left">
              <div className="space-y-1">
                <h3 className="font-semibold text-foreground">Need extra help?</h3>
                <p className="text-xs text-muted-foreground">
                  Our support team is available Monday to Friday to assist with custom bulk inquiries.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <a 
                  href="mailto:support@niq.com" 
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <Mail className="mr-2 h-4 w-4" /> Email Us
                </a>
                <a 
                  href="tel:1234567890" 
                  className={buttonVariants({ variant: "default", size: "sm" })}
                >
                  <Phone className="mr-2 h-4 w-4" /> Call Support
                </a>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}