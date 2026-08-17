"use client"

import Link from "next/link"
import * as React from "react"
import { NumberField } from "@base-ui/react"
import { Separator } from "@base-ui/react"
import { 
  Trash2, 
  Minus, 
  Plus, 
  ShoppingBag, 
  ArrowRight, 
  ArrowLeft,
  Loader2
} from "lucide-react"
import { useAuth } from "@/context/auth"
import { addToCart, decrementFromCart, removeFromCart } from "../catalog/actions"
import { getCartWithProducts, clearCart } from "./actions"
import { useRouter } from "next/navigation"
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

export default function CartPage() {
  const auth = useAuth()
  const router = useRouter()
  
  const [items, setItems] = React.useState<CartItemUI[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isClearing, setIsClearing] = React.useState(false)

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
      toast.error("Failed to load shopping cart")
    } finally {
      if (showLoading) setIsLoading(false)
    }
  }, [auth?.currentUser])

  React.useEffect(() => {
    if (auth?.currentUser !== undefined) {
      fetchCart(true)
    }
  }, [auth?.currentUser, fetchCart])

  React.useEffect(() => {
    const handleCartUpdate = () => {
      fetchCart(false)
    }

    window.addEventListener("cart-updated", handleCartUpdate)
    return () => window.removeEventListener("cart-updated", handleCartUpdate)
  }, [fetchCart])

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

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal > 0 ? 15.00 : 0
  const total = subtotal + shipping

  const hasStockIssues = items.some((item) => item.isOutOfStock || item.exceedsStock);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Link
        href="/catalog"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Continue Shopping</span>
      </Link>

      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <ShoppingBag className="h-7 w-7 text-slate-900 dark:text-slate-50" />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Shopping Cart
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearCart}
            disabled={isClearing}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
          >
            {isClearing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="rounded-full bg-slate-100 p-4 dark:bg-slate-900">
            <ShoppingBag className="h-10 w-10 text-slate-400" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-50">Your cart is empty</h2>
          <p className="mt-1 text-sm text-slate-500">Looks like you haven't added any products to your cart yet.</p>
          <Link
            href="/catalog"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow hover:bg-slate-800 transition-colors dark:bg-slate-50 dark:text-slate-900"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => {
                  const isInvalid = item.isOutOfStock || item.exceedsStock;

                  return (
                    <div 
                      key={item.id} 
                      className={cn(
                        "flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 first:pt-0 last:pb-0 transition-all",
                        isInvalid && "bg-rose-50/50 p-3 rounded-lg border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/50"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.src = NO_IMAGE_FALLBACK
                          }}
                          className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover p-1 dark:border-slate-800 dark:bg-slate-900"
                        />
                        <div className="space-y-1">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                            {item.name}
                          </h3>
                          <p className="text-xs text-slate-500">
                            ₱{item.price.toLocaleString()} each
                          </p>
                          
                          {item.isOutOfStock ? (
                            <span className="inline-block text-[11px] font-bold text-rose-600 bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400 px-2 py-0.5 rounded">
                              Out of Stock
                            </span>
                          ) : item.exceedsStock ? (
                            <span className="inline-block text-[11px] font-bold text-amber-600 bg-amber-100 dark:bg-amber-950/60 dark:text-amber-400 px-2 py-0.5 rounded">
                              Only {item.stockQty} left
                            </span>
                          ) : (
                            <p className="text-[11px] text-slate-400">
                              Available Stock: {item.stockQty}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6">
                        <NumberField.Root
                          value={item.quantity}
                          onValueChange={(val) => {
                            if (val !== null && val !== item.quantity) {
                              handleUpdateQuantity(item.id, val, item.quantity, item.stockQty)
                            }
                          }}
                          min={1}
                          max={item.stockQty !== Infinity ? item.stockQty : undefined}
                          className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900"
                        >
                          <NumberField.Decrement 
                            disabled={isClearing}
                            className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-900 transition-colors dark:hover:bg-slate-800 dark:hover:text-slate-50 disabled:opacity-50"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </NumberField.Decrement>
                          <NumberField.Input className="w-10 text-center text-xs font-semibold bg-transparent text-slate-900 focus:outline-none dark:text-slate-50" />
                          <NumberField.Increment 
                            disabled={isClearing || item.quantity >= item.stockQty}
                            className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-900 transition-colors dark:hover:bg-slate-800 dark:hover:text-slate-50 disabled:opacity-50"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </NumberField.Increment>
                        </NumberField.Root>

                        <div className="text-right min-w-20">
                          <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                            ₱{(item.price * item.quantity).toLocaleString()}
                          </span>
                        </div>

                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={isClearing}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors disabled:opacity-50 dark:hover:bg-rose-950/40"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 mb-4">
                Order Summary
              </h2>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-900 dark:text-slate-200">
                    ₱{subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Estimated Shipping</span>
                  <span className="font-medium text-slate-900 dark:text-slate-200">
                    ₱{shipping.toLocaleString()}
                  </span>
                </div>

                <Separator className="my-3 h-px bg-slate-200 dark:bg-slate-800" />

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
                  "mt-6 flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-medium shadow transition-all",
                  hasStockIssues 
                    ? "bg-slate-300 text-slate-500 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500" 
                    : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200"
                )}
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}