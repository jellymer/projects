import {z} from "zod";

export const productDataSchema = z.object({
    productName: z.string().min(1,"Product name must be at least 1 character"),
    productCategory: z.enum(["Cleaning-Agent", "Detergent", "Liquid-Soap", "Soap-Bar", "Car-Care"]),
    price: z.coerce.number<string | number>().positive("Price must be greater than zero"),
    stockQty: z.coerce.number<string | number>().min(10, "Initial stocks must be at least greater than 10"),
    description: z.string().min(10, "Description must contain at least 10 characters"),
    productStatus: z.enum(["Active", "Inactive", "Archived"]),
    leadTime: z.coerce.number<string | number>().min(1, "Lead time must be at least 1 day"),
    criticalLevel: z.coerce.number<string | number>().min(0, ""),
    estimatedTarget: z.coerce.number<string | number>().min(0, ""),
    safetyStock: z.coerce.number<string | number>().min(0, ""),
    stockStatus: z.enum(["Unset", "Good", "Critical", "Out-of-Stock", "Low"]),
});

export const productStockDataSchema = z.object({
    productName: z.string().min(1,""),
    stockQty: z.coerce.number<string | number>().min(0, "Stock Quantity must is now bellow 0"),
    leadTime: z.coerce.number<string | number>().min(1, "Lead time must be at least 1 day"),
    safetyStock: z.coerce.number<string | number>().min(1, "Safety Level must be at least 1"),
    estimatedTarget: z.coerce.number<string | number>().min(1, "Target Level must be at least 1"),
    criticalLevel: z.coerce.number<string | number>().positive("Critical Level should be at least greater than 0"),
    stockStatus: z.enum(["Unset", "Good", "Critical", "Out-of-Stock", "Low"]),
    productStatus: z.enum(["Active", "Inactive", "Archived"]),
});

export const productImagesSchema = z.object({
    images: z.array(z.object({
        id: z.string(),
        url: z.string(),
        file: z.instanceof(File).optional(),
    })).optional(),
});

export const productSchema = productDataSchema.and(productImagesSchema);