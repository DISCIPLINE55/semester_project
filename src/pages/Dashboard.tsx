import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QuickStats } from "@/components/dashboard/QuickStats";
import StatsCard from "@/components/dashboard/StatsCard";
import { Link } from "react-router-dom";
import { useDatabase } from "@/hooks/useDatabase";
import type { DashboardStats } from "@/adapters/DatabaseAdapter";
import { 
  Users, 
  Package, 
  ShoppingCart, 
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Plus,
  Eye,
  Loader2
} from "lucide-react";
import fashionHero from "@/assets/fashion-hero.jpg";

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardStats | null>(null);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const database = useDatabase();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch dashboard stats
        const statsResponse = await database.getDashboardStats();
        setDashboardData(statsResponse.data);
        
        // Fetch inventory for low stock items
        const inventoryResponse = await database.getInventory(1, 100);
        const lowStock = inventoryResponse.data.filter(item => item.quantity <= 10);
        setLowStockItems(lowStock);
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
        console.error('Dashboard data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [database]);

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-accent p-8 text-primary-foreground">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${fashionHero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative z-10">
          <h1 className="text-4xl font-bold tracking-tight">Welcome back!</h1>
          <p className="mt-2 text-lg opacity-90">
            Manage your fashion business with style and efficiency
          </p>
          <div className="mt-6 flex gap-4">
            <Link to="/orders">
              <Button variant="secondary" className="bg-white/20 text-white border-white/30 hover:bg-white/30">
                <Plus className="w-4 h-4 mr-2" />
                New Order
              </Button>
            </Link>
            <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
              <Eye className="w-4 h-4 mr-2" />
              View Reports
            </Button>
          </div>
        </div>
      </div>

      {/* Enhanced Dashboard Stats */}
      <QuickStats />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Orders */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Recent Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Failed to load recent orders</p>
              </div>
            ) : dashboardData?.recentOrders && dashboardData.recentOrders.length > 0 ? (
              <div className="space-y-4">
                {dashboardData.recentOrders.map((order) => (
                  <Link key={order.id} to="/orders" className="block">
                    <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <div>
                        <p className="font-medium">#{order.id.slice(-8)}</p>
                        <p className="text-sm text-muted-foreground">{order.customer_name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${Number(order.total_amount).toFixed(2)}</p>
                        <div className="flex items-center gap-2">
                          <span 
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                              order.status === 'delivered' 
                                ? 'bg-success/10 text-success' 
                                : order.status === 'processing'
                                ? 'bg-warning/10 text-warning'
                                : order.status === 'shipped'
                                ? 'bg-blue-100 text-blue-600'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No recent orders</p>
                <Link to="/orders">
                  <Button size="sm" className="mt-2">
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Order
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="w-5 h-5" />
              Low Stock Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : lowStockItems.length > 0 ? (
              <div className="space-y-4">
                {lowStockItems.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-warning/20 bg-warning/5 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Stock: {item.quantity} / Category: {item.category}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-warning">
                        {item.quantity} left
                      </div>
                      <Link to="/inventory">
                        <Button size="sm" variant="outline" className="h-6 text-xs mt-1">
                          Restock
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">All items are well stocked</p>
                <p className="text-xs text-muted-foreground mt-1">Items with ≤10 quantity will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Link to="/customers">
              <Button className="h-20 flex flex-col gap-2 w-full" variant="outline">
                <Plus className="w-6 h-6" />
                Add Customer
              </Button>
            </Link>
            <Link to="/inventory">
              <Button className="h-20 flex flex-col gap-2 w-full" variant="outline">
                <Package className="w-6 h-6" />
                Add Inventory
              </Button>
            </Link>
            <Link to="/orders">
              <Button className="h-20 flex flex-col gap-2 w-full" variant="outline">
                <ShoppingCart className="w-6 h-6" />
                Create Order
              </Button>
            </Link>
            <Link to="/employees">
              <Button className="h-20 flex flex-col gap-2 w-full" variant="outline">
                <Users className="w-6 h-6" />
                Add Employee
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}