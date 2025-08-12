// Database configuration - easily switch between different database backends
export const DATABASE_CONFIG = {
  // Set to 'localStorage' for development/prototyping, 'mysql' for MySQL backend, 'supabase' for Supabase
  mode: 'mysql' as 'localStorage' | 'mysql' | 'supabase',
  
  // API endpoints (will be used when mode is 'api')
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  
  // Headers for API requests
  defaultHeaders: {
    'Content-Type': 'application/json',
  },
  
  // Local storage keys
  storageKeys: {
    users: 'fashionforge_users',
    currentUser: 'fashionforge_user',
    customers: 'fashionforge_customers',
    inventory: 'fashionforge_inventory',
    orders: 'fashionforge_orders',
    employees: 'fashionforge_employees',
  }
}