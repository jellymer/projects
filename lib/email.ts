import { Resend } from "resend";
import { OrderStatus } from "@/types/orderStatus";

const resend = new Resend(process.env.RESEND_API_KEY);

interface OrderEmailProps {
  toEmail: string;
  customerName: string;
  orderId: string;
  newStatus: OrderStatus;
  totalAmount: number;
}

const statusMessages: Record<OrderStatus, { title: string; body: string; color: string }> = {
  Pending: {
    title: "Order Received",
    body: "We have received your order and are currently verifying the details.",
    color: "#d97706",
  },
  "Awaiting Payment": {
    title: "Awaiting Online Payment",
    body: "Your order has been placed. Please complete your payment via PayMongo to begin processing.",
    color: "#7c3aed",
  },
  Processing: {
    title: "Order is Being Prepared",
    body: "Great news! Your order is currently being packed and prepared for fulfillment.",
    color: "#2563eb",
  },
  Delivered: {
    title: "Order Delivered",
    body: "Your order has been successfully delivered to your address.",
    color: "#16a34a",
  },
  Completed: {
    title: "Order Completed",
    body: "Your order has been marked as completed. Thank you for shopping with Ni-Q Cleaning Solutions!",
    color: "#059669",
  },
  Returned: {
    title: "Order Returned / Refunded",
    body: "Your return request has been approved and processed. If you have questions regarding your refund, please reach out to support.",
    color: "#ea580c",
  },
  Cancelled: {
    title: "Order Cancelled",
    body: "Your order has been cancelled. If you have any questions, please reach out to support.",
    color: "#dc2626",
  },
};

export async function sendOrderStatusEmail({
  toEmail,
  customerName,
  orderId,
  newStatus,
  totalAmount,
}: OrderEmailProps) {
  const info = statusMessages[newStatus] || statusMessages.Pending;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
      <div style="background-color: #075985; padding: 16px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="color: #ffffff; margin: 0; font-size: 20px;">Ni-Q Cleaning Solutions</h1>
      </div>
      <div style="padding: 24px 0;">
        <h2 style="color: ${info.color}; margin-top: 0;">${info.title}</h2>
        <p style="font-size: 14px; color: #334155;">Hi <strong>${customerName || "Valued Customer"}</strong>,</p>
        <p style="font-size: 14px; color: #334155;">${info.body}</p>
        
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 4px 0; font-size: 13px; color: #64748b;">Order Number: <strong style="color: #0f172a;">#${orderId.slice(0, 8)}</strong></p>
          <p style="margin: 4px 0; font-size: 13px; color: #64748b;">Status: <strong style="color: ${info.color};">${newStatus}</strong></p>
          <p style="margin: 4px 0; font-size: 13px; color: #64748b;">Total Amount: <strong style="color: #0f172a;">₱${totalAmount.toLocaleString()}</strong></p>
        </div>

        <p style="font-size: 13px; color: #64748b;">You can track your order live anytime under <strong>Transaction Records</strong> in your account menu.</p>
      </div>
      <div style="border-top: 1px solid #e2e8f0; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8;">
        &copy; ${new Date().getFullYear()} Ni-Q Cleaning Solutions. All rights reserved.
      </div>
    </div>
  `;

  try {
    const data = await resend.emails.send({
      from: "Ni-Q Store <onboarding@resend.dev>",
      to: [toEmail],
      subject: `Order #${orderId.slice(0, 8)} Status Update: ${newStatus}`,
      html: htmlContent,
    });

    return { success: true, data };
  } catch (error) {
    console.error("Failed to send email via Resend:", error);
    return { error: true };
  }
}