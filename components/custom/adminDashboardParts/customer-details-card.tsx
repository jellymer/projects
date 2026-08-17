"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar, Building, Hash, ShieldCheck, Receipt, Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { UserInfo } from "@/types/userInfo"
import { Transaction } from "@/types/transaction"

const statusBadgeColors: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900",
  Processing: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900",
  Delivered: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/50 dark:text-green-300 dark:border-green-900",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900",
  Returned: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-900",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900",
};

interface CustomerDetailsCardProps {
  customer: UserInfo;
  orders: Transaction[];
}

export default function CustomerDetailsCard({ customer, orders }: CustomerDetailsCardProps) {
  const router = useRouter()

  const getInitials = (name?: string) => {
    if (!name) return "CU"
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const formatDate = (dateValue?: string | Date) => {
    if (!dateValue) return "N/A"
    const date = new Date(dateValue)
    return isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.back()}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Customers
        </Button>
        <Badge variant="secondary" className="gap-1 px-3 py-1 text-xs">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          Customer Record
        </Badge>
      </div>

      <Card className="border-border/60 bg-card shadow-sm overflow-hidden">
        <div className="h-24 bg-linear-to-r from-primary/10 via-primary/5 to-transparent border-b" />
        <CardContent className="px-6 pb-6 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-12 mb-4">
            <Avatar className="h-20 w-20 border-4 border-background shadow-md">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {getInitials(customer.name)}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {customer.name || "Unnamed Customer"}
              </h2>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                {customer.email || "No email provided"}
              </p>
            </div>
          </div>

          <Separator className="my-6" />

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                Contact Details
              </h3>
              <div className="grid gap-3 rounded-lg border bg-muted/20 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    Phone Number
                  </span>
                  <span className="font-medium text-foreground">
                    {customer.contactNo || "N/A"}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    User ID (UID)
                  </span>
                  <span className="font-mono text-xs text-muted-foreground truncate max-w-45">
                    {customer.uid || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Shipping & Address
              </h3>
              <div className="grid gap-3 rounded-lg border bg-muted/20 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Building className="h-4 w-4 text-muted-foreground" />
                    Address
                  </span>
                  <div className="text-right font-medium text-foreground">
                    <p>{customer.address1 || "N/A"}</p>
                    {customer.address2 && (
                      <p className="text-xs text-muted-foreground">{customer.address2}</p>
                    )}
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">City & Postal Code</span>
                  <span className="font-medium text-foreground">
                    {customer.city ? `${customer.city}, ` : ""}{customer.postCode || ""}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Receipt className="h-4 w-4 text-primary" />
              Customer Orders ({orders.length})
            </h3>

            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center text-muted-foreground bg-muted/10">
                <Package className="h-8 w-8 text-muted-foreground/50 mb-2" />
                <p className="text-xs">No orders have been placed by this customer yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  const badgeStyle = statusBadgeColors[order.status] || "bg-slate-50 text-slate-700 border-slate-200";
                  const orderDate = order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "N/A";

                  return (
                    <div
                      key={order.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border bg-muted/10 gap-3 text-xs transition-all hover:border-primary/40"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono font-semibold text-foreground">
                            #{order.id.slice(0, 8)}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${badgeStyle}`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-muted-foreground flex items-center gap-1.5">
                          <Calendar className="h-3 w-3" />
                          <span>Placed on {orderDate} • {order.items.reduce((a, b) => a + b.quantity, 0)} item(s)</span>
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="font-bold text-foreground text-sm">
                          ₱{order.totalAmount.toLocaleString()}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {order.paymentMethod}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Separator className="my-6" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-muted-foreground bg-muted/10 rounded-lg p-3 border">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              <span>Created: <strong>{formatDate(customer.createdAt)}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              <span>Last Updated: <strong>{formatDate(customer.updatedAt)}</strong></span>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  )
}