import { useState, useEffect } from 'react'
import { AlertCircle, Wifi, WifiOff } from 'lucide-react'

export function OfflineDetector() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [showNotification, setShowNotification] = useState(false)

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setShowNotification(true)
      setTimeout(() => setShowNotification(false), 3000)
    }

    const handleOffline = () => {
      setIsOnline(false)
      setShowNotification(true)
      setTimeout(() => setShowNotification(false), 5000)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (!showNotification) return null

  return (
    <div
      className={`
        fixed top-4 right-4 z-50 
        flex items-center gap-2 
        px-4 py-3 rounded-lg shadow-lg
        transition-all duration-300
        ${isOnline 
          ? 'bg-green-500 text-white' 
          : 'bg-orange-500 text-white'
        }
      `}
    >
      {isOnline ? (
        <>
          <Wifi className="h-5 w-5" />
          <span className="text-sm font-medium">Back online!</span>
        </>
      ) : (
        <>
          <WifiOff className="h-5 w-5" />
          <span className="text-sm font-medium">Working offline</span>
        </>
      )}
    </div>
  )
}
