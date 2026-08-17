"use client";

import * as React from "react";
import { useAuth } from "@/context/auth";
import { useRouter } from "next/navigation";
import { getCartWithProducts } from "../shop-cart/actions";
import { processCheckout, getUserInfo, validateCartStock } from "./actions";
import { toast } from "sonner";
import { Loader2, ArrowLeft, CheckCircle2, ShoppingBag, CreditCard, Banknote, AlertTriangle} from "lucide-react";
import Link from "next/link";
import { PaymentMethod } from "@/types/paymentMethod";
import { ShippingDetails } from "@/types/transaction";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  stockQty: number;
  image: string;
}

export default function CheckoutPage() {
  const auth = useAuth();
  const router = useRouter();

  const [items, setItems] = React.useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [createdOrderId, setCreatedOrderId] = React.useState("");
  const [stockWarning, setStockWarning] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState<ShippingDetails>({
    name: "",
    contactNo: "",
    address1: "",
    address2: "",
    city: "",
    postCode: "",
    notes: "",
  });

  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("Cash on Delivery");

  const loadData = React.useCallback(async () => {
    setIsLoading(true);
    setStockWarning(null);

    try {
      const user = auth?.currentUser;
      if (!user) {
        router.push("/login");
        return;
      }

      const token = await user.getIdToken(true);

      const cartRes = await getCartWithProducts(token);
      if (cartRes?.items) {
        setItems(cartRes.items);
      }

      try {
        const userRes = await getUserInfo(token);
        if (userRes?.success && userRes?.data) {
          const profile = userRes.data;
          setFormData((prev) => ({
            ...prev,
            name: profile.name || user.displayName || prev.name,
            contactNo: profile.contactNo || prev.contactNo,
            address1: profile.address1 || prev.address1,
            address2: profile.address2 || prev.address2,
            city: profile.city || prev.city,
            postCode: profile.postCode || prev.postCode,
          }));
        } else if (user.displayName || user.email) {
          setFormData((prev) => ({
            ...prev,
            name: prev.name || user.displayName || user.email?.split("@")[0] || "",
          }));
        }
      } catch (userErr) {
        console.warn("Could not load saved user profile:", userErr);
      }

      try {
        const stockRes = await validateCartStock(token);
        if (stockRes?.stockIssues && stockRes.stockIssues.length > 0) {
          const warningMsg = stockRes.stockIssues
            .map((issue) => `${issue.productName} (Requested: ${issue.requested}, Available: ${issue.available})`)
            .join("; ");
          
          setStockWarning(`Stock changed for: ${warningMsg}`);
          toast.warning("Some items in your cart exceed available stock. Please review before proceeding.");
        }
      } catch (stockErr) {
        console.warn("Could not pre-validate stock:", stockErr);
      }

    } catch (err) {
      console.error("Checkout load error:", err);
      toast.error("Failed to load checkout details. Please try refreshing.");
    } finally {
      setIsLoading(false);
    }
  }, [auth?.currentUser, router]);

  React.useEffect(() => {
    if (auth?.currentUser !== undefined) {
      loadData();
    }
  }, [auth?.currentUser, loadData]);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = subtotal > 0 ? 15.0 : 0;
  const totalAmount = subtotal + shippingFee;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.contactNo ||
      !formData.address1 ||
      !formData.city ||
      !formData.postCode
    ) {
      toast.error("Please fill in all required shipping fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await auth?.currentUser?.getIdToken(true);
      if (!token) {
        router.push("/login");
        return;
      }

      const res = await processCheckout(token, {
        shippingDetails: formData,
        paymentMethod,
      });

      if (res.error) {
        toast.error("Checkout Failed", { description: res.message });
        await loadData();
      } else if (res.success && res.orderId) {
        if (res.redirectUrl) {
          window.dispatchEvent(new Event("cart-updated"));
          window.location.href = res.redirectUrl;
        } else {
          setCreatedOrderId(res.orderId);
          setIsSuccess(true);
          window.dispatchEvent(new Event("cart-updated"));
        }
      }
    } catch (err) {
      toast.error("Failed to submit order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="container mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Order Placed Successfully!
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Thank you for your purchase. Your transaction ID is{" "}
          <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
            #{createdOrderId.slice(0, 8)}
          </span>
        </p>

        <div className="mt-8">
          <Link
            href="/catalog"
            className="inline-block w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white shadow hover:bg-slate-800 transition-colors dark:bg-slate-50 dark:text-slate-900"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-900">
          <ShoppingBag className="h-8 w-8 text-slate-400" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-slate-900 dark:text-slate-50">
          Your cart is empty
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/catalog"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-sky-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Catalog</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Link
        href="/shop-cart"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Shopping Cart</span>
      </Link>

      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        Checkout
      </h1>

      {stockWarning && (
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
          <div>
            <p className="font-semibold">Stock Warning</p>
            <p className="mt-0.5">{stockWarning}</p>
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmitOrder} className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 mb-4">
              Shipping Information
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Juan Dela Cruz"
                  className="mt-1 w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm focus:border-slate-900 focus:outline-none dark:border-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Contact Number *
                </label>
                <input
                  type="tel"
                  name="contactNo"
                  required
                  value={formData.contactNo}
                  onChange={handleInputChange}
                  placeholder="09123456789"
                  className="mt-1 w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm focus:border-slate-900 focus:outline-none dark:border-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Address Line 1 *
                  </label>
                  <input
                    type="text"
                    name="address1"
                    required
                    value={formData.address1}
                    onChange={handleInputChange}
                    placeholder="House/Unit No., Street"
                    className="mt-1 w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm focus:border-slate-900 focus:outline-none dark:border-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Address Line 2 (Optional)
                  </label>
                  <input
                    type="text"
                    name="address2"
                    value={formData.address2 || ""}
                    onChange={handleInputChange}
                    placeholder="Subdivision, Building"
                    className="mt-1 w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm focus:border-slate-900 focus:outline-none dark:border-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    City / Municipality *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="City Name"
                    className="mt-1 w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm focus:border-slate-900 focus:outline-none dark:border-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Postal Code *
                  </label>
                  <input
                    type="text"
                    name="postCode"
                    required
                    value={formData.postCode}
                    onChange={handleInputChange}
                    placeholder="1800"
                    className="mt-1 w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm focus:border-slate-900 focus:outline-none dark:border-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Notes / Landmarks (Optional)
                </label>
                <textarea
                  name="notes"
                  rows={2}
                  value={formData.notes || ""}
                  onChange={handleInputChange}
                  placeholder="Near the chapel, gate color..."
                  className="mt-1 w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm focus:border-slate-900 focus:outline-none dark:border-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 mb-4">
              Payment Method
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("Cash on Delivery")}
                className={`flex items-center justify-between rounded-lg border p-4 text-left transition-all ${
                  paymentMethod === "Cash on Delivery"
                    ? "border-slate-900 bg-slate-50 dark:border-slate-50 dark:bg-slate-900"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Banknote className="h-5 w-5 text-slate-700 dark:text-slate-300" />
                  <div>
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-50">
                      Cash on Delivery
                    </p>
                    <p className="text-[10px] text-slate-500">Pay upon receive</p>
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("GCash")}
                className={`flex items-center justify-between rounded-lg border p-4 text-left transition-all ${
                  paymentMethod === "GCash"
                    ? "border-slate-900 bg-slate-50 dark:border-slate-50 dark:bg-slate-900"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-50">
                      GCash
                    </p>
                    <p className="text-[10px] text-slate-500">E-wallet payment</p>
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("Maya")}
                className={`flex items-center justify-between rounded-lg border p-4 text-left transition-all ${
                  paymentMethod === "Maya"
                    ? "border-slate-900 bg-slate-50 dark:border-slate-50 dark:bg-slate-900"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                }`}
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-emerald-600" />
                  <div>
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-50">
                      Maya
                    </p>
                    <p className="text-[10px] text-slate-500">E-wallet payment</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-medium text-white shadow hover:bg-slate-800 disabled:opacity-50 transition-colors dark:bg-slate-50 dark:text-slate-900"
          >
            {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Checking Stock & Processing Order...</span>
            </>
            ) : (
              <span>Place Order ({paymentMethod})</span>
            )}
          </button>
        </form>
        
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 mb-4">
              Order Summary
            </h2>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 py-3 first:pt-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-12 w-12 rounded-lg border border-slate-200 object-cover dark:border-slate-800"
                  />
                  <div className="flex-1 text-xs">
                    <p className="font-medium text-slate-900 dark:text-slate-50">
                      {item.name}
                    </p>
                    <p className="text-slate-500">
                      Qty: {item.quantity} × ₱{item.price.toLocaleString()}
                    </p>
                    {item.stockQty !== Infinity && (
                      <p className="text-[10px] text-slate-400">
                        Available Stock: {item.stockQty}
                      </p>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-50">
                    ₱{(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4 space-y-2 text-xs dark:border-slate-800">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-medium text-slate-900 dark:text-slate-200">
                  ₱{subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Shipping Fee</span>
                <span className="font-medium text-slate-900 dark:text-slate-200">
                  ₱{shippingFee.toLocaleString()}
                </span>
              </div>
              <div className="border-t border-slate-100 pt-2 flex justify-between text-sm font-semibold text-slate-900 dark:text-slate-50 dark:border-slate-800">
                <span>Total Amount</span>
                <span>₱{totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}