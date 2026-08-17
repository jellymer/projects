"use server";

import { GoogleGenAI } from "@google/genai";
import { firestore as db } from "@/firebase/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function askAdminAI(adminQuestion: string) {
  try {
    const [
      productsSnap,
      ordersSnap,
      notificationsSnap,
      auditLogsSnap,
      userInfoSnap,
      analyticsLogsSnap,
    ] = await Promise.all([
      db.collection("products").limit(30).get(),
      db.collection("orders").orderBy("createdAt", "desc").limit(50).get(),
      db.collection("notifications").limit(10).get(),
      db.collection("auditLogs").orderBy("timestamp", "desc").limit(10).get(),
      db.collection("userInfo").limit(20).get(),
      db.collection("analytics_logs").orderBy("timestamp", "desc").limit(20).get(),
    ]);

    const products = productsSnap.docs.map(doc => {
      const data = doc.data();
      return { id: doc.id, name: data.productName, price: data.price, stock: data.stockQty, category: data.productCategory };
    });

    const orders = ordersSnap.docs.map(doc => {
      const data = doc.data();
      return { id: doc.id, total: data.totalAmount || data.total, status: data.status, items: data.items?.length };
    });

    const recentActivity = analyticsLogsSnap.docs.map(doc => {
      const data = doc.data();
      return { type: data.eventType, product: data.productName, search: data.searchTerm, time: data.timestamp };
    });

    const compactContext = {
      summary: "NiQ Cleaning Solutions Store Snapshot",
      productsCount: products.length,
      sampleProducts: products,
      recentOrders: orders,
      recentCustomerActivity: recentActivity,
    };

    const dbContextString = JSON.stringify(compactContext, null, 2);

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("AI request timed out")), 15000)
    );

    const aiPromise = ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Hi I am AI admin assistant for NiQ Cleaning Solutions. 
              Current Customer Activity:
              
              ${dbContextString}
              
              Your question here please, I'll answer as much as I can.:
              "${adminQuestion}"`
            }
          ]
        }
      ]
    });

    const response: any = await Promise.race([aiPromise, timeoutPromise]);

    return {
      success: true,
      answer: response.text || "No response generated.",
    };
  } catch (error: any) {
    console.error("AI Admin Error:", error);
    
    if (error?.status === 429 || error?.message?.includes("quota")) {
      return {
        success: false,
        answer: "API rate limit / quota exceeded. Please wait a few seconds before asking another question, or upgrade your Gemini API billing tier.",
      };
    }

    return {
      success: false,
      answer: "Sorry, I encountered an error while analyzing the database collections.",
    };
  }
}