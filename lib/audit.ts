"use server";

import { firestore } from "@/firebase/server";
import { FieldValue } from "firebase-admin/firestore";

interface LogAuditParams {
  actorId: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  changes?: any;
  details?: any;
}

export async function logAuditAction(params: LogAuditParams) {
  try {
    await firestore.collection("auditLogs").add({
      ...params,
      timestamp: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.error("Audit logging failed:", error);
  }
}