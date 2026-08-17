"use client"

import {User, Mail, Phone, MapPin, Calendar, Building, ShieldCheck,} from "lucide-react"
import {Dialog, DialogContent, DialogTitle, DialogDescription,} from "@/components/ui/dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { UserInfo } from "@/types/userInfo"

interface CustomerDetailsModalProps {
  customer: UserInfo | null
  isOpen: boolean
  onClose: () => void
}

export default function CustomerDetailsModal({
  customer,
  isOpen,
  onClose,
}: CustomerDetailsModalProps) {
  if (!customer) return null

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
    return isNaN(date.getTime())
      ? "N/A"
      : date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl overflow-hidden p-0 gap-0">
        <div className="h-20 bg-linear-to-r from-primary/10 via-primary/5 to-transparent border-b p-6 flex justify-between items-start">
          <Badge variant="secondary" className="gap-1 px-2.5 py-1 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Customer Record
          </Badge>
        </div>

        <div className="p-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-10 mb-4">
            <Avatar className="h-16 w-16 border-4 border-background shadow-md">
              <AvatarFallback className="bg-primary text-primary-foreground text-lg font-bold">
                {getInitials(customer.name)}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-0.5">
              <DialogTitle className="text-xl font-bold tracking-tight">
                {customer.name || "Unnamed Customer"}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-1.5 text-xs">
                <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                {customer.email || "No email provided"}
              </DialogDescription>
            </div>
          </div>

          <Separator className="my-5" />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-primary" />
                Contact Info
              </h3>
              <div className="rounded-lg border bg-muted/20 p-3.5 text-sm">
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    Phone Number
                  </span>
                  <span className="font-semibold text-sm text-foreground pl-5">
                    {customer.contactNo || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                Shipping & Address
              </h3>
              <div className="grid gap-2.5 rounded-lg border bg-muted/20 p-3.5 text-sm">
                <div className="flex justify-between items-start text-xs">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <Building className="h-3.5 w-3.5" />
                    Address
                  </span>
                  <div className="text-right font-medium">
                    <p>{customer.address1 || "N/A"}</p>
                    {customer.address2 && (
                      <p className="text-[11px] text-muted-foreground">
                        {customer.address2}
                      </p>
                    )}
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">City & Postal Code</span>
                  <span className="font-medium">
                    {customer.city ? `${customer.city}, ` : ""}
                    {customer.postCode || ""}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-5" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-muted-foreground bg-muted/10 rounded-lg p-3 border">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              <span>
                Created: <strong>{formatDate(customer.createdAt)}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              <span>
                Updated: <strong>{formatDate(customer.updatedAt)}</strong>
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}