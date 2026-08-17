"use client"

import Link from "next/link"
import * as React from "react"
import { NumberField } from "@base-ui/react"
import { Dialog } from "@base-ui/react"
import { ScrollArea } from "@base-ui/react"
import { Separator } from "@base-ui/react"
import { Trash2, Minus, Plus, ShoppingBag, X, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/context/auth"
import { addToCart, decrementFromCart, removeFromCart } from "../catalog/actions"
import { getCartWithProducts, clearCart } from "./actions"
import { useRouter, usePathname} from "next/navigation"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const NO_IMAGE_FALLBACK = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="%2394a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`;

interface CartItemUI {
  id: string
  name: string
  price: number
  quantity: number
  stockQty: number
  image: string
  isOutOfStock: boolean
  exceedsStock: boolean
}

export function ShoppingCartDrawer() {
  const auth = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  
  const [items, setItems] = React.useState<CartItemUI[]>([])
  const [isOpen, setIsOpen] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [isClearing, setIsClearing] = React.useState(false)
  const [isBadgePopping, setIsBadgePopping] = React.useState(false)

  React.useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const totalItemCount = items.reduce((acc, item) => acc + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal > 0 ? 15.00 : 0
  const total = subtotal + shipping

  const hasStockIssues = items.some((item) => item.isOutOfStock || item.exceedsStock);

  const triggerBadgePop = React.useCallback(() => {
    setIsBadgePopping(true)
    const timer = setTimeout(() => setIsBadgePopping(false), 300)
    return () => clearTimeout(timer)
  }, [])

  const fetchCart = React.useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true)
    try {
      const token = await auth?.currentUser?.getIdToken()
      if (!token) {
        setItems([])
        if (showLoading) setIsLoading(false)
        return
      }

      const res = await getCartWithProducts(token)
      if (res.items) {
        setItems(res.items)
      }
    } catch (err) {
      console.error("Failed to load cart:", err)
    } finally {
      if (showLoading) setIsLoading(false)
    }
  }, [auth?.currentUser])

  React.useEffect(() => {
    fetchCart(items.length === 0)
  }, [isOpen, fetchCart])

  React.useEffect(() => {
    const handleCartUpdate = () => {
      triggerBadgePop()
      fetchCart(false)
    }

    window.addEventListener("cart-updated", handleCartUpdate)
    return () => window.removeEventListener("cart-updated", handleCartUpdate)
  }, [fetchCart, triggerBadgePop])

  const handleUpdateQuantity = async (
    id: string, 
    targetQuantity: number, 
    currentQuantity: number,
    stockQty: number
  ) => {
    if (targetQuantity > currentQuantity && targetQuantity > stockQty) {
      toast.error(`Cannot exceed stock limit (${stockQty} available)`)
      return
    }

    const previousItems = [...items]

    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            return { ...item, quantity: targetQuantity }
          }
          return item
        })
        .filter((item) => item.quantity > 0)
    )

    triggerBadgePop()

    try {
      const token = await auth?.currentUser?.getIdToken()
      if (!token) {
        setItems(previousItems)
        router.push("/login")
        return
      }

      let res
      if (targetQuantity > currentQuantity) {
        res = await addToCart(id, token)
      } else if (targetQuantity < currentQuantity) {
        res = await decrementFromCart(id, token)
      }

      if (res?.error) {
        toast.error(res.message)
        setItems(previousItems)
      } else {
        window.dispatchEvent(new Event("cart-updated"))
        router.refresh()
      }
    } catch (error) {
      toast.error("Failed to update cart quantity")
      setItems(previousItems)
    }
  }

  const handleRemoveItem = async (id: string) => {
    const previousItems = [...items]

    setItems((prev) => prev.filter((item) => item.id !== id))
    triggerBadgePop()

    try {
      const token = await auth?.currentUser?.getIdToken()
      if (!token) {
        setItems(previousItems)
        router.push("/login")
        return
      }

      const res = await removeFromCart(id, token)
      if (res?.error) {
        toast.error(res.message)
        setItems(previousItems)
      } else {
        toast.success("Item removed from cart")
        window.dispatchEvent(new Event("cart-updated"))
        router.refresh()
      }
    } catch (error) {
      toast.error("Failed to remove item")
      setItems(previousItems)
    }
  }

  const handleClearCart = async () => {
    if (items.length === 0) return

    const previousItems = [...items]
    setIsClearing(true)
    setItems([])
    triggerBadgePop()

    try {
      const token = await auth?.currentUser?.getIdToken()
      if (!token) {
        setItems(previousItems)
        router.push("/login")
        return
      }

      const res = await clearCart(token)
      if (res?.error) {
        toast.error(res.message)
        setItems(previousItems)
      } else {
        toast.success("Cart cleared")
        window.dispatchEvent(new Event("cart-updated"))
        router.refresh()
      }
    } catch (error) {
      toast.error("Failed to clear cart")
      setItems(previousItems)
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => setIsOpen(open)}>
      <Dialog.Trigger className="relative inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-50 dark:hover:bg-slate-900">
        <ShoppingBag className="h-4 w-4" />
        <span>Cart</span>
        {totalItemCount > 0 && (
          <span 
            className={cn(
              "ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[11px] font-medium text-white transition-transform dark:bg-slate-50 dark:text-slate-900",
              isBadgePopping && "animate-badge-pop bg-pink-600 text-white dark:bg-pink-500"
            )}
          >
            {totalItemCount}
          </span>
        )}
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-slate-200 transition-transform duration-300 ease-in-out data-ending-style:translate-x-full data-starting-style:translate-x-full dark:bg-slate-950 dark:border-slate-800">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-slate-900 dark:text-slate-50" />
              <Dialog.Title className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                Your Shopping Cart
              </Dialog.Title>
            </div>
            
            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearCart}
                  disabled={isClearing || isLoading}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2 py-1 rounded transition-colors disabled:opacity-50"
                  aria-label="Clear all items from cart"
                >
                  {isClearing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  <span>Clear All</span>
                </button>
              )}

              <Dialog.Close className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 dark:hover:bg-slate-800 dark:hover:text-slate-200">
                <X className="h-5 w-5" />
                <span className="sr-only">Close cart</span>
              </Dialog.Close>
            </div>
          </div>

          {/* Cart Items List */}
          {isLoading ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <div className="rounded-full bg-slate-100 p-4 dark:bg-slate-900">
                <ShoppingBag className="h-8 w-8 text-slate-400" />
              </div>
              <p className="mt-4 text-base font-medium text-slate-900 dark:text-slate-50">Your cart is empty</p>
              <p className="mt-1 text-sm text-slate-500">Looks like you haven't added anything yet.</p>
            </div>
          ) : (
            <ScrollArea.Root className="flex-1 overflow-hidden">
              <ScrollArea.Viewport className="h-full px-6 py-4">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((item) => {
                    const isInvalid = item.isOutOfStock || item.exceedsStock;

                    return (
                      <div 
                        key={item.id} 
                        className={cn(
                          "flex gap-4 py-4 first:pt-0 last:pb-0 transition-all",
                          isInvalid && "bg-rose-50/50 p-2.5 rounded-lg border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/50"
                        )}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.src = NO_IMAGE_FALLBACK;
                          }}
                          className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover p-1 dark:border-slate-800 dark:bg-slate-900"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-medium text-slate-900 dark:text-slate-50">
                                {item.name}
                              </h4>
                              
                              {item.isOutOfStock ? (
                                <span className="inline-block mt-1 text-[11px] font-bold text-rose-600 bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400 px-2 py-0.5 rounded">
                                  Out of Stock
                                </span>
                              ) : item.exceedsStock ? (
                                <span className="inline-block mt-1 text-[11px] font-bold text-amber-600 bg-amber-100 dark:bg-amber-950/60 dark:text-amber-400 px-2 py-0.5 rounded">
                                  Only {item.stockQty} left
                                </span>
                              ) : (
                                <p className="mt-0.5 text-[10px] text-slate-400">
                                  Stock left: {item.stockQty}
                                </p>
                              )}
                            </div>
                            
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              disabled={isClearing}
                              className="text-slate-400 hover:text-red-500 transition-colors h-fit p-1 disabled:opacity-50"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                              ₱{(item.price * item.quantity).toLocaleString()}
                            </span>

                            <NumberField.Root
                              value={item.quantity}
                              onValueChange={(val) => {
                                if (val !== null && val !== item.quantity) {
                                  handleUpdateQuantity(item.id, val, item.quantity, item.stockQty)
                                }
                              }}
                              min={1}
                              max={item.stockQty !== Infinity ? item.stockQty : undefined}
                              className="flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-900"
                            >
                              <NumberField.Decrement 
                                disabled={isClearing}
                                className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-900 transition-colors dark:hover:bg-slate-800 dark:hover:text-slate-50 disabled:opacity-50"
                              >
                                <Minus className="h-3 w-3" />
                              </NumberField.Decrement>
                              <NumberField.Input className="w-8 text-center text-xs font-medium bg-transparent text-slate-900 focus:outline-none dark:text-slate-50" />
                              <NumberField.Increment 
                                disabled={isClearing || item.quantity >= item.stockQty}
                                className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-900 transition-colors dark:hover:bg-slate-800 dark:hover:text-slate-50 disabled:opacity-50"
                              >
                                <Plus className="h-3 w-3" />
                              </NumberField.Increment>
                            </NumberField.Root>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea.Viewport>
              <ScrollArea.Scrollbar className="flex w-1.5 touch-none select-none bg-slate-100 p-0.5 dark:bg-slate-900">
                <ScrollArea.Thumb className="relative flex-1 rounded-full bg-slate-300 dark:bg-slate-700" />
              </ScrollArea.Scrollbar>
            </ScrollArea.Root>
          )}

          {/* Footer */}
          {items.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/50 p-6 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="text-slate-900 font-medium dark:text-slate-200">₱{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Estimated Shipping</span>
                  <span className="text-slate-900 font-medium dark:text-slate-200">₱{shipping.toLocaleString()}</span>
                </div>
                <Separator className="my-2 h-px bg-slate-200 dark:bg-slate-800" />
                <div className="flex justify-between text-sm font-semibold text-slate-900 dark:text-slate-50">
                  <span>Total</span>
                  <span>₱{total.toLocaleString()}</span>
                </div>
              </div>

              {hasStockIssues && (
                <p className="mt-3 text-[11px] font-medium text-rose-600 text-center">
                  Please resolve stock issues before checkout.
                </p>
              )}

              <Link
                href={hasStockIssues ? "#" : "/checkout"}
                onClick={(e) => {
                  if (hasStockIssues) {
                    e.preventDefault();
                    toast.error("Some items in your cart exceed available stock.");
                  }
                }}
                className={cn(
                  "mt-3 flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium shadow transition-all",
                  hasStockIssues 
                    ? "bg-slate-300 text-slate-500 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500" 
                    : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200"
                )}
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}