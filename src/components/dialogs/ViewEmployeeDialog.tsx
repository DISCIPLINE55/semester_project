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
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Briefcase,
  Shield,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";

interface Employee {
  id: string;
  name: string;
  email: string;
  phone?: string;
  position: string;
  department: string;
  salary?: number;
  hire_date: string;
  status: string;
  address?: string;
  emergency_contact?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface ViewEmployeeDialogProps {
  employee: Employee;
  children?: React.ReactNode;
}

export function ViewEmployeeDialog({ employee, children }: ViewEmployeeDialogProps) {
  const [open, setOpen] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'inactive':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'on_leave':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'active':
        return 'default';
      case 'inactive':
        return 'destructive';
      case 'on_leave':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'inactive':
        return 'Inactive';
      case 'on_leave':
        return 'On Leave';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateWithTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateTenure = (hireDateString: string) => {
    const hireDate = new Date(hireDateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - hireDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    
    if (years > 0) {
      return `${years} year${years > 1 ? 's' : ''}, ${months} month${months > 1 ? 's' : ''}`;
    } else if (months > 0) {
      return `${months} month${months > 1 ? 's' : ''}`;
    } else {
      return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
    }
  };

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
      <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Employee Details
          </DialogTitle>
          <DialogDescription>
            Employee ID: #{employee.id.slice(-8)} • Hired {formatDate(employee.hire_date)}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-muted-foreground" />
                <span className="font-semibold">Personal Information</span>
              </div>
              <div className="pl-7 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-muted-foreground text-sm">Full Name</span>
                    <p className="font-medium">{employee.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-sm">Status</span>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(employee.status)}
                      <Badge variant={getStatusVariant(employee.status)}>
                        {getStatusLabel(employee.status)}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <span className="text-muted-foreground text-sm">Email</span>
                      <p className="text-sm">{employee.email}</p>
                    </div>
                  </div>
                  
                  {employee.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <span className="text-muted-foreground text-sm">Phone</span>
                        <p className="text-sm">{employee.phone}</p>
                      </div>
                    </div>
                  )}
                  
                  {employee.address && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <div>
                        <span className="text-muted-foreground text-sm">Address</span>
                        <p className="text-sm">{employee.address}</p>
                      </div>
                    </div>
                  )}
                  
                  {employee.emergency_contact && (
                    <div className="flex items-start gap-3">
                      <Shield className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <div>
                        <span className="text-muted-foreground text-sm">Emergency Contact</span>
                        <p className="text-sm">{employee.emergency_contact}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Employment Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-muted-foreground" />
                <span className="font-semibold">Employment Information</span>
              </div>
              <div className="pl-7 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-muted-foreground text-sm">Position</span>
                    <p className="font-medium">{employee.position}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-sm">Department</span>
                    <p className="font-medium">{employee.department}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-muted-foreground text-sm">Hire Date</span>
                    <p className="font-medium">{formatDate(employee.hire_date)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-sm">Tenure</span>
                    <p className="font-medium">{calculateTenure(employee.hire_date)}</p>
                  </div>
                </div>

                {employee.salary && (
                  <div>
                    <span className="text-muted-foreground text-sm">Salary</span>
                    <div className="flex items-center gap-2 mt-1">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <p className="font-medium text-lg">${Number(employee.salary).toLocaleString()}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {employee.notes && (
              <>
                <Separator />
                <div className="space-y-2">
                  <span className="font-semibold">Notes</span>
                  <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                    {employee.notes}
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
                  <span className="text-muted-foreground">Record Created:</span>
                  <span>{formatDateWithTime(employee.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated:</span>
                  <span>{formatDateWithTime(employee.updated_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Hire Date:</span>
                  <span>{formatDate(employee.hire_date)}</span>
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
