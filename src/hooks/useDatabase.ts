import { DatabaseAdapter } from '@/adapters/DatabaseAdapter'
import { LocalStorageAdapter } from '@/adapters/LocalStorageAdapter'
import { MySQLAdapter } from '@/adapters/MySQLAdapter'
import { SupabaseAdapter } from '@/adapters/SupabaseAdapter'
import { DATABASE_CONFIG } from '@/config/database'

/**
 * Database hook for easy database adapter switching
 * 
 * This hook returns the appropriate database adapter based on the configuration.
 * To switch databases, just update the mode in DATABASE_CONFIG:
 * 
 * - 'localStorage': For development/prototyping (current)
 * - 'mysql': For MySQL backend API
 * - 'supabase': For Supabase integration
 */

let databaseInstance: DatabaseAdapter | null = null

export function useDatabase(): DatabaseAdapter {
  if (databaseInstance) {
    return databaseInstance
  }

  switch (DATABASE_CONFIG.mode) {
    case 'localStorage':
      databaseInstance = new LocalStorageAdapter()
      break
    case 'mysql':
      databaseInstance = new MySQLAdapter(DATABASE_CONFIG.apiUrl)
      break
    case 'supabase':
      databaseInstance = new SupabaseAdapter()
      break
    default:
      console.warn(`Unknown database mode: ${DATABASE_CONFIG.mode}. Falling back to localStorage.`)
      databaseInstance = new LocalStorageAdapter()
  }

  return databaseInstance
}

// Helper function to reset the database instance (useful for testing or switching modes)
export function resetDatabaseInstance(): void {
  databaseInstance = null
}

// Export the database instance for direct use (backward compatibility)
export const databaseService = useDatabase()