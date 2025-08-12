import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useDatabase } from "@/hooks/useDatabase";
import { Trash2, Loader2 } from "lucide-react";

interface Employee {
  id: string;
  full_name: string;
  email: string;
  department: string;
  position: string;
}

interface DeleteEmployeeDialogProps {
  employee: Employee;
  onEmployeeDeleted?: () => void;
}

export function DeleteEmployeeDialog({ employee, onEmployeeDeleted }: DeleteEmployeeDialogProps) {
  const [loading, setLoading] = useState(false);
  const database = useDatabase();
  const { toast } = useToast();

  const handleDelete = async () => {
    setLoading(true);
    try {
      await database.deleteEmployee(employee.id);
      toast({
        title: "Success!",
        description: `${employee.full_name} has been deleted successfully.`,
      });
      onEmployeeDeleted?.();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete employee",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
          <Trash2 className="w-4 h-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Employee</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete <strong>{employee.full_name}</strong>?
            <br />
            <br />
            This will permanently remove the employee ({employee.position} in {employee.department}) from your system. 
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Employee
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
