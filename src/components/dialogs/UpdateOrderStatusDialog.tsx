import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Truck, CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";

interface Order {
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
}

interface UpdateOrderStatusDialogProps {
  order: Order;
  onOrderUpdated?: () => void;
  children?: React.ReactNode;
}

export function UpdateOrderStatusDialog({ order, onOrderUpdated, children }: UpdateOrderStatusDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    status: "",
    payment_status: "",
    tracking_number: "",
  });

  const { toast } = useToast();

  const orderStatuses = [
    { value: 'pending', label: 'Pending', icon: Clock },
    { value: 'processing', label: 'Processing', icon: RefreshCw },
    { value: 'shipped', label: 'Shipped', icon: Truck },
    { value: 'delivered', label: 'Delivered', icon: CheckCircle },
    { value: 'cancelled', label: 'Cancelled', icon: XCircle },
  ];

  const paymentStatuses = [
    { value: 'pending', label: 'Pending', icon: Clock },
    { value: 'paid', label: 'Paid', icon: CheckCircle },
    { value: 'failed', label: 'Failed', icon: XCircle },
  ];

  useEffect(() => {
    if (order) {
      setFormData({
        status: order.status || "pending",
        payment_status: order.payment_status || "pending",
        tracking_number: order.tracking_number || "",
      });
    }
  }, [order]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Update order status + tracking
      await fetch(`/api/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderStatus: formData.status,
          trackingNumber: formData.tracking_number
        })
      });

      // Update payment status
      await fetch(`/api/orders/${order.id}/payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentStatus: formData.payment_status
        })
      });

      toast({
        title: "Success!",
        description: "Order updated successfully."
      });

      setOpen(false);
      onOrderUpdated?.();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update order",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string, type: 'order' | 'payment') => {
    const statuses = type === 'order' ? orderStatuses : paymentStatuses;
    const statusConfig = statuses.find(s => s.value === status);
    if (statusConfig) {
      const Icon = statusConfig.icon;
      return <Icon className="w-4 h-4" />;
    }
    return <Clock className="w-4 h-4" />;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
      case 'paid':
        return 'text-green-600';
      case 'shipped':
      case 'processing':
        return 'text-blue-600';
      case 'cancelled':
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-yellow-600';
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="default" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Update Status
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5" />
            Update Order Status
          </DialogTitle>
          <DialogDescription>
            Update status and tracking for Order #{order.id.slice(-8)}
          </DialogDescription>
        </DialogHeader>

        <div className="p-4 bg-muted/50 rounded-lg mb-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Customer:</span>
              <p className="font-medium">{order.customer_name}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Amount:</span>
              <p className="font-medium">${Number(order.total_amount).toFixed(2)}</p>
            </div>
            <div className="col-span-2">
              <span className="text-muted-foreground">Current Status:</span>
              <div className="flex items-center gap-4 mt-1">
                <div className={`flex items-center gap-1 ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status, 'order')}
                  <span className="capitalize font-medium">{order.status}</span>
                </div>
                <div className={`flex items-center gap-1 ${getStatusColor(order.payment_status)}`}>
                  {getStatusIcon(order.payment_status, 'payment')}
                  <span className="capitalize font-medium">{order.payment_status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Order Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleSelectChange('status', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {orderStatuses.map((status) => {
                    const Icon = status.icon;
                    return (
                      <SelectItem key={status.value} value={status.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {status.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_status">Payment Status</Label>
              <Select value={formData.payment_status} onValueChange={(value) => handleSelectChange('payment_status', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {paymentStatuses.map((status) => {
                    const Icon = status.icon;
                    return (
                      <SelectItem key={status.value} value={status.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {status.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          {(formData.status === 'shipped' || formData.status === 'delivered') && (
            <div className="space-y-2">
              <Label htmlFor="tracking_number">Tracking Number</Label>
              <Input
                id="tracking_number"
                name="tracking_number"
                value={formData.tracking_number}
                onChange={handleInputChange}
                placeholder="Enter tracking number"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Update Status
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
