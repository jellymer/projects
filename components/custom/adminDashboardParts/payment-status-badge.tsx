import { Badge } from "@/components/ui/badge";
import { PaymentStatus } from "@/types/paymentStatus";

const statusLabel: Record<string, string> = {
    Paid: "Paid",
    Pending: "Pending",
    Unpaid: "Unpaid",
    Refunded: "Refunded",
    Failed: "Failed",
};

const variantMap: Record<string, "success" | "warning" | "destructive" | "secondary"> = {
    Paid: "success",
    Pending: "warning",
    Unpaid: "secondary",
    Refunded: "destructive",
    Failed: "destructive",
};

export default function PaymentStatusBadge({
    status,
    className,
}: {
    status: PaymentStatus;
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