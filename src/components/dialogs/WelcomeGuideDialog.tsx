import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Progress } from "@/components/ui/progress";
import { 
  BookOpen, 
  Package, 
  Users, 
  ShoppingCart, 
  UserCheck,
  BarChart3,
  Settings,
  Lightbulb,
  ArrowRight,
  CheckCircle,
  Play,
  Star,
  Zap
} from "lucide-react";

interface WelcomeGuideProps {
  children?: React.ReactNode;
  isFirstTime?: boolean;
  onComplete?: () => void;
}

interface GuideStep {
  id: number;
  title: string;
  description: string;
  icon: React.ElementType;
  content: string;
  features: string[];
  tips?: string[];
}

const guideSteps: GuideStep[] = [
  {
    id: 1,
    title: "Welcome to Fashion Forge",
    description: "Your complete fashion management solution",
    icon: Star,
    content: "Fashion Forge is designed to streamline your fashion business operations. From inventory management to customer relationships, we've got you covered with a comprehensive suite of tools.",
    features: [
      "Inventory Management",
      "Customer Database",
      "Order Processing",
      "Employee Management",
      "Analytics Dashboard"
    ],
    tips: [
      "Start by setting up your profile in the top navigation",
      "Export data regularly for backups and import existing data using CSV features",
      "Explore each section using the sidebar navigation"
    ]
  },
  {
    id: 2,
    title: "Inventory Management",
    description: "Track stock, manage suppliers, and prevent stockouts",
    icon: Package,
    content: "Keep track of all your fashion items, from fabrics to finished garments. Monitor stock levels, set reorder points, and manage supplier relationships efficiently.",
    features: [
      "Real-time stock tracking",
      "Low stock alerts",
      "Supplier management",
      "Category organization",
      "Batch operations"
    ],
    tips: [
      "Use SKU codes for easy identification",
      "Set up low stock alerts to prevent stockouts",
      "Organize items by categories and suppliers"
    ]
  },
  {
    id: 3,
    title: "Customer Management",
    description: "Build relationships and track customer preferences",
    icon: Users,
    content: "Maintain detailed customer profiles, track purchase history, and build stronger relationships with your clients through comprehensive customer data management.",
    features: [
      "Customer profiles",
      "Purchase history",
      "Contact management",
      "Customer segments",
      "Communication logs"
    ],
    tips: [
      "Keep customer information up-to-date",
      "Track preferences for personalized service",
      "Use tags to segment customers effectively"
    ]
  },
  {
    id: 4,
    title: "Order Processing",
    description: "Streamline order fulfillment from creation to delivery",
    icon: ShoppingCart,
    content: "Manage the entire order lifecycle with our intuitive order processing system. From order creation to delivery tracking, ensure smooth operations.",
    features: [
      "Order creation and editing",
      "Status tracking",
      "Payment management",
      "Shipping integration",
      "Order history"
    ],
    tips: [
      "Update order statuses regularly for accurate tracking",
      "Use the quick actions for common operations",
      "Set up automated notifications for status changes"
    ]
  },
  {
    id: 5,
    title: "Employee Management",
    description: "Manage your team and track performance",
    icon: UserCheck,
    content: "Keep track of your team members, their roles, and performance. Manage schedules, track productivity, and ensure smooth operations.",
    features: [
      "Employee profiles",
      "Role management",
      "Performance tracking",
      "Schedule management",
      "Department organization"
    ],
    tips: [
      "Keep employee information current",
      "Assign clear roles and responsibilities",
      "Regular performance reviews help team growth"
    ]
  },
  {
    id: 6,
    title: "Getting Started",
    description: "Quick tips to get you up and running",
    icon: Zap,
    content: "Now that you know the basics, here are some quick tips to help you get started with Fashion Forge efficiently.",
    features: [
      "Import existing data via CSV",
      "Set up your company profile",
      "Configure user preferences",
      "Create your first records",
      "Explore reporting features"
    ],
    tips: [
      "Start with the Dashboard to get an overview",
      "Use the search functionality to find items quickly",
      "Export data regularly for backups",
      "Check the help section for detailed guides"
    ]
  }
];

export function WelcomeGuideDialog({ children, isFirstTime = false, onComplete }: WelcomeGuideProps) {
  const [open, setOpen] = useState(isFirstTime);
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleNext = () => {
    if (currentStep < guideSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setCompleted(true);
      setTimeout(() => {
        setOpen(false);
        onComplete?.();
        // Mark as seen in localStorage
        localStorage.setItem('fashionforge_welcome_seen', 'true');
      }, 1000);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    setOpen(false);
    onComplete?.();
    localStorage.setItem('fashionforge_welcome_seen', 'true');
  };

  const progress = ((currentStep + 1) / guideSteps.length) * 100;

  if (completed) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <div className="flex flex-col items-center text-center space-y-4 py-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <DialogTitle className="text-xl font-semibold">Welcome Complete!</DialogTitle>
              <DialogDescription className="mt-2">
                You're all set to start using Fashion Forge. Happy managing!
              </DialogDescription>
            </div>
            <Button onClick={() => setOpen(false)} className="w-full">
              Get Started
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const currentStepData = guideSteps[currentStep];
  const StepIcon = currentStepData.icon;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm">
            <BookOpen className="w-4 h-4 mr-2" />
            User Guide
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-[95vw] sm:max-w-[90vw] md:max-w-3xl lg:max-w-5xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              <DialogTitle>Fashion Forge Guide</DialogTitle>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                Step {currentStep + 1} of {guideSteps.length}
              </span>
              <Badge variant="secondary">{Math.round(progress)}%</Badge>
            </div>
          </div>
          <Progress value={progress} className="w-full" />
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <StepIcon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{currentStepData.title}</CardTitle>
                    <CardDescription>{currentStepData.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  {currentStepData.content}
                </p>

                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" />
                    Key Features
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {currentStepData.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {currentStepData.tips && (
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Star className="w-4 h-4" />
                      Pro Tips
                    </h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {currentStepData.tips.map((tip, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="w-1 h-1 bg-muted-foreground rounded-full mt-2 flex-shrink-0" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Step Navigation */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Guide Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {guideSteps.map((step, index) => {
                    const Icon = step.icon;
                    const isActive = index === currentStep;
                    const isCompleted = index < currentStep;
                    
                    return (
                      <div
                        key={step.id}
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                          isActive
                            ? 'bg-primary/10 border border-primary/20'
                            : isCompleted
                            ? 'bg-green-50 border border-green-200'
                            : 'hover:bg-muted/50'
                        }`}
                        onClick={() => setCurrentStep(index)}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                          isActive
                            ? 'bg-primary text-primary-foreground'
                            : isCompleted
                            ? 'bg-green-600 text-white'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <Icon className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-medium truncate ${
                            isActive ? 'text-primary' : 'text-foreground'
                          }`}>
                            {step.title}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <a href="#/dashboard">
                      <BarChart3 className="w-4 h-4 mr-2" />
                      View Dashboard
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <a href="#/inventory">
                      <Package className="w-4 h-4 mr-2" />
                      Manage Inventory
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <a href="#/customers">
                      <Users className="w-4 h-4 mr-2" />
                      View Customers
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          <div className="flex gap-2">
            {!isFirstTime && (
              <Button variant="ghost" onClick={handleSkip}>
                Close Guide
              </Button>
            )}
            {isFirstTime && currentStep > 0 && (
              <Button variant="ghost" onClick={handleSkip}>
                Skip Guide
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {currentStep > 0 && (
              <Button variant="outline" onClick={handlePrevious}>
                Previous
              </Button>
            )}
            <Button onClick={handleNext}>
              {currentStep === guideSteps.length - 1 ? (
                <>
                  Complete
                  <CheckCircle className="w-4 h-4 ml-2" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
