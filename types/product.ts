import { ProductStatus } from "./productStatus";
import { ProductCategory } from "./productCategory";
import { StockStatus } from "./stockStatus";

export type Product ={
    id: string;
    productName: string;
    productCategory: ProductCategory;
    price: number;
    stockQty: number;
    description: string;
    safetyStock: number;
    estimatedTarget: number;
    criticalLevel: number;
    productStatus: ProductStatus;
    stockStatus: StockStatus;
    leadTime: number;
    images?: string[];
};

export type ProductStock = {
    id: string;
    productName: string;
    stockQty: number;
    safetyStock: number;
    estimatedTarget: number;
    criticalLevel: number;
    productStatus: ProductStatus;
    stockStatus: StockStatus;
    leadTime: number;
}