import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AddInventoryDialog } from "@/components/dialogs/AddInventoryDialog";
import { EditInventoryDialog } from "@/components/dialogs/EditInventoryDialog";
import { RestockInventoryDialog } from "@/components/dialogs/RestockInventoryDialog";
import { DeleteInventoryDialog } from "@/components/dialogs/DeleteInventoryDialog";
import { useDatabase } from "@/hooks/useDatabase";
import { 
  Package, 
  Search, 
  Plus, 
  Edit, 
  AlertTriangle,
  Filter,
  Download,
  Palette,
  Scissors,
  Shirt
} from "lucide-react";

interface BackendInventoryItem {
  id: string;
  name: string;
  category: string;
  sku: string;
  quantity: number;
  price: number;
  cost: number;
  supplier: string;
  size: string;
  color: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function Inventory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [inventoryItems, setInventoryItems] = useState<BackendInventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  const database = useDatabase();

  const loadInventory = async () => {
    try {
      setLoading(true);
      const response = await database.getInventory(1, 100);
      setInventoryItems(response.data);
    } catch (error) {
      console.error('Failed to load inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);


  const filteredItems = inventoryItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockItems = inventoryItems.filter(item => item.status === 'low_stock' || item.status === 'out_of_stock');

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Fabrics": return Palette;
      case "Accessories": return Shirt;
      case "Sewing Supplies": return Scissors;
      case "Trims": return Package;
      default: return Package;
    }
  };

  const getStockStatus = (status: string) => {
    switch (status) {
      case 'out_of_stock': return { status: "Out of Stock", color: "bg-destructive text-destructive-foreground" };
      case 'low_stock': return { status: "Low Stock", color: "bg-warning text-warning-foreground" };
      case 'in_stock': return { status: "In Stock", color: "bg-success text-success-foreground" };
      default: return { status: "Unknown", color: "bg-secondary text-secondary-foreground" };
    }
  };

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">
            Track stock levels and manage your fashion materials
          </p>
        </div>
        <AddInventoryDialog onItemAdded={loadInventory} />
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by name, category, or SKU..."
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
                // TODO: Implement export functionality
                const csvContent = "data:text/csv;charset=utf-8," + 
                  "Name,SKU,Category,Quantity,Price,Cost,Supplier\n" +
                  filteredItems.map(item => 
                    `${item.name},${item.sku},${item.category},${item.quantity},${item.price},${item.cost},${item.supplier}`
                  ).join("\n");
                const link = document.createElement("a");
                link.setAttribute("href", encodeURI(csvContent));
                link.setAttribute("download", "inventory.csv");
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
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventoryItems.length}</div>
            <p className="text-xs text-muted-foreground">Across all categories</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{lowStockItems.length}</div>
            <p className="text-xs text-muted-foreground">Need restocking</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categories</CardTitle>
            <Palette className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {[...new Set(inventoryItems.map(item => item.category))].length}
            </div>
            <p className="text-xs text-muted-foreground">Product categories</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <Badge className="h-4 w-4 bg-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${inventoryItems.reduce((total, item) => total + (Number(item.price) * item.quantity), 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Estimated inventory value</p>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Card className="border-warning/50 bg-warning/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="w-5 h-5" />
              Low Stock Alert ({lowStockItems.length} items)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
              {lowStockItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 border border-warning/20 bg-background rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.quantity} units - {item.status.replace('_', ' ')}
                    </p>
                  </div>
                  <RestockInventoryDialog item={item} onItemRestocked={loadInventory}>
                    <Button size="sm" variant="outline" className="h-6 text-xs">
                      Restock
                    </Button>
                  </RestockInventoryDialog>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Inventory List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Inventory Items ({filteredItems.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
              <span className="ml-2">Loading inventory...</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No inventory items found.</p>
              {inventoryItems.length === 0 && (
                <p className="text-sm text-muted-foreground mt-2">Start by adding your first inventory item!</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item) => {
                const CategoryIcon = getCategoryIcon(item.category);
                const stockStatus = getStockStatus(item.status);
                
                return (
                  <div key={item.id} className="border border-border rounded-lg p-6 hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center text-white">
                            <CategoryIcon className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">{item.name}</h3>
                            <div className="flex items-center gap-2">
                              <p className="text-sm text-muted-foreground">{item.sku}</p>
                              <Badge variant="secondary">{item.category}</Badge>
                              <Badge className={stockStatus.color}>{stockStatus.status}</Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="font-medium">Current Stock</p>
                            <p className="text-muted-foreground">{item.quantity} units</p>
                          </div>
                          <div>
                            <p className="font-medium">Unit Price</p>
                            <p className="text-muted-foreground">${(Number(item.price) || 0).toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="font-medium">Cost Price</p>
                            <p className="text-muted-foreground">${(Number(item.cost) || 0).toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="font-medium">Supplier</p>
                            <p className="text-muted-foreground">{item.supplier || 'N/A'}</p>
                          </div>
                        </div>
                        
                        <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="font-medium">Size & Color</p>
                            <p className="text-muted-foreground">{item.size} - {item.color}</p>
                          </div>
                          <div>
                            <p className="font-medium">Created</p>
                            <p className="text-muted-foreground">{new Date(item.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 ml-4">
                        <EditInventoryDialog item={item} onItemUpdated={loadInventory} />
                        <RestockInventoryDialog item={item} onItemRestocked={loadInventory} />
                        <DeleteInventoryDialog item={item} onItemDeleted={loadInventory} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}