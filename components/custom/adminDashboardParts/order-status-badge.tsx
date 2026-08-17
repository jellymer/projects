import { Badge } from "@/components/ui/badge";

type OrderStatus = "Pending" | "Processing" | "Delivered" | "Completed" | "Cancelled" | "Returned" | string;

const statusLabel: Record<string, string> = {
    Pending: "Pending",
    Processing: "Processing",
    Delivered: "Delivered",
    Completed: "Completed",
    Cancelled: "Cancelled",
    Returned: "Returned",
};

const variantMap: Record<string, "default" | "secondary" | "destructive" | "outline" | "success"> = {
    Pending: "secondary",
    Processing: "default",
    Delivered: "outline",
    Completed: "success",
    Cancelled: "destructive",
    Returned: "destructive",
};

export default function OrderStatusBadge({
    status,
    className,
}: {
    status: OrderStatus;
    className?: string;
}) {
    const normalizedStatus = status || "Pending";
    const label = statusLabel[normalizedStatus] || normalizedStatus;
    const badgeVariant = variantMap[normalizedStatus] || "secondary";

    return (
        <Badge variant={badgeVariant} className={className}>
            {label}
        </Badge>
    );
}