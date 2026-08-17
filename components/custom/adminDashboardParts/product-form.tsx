"use client";

import { Controller, useForm } from "react-hook-form";
import { productSchema } from "@/validation/productSchema";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldSet, FieldLabel, FieldError } from "../../ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "../../ui/input";
import { Textarea } from "../../ui/textarea";
import React from "react";
import MultiImageUploader, { ImageUpload } from "./multi-image-uploader";
import { Package, DollarSign, Clock, Layers, FileText, Image as ImageIcon, Tag, CheckCircle2 } from "lucide-react";

type Props = {
  submitButtonLabel: React.ReactNode;
  handleSubmit: (data: z.infer<typeof productSchema>) => void;
  defaultValues?: z.infer<typeof productSchema>;
};

const itemsCategory = [
  { label: "Cleaning Agent", value: "Cleaning-Agent" },
  { label: "Detergent", value: "Detergent" },
  { label: "Liquid Soap", value: "Liquid-Soap" },
  { label: "Soap Bar", value: "Soap-Bar" },
  { label: "Car Care", value: "Car-Care" },
];

const itemsStatus = [
  { label: "Inactive", value: "Inactive" },
  { label: "Active", value: "Active" },
];

export default function ProductForm({
  handleSubmit,
  submitButtonLabel,
  defaultValues,
}: Props) {
  const combinedDefaultValues: z.infer<typeof productSchema> = {
    ...{
      productName: "",
      productCategory: "Cleaning-Agent",
      price: 0.0,
      stockQty: 0,
      description: "",
      safetyStock: 0,
      estimatedTarget: 0,
      criticalLevel: 0,
      leadTime: 0,
      stockStatus: "Unset",
      images: [],
      productStatus: "Inactive",
    },
    ...defaultValues,
  };

  const form = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: combinedDefaultValues,
  });

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <FieldSet disabled={form.formState.isSubmitting} className="space-y-6">
        
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <Package className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Basic Product Information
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
                    placeholder="e.g. Multi-Purpose Liquid Detergent 1L"
                    aria-invalid={fieldState.invalid ? "true" : "false"}
                    className="h-9 text-xs rounded-lg border-slate-200 dark:border-slate-800 focus:border-slate-900 dark:focus:border-slate-50"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="productCategory"
              control={form.control}
              render={({ field: { onChange, onBlur, ...field }, fieldState }) => (
                <Field className="space-y-1" data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="productCategory" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Category
                  </FieldLabel>
                  <Select {...field} onValueChange={onChange}>
                    <SelectTrigger onBlur={onBlur} className="h-9 text-xs rounded-lg border-slate-200 dark:border-slate-800">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {itemsCategory.map((item) => (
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <Controller
              name="price"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className="space-y-1">
                  <FieldLabel htmlFor="price" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Price (₱)
                  </FieldLabel>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-semibold">₱</span>
                    <Input
                      {...field}
                      id="price"
                      placeholder="0.00"
                      type="number"
                      step="0.01"
                      onChange={(e) => {
                        const val = e.target.value;
                        field.onChange(val === "" ? "" : Number(val));
                      }}
                      className="h-9 pl-7 text-xs rounded-lg border-slate-200 dark:border-slate-800 focus:border-slate-900 dark:focus:border-slate-50 font-mono"
                    />
                  </div>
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
                    Initial Stock Quantity
                  </FieldLabel>
                  <Input
                    {...field}
                    id="stockQty"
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
                  <FieldLabel htmlFor="leadTime" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Lead Time (Days)
                  </FieldLabel>
                  <Input
                    {...field}
                    id="leadTime"
                    placeholder="e.g. 5"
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
            <FileText className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Description & Media
            </h2>
          </div>

          <div className="space-y-4">
            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field className="space-y-1">
                  <FieldLabel htmlFor="description" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Product Description
                  </FieldLabel>
                  <Textarea
                    {...field}
                    rows={4}
                    id="description"
                    placeholder="Provide a detailed description of the product, benefits, and specifications..."
                    aria-invalid={fieldState.invalid ? "true" : "false"}
                    className="text-xs rounded-lg border-slate-200 dark:border-slate-800 focus:border-slate-900 dark:focus:border-slate-50 resize-y"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="images"
              control={form.control}
              render={({ field }) => (
                <Field className="space-y-1">
                  <FieldLabel className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ImageIcon className="h-3.5 w-3.5 text-slate-400" />
                    Product Gallery Images
                  </FieldLabel>
                  <MultiImageUploader
                    onImagesChange={(images: ImageUpload[]) => {
                      form.setValue("images", images);
                    }}
                    images={field.value}
                    urlFormatter={(image) => {
                      if (image.file) {
                        return image.url;
                      }
                      if (image.url.startsWith("http://") || image.url.startsWith("https://")) {
                        return image.url;
                      }
                      return `https://firebasestorage.googleapis.com/v0/b/fire-homes-course.appspot.com/o/${encodeURIComponent(
                        image.url
                      )}?alt=media`;
                    }}
                  />
                </Field>
              )}
            />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <Tag className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Publishing Settings
            </h2>
          </div>

          <div className="w-full md:w-1/2">
            <Controller
              name="productStatus"
              control={form.control}
              render={({ field: { onChange, onBlur, ...field }, fieldState }) => (
                <Field className="space-y-1" data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="productStatus" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Visibility Status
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
          name="criticalLevel"
          control={form.control}
          render={({ field }) => <input type="hidden" {...field} value={0} />}
        />
        <Controller
          name="estimatedTarget"
          control={form.control}
          render={({ field }) => <input type="hidden" {...field} value={0} />}
        />
        <Controller
          name="safetyStock"
          control={form.control}
          render={({ field }) => <input type="hidden" {...field} value={0} />}
        />
      </FieldSet>
    </form>
  );
}