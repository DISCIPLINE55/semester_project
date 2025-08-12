import { useState } from "react";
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
import { useDatabase } from "@/hooks/useDatabase";
import { Package, Plus, Minus, RotateCcw, Loader2 } from "lucide-react";

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  cost: number;
  supplier: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface RestockInventoryDialogProps {
  item: InventoryItem;
  onItemRestocked?: () => void;
  children?: React.ReactNode;
}

export function RestockInventoryDialog({ item, onItemRestocked, children }: RestockInventoryDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    quantity: "1",
    operation: "add" as "add" | "subtract" | "set",
  });

  const database = useDatabase();
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleOperationChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      operation: value as "add" | "subtract" | "set"
    }));
  };

  const getNewQuantity = () => {
    const quantity = parseInt(formData.quantity) || 0;
    const currentQty = item.quantity;

    switch (formData.operation) {
      case 'add':
        return currentQty + quantity;
      case 'subtract':
        return Math.max(0, currentQty - quantity);
      case 'set':
        return quantity;
      default:
        return currentQty;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const quantity = parseInt(formData.quantity);
      if (isNaN(quantity) || quantity < 0) {
        throw new Error("Please enter a valid quantity");
      }

      // Use the backend's quantity update endpoint if available
      const response = await fetch(`/api/inventory/${item.id}/quantity`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('fashionforge_user') || '{}').token}`
        },
        body: JSON.stringify({
          quantity: quantity,
          operation: formData.operation
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update quantity');
      }

      toast({
        title: "Success!",
        description: `Inventory restocked. New quantity: ${getNewQuantity()}`,
      });
      
      setFormData({
        quantity: "1",
        operation: "add"
      });
      setOpen(false);
      onItemRestocked?.();
    } catch (error) {
      // Fallback to general update if specific endpoint fails
      try {
        await database.updateInventoryItem(item.id, { 
          quantity: getNewQuantity() 
        });
        
        toast({
          title: "Success!",
          description: `Inventory restocked. New quantity: ${getNewQuantity()}`,
        });
        
        setFormData({
          quantity: "1",
          operation: "add"
        });
        setOpen(false);
        onItemRestocked?.();
      } catch (fallbackError) {
        toast({
          title: "Error",
          description: fallbackError instanceof Error ? fallbackError.message : "Failed to restock inventory",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const getOperationIcon = (op: string) => {
    switch (op) {
      case 'add':
        return <Plus className="w-4 h-4" />;
      case 'subtract':
        return <Minus className="w-4 h-4" />;
      case 'set':
        return <RotateCcw className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="default" size="sm">
            <Package className="w-4 h-4 mr-2" />
            Restock
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Restock Inventory
          </DialogTitle>
          <DialogDescription>
            Update stock levels for {item.name} (SKU: {item.sku})
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span>Current Stock:</span>
              <span className="font-bold text-lg">{item.quantity} units</span>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground mt-1">
              <span>Status:</span>
              <span className="capitalize">{item.status.replace('_', ' ')}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="operation">Operation</Label>
            <Select value={formData.operation} onValueChange={handleOperationChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="add">
                  <div className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add to stock
                  </div>
                </SelectItem>
                <SelectItem value="subtract">
                  <div className="flex items-center gap-2">
                    <Minus className="w-4 h-4" />
                    Remove from stock
                  </div>
                </SelectItem>
                <SelectItem value="set">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-4 h-4" />
                    Set exact quantity
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              name="quantity"
              type="number"
              min="0"
              value={formData.quantity}
              onChange={handleInputChange}
              placeholder="Enter quantity"
              required
            />
          </div>

          <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center justify-between text-sm">
              <span>New quantity will be:</span>
              <span className="font-bold text-primary text-lg">
                {getNewQuantity()} units
              </span>
            </div>
          </div>
          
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
                  {getOperationIcon(formData.operation)}
                  <span className="ml-2">Update Stock</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
