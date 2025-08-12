// Database interfaces for Fashion Forge

export interface User {
  id: string
  email: string
  full_name: string
  company: string
  role: string
  created_at?: string
  updated_at?: string
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
  total_orders: number
  total_spent: number
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface InventoryItem {
  id: string
  name: string
  sku: string
  category: string
  size: string
  color: string
  quantity: number
  price: number
  cost: number
  supplier: string
  status: 'in_stock' | 'low_stock' | 'out_of_stock'
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  customer_id: string
  customer_name: string
  items: OrderItem[]
  total_amount: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  payment_status: 'pending' | 'paid' | 'failed'
  shipping_address: string
  tracking_number?: string
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  inventory_id: string
  name: string
  sku: string
  quantity: number
  price: number
  size: string
  color: string
}

export interface Employee {
  id: string
  full_name: string
  email: string
  phone: string
  department: string
  position: string
  salary: number
  hire_date: string
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

// API Response types
export interface ApiResponse<T> {
  data: T
  message?: string
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Request types
export interface CreateUserRequest {
  email: string
  password: string
  full_name: string
  company: string
  role: string
}

export interface UpdateUserRequest {
  full_name?: string
  company?: string
  role?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface CreateCustomerRequest {
  name: string
  email: string
  phone: string
  address: string
}

export interface CreateInventoryItemRequest {
  name: string
  sku: string
  category: string
  size: string
  color: string
  quantity: number
  price: number
  cost: number
  supplier: string
}

export interface CreateOrderRequest {
  customer_id: string
  items: Omit<OrderItem, 'id'>[]
  shipping_address: string
}

export interface CreateEmployeeRequest {
  full_name: string
  email: string
  phone: string
  department: string
  position: string
  salary: number
  hire_date: string
}

export interface ChangePasswordRequest {
  current_password: string
  new_password: string
}

export interface UpdateUserProfileRequest {
  full_name?: string
  email?: string
  phone?: string
  address?: string
  company?: string
  position?: string
  bio?: string
  timezone?: string
  language?: string
  avatar_url?: string
}
