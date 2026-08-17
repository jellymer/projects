import * as admin from "firebase-admin";
import { Resend } from "resend";

const ADMIN_EMAIL = "monsuhunter@gmail.com";

export async function sendAdminNotification(payload: any) {
  const db = admin.firestore();
  
  await db.collection("notifications").add({
    ...payload,
    isRead: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[EmailNotification] CRITICAL: RESEND_API_KEY environment variable is missing!");
    return;
  }

  const resend = new Resend(apiKey);

  try {
    const { data, error } = await resend.emails.send({
      from: "Inventory System <onboarding@resend.dev>",
      to: ADMIN_EMAIL,
      subject: `[Admin Alert] ${payload.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #eaeaea; border-radius: 8px;">
          <h2 style="color: #e11d48; margin-top: 0;">${payload.title}</h2>
          <p style="font-size: 16px; line-height: 1.5;">${payload.message}</p>
        </div>
      `,
    });

    if (error) {
      console.error("[EmailNotification] Resend API rejected the request:", JSON.stringify(error));
      return;
    }

    console.log(`[EmailNotification] Resend success response:`, JSON.stringify(data));
  } catch (err: any) {
    console.error("[EmailNotification] Network or runtime exception thrown:", err?.message || err);
  }
}