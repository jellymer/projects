"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TableRow } from "@/components/ui/table";
import { ShieldAlert, Clock, User, Target, FileText, Package, Info } from "lucide-react";

export function AuditDetailRow({ log, children }: { log: any; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const productName = 
    log.details?.productName || 
    log.changes?.after?.productName || 
    log.changes?.before?.productName ||
    log.details?.name;

  return (
    <>
      <TableRow 
        onClick={() => setIsOpen(true)}
        className="cursor-pointer hover:bg-muted/50 transition-colors"
      >
        {children}
      </TableRow>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] flex flex-col p-6 sm:p-10 overflow-hidden">
          <DialogHeader className="space-y-3 border-b pb-5 shrink-0">
            <DialogTitle className="flex items-center gap-3 text-xl sm:text-2xl font-bold">
              <ShieldAlert className="h-6 w-6 text-primary shrink-0" />
              <span className="wrap-break-word">
                Audit Log Details {productName ? `— ${productName}` : `— ${log.action || "Event"}`}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground wrap-break-word leading-relaxed">
              Complete metadata, system payload, and tracked modifications for target ID: <span className="font-mono">{log.targetId || "N/A"}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-6 my-6 pr-2 text-sm">
            <div className="bg-muted/40 p-6 rounded-2xl border space-y-5">
              <div className="flex items-start gap-4">
                <Clock className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Timestamp</p>
                  <p className="text-xs sm:text-sm font-semibold wrap-break-word">{log.timestamp ? new Date(log.timestamp).toLocaleString() : "N/A"}</p>
                </div>
              </div>

              <div className="border-t pt-4 flex items-start gap-4">
                <User className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Actor</p>
                  <p className="text-xs sm:text-sm font-mono font-semibold break-all">{log.actorEmail || log.actorId || "System"}</p>
                </div>
              </div>

              <div className="border-t pt-4 flex items-start gap-4">
                <FileText className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Action</p>
                  <div>
                    <Badge variant="outline" className="font-mono text-xs px-3 py-1">{log.action || "unknown"}</Badge>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4 flex items-start gap-4">
                <Target className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Target Type / ID</p>
                  <p className="text-xs sm:text-sm font-mono break-all">
                    <span className="capitalize">{log.targetType || "Record"}</span>: {log.targetId || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {productName && (
              <div className="flex items-center gap-4 p-5 rounded-2xl border bg-primary/5 border-primary/20">
                <Package className="h-6 w-6 text-primary shrink-0" />
                <div className="flex-1 space-y-1 min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Affected Target Name / Product</p>
                  <p className="text-base font-bold text-foreground wrap-break-word">{productName}</p>
                </div>
              </div>
            )}

            {log.details && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Event Details</h4>
                <div className="p-5 rounded-2xl bg-slate-950 text-slate-50 font-mono text-xs sm:text-sm shadow-inner">
                  <pre className="whitespace-pre-wrap wrap-break-word leading-relaxed">{typeof log.details === "string" ? log.details : JSON.stringify(log.details, null, 2)}</pre>
                </div>
              </div>
            )}

            {log.changes && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Changes / Payload Data</h4>
                <div className="p-5 rounded-2xl bg-slate-950 text-slate-50 font-mono text-xs sm:text-sm shadow-inner">
                  <pre className="whitespace-pre-wrap wrap-break-word leading-relaxed">{typeof log.changes === "string" ? log.changes : JSON.stringify(log.changes, null, 2)}</pre>
                </div>
              </div>
            )}

            {!log.details && !log.changes && (
              <div className="flex items-center gap-4 p-5 rounded-2xl border bg-muted/30 text-muted-foreground">
                <Info className="h-5 w-5 shrink-0" />
                <p className="text-xs sm:text-sm">No additional payload or changes recorded for this audit entry.</p>
              </div>
            )}
          </div>

          <DialogFooter className="pt-5 border-t shrink-0">
            <Button variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto px-8 py-2.5">
              Close Details
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}