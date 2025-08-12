import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Eye, 
  User, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Package, 
  Truck, 
  CheckCircle, 
  XCircle, 
  Clock
} from "lucide-react";

interface Order {
  id: string;
  customer_id: string;
  customer_name: string;
  items: OrderItem[];
  total_amount: number;
  status: string;
  payment_status: string;
  shipping_address: string;
  tracking_number?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface OrderItem {
  id: string;
  inventory_id: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  size: string;
  color: string;
}

interface ViewOrderDialogProps {
  order: Order;
  children?: React.ReactNode;
}

export function ViewOrderDialog({ order, children }: ViewOrderDialogProps) {
  const [open, setOpen] = useState(false);

  const getStatusIcon = (status: string, type: 'order' | 'payment') => {
    if (type === 'order') {
      switch (status) {
        case 'delivered':
          return <CheckCircle className="w-4 h-4 text-green-600" />;
        case 'shipped':
          return <Truck className="w-4 h-4 text-blue-600" />;
        case 'processing':
          return <Package className="w-4 h-4 text-blue-600" />;
        case 'cancelled':
          return <XCircle className="w-4 h-4 text-red-600" />;
        default:
          return <Clock className="w-4 h-4 text-yellow-600" />;
      }
    } else {
      switch (status) {
        case 'paid':
          return <CheckCircle className="w-4 h-4 text-green-600" />;
        case 'failed':
          return <XCircle className="w-4 h-4 text-red-600" />;
        default:
          return <Clock className="w-4 h-4 text-yellow-600" />;
      }
    }
  };

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'delivered':
      case 'paid':
        return 'default';
      case 'shipped':
      case 'processing':
        return 'secondary';
      case 'cancelled':
      case 'failed':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalItems = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="ghost" size="sm">
            <Eye className="w-4 h-4 mr-2" />
            View Details
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Order Details
          </DialogTitle>
          <DialogDescription>
            Order #{order.id.slice(-8)} • Created {formatDate(order.created_at)}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Customer & Status Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <span className="font-semibold">Customer Information</span>
                </div>
                <div className="pl-7 space-y-2">
                  <p className="font-medium">{order.customer_name}</p>
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{order.shipping_address}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-muted-foreground" />
                  <span className="font-semibold">Order Status</span>
                </div>
                <div className="pl-7 space-y-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(order.status, 'order')}
                    <Badge variant={getStatusVariant(order.status)} className="capitalize">
                      {order.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(order.payment_status, 'payment')}
                    <Badge variant={getStatusVariant(order.payment_status)} className="capitalize">
                      {order.payment_status}
                    </Badge>
                  </div>
                  {order.tracking_number && (
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-mono">{order.tracking_number}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Order Summary */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-muted-foreground" />
                <span className="font-semibold">Order Summary</span>
              </div>
              <div className="pl-7 grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Total Items:</span>
                  <p className="font-medium">{totalItems}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Total Amount:</span>
                  <p className="font-medium text-lg">${Number(order.total_amount).toFixed(2)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Order Date:</span>
                  <p className="font-medium">{formatDate(order.created_at)}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Order Items */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-muted-foreground" />
                <span className="font-semibold">Order Items</span>
              </div>
              
              {order.items && order.items.length > 0 ? (
                <div className="pl-7 space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-start p-3 bg-muted/50 rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium">{item.name}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>SKU: {item.sku}</span>
                          {item.size && <span>Size: {item.size}</span>}
                          {item.color && <span>Color: {item.color}</span>}
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} × ${Number(item.price).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  <div className="flex justify-between items-center pt-3 border-t border-muted">
                    <span className="font-semibold">Total:</span>
                    <span className="font-bold text-lg">${Number(order.total_amount).toFixed(2)}</span>
                  </div>
                </div>
              ) : (
                <div className="pl-7 py-8 text-center text-muted-foreground">
                  No items found for this order
                </div>
              )}
            </div>

            {/* Notes */}
            {order.notes && (
              <>
                <Separator />
                <div className="space-y-2">
                  <span className="font-semibold">Notes</span>
                  <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                    {order.notes}
                  </p>
                </div>
              </>
            )}

            {/* Timestamps */}
            <Separator />
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <span className="font-semibold">Timeline</span>
              </div>
              <div className="pl-7 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created:</span>
                  <span>{formatDate(order.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated:</span>
                  <span>{formatDate(order.updated_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
