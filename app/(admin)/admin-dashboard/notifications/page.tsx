"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, CheckCheck, PackageOpen, ShoppingBag, Loader2, AlertCircle } from "lucide-react";
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead } from "./actions";
import { toast } from "sonner";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const router = useRouter();

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await getNotifications();
      if (res.success) {
        setNotifications(res.notifications);
      } else {
        toast.error("Failed to load notifications");
      }
    } catch (err) {
      toast.error("An error occurred while fetching notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      const res = await markNotificationAsRead(id);
      if (res.success) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true, read: true } : n))
        );
        router.refresh();
      }
    } catch (err) {
      toast.error("Failed to update notification status");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await markAllNotificationsAsRead();
      if (res.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, read: true })));
        toast.success("All notifications marked as read");
        router.refresh();
      }
    } catch (err) {
      toast.error("Failed to update notifications");
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    const isUnread = n.isRead === false || n.read === false || (!n.isRead && !n.read);

    if (filter === "unread") return isUnread;
    if (filter === "inventory") return n.type === "inventory" || n.category === "inventory";
    
    if (filter === "orders") {
      return (
        n.type === "order" || 
        n.type === "order_created" || 
        n.type === "cancellation_request" || 
        n.type === "return_request" || 
        n.category === "order"
      );
    }
    
    return true;
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin-dashboard"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors dark:hover:text-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Admin Dashboard</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <Bell className="h-6 w-6 text-amber-500" />
            <span>System Notifications & Alerts</span>
          </h1>
          <p className="text-xs text-slate-500">
            Real-time stock threshold warnings, order updates, cancellation requests, and return queries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllRead}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-colors dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <CheckCheck className="h-4 w-4 text-emerald-600" />
          <span>Mark all as read</span>
        </button>
      </div>

      <div className="mb-6 flex gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { id: "all", label: "All Alerts" },
          { id: "unread", label: "Unread" },
          { id: "inventory", label: "Inventory Stock" },
          { id: "orders", label: "Orders & Requests" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter === tab.id
                ? "bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-900"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs">
            <Bell className="mx-auto h-8 w-8 opacity-30 mb-2" />
            <p>No notifications found.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredNotifications.map((note) => {
              const isUnread = note.isRead === false || note.read === false || (!note.isRead && !note.read);
              const isInventory = note.type === "inventory" || note.category === "inventory";
              const isRequest = note.type === "cancellation_request" || note.type === "return_request";

              return (
                <div
                  key={note.id}
                  className={`flex items-start justify-between p-4 transition-colors ${
                    isUnread ? "bg-slate-50/70 dark:bg-slate-900/40" : "bg-white dark:bg-slate-950"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 rounded-full p-2 ${
                      isInventory
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400"
                        : isRequest
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400"
                        : "bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-400"
                    }`}>
                      {isInventory ? (
                        <PackageOpen className="h-4 w-4" />
                      ) : isRequest ? (
                        <AlertCircle className="h-4 w-4" />
                      ) : (
                        <ShoppingBag className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-50">{note.title}</h4>
                        {isUnread && (
                          <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{note.message}</p>
                      <span className="mt-1.5 inline-block text-[10px] text-slate-400">
                        {note.createdAt ? new Date(note.createdAt).toLocaleString() : "Just now"}
                      </span>
                    </div>
                  </div>

                  {isUnread && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(note.id)}
                      className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 transition-colors dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-900"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}