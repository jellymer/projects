import { NextResponse } from "next/server";
import { firestore } from "@/firebase/server";
import { FieldValue } from "firebase-admin/firestore";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("PayMongo-Signature");
    const secret = process.env.PAYMONGO_WEBHOOK_SECRET;

    if (secret && signature) {
      const hmac = crypto.createHmac("sha256", secret);
      const digest = hmac.update(body).digest("hex");
      if (signature !== digest) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    const event = JSON.parse(body).data;

    const isPaymentPaid = 
      event?.attributes?.type === "checkout_session.payment.paid" || 
      event?.type === "checkout_session.payment.paid";

    if (isPaymentPaid) {
      const sessionData = event.attributes?.data || event.data;
      const orderId = sessionData?.attributes?.reference_number;

      if (orderId) {
        const orderRef = firestore.collection("orders").doc(orderId);
        
        const orderSnap = await orderRef.get();

        if (!orderSnap.exists) {
          console.warn(`Webhook Error: Order #${orderId} not found.`);
          return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        const orderData = orderSnap.data();

        if (orderData?.status === "Cancelled") {
          console.warn(`Blocked webhook: Attempted to mark cancelled/expired Order #${orderId} as Paid.`);
          return NextResponse.json({ warning: "Order was already cancelled" }, { status: 200 });
        }

        await orderRef.update({
          status: "Processing",
          paymentStatus: "Paid",
          updatedAt: FieldValue.serverTimestamp(),
        });
        
        console.log(`Order #${orderId} marked as Paid via secure webhook.`);
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error: any) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}