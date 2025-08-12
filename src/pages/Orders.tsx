import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AddOrderDialog } from "@/components/dialogs/AddOrderDialog";
import { ViewOrderDialog } from "@/components/dialogs/ViewOrderDialog";
import { UpdateOrderStatusDialog } from "@/components/dialogs/UpdateOrderStatusDialog";
import { useDatabase } from "@/hooks/useDatabase";
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  Eye, 
  Edit,
  Filter,
  Download,
  Calendar,
  DollarSign,
  User,
  Clock,
  RefreshCw
} from "lucide-react";

interface BackendOrder {
  id: string;
  customer_id: string;
  customer_name: string;
  total_amount: number;
  status: string;
  payment_status: string;
  shipping_address: string;
  tracking_number?: string;
  created_at: string;
  updated_at: string;
  customer?: {
    id: string;
    name: string;
    email: string;
  };
  items?: Array<{
    id: string;
    name: string;
    sku: string;
    quantity: number;
    price: number;
    size: string;
    color: string;
  }>;
}

export default function Orders() {
  const [searchTerm, setSearchTerm] = useState("");
  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [loading, setLoading] = useState(true);
  
  const database = useDatabase();

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await database.getOrders(1, 100);
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);


  const filteredOrders = orders.filter(order =>
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed": return "bg-success text-success-foreground";
      case "Processing": return "bg-warning text-warning-foreground";
      case "Pending": return "bg-muted text-muted-foreground";
      case "Cancelled": return "bg-destructive text-destructive-foreground";
      default: return "bg-secondary text-secondary-foreground";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High": return "bg-destructive text-destructive-foreground";
      case "Medium": return "bg-warning text-warning-foreground";
      case "Low": return "bg-success text-success-foreground";
      default: return "bg-secondary text-secondary-foreground";
    }
  };

  const statusCounts = {
    pending: orders.filter(o => o.status === "pending").length,
    processing: orders.filter(o => o.status === "processing").length,
    completed: orders.filter(o => o.status === "delivered").length,
    cancelled: orders.filter(o => o.status === "cancelled").length
  };

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Order Management</h1>
          <p className="text-muted-foreground">
            Track and manage customer orders and production status
          </p>
        </div>
        <AddOrderDialog onOrderAdded={loadOrders} />
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by order ID, customer name, or customer ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => {
                // TODO: Implement filter functionality
                console.log('Filter clicked');
              }}>
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" onClick={() => {
                const csvContent = "data:text/csv;charset=utf-8," + 
                  "Order ID,Customer,Total Amount,Status,Payment Status,Order Date,Shipping Address\n" +
                  filteredOrders.map(order => 
                    `${order.id},${order.customer_name},${order.total_amount},${order.status},${order.payment_status},${new Date(order.created_at).toLocaleDateString()},"${order.shipping_address}"`
                  ).join("\n");
                const link = document.createElement("a");
                link.setAttribute("href", encodeURI(csvContent));
                link.setAttribute("download", "orders.csv");
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.pending}</div>
            <p className="text-xs text-muted-foreground">Awaiting processing</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <ShoppingCart className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{statusCounts.processing}</div>
            <p className="text-xs text-muted-foreground">Currently being made</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Badge className="h-4 w-4 bg-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{statusCounts.completed}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${orders.reduce((total, order) => total + Number(order.total_amount), 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">From all orders</p>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Orders ({filteredOrders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Clock className="w-8 h-8 animate-spin" />
              <span className="ml-2">Loading orders...</span>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No orders found.</p>
              {orders.length === 0 && (
                <p className="text-sm text-muted-foreground mt-2">Start by creating your first order!</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order.id} className="border border-border rounded-lg p-6 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center text-white font-bold">
                          {order.id.slice(-4)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">Order #{order.id.slice(-8)}</h3>
                          <div className="flex items-center gap-2">
                            <p className="text-sm text-muted-foreground">{order.customer_name}</p>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                            <Badge className={getStatusColor(order.payment_status)} variant="outline">
                              {order.payment_status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">Order Date</p>
                            <p className="text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">Total Amount</p>
                            <p className="text-muted-foreground">${(Number(order.total_amount) || 0).toFixed(2)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">Customer ID</p>
                            <p className="text-muted-foreground">{order.customer_id.slice(-8)}</p>
                          </div>
                        </div>
                      </div>

                      {order.shipping_address && (
                        <div className="mt-3 text-sm">
                          <p className="font-medium">Shipping Address:</p>
                          <p className="text-muted-foreground">{order.shipping_address}</p>
                        </div>
                      )}

                      {order.tracking_number && (
                        <div className="mt-2 text-sm">
                          <p className="font-medium">Tracking: <span className="text-muted-foreground">{order.tracking_number}</span></p>
                        </div>
                      )}

                      <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Updated: {new Date(order.updated_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      <ViewOrderDialog order={order}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </ViewOrderDialog>
                      <UpdateOrderStatusDialog order={order} onOrderUpdated={loadOrders}>
                        <Button variant="default" size="sm">
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Update Status
                        </Button>
                      </UpdateOrderStatusDialog>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}