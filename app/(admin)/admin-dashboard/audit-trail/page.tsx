import { getAuditLogs } from "./actions";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldAlert, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { AuditClientActions } from "./audit-client-actions";
import { AuditFilters } from "./audit-filters";
import { AuditDetailRow } from "@/components/custom/adminDashboardParts/audit-details-modal";

export default async function AuditLogViewer({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string; action?: string }>
}) {
  const resolvedParams = await searchParams;
  const page = Number(resolvedParams?.page) || 1;
  const search = resolvedParams?.search || "";
  const actionFilter = resolvedParams?.action || "All";
  const pageSize = 20;

  const result = await getAuditLogs({ 
    page, 
    pageSize, 
    action: actionFilter, 
    search 
  });
  
  const logs = result.success && result.logs ? result.logs : [];
  const totalPages = result.totalPages || 1;
  const prevPage = page > 1 ? page - 1 : 1;
  const nextPage = page < totalPages ? page + 1 : totalPages;

  const createPageUrl = (targetPage: number) => {
    const params = new URLSearchParams();
    params.set("page", targetPage.toString());
    if (search) params.set("search", search);
    if (actionFilter && actionFilter !== "All") params.set("action", actionFilter);
    return `/admin-dashboard/audit-trail?${params.toString()}`;
  };

  return (
    <Card className="print-audit-card border shadow-sm print:shadow-none print:border-none">
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldAlert className="w-5 h-5 text-primary" />
            Admin Audit Trail
          </CardTitle>
          <CardDescription className="mt-1">
            Tracking security events, inventory modifications, and administrative actions across the system.
          </CardDescription>
        </div>
        <div className="print:hidden">
          <AuditClientActions logs={logs} />
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        
        <AuditFilters search={search} actionFilter={actionFilter} />

        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Target / Product</TableHead>
                <TableHead>Details / Changes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                    No audit logs match your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log: any) => {
                  const productName = 
                    log.details?.productName || 
                    log.changes?.after?.productName || 
                    log.changes?.before?.productName;

                  return (
                    <AuditDetailRow key={log.id} log={log}>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : "N/A"}
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {log.actorEmail}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs">
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="flex flex-col">
                          <span className="font-semibold text-foreground">
                            {productName || <span className="capitalize text-muted-foreground">{log.targetType} Event</span>}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground truncate max-w-50">
                            ID: {log.targetId}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs font-mono bg-muted/50 rounded p-2 max-w-xs truncate">
                        {JSON.stringify(log.changes || log.details)}
                      </TableCell>
                    </AuditDetailRow>
                  );
                })
              )}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900/50 print:hidden">
              <p className="text-xs text-slate-500">
                Page <span className="font-semibold text-slate-900 dark:text-slate-50">{page}</span> of{" "}
                <span className="font-semibold text-slate-900 dark:text-slate-50">{totalPages}</span>
              </p>

              <div className="flex items-center gap-1.5">
                <Link
                  href={createPageUrl(prevPage)}
                  aria-disabled={page <= 1}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: `h-8 px-2.5 text-xs ${page <= 1 ? "pointer-events-none opacity-50" : ""}`,
                  })}
                >
                  <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                  <span>Prev</span>
                </Link>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }).map((_, i) => {
                    const pageNum = i + 1;
                    const isActive = page === pageNum;

                    return (
                      <Link
                        key={pageNum}
                        href={createPageUrl(pageNum)}
                        className={buttonVariants({
                          variant: isActive ? "default" : "outline",
                          size: "sm",
                          className: `h-8 w-8 p-0 text-xs font-semibold ${
                            isActive ? "pointer-events-none bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-900" : ""
                          }`,
                        })}
                      >
                        {pageNum}
                      </Link>
                    );
                  })}
                </div>

                <Link
                  href={createPageUrl(nextPage)}
                  aria-disabled={page >= totalPages}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: `h-8 px-2.5 text-xs ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`,
                  })}
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5 ml-1" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}