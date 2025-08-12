import { useEffect, useState } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { WelcomeGuideDialog } from "@/components/dialogs/WelcomeGuideDialog";
import Navbar from "./Navbar";

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const [showWelcomeGuide, setShowWelcomeGuide] = useState(false);

  useEffect(() => {
    // Check if user has seen welcome guide
    const hasSeenWelcome = localStorage.getItem('fashionforge_welcome_seen');
    if (!hasSeenWelcome) {
      // Small delay to ensure page is fully loaded
      const timer = setTimeout(() => {
        setShowWelcomeGuide(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleWelcomeComplete = () => {
    setShowWelcomeGuide(false);
  };

  return (
    <div className="min-h-screen bg-background w-full overflow-x-hidden">
      <Navbar />
      <main className="w-full max-w-none">
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </main>
      
      {/* First-time welcome guide */}
      {showWelcomeGuide && (
        <WelcomeGuideDialog
          isFirstTime={true}
          onComplete={handleWelcomeComplete}
        />
      )}
    </div>
  );
}
