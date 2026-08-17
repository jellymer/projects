import { ProductCategory } from "@/types/productCategory";
import { Badge } from "../../ui/badge";

const categoryLabel = {
    "Cleaning-Agent": "Cleaning Agent",
    "Detergent": "Detergent",
    "Liquid-Soap": "Liquid Soap",
    "Soap-Bar": "Soap Bar",
    "Car-Care": "Car Care",
};

const variant: {[key: string]: "cleaningAgent" | "detergent" | "liquid" | "bar" | "carCare"} = {
    "Cleaning Agent": "cleaningAgent",
    "Detergent": "detergent",
    "Liquid Soap": "liquid",
    "Soap Bar": "bar",
    "Car Care": "carCare",
}

export default function ProductCategoryBadge({
    productCategory,
    className,
}:{
    productCategory: ProductCategory
    className?:string;
}){
    const label = categoryLabel[productCategory];
    return <Badge variant={variant[productCategory]} className={className}>{label}</Badge>
}