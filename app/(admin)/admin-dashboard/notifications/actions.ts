"use server";

import { firestore } from "@/firebase/server";

export async function getNotifications() {
  try {
    const snapshot = await firestore
      .collection("notifications")
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();

    const notifications = snapshot.docs.map((doc) => {
      const data = doc.data();
      
      let createdAtValue = null;
      if (data.createdAt) {
        if (typeof data.createdAt.toDate === "function") {
          createdAtValue = data.createdAt.toDate().toISOString();
        } else if (data.createdAt.seconds) {
          createdAtValue = new Date(data.createdAt.seconds * 1000).toISOString();
        } else {
          createdAtValue = new Date(data.createdAt).toISOString();
        }
      }

      return {
        id: doc.id,
        ...data,
        isRead: data.isRead ?? data.read ?? false,
        createdAt: createdAtValue,
      };
    });

    return JSON.parse(JSON.stringify({ success: true, notifications }));
  } catch (error: any) {
    console.error("Error fetching notifications:", error);
    return { success: false, message: error?.message || "Failed to fetch notifications" };
  }
}

export async function markNotificationAsRead(notificationId: string) {
  try {
    await firestore.collection("notifications").doc(notificationId).update({
      isRead: true,
      read: true,
    });
    return { success: true };
  } catch (error: any) {
    console.error("Error marking notification as read:", error);
    return { success: false, message: error?.message || "Failed to update notification" };
  }
}

export async function markAllNotificationsAsRead() {
  try {
    const batch = firestore.batch();
    const snapshot = await firestore.collection("notifications").where("isRead", "==", false).get();
    const snapshotReadAlt = await firestore.collection("notifications").where("read", "==", false).get();

    const docMap = new Map();
    snapshot.docs.forEach((doc) => docMap.set(doc.id, doc.ref));
    snapshotReadAlt.docs.forEach((doc) => docMap.set(doc.id, doc.ref));

    docMap.forEach((ref) => {
      batch.update(ref, { isRead: true, read: true });
    });

    await batch.commit();
    return { success: true };
  } catch (error: any) {
    console.error("Error marking all notifications as read:", error);
    return { success: false, message: error?.message || "Failed to update notifications" };
  }
}

export async function getUnreadNotificationsCount() {
  try {
    const snapshot = await firestore
      .collection("notifications")
      .where("isRead", "==", false)
      .get();

    return { success: true, count: snapshot.size };
  } catch (error: any) {
    console.error("Error fetching unread count:", error);
    return { success: false, count: 0 };
  }
}