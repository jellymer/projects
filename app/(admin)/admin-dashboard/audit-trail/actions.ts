"use server";

import { firestore } from "@/firebase/server";

export async function getAuditLogs(options?: { 
  page?: number; 
  pageSize?: number; 
  action?: string; 
  search?: string 
}) {
  try {
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 10;
    const action = options?.action;
    const search = options?.search?.toLowerCase();

    const snapshot = await firestore.collection("auditLogs")
      .orderBy("timestamp", "desc")
      .get();

    let allLogs = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        timestamp: data.timestamp?.toDate ? data.timestamp.toDate().toISOString() : data.timestamp,
      };
    });

    if (action && action !== "All") {
      allLogs = allLogs.filter((log: any) => log.action === action);
    }

    if (search) {
      allLogs = allLogs.filter((log: any) => 
        log.actorEmail?.toLowerCase().includes(search) ||
        log.targetId?.toLowerCase().includes(search) ||
        log.action?.toLowerCase().includes(search)
      );
    }

    const totalCount = allLogs.length;
    const totalPages = Math.ceil(totalCount / pageSize) || 1;
    const logs = allLogs.slice((page - 1) * pageSize, page * pageSize);

    return JSON.parse(JSON.stringify({ success: true, logs, totalPages }));
  } catch (error) {
    console.error("Error fetching audit logs:", error);
    return { success: false, logs: [], totalPages: 1, error: "Failed to fetch audit logs" };
  }
}