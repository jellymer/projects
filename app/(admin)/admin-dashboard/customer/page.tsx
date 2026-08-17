import CustomerTableAll from "./customer-table-all";
import CustomerSearchForm from "./customer-search-form";
import { getCustomers } from "@/data/customersInfo";
import { Users, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams?: Promise<{
    page?: string;
    search?: string;
  }>;
}) {
  const params = await searchParams;
  const page = params?.page ? parseInt(params.page) : 1;
  const search = params?.search || "";

  const { data, totalPages } = await getCustomers({
    search,
    pagination: {
      page,
      pageSize: 5,
    },
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin-dashboard"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>
              Admin Dashboard
            </span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Customer Directory
          </h1>
          <p className="text-xs text-slate-500">
            View customer contact records, shipping addresses, and account details.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950 flex items-center gap-3">
          <div className="rounded-lg bg-sky-50 p-2.5 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Page Results
            </p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-slate-50">
              {data.length} customer(s)
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
        <div className="w-full sm:w-80">
          <CustomerSearchForm defaultValue={search} />
        </div>
      </div>
      
      <CustomerTableAll
        data={data}
        totalPages={totalPages}
        page={page}
        search={search}
      />
    </div>
  );
}