"use client";

import * as React from "react";
import ProductStockForm from "@/components/custom/adminDashboardParts/product-stock-form";
import { auth } from "@/firebase/client";
import { ProductStock } from "@/types/product";
import { productStockDataSchema } from "@/validation/productSchema";
import { Save, Sparkles, Loader2 } from "lucide-react";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateProductStockStatus, getSuggestedStockThresholds } from "./actions";
import { StockStatus } from "@/types/stockStatus";
import { Button } from "@/components/ui/button";

type Props = ProductStock;

export default function EditProductStocksForm({
  id,
  productName,
  stockQty,
  estimatedTarget,
  safetyStock,
  criticalLevel,
  leadTime,
  productStatus,
  stockStatus,
}: Props) {
  const router = useRouter();
  const [isCalculating, setIsCalculating] = React.useState(false);

  const handleAutoCalculate = async () => {
    setIsCalculating(true);
    try {
      const res = await getSuggestedStockThresholds(id, leadTime || 3);
      if (res.success) {
        toast.success(
          `Smart Suggestion: Critical Level -> ${res.suggestedCriticalLevel} | Safety Stock -> ${res.suggestedSafetyStock} (${res.soldLast30Days} units sold in past 30 days)`
        );
      } else {
        toast.error("Could not calculate suggestions");
      }
    } catch (err) {
      toast.error("Calculation failed");
    } finally {
      setIsCalculating(false);
    }
  };

  const handleSubmit = async (data: z.infer<typeof productStockDataSchema>) => {
    const token = await auth?.currentUser?.getIdToken();

    if (!token) {
      toast.error("Authentication required");
      return;
    }

    const { ...rest } = data;

    const response = await updateProductStockStatus(
      {
        ...rest,
        id,
        stockStatus: rest.stockStatus as StockStatus,
      },
      token
    );

    if (response?.error) {
      toast.error("Error!", {
        description: response.message,
      });
      return;
    }

    toast.success("Success!", {
      description: "Inventory stock levels updated successfully",
    });

    router.push("/admin-dashboard/inventory");
  };

  return (
    <div className="space-y-6">
      {/* Optional Smart Threshold Assistant Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
        <div>
          <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Smart Threshold Assistant</span>
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Optionally check sales-driven recommendations based on the past 30 days.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAutoCalculate}
          disabled={isCalculating}
          className="h-8 text-xs shrink-0"
        >
          {isCalculating ? (
            <>
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              <span>Analyzing Sales...</span>
            </>
          ) : (
            <>
              <Sparkles className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
              <span>Suggest Thresholds</span>
            </>
          )}
        </Button>
      </div>

      <ProductStockForm
        handleSubmit={handleSubmit}
        submitButtonLabel={
          <>
            <Save className="h-4 w-4" />
            <span>Save Stock Adjustments</span>
          </>
        }
        defaultValues={{
          productName,
          stockQty,
          estimatedTarget,
          safetyStock,
          leadTime,
          criticalLevel,
          productStatus,
          stockStatus,
        }}
      />
    </div>
  );
}