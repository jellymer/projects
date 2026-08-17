"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { productStockDataSchema } from "@/validation/productSchema";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldSet, FieldLabel, FieldError } from "../../ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "../../ui/input";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { Package, ShieldAlert, Sparkles, TrendingUp, Clock, Tag } from "lucide-react";

type Props = {
  submitButtonLabel: React.ReactNode;
  handleSubmit: (data: z.infer<typeof productStockDataSchema>) => void;
  defaultValues?: z.infer<typeof productStockDataSchema>;
};

const itemsStatus = [
  { label: "Inactive", value: "Inactive" },
  { label: "Active", value: "Active" },
];

export default function ProductStockForm({
  handleSubmit,
  submitButtonLabel,
  defaultValues,
}: Props) {
  const combinedDefaultValues: z.infer<typeof productStockDataSchema> = {
    ...{
      productName: "",
      stockQty: 0,
      safetyStock: 0,
      estimatedTarget: 0,
      criticalLevel: 0,
      leadTime: 0,
      stockStatus: "Unset",
      productStatus: "Inactive",
    },
    ...defaultValues,
  };

  const form = useForm({
    resolver: zodResolver(productStockDataSchema),
    defaultValues: combinedDefaultValues,
  });

  const estimatedTarget = useWatch({ control: form.control, name: "estimatedTarget" }) || 0;
  const leadTime = useWatch({ control: form.control, name: "leadTime" }) || 0;
  const safetyStock = useWatch({ control: form.control, name: "safetyStock" }) || 0;
  const suggestedCriticalLevel = Math.ceil(
    (Number(estimatedTarget) / 7) * Number(leadTime) + Number(safetyStock)
  );

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <FieldSet disabled={form.formState.isSubmitting} className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <Package className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Stock Levels & Thresholds
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="productName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className="space-y-1">
                  <FieldLabel htmlFor="productName" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Product Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="productName"
                    disabled={true}
                    className="h-9 text-xs rounded-lg border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 font-medium cursor-not-allowed"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="stockQty"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className="space-y-1">
                  <FieldLabel htmlFor="stockQty" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Current Stock Quantity
                  </FieldLabel>
                  <Input
                    {...field}
                    id="stockQty"
                    placeholder="Set stock count"
                    type="number"
                    onChange={(e) => {
                      const val = e.target.value;
                      field.onChange(val === "" ? "" : Number(val));
                    }}
                    className="h-9 text-xs rounded-lg border-slate-200 dark:border-slate-800 focus:border-slate-900 dark:focus:border-slate-50 font-mono font-semibold"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-900">
            <Controller
              name="criticalLevel"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className="space-y-2">
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor="criticalLevel" className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                      Critical Stock Level Threshold
                    </FieldLabel>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Suggested: <strong className="text-slate-900 dark:text-slate-50 font-mono">{suggestedCriticalLevel}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Input
                      {...field}
                      id="criticalLevel"
                      placeholder="Set Critical Level"
                      type="number"
                      onChange={(e) => {
                        const val = e.target.value;
                        field.onChange(val === "" ? "" : Number(val));
                      }}
                      className="h-9 text-xs rounded-lg border-slate-200 dark:border-slate-800 focus:border-slate-900 dark:focus:border-slate-50 font-mono"
                    />

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        form.setValue("criticalLevel", suggestedCriticalLevel, {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                      }}
                      className="h-9 px-3 text-xs font-semibold shrink-0 gap-1.5 border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                      <span>Use Suggested</span>
                    </Button>
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <TrendingUp className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Inventory Parameters
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Controller
              name="safetyStock"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className="space-y-1">
                  <FieldLabel htmlFor="safetyStock" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Safety Buffer Stock
                  </FieldLabel>
                  <Input
                    {...field}
                    id="safetyStock"
                    placeholder="0"
                    type="number"
                    onChange={(e) => {
                      const val = e.target.value;
                      field.onChange(val === "" ? "" : Number(val));
                    }}
                    className="h-9 text-xs rounded-lg border-slate-200 dark:border-slate-800 focus:border-slate-900 dark:focus:border-slate-50 font-mono"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="estimatedTarget"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className="space-y-1">
                  <FieldLabel htmlFor="estimatedTarget" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Est. Weekly Target Sales
                  </FieldLabel>
                  <Input
                    {...field}
                    id="estimatedTarget"
                    placeholder="0"
                    type="number"
                    onChange={(e) => {
                      const val = e.target.value;
                      field.onChange(val === "" ? "" : Number(val));
                    }}
                    className="h-9 text-xs rounded-lg border-slate-200 dark:border-slate-800 focus:border-slate-900 dark:focus:border-slate-50 font-mono"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="leadTime"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className="space-y-1">
                  <FieldLabel htmlFor="leadTime" className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-400" />
                    Lead Time (Days)
                  </FieldLabel>
                  <Input
                    {...field}
                    id="leadTime"
                    placeholder="0"
                    type="number"
                    onChange={(e) => {
                      const val = e.target.value;
                      field.onChange(val === "" ? "" : Number(val));
                    }}
                    className="h-9 text-xs rounded-lg border-slate-200 dark:border-slate-800 focus:border-slate-900 dark:focus:border-slate-50 font-mono"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <Tag className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Visibility Settings
            </h2>
          </div>

          <div className="w-full md:w-1/2">
            <Controller
              name="productStatus"
              control={form.control}
              render={({ field: { onChange, onBlur, ...field }, fieldState }) => (
                <Field className="space-y-1" data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="productStatus" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Product Visibility Status
                  </FieldLabel>
                  <Select {...field} onValueChange={onChange}>
                    <SelectTrigger onBlur={onBlur} className="h-9 text-xs rounded-lg border-slate-200 dark:border-slate-800">
                      <SelectValue placeholder="Select Visibility" />
                    </SelectTrigger>
                    <SelectContent>
                      {itemsStatus.map((item) => (
                        <SelectItem key={item.value} value={item.value} className="text-xs">
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 transition-colors disabled:opacity-50 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            {submitButtonLabel}
          </button>
        </div>

        <Controller
          name="stockStatus"
          control={form.control}
          render={({ field }) => <input type="hidden" {...field} />}
        />
      </FieldSet>
    </form>
  );
}