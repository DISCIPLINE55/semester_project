import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserProfileDialog } from "@/components/dialogs/UserProfileDialog";
import { WelcomeGuideDialog } from "@/components/dialogs/WelcomeGuideDialog";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { 
  Menu, 
  X, 
  Home, 
  Users, 
  Package, 
  ShoppingCart, 
  UserCheck,
  LogOut,
  User,
  BookOpen,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  name: string;
  href: string;
  icon: any;
}

const navigation: NavItem[] = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Inventory", href: "/inventory", icon: Package },
  { name: "Orders", href: "/orders", icon: ShoppingCart },
  { name: "Employees", href: "/employees", icon: UserCheck },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Load user data from localStorage or auth context
    const updateUserData = () => {
      const storedUser = localStorage.getItem('fashionforge_user');
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      } else if (user) {
        setCurrentUser(user);
      }
    };
    
    // Initial load
    updateUserData();
    
    // Listen for localStorage changes (when avatar is updated)
    const handleStorageChange = () => updateUserData();
    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for manual updates within the same window
    const interval = setInterval(updateUserData, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Signed out",
      description: "You have been successfully signed out",
    });
  };

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-card/95 w-full">
      <div className="w-full max-w-none px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 w-full">
          <div className="flex items-center min-w-0 flex-1">
            <div className="flex-shrink-0 flex items-center min-w-0">
              <Link to="/" className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent truncate">
                Fashion Forge
              </Link>
              <Badge variant="secondary" className="ml-1 sm:ml-2 text-xs hidden xs:inline-flex">
                Pro
              </Badge>
            </div>
            <div className="hidden md:ml-4 lg:ml-8 md:flex md:space-x-2 lg:space-x-4 flex-1 max-w-2xl">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "inline-flex items-center px-2 lg:px-3 py-2 text-xs lg:text-sm font-medium rounded-md transition-colors whitespace-nowrap",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    <Icon className="w-3 h-3 lg:w-4 lg:h-4 mr-1 lg:mr-2" />
                    <span className="hidden lg:inline">{item.name}</span>
                    <span className="lg:hidden">{item.name.slice(0, 3)}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="hidden md:flex md:items-center space-x-2 lg:space-x-4 flex-shrink-0">
            <WelcomeGuideDialog>
              <Button variant="ghost" size="sm" className="px-2 lg:px-3">
                <BookOpen className="w-4 h-4 lg:mr-2" />
                <span className="hidden lg:inline">Guide</span>
              </Button>
            </WelcomeGuideDialog>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="px-2 lg:px-3 flex items-center">
                  <Avatar className="h-6 w-6 mr-0 lg:mr-2">
                    <AvatarImage src={currentUser?.avatar_url} alt={currentUser?.full_name || 'User'} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {(currentUser?.full_name || currentUser?.name || 'User').split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden lg:inline max-w-24 truncate">
                    {currentUser?.full_name || currentUser?.name || user?.full_name || user?.email?.split('@')[0] || 'Profile'}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex items-center justify-start gap-2 p-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={currentUser?.avatar_url} alt={currentUser?.full_name || 'User'} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {(currentUser?.full_name || currentUser?.name || 'User').split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">{currentUser?.full_name || currentUser?.name || 'User'}</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {currentUser?.email || user?.email || 'user@example.com'}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <UserProfileDialog>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile Settings</span>
                  </DropdownMenuItem>
                </UserProfileDialog>
                <WelcomeGuideDialog>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <BookOpen className="mr-2 h-4 w-4" />
                    <span>User Guide</span>
                  </DropdownMenuItem>
                </WelcomeGuideDialog>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="md:hidden flex items-center ml-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden w-full">
          <div className="px-3 pt-2 pb-3 space-y-1 bg-card border-t border-border overflow-hidden">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center px-3 py-3 text-base font-medium rounded-md transition-colors w-full",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
            <div className="border-t border-border pt-4 mt-4 space-y-2">
              <UserProfileDialog>
                <Button variant="ghost" size="sm" className="w-full justify-start px-3 py-3">
                  <User className="w-4 h-4 mr-3 flex-shrink-0" />
                  <span className="truncate">{currentUser?.full_name || currentUser?.name || user?.full_name || user?.email?.split('@')[0] || 'Profile'}</span>
                </Button>
              </UserProfileDialog>
              <WelcomeGuideDialog>
                <Button variant="ghost" size="sm" className="w-full justify-start px-3 py-3">
                  <BookOpen className="w-4 h-4 mr-3 flex-shrink-0" />
                  <span>User Guide</span>
                </Button>
              </WelcomeGuideDialog>
              <Button variant="outline" size="sm" className="w-full justify-start px-3 py-3" onClick={handleSignOut}>
                <LogOut className="w-4 h-4 mr-3 flex-shrink-0" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}