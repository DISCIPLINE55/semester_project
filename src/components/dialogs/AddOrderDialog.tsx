import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useDatabase } from "@/hooks/useDatabase";
import { Plus, Loader2, X } from "lucide-react";

interface Customer {
  id: string;
  name: string;
  email: string;
}

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

interface OrderItem {
  inventory_id: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  size: string;
  color: string;
}

interface AddOrderDialogProps {
  onOrderAdded?: () => void;
}

export function AddOrderDialog({ onOrderAdded }: AddOrderDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [formData, setFormData] = useState({
    customer_id: "",
    shipping_address: "",
  });
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [selectedItem, setSelectedItem] = useState("");
  const [itemQuantity, setItemQuantity] = useState("1");

  const database = useDatabase();
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open]);

  const loadData = async () => {
    try {
      const [customersRes, inventoryRes] = await Promise.all([
        database.getCustomers(1, 100),
        database.getInventory(1, 100)
      ]);
      setCustomers(customersRes.data);
      setInventory(inventoryRes.data);
    } catch (error) {
      console.error("Failed to load data:", error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

  const addItemToOrder = () => {
    if (!selectedItem || !itemQuantity) return;

    const item = inventory.find(i => i.id === selectedItem);
    if (!item) return;

    const quantity = parseInt(itemQuantity);
    if (quantity > item.quantity) {
      toast({
        title: "Invalid Quantity",
        description: `Only ${item.quantity} units available in stock.`,
        variant: "destructive",
      });
      return;
    }

    const orderItem: OrderItem = {
      inventory_id: item.id,
      name: item.name,
      sku: item.sku,
      quantity,
      price: item.price,
      size: "Standard", // You might want to add size selection
      color: "Standard", // You might want to add color selection
    };

    setOrderItems(prev => [...prev, orderItem]);
    setSelectedItem("");
    setItemQuantity("1");
  };

  const removeItemFromOrder = (index: number) => {
    setOrderItems(prev => prev.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (orderItems.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one item to the order.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    try {
      const payload = {
        customer_id: formData.customer_id,
        shipping_address: formData.shipping_address,
        items: orderItems,
      };

      const response = await database.createOrder(payload);
      toast({
        title: "Success!",
        description: "Order created successfully.",
      });
      
      // Reset form
      setFormData({
        customer_id: "",
        shipping_address: "",
      });
      setOrderItems([]);
      
      setOpen(false);
      onOrderAdded?.();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create order",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-primary to-accent">
          <Plus className="w-4 h-4 mr-2" />
          New Order
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Order</DialogTitle>
          <DialogDescription>
            Create a new order for a customer with items from your inventory.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customer_id">Customer *</Label>
              <Select onValueChange={(value) => handleSelectChange('customer_id', value)} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name} ({customer.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="shipping_address">Shipping Address *</Label>
            <Textarea
              id="shipping_address"
              name="shipping_address"
              value={formData.shipping_address}
              onChange={handleInputChange}
              placeholder="Enter shipping address"
              rows={3}
              required
            />
          </div>

          {/* Add Items Section */}
          <div className="border-t pt-4">
            <Label className="text-base font-semibold">Order Items</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <Select value={selectedItem} onValueChange={setSelectedItem}>
                <SelectTrigger>
                  <SelectValue placeholder="Select item" />
                </SelectTrigger>
                <SelectContent>
                  {inventory.map((item) => (
                    <SelectItem key={item.id} value={item.id} disabled={item.quantity === 0}>
                      {item.name} - ${item.price} ({item.quantity} in stock)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                min="1"
                value={itemQuantity}
                onChange={(e) => setItemQuantity(e.target.value)}
                placeholder="Qty"
              />
              <Button type="button" onClick={addItemToOrder} disabled={!selectedItem}>
                Add Item
              </Button>
            </div>
          </div>

          {/* Order Items List */}
          {orderItems.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Items in Order:</Label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {orderItems.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex-1">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm text-muted-foreground">
                        SKU: {item.sku} | Qty: {item.quantity} | ${item.price} each
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        ${(item.price * item.quantity).toFixed(2)}
                      </Badge>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItemFromOrder(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-right font-semibold">
                Total: ${calculateTotal().toFixed(2)}
              </div>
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
            <Button type="submit" disabled={loading || orderItems.length === 0}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Order"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
