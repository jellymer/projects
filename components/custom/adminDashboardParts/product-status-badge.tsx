import { ProductStatus } from "@/types/productStatus";
import { Badge } from "@/components/ui/badge";

const categoryLabel: Record<ProductStatus, string> = {
  Active: "Active",
  Inactive: "Inactive",
  Archived: "Archived",
};

const variantMap: Record<ProductStatus, "default" | "secondary" | "destructive" | "outline"> = {
  Active: "default",
  Inactive: "secondary",
  Archived: "destructive",
};

export default function ProductStatusBadge({
  productStatus,
  className,
}: {
  productStatus: ProductStatus;
  className?: string;
}) {
  const label = categoryLabel[productStatus] || productStatus;
  const variant = variantMap[productStatus] || "secondary";

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}