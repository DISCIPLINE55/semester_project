// Database adapter interface for easy database switching
export interface DatabaseAdapter {
  // Authentication
  login(credentials: LoginRequest): Promise<ApiResponse<User>>
  register(userData: CreateUserRequest): Promise<ApiResponse<User>>
  
  // Customers
  getCustomers(page?: number, limit?: number): Promise<PaginatedResponse<Customer>>
  createCustomer(customerData: CreateCustomerRequest): Promise<ApiResponse<Customer>>
  updateCustomer(id: string, updates: Partial<Customer>): Promise<ApiResponse<Customer>>
  deleteCustomer(id: string): Promise<ApiResponse<null>>
  
  // Inventory
  getInventory(page?: number, limit?: number): Promise<PaginatedResponse<InventoryItem>>
  createInventoryItem(itemData: CreateInventoryItemRequest): Promise<ApiResponse<InventoryItem>>
  updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<ApiResponse<InventoryItem>>
  deleteInventoryItem(id: string): Promise<ApiResponse<null>>
  
  // Orders
  getOrders(page?: number, limit?: number): Promise<PaginatedResponse<Order>>
  createOrder(orderData: CreateOrderRequest): Promise<ApiResponse<Order>>
  updateOrder(id: string, updates: Partial<Order>): Promise<ApiResponse<Order>>
  deleteOrder(id: string): Promise<ApiResponse<null>>
  
  // Employees
  getEmployees(page?: number, limit?: number): Promise<PaginatedResponse<Employee>>
  createEmployee(employeeData: CreateEmployeeRequest): Promise<ApiResponse<Employee>>
  updateEmployee(id: string, updates: Partial<Employee>): Promise<ApiResponse<Employee>>
  deleteEmployee(id: string): Promise<ApiResponse<null>>
  
  // User Profile
  getUserProfile(id: string): Promise<ApiResponse<User>>;
  updateUserProfile(id: string, updates: Partial<User>): Promise<ApiResponse<User>>;
  changePassword(passwordData: ChangePasswordRequest): Promise<ApiResponse<null>>;
  requestPasswordReset(email: string): Promise<ApiResponse<null>>;
  
  // Analytics
  getDashboardStats(): Promise<ApiResponse<DashboardStats>>;
}

// Dashboard statistics interface
export interface DashboardStats {
  totalCustomers: number
  totalOrders: number
  totalRevenue: number
  totalProducts: number
  recentOrders: Order[]
  topProducts: Array<{
    id: string
    name: string
    sales: number
    revenue: number
  }>
  salesTrend: Array<{
    date: string
    sales: number
    revenue: number
  }>
}

// Import types from database types
import type { 
  User, 
  Customer, 
  InventoryItem, 
  Order, 
  Employee,
  ApiResponse,
  PaginatedResponse,
  LoginRequest,
  CreateUserRequest,
  CreateCustomerRequest,
  CreateInventoryItemRequest,
  CreateOrderRequest,
  CreateEmployeeRequest,
  ChangePasswordRequest,
  UpdateUserProfileRequest
} from '@/types/database'
