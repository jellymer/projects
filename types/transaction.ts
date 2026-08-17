import { OrderStatus } from "./orderStatus";
import { PaymentMethod } from "./paymentMethod";
import { PaymentStatus } from "./paymentStatus";
import { ProductCategory } from "./productCategory";
import { UserInfo } from "./userInfo";

export type TransactionItem = {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  image?: string;
  category?: ProductCategory;
};

export type ShippingDetails = Pick<UserInfo, "name" | "contactNo" | "address1" | "address2" | "city" | "postCode"> & {
  notes?: string;
};

export type Transaction = {
  id: string;
  userId: string;
  userEmail: string;
  customerInfo: ShippingDetails;
  items: TransactionItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  cancellationRequested?: boolean;
  returnRequested?: boolean;
  returnReason?: string;
  returnImageUrl?: string;
  createdAt: Date | string;
  updatedAt?: Date | string;
};