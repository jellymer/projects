import { StockStatus } from "@/types/stockStatus";
import { Badge } from "../../ui/badge";

const categoryLabel = {
    "Unset" : "Unset",
    "Good": "Good",
    "Critical": "Critical",
    "Out-of-Stock": "Out-of-Stock",
    "Low": "Low",
};

const variant: {[key: string]: "success" | "warning" | "destructive" | "outline" | "low" } = {
    "Unset" : "warning",
    "Good": "success",
    "Critical": "destructive",
    "Out-of-Stock": "outline",
    "Low": "low",
}

export default function ProductStockStatusBadge({
    stockStatus,
    className,
}:{
    stockStatus: StockStatus
    className?:string;
}){
    const label = categoryLabel[stockStatus];
    return <Badge variant={variant[stockStatus]} className={className}>{label}</Badge>
}