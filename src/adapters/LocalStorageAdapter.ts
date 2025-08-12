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

export class LocalStorageAdapter implements DatabaseAdapter {
  private storageKeys = {
    users: 'fashionforge_users',
    currentUser: 'fashionforge_user',
    customers: 'fashionforge_customers',
    inventory: 'fashionforge_inventory',
    orders: 'fashionforge_orders',
    employees: 'fashionforge_employees',
  }

  private getCurrentUserId(): string | null {
    const userStr = localStorage.getItem(this.storageKeys.currentUser)
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        return user.id
      } catch {
        return null
      }
    }
    return null
  }

  private getUserScopedKey(baseKey: string): string {
    const userId = this.getCurrentUserId()
    return userId ? `${baseKey}_${userId}` : baseKey
  }

  private getFromStorage<T>(key: string): T[] {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : []
  }

  private saveToStorage<T>(key: string, data: T[]): void {
    localStorage.setItem(key, JSON.stringify(data))
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9)
  }

  async login(credentials: LoginRequest): Promise<ApiResponse<User>> {
    await new Promise(resolve => setTimeout(resolve, 500)) // Simulate API delay
    
    const users = this.getFromStorage<(User & { password: string })>(this.storageKeys.users)
    const user = users.find(u => u.email === credentials.email && u.password === credentials.password)
    
    if (!user) {
      throw new Error('Invalid credentials')
    }
    
    return { data: user, message: 'Login successful' }
  }

  async register(userData: CreateUserRequest): Promise<ApiResponse<User>> {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const users = this.getFromStorage<User>(this.storageKeys.users)
    
    if (users.some(u => u.email === userData.email)) {
      throw new Error('User already exists')
    }
    
    const newUser: User & { password: string } = {
      id: this.generateId(),
      email: userData.email,
      password: userData.password,
      full_name: userData.full_name,
      company: userData.company,
      role: userData.role,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    users.push(newUser)
    this.saveToStorage(this.storageKeys.users, users)
    
    return { data: newUser, message: 'Registration successful' }
  }

  async getCustomers(page = 1, limit = 10): Promise<PaginatedResponse<Customer>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const customers = this.getFromStorage<Customer>(this.getUserScopedKey(this.storageKeys.customers))
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedData = customers.slice(startIndex, endIndex)
    
    return {
      data: paginatedData,
      pagination: {
        page,
        limit,
        total: customers.length,
        totalPages: Math.ceil(customers.length / limit)
      }
    }
  }

  async createCustomer(customerData: CreateCustomerRequest): Promise<ApiResponse<Customer>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.customers)
    const customers = this.getFromStorage<Customer>(storageKey)
    
    const newCustomer: Customer = {
      id: this.generateId(),
      ...customerData,
      total_orders: 0,
      total_spent: 0,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    customers.push(newCustomer)
    this.saveToStorage(storageKey, customers)
    
    return { data: newCustomer, message: 'Customer created successfully' }
  }

  async updateCustomer(id: string, updates: Partial<Customer>): Promise<ApiResponse<Customer>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.customers)
    const customers = this.getFromStorage<Customer>(storageKey)
    const index = customers.findIndex(c => c.id === id)
    
    if (index === -1) {
      throw new Error('Customer not found')
    }
    
    customers[index] = { 
      ...customers[index], 
      ...updates, 
      updated_at: new Date().toISOString() 
    }
    this.saveToStorage(storageKey, customers)
    
    return { data: customers[index], message: 'Customer updated successfully' }
  }

  async deleteCustomer(id: string): Promise<ApiResponse<null>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.customers)
    const customers = this.getFromStorage<Customer>(storageKey)
    const filteredCustomers = customers.filter(c => c.id !== id)
    
    if (customers.length === filteredCustomers.length) {
      throw new Error('Customer not found')
    }
    
    this.saveToStorage(storageKey, filteredCustomers)
    
    return { data: null, message: 'Customer deleted successfully' }
  }

  async getInventory(page = 1, limit = 10): Promise<PaginatedResponse<InventoryItem>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const inventory = this.getFromStorage<InventoryItem>(this.getUserScopedKey(this.storageKeys.inventory))
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedData = inventory.slice(startIndex, endIndex)
    
    return {
      data: paginatedData,
      pagination: {
        page,
        limit,
        total: inventory.length,
        totalPages: Math.ceil(inventory.length / limit)
      }
    }
  }

  async createInventoryItem(itemData: CreateInventoryItemRequest): Promise<ApiResponse<InventoryItem>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.inventory)
    const inventory = this.getFromStorage<InventoryItem>(storageKey)
    
    const newItem: InventoryItem = {
      id: this.generateId(),
      ...itemData,
      status: itemData.quantity > 10 ? 'in_stock' : itemData.quantity > 0 ? 'low_stock' : 'out_of_stock',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    inventory.push(newItem)
    this.saveToStorage(storageKey, inventory)
    
    return { data: newItem, message: 'Inventory item created successfully' }
  }

  async updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<ApiResponse<InventoryItem>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.inventory)
    const inventory = this.getFromStorage<InventoryItem>(storageKey)
    const index = inventory.findIndex(i => i.id === id)
    
    if (index === -1) {
      throw new Error('Inventory item not found')
    }
    
    inventory[index] = { 
      ...inventory[index], 
      ...updates, 
      updated_at: new Date().toISOString() 
    }
    this.saveToStorage(storageKey, inventory)
    
    return { data: inventory[index], message: 'Inventory item updated successfully' }
  }

  async deleteInventoryItem(id: string): Promise<ApiResponse<null>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.inventory)
    const inventory = this.getFromStorage<InventoryItem>(storageKey)
    const filteredInventory = inventory.filter(i => i.id !== id)
    
    if (inventory.length === filteredInventory.length) {
      throw new Error('Inventory item not found')
    }
    
    this.saveToStorage(storageKey, filteredInventory)
    
    return { data: null, message: 'Inventory item deleted successfully' }
  }

  async getOrders(page = 1, limit = 10): Promise<PaginatedResponse<Order>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const orders = this.getFromStorage<Order>(this.getUserScopedKey(this.storageKeys.orders))
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedData = orders.slice(startIndex, endIndex)
    
    return {
      data: paginatedData,
      pagination: {
        page,
        limit,
        total: orders.length,
        totalPages: Math.ceil(orders.length / limit)
      }
    }
  }

  async createOrder(orderData: CreateOrderRequest): Promise<ApiResponse<Order>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const ordersKey = this.getUserScopedKey(this.storageKeys.orders)
    const customersKey = this.getUserScopedKey(this.storageKeys.customers)
    
    const orders = this.getFromStorage<Order>(ordersKey)
    const customers = this.getFromStorage<Customer>(customersKey)
    
    const customer = customers.find(c => c.id === orderData.customer_id)
    
    if (!customer) {
      throw new Error('Customer not found')
    }

    const total = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    
    const newOrder: Order = {
      id: this.generateId(),
      customer_id: orderData.customer_id,
      customer_name: customer.name,
      items: orderData.items.map(item => ({ ...item, id: this.generateId() })),
      total_amount: total,
      status: 'pending',
      payment_status: 'pending',
      shipping_address: orderData.shipping_address,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    orders.push(newOrder)
    this.saveToStorage(ordersKey, orders)
    
    return { data: newOrder, message: 'Order created successfully' }
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<ApiResponse<Order>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.orders)
    const orders = this.getFromStorage<Order>(storageKey)
    const index = orders.findIndex(o => o.id === id)
    
    if (index === -1) {
      throw new Error('Order not found')
    }
    
    orders[index] = { 
      ...orders[index], 
      ...updates, 
      updated_at: new Date().toISOString() 
    }
    this.saveToStorage(storageKey, orders)
    
    return { data: orders[index], message: 'Order updated successfully' }
  }

  async deleteOrder(id: string): Promise<ApiResponse<null>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.orders)
    const orders = this.getFromStorage<Order>(storageKey)
    const filteredOrders = orders.filter(o => o.id !== id)
    
    if (orders.length === filteredOrders.length) {
      throw new Error('Order not found')
    }
    
    this.saveToStorage(storageKey, filteredOrders)
    
    return { data: null, message: 'Order deleted successfully' }
  }

  async getEmployees(page = 1, limit = 10): Promise<PaginatedResponse<Employee>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const employees = this.getFromStorage<Employee>(this.getUserScopedKey(this.storageKeys.employees))
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedData = employees.slice(startIndex, endIndex)
    
    return {
      data: paginatedData,
      pagination: {
        page,
        limit,
        total: employees.length,
        totalPages: Math.ceil(employees.length / limit)
      }
    }
  }

  async createEmployee(employeeData: CreateEmployeeRequest): Promise<ApiResponse<Employee>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.employees)
    const employees = this.getFromStorage<Employee>(storageKey)
    
    const newEmployee: Employee = {
      id: this.generateId(),
      ...employeeData,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    employees.push(newEmployee)
    this.saveToStorage(storageKey, employees)
    
    return { data: newEmployee, message: 'Employee created successfully' }
  }

  async updateEmployee(id: string, updates: Partial<Employee>): Promise<ApiResponse<Employee>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.employees)
    const employees = this.getFromStorage<Employee>(storageKey)
    const index = employees.findIndex(e => e.id === id)
    
    if (index === -1) {
      throw new Error('Employee not found')
    }
    
    employees[index] = { 
      ...employees[index], 
      ...updates, 
      updated_at: new Date().toISOString() 
    }
    this.saveToStorage(storageKey, employees)
    
    return { data: employees[index], message: 'Employee updated successfully' }
  }

  async deleteEmployee(id: string): Promise<ApiResponse<null>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const storageKey = this.getUserScopedKey(this.storageKeys.employees)
    const employees = this.getFromStorage<Employee>(storageKey)
    const filteredEmployees = employees.filter(e => e.id !== id)
    
    if (employees.length === filteredEmployees.length) {
      throw new Error('Employee not found')
    }
    
    this.saveToStorage(storageKey, filteredEmployees)
    
    return { data: null, message: 'Employee deleted successfully' }
  }

  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    // Use user-scoped keys for all data
    const customers = this.getFromStorage<Customer>(this.getUserScopedKey(this.storageKeys.customers))
    const orders = this.getFromStorage<Order>(this.getUserScopedKey(this.storageKeys.orders))
    const inventory = this.getFromStorage<InventoryItem>(this.getUserScopedKey(this.storageKeys.inventory))
    
    const totalRevenue = orders.reduce((sum, order) => sum + order.total_amount, 0)
    const recentOrders = orders.slice(-5).reverse()
    
    // Calculate actual sales trend from orders (last 7 days)
    const salesTrend = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - i))
      const dateStr = date.toISOString().split('T')[0]
      
      const dayOrders = orders.filter(order => {
        const orderDate = new Date(order.created_at).toISOString().split('T')[0]
        return orderDate === dateStr
      })
      
      return {
        date: dateStr,
        sales: dayOrders.length,
        revenue: dayOrders.reduce((sum, order) => sum + order.total_amount, 0)
      }
    })
    
    // Calculate top products from actual orders
    const productSales = new Map<string, { item: InventoryItem, sales: number, revenue: number }>()
    
    orders.forEach(order => {
      order.items.forEach(orderItem => {
        const inventoryItem = inventory.find(item => item.id === orderItem.id)
        if (inventoryItem) {
          const existing = productSales.get(inventoryItem.id) || {
            item: inventoryItem,
            sales: 0,
            revenue: 0
          }
          existing.sales += orderItem.quantity
          existing.revenue += orderItem.price * orderItem.quantity
          productSales.set(inventoryItem.id, existing)
        }
      })
    })
    
    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5)
      .map(({ item, sales, revenue }) => ({
        id: item.id,
        name: item.name,
        sales,
        revenue
      }))
    
    const stats: DashboardStats = {
      totalCustomers: customers.length,
      totalOrders: orders.length,
      totalRevenue,
      totalProducts: inventory.length,
      recentOrders,
      topProducts,
      salesTrend
    }
    
    return { data: stats, message: 'Dashboard stats retrieved successfully' }
  }
}
