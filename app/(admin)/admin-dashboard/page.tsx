import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BarChart3, Package, Plus, ShoppingBag, Bell } from "lucide-react"
import Link from "next/link"
import { 
    DashboardValueCriticalCount, 
    DashboardValueOutofStockCount, 
    DashboardValueMonthlySales, 
    DashboardValueMonthlyOrders 
} from "./dashboard-values"
import { getRecentMonthlyOrders } from "./actions"
import OrderStatusBadge from "@/components/custom/adminDashboardParts/order-status-badge"

export default async function AdminDashboard() {
    const recentOrders = await getRecentMonthlyOrders();
    const currentMonthName = new Date().toLocaleString('default', { month: 'long' });

    return (
    <>
        <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
            <span className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString()}
            </span>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-blue-200 bg-blue-600 text-white">
                <CardHeader className="pb-2">
                    <CardDescription className="text-blue-100">Total Sales (Completed)</CardDescription>
                    <CardTitle className="text-3xl text-white">
                        <DashboardValueMonthlySales />
                    </CardTitle>
                </CardHeader>
                <CardContent><p className="text-xs text-blue-100">This month ({currentMonthName})</p></CardContent>
            </Card>

            <Card className="border-emerald-200 bg-emerald-600 text-white">
                <CardHeader className="pb-2">
                    <CardDescription className="text-emerald-100">Total Orders</CardDescription>
                    <CardTitle className="text-3xl text-white">
                        <DashboardValueMonthlyOrders />
                    </CardTitle>
                </CardHeader>
                <CardContent><p className="text-xs text-emerald-100">This month ({currentMonthName})</p></CardContent>
            </Card>

            <Card className="border-amber-200 bg-amber-500 text-white">
                <CardHeader className="pb-2">
                    <CardDescription className="text-amber-50">Critical Stock Products</CardDescription>
                    <CardTitle className="text-3xl text-white"><DashboardValueCriticalCount/></CardTitle>
                </CardHeader>
                <CardContent><p className="text-xs text-amber-50">Below buffer level</p></CardContent>
            </Card>

            <Card className="border-red-200 bg-red-600 text-white">
                <CardHeader className="pb-2">
                    <CardDescription className="text-red-100">Out of Stock Products</CardDescription>
                    <CardTitle className="text-3xl text-white"><DashboardValueOutofStockCount/></CardTitle>
                </CardHeader>
                <CardContent><p className="text-xs text-red-100">Need immediate attention</p></CardContent>
            </Card>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-base">Recent Orders</CardTitle>
                    <Link 
                        href="/admin-dashboard/orders" 
                        className={buttonVariants({ variant: "default", size: "sm" })}
                    >
                        View All
                    </Link>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentOrders.map((order: any) => (
                                <TableRow key={order.id}>
                                    <TableCell className="font-medium">#{order.id.slice(-6)}</TableCell>
                                    <TableCell>{order.customerInfo?.name || "N/A"}</TableCell>
                                    <TableCell>
                                        {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : "N/A"}
                                    </TableCell>
                                    <TableCell>₱{order.totalAmount?.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <OrderStatusBadge status={order.status} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
           <Card>
                <CardHeader>
                    <CardTitle className="text-base">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                    <div className="grid gap-2">
                        <Link 
                            href="/admin-dashboard/products-management/new" 
                            className={buttonVariants({ variant: "outline", className: "justify-start" })}
                        >
                            <Plus className="mr-2 h-4 w-4" /> Add New Product
                        </Link>
                        
                        <Link 
                            href="/admin-dashboard/inventory" 
                            className={buttonVariants({ variant: "outline", className: "justify-start" })}
                        >
                            <Package className="mr-2 h-4 w-4" /> Update Inventory
                        </Link>

                        <Link 
                            href="/admin-dashboard/orders" 
                            className={buttonVariants({ variant: "outline", className: "justify-start" })}
                        >
                            <ShoppingBag className="mr-2 h-4 w-4" /> Manage Orders
                        </Link>
                        
                        <Link 
                            href="/admin-dashboard/reports" 
                            className={buttonVariants({ variant: "outline", className: "justify-start" })}
                        >
                            <BarChart3 className="mr-2 h-4 w-4" /> Generate Report
                        </Link>
                        <Link 
                            href="/admin-dashboard/notifications" 
                            className={buttonVariants({ variant: "outline", className: "justify-start" })}
                        >
                            <Bell className="mr-2 h-4 w-4" /> View Notifications
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    </>
    );
}