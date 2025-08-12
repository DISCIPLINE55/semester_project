import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AddEmployeeDialog } from "@/components/dialogs/AddEmployeeDialog";
import { ViewEmployeeDialog } from "@/components/dialogs/ViewEmployeeDialog";
import { EditEmployeeDialog } from "@/components/dialogs/EditEmployeeDialog";
import { DeleteEmployeeDialog } from "@/components/dialogs/DeleteEmployeeDialog";
import { useDatabase } from "@/hooks/useDatabase";
import { 
  UserCheck, 
  Search, 
  Plus, 
  Eye, 
  Edit,
  Mail,
  Phone,
  Calendar,
  Award,
  Filter,
  Download
} from "lucide-react";

interface BackendEmployee {
  id: string;
  name: string;
  full_name: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  salary: number;
  hire_date: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function Employees() {
  const [searchTerm, setSearchTerm] = useState("");
  const [employees, setEmployees] = useState<BackendEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  
  const database = useDatabase();

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const response = await database.getEmployees(1, 100);
      setEmployees(response.data);
    } catch (error) {
      console.error('Failed to load employees:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);


  const filteredEmployees = employees.filter(emp =>
    emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Employee Management</h1>
          <p className="text-muted-foreground">Manage your team and track performance</p>
        </div>
        <AddEmployeeDialog onEmployeeAdded={loadEmployees} />
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search employees..."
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
                  "Name,Email,Phone,Department,Position,Salary,Status,Hire Date\n" +
                  filteredEmployees.map(emp => 
                    `${emp.full_name},${emp.email},${emp.phone},${emp.department},${emp.position},${emp.salary},${emp.status},${new Date(emp.hire_date).toLocaleDateString()}`
                  ).join("\n");
                const link = document.createElement("a");
                link.setAttribute("href", encodeURI(csvContent));
                link.setAttribute("download", "employees.csv");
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

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees.length}</div>
            <p className="text-xs text-muted-foreground">Active team members</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {employees.filter(emp => emp.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">Active employees</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Departments</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {[...new Set(employees.map(emp => emp.department))].length}
            </div>
            <p className="text-xs text-muted-foreground">Different departments</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="w-5 h-5" />
            Team Members ({filteredEmployees.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
              <span className="ml-2">Loading employees...</span>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No employees found.</p>
              {employees.length === 0 && (
                <p className="text-sm text-muted-foreground mt-2">Start by adding your first employee!</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEmployees.map((employee) => (
              <div key={employee.id} className="border border-border rounded-lg p-6 hover:bg-muted/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {(employee.full_name || '').split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{employee.full_name}</h3>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-muted-foreground">{employee.position}</p>
                          <Badge variant="secondary">{employee.department}</Badge>
                          <Badge className="bg-success text-success-foreground">{employee.status}</Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span>{employee.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{employee.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span>Hired: {new Date(employee.hire_date).toLocaleDateString()}</span>
                      </div>
                      <div className="text-right md:text-left">
                        <p className="font-medium">${(Number(employee.salary) || 0).toLocaleString()}</p>
                        <p className="text-muted-foreground">Annual salary</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    <ViewEmployeeDialog employee={{ ...employee, name: employee.full_name }}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </ViewEmployeeDialog>
                    <EditEmployeeDialog employee={employee} onEmployeeUpdated={loadEmployees} />
                    <DeleteEmployeeDialog employee={employee} onEmployeeDeleted={loadEmployees} />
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