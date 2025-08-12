import type { DatabaseAdapter, DashboardStats } from './DatabaseAdapter'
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
  CreateEmployeeRequest
} from '@/types/database'

/**
 * MySQL Database Adapter
 * 
 * This adapter is designed to work with a MySQL backend API.
 * When you're ready to implement MySQL integration, you'll need:
 * 
 * 1. A backend API server (Node.js, Python, PHP, etc.) that connects to MySQL
 * 2. API endpoints for all CRUD operations
 * 3. Update the apiUrl in the configuration
 * 
 * Example MySQL schema for reference:
 * 
 * CREATE TABLE users (
 *   id VARCHAR(36) PRIMARY KEY,
 *   email VARCHAR(255) UNIQUE NOT NULL,
 *   password VARCHAR(255) NOT NULL,
 *   full_name VARCHAR(255),
 *   company VARCHAR(255),
 *   role ENUM('admin', 'user') DEFAULT 'user',
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
 * );
 * 
 * CREATE TABLE customers (
 *   id VARCHAR(36) PRIMARY KEY,
 *   name VARCHAR(255) NOT NULL,
 *   email VARCHAR(255),
 *   phone VARCHAR(50),
 *   address TEXT,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
 * );
 * 
 * // Add similar tables for inventory, orders, employees...
 */

export class MySQLAdapter implements DatabaseAdapter {
  private apiUrl: string
  private defaultHeaders: Record<string, string>

  constructor(apiUrl: string) {
    this.apiUrl = apiUrl
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    }
  }

  private getAuthToken(): string | null {
    const userStr = localStorage.getItem('fashionforge_user')
    if (userStr) {
      try {
        const userData = JSON.parse(userStr)
        return userData.token || null
      } catch {
        return null
      }
    }
    return null
  }

  private async makeApiCall<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const url = `${this.apiUrl}${endpoint}`
    const token = this.getAuthToken()
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.defaultHeaders,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    }

    const response = await fetch(url, config)
    
    if (!response.ok) {
      const text = await response.text();
      let err: any = {};
      try { err = JSON.parse(text); } catch {}
      const message = err.error || err.message || text || `HTTP error! status: ${response.status}`;
      throw new Error(message);
    }

    return response.json()
  }

  async login(credentials: LoginRequest): Promise<ApiResponse<User>> {
    return this.makeApiCall<User>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
  }

  async register(userData: CreateUserRequest): Promise<ApiResponse<User>> {
    return this.makeApiCall<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
  }

  async getCustomers(page = 1, limit = 10): Promise<PaginatedResponse<Customer>> {
    return this.makeApiCall<Customer[]>(`/customers?page=${page}&limit=${limit}`) as Promise<PaginatedResponse<Customer>>
  }

  async createCustomer(customerData: CreateCustomerRequest): Promise<ApiResponse<Customer>> {
    return this.makeApiCall<Customer>('/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    })
  }

  async updateCustomer(id: string, updates: Partial<Customer>): Promise<ApiResponse<Customer>> {
    return this.makeApiCall<Customer>(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async deleteCustomer(id: string): Promise<ApiResponse<null>> {
    return this.makeApiCall<null>(`/customers/${id}`, {
      method: 'DELETE',
    })
  }

  async getInventory(page = 1, limit = 10): Promise<PaginatedResponse<InventoryItem>> {
    return this.makeApiCall<InventoryItem[]>(`/inventory?page=${page}&limit=${limit}`) as Promise<PaginatedResponse<InventoryItem>>
  }

  async createInventoryItem(itemData: CreateInventoryItemRequest): Promise<ApiResponse<InventoryItem>> {
    return this.makeApiCall<InventoryItem>('/inventory', {
      method: 'POST',
      body: JSON.stringify(itemData),
    })
  }

  async updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<ApiResponse<InventoryItem>> {
    return this.makeApiCall<InventoryItem>(`/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async deleteInventoryItem(id: string): Promise<ApiResponse<null>> {
    return this.makeApiCall<null>(`/inventory/${id}`, {
      method: 'DELETE',
    })
  }

  async getOrders(page = 1, limit = 10): Promise<PaginatedResponse<Order>> {
    return this.makeApiCall<Order[]>(`/orders?page=${page}&limit=${limit}`) as Promise<PaginatedResponse<Order>>
  }

  async createOrder(orderData: CreateOrderRequest): Promise<ApiResponse<Order>> {
    return this.makeApiCall<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    })
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<ApiResponse<Order>> {
    return this.makeApiCall<Order>(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async deleteOrder(id: string): Promise<ApiResponse<null>> {
    return this.makeApiCall<null>(`/orders/${id}`, {
      method: 'DELETE',
    })
  }

  async getEmployees(page = 1, limit = 10): Promise<PaginatedResponse<Employee>> {
    return this.makeApiCall<Employee[]>(`/employees?page=${page}&limit=${limit}`) as Promise<PaginatedResponse<Employee>>
  }

  async createEmployee(employeeData: CreateEmployeeRequest): Promise<ApiResponse<Employee>> {
    return this.makeApiCall<Employee>('/employees', {
      method: 'POST',
      body: JSON.stringify(employeeData),
    })
  }

  async updateEmployee(id: string, updates: Partial<Employee>): Promise<ApiResponse<Employee>> {
    return this.makeApiCall<Employee>(`/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }

  async deleteEmployee(id: string): Promise<ApiResponse<null>> {
    return this.makeApiCall<null>(`/employees/${id}`, {
      method: 'DELETE',
    })
  }

  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    return this.makeApiCall<DashboardStats>('/analytics/dashboard')
  }

  async requestPasswordReset(email: string): Promise<ApiResponse<{ message: string; pin?: string }>> {
    return this.makeApiCall<{ message: string; pin?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  }

  async resetPassword(email: string, pin: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    return this.makeApiCall<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, pin, newPassword }),
    })
  }
}
