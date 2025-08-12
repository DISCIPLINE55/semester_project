import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Users, 
  Package, 
  ShoppingCart, 
  UserCheck,
  Eye,
  Edit,
  Plus,
  BarChart3,
  Shield,
  Database,
  Zap,
  Heart,
  ArrowRight,
  Check,
  Star,
  Sparkles,
  ChevronRight,
  Play,
  BookOpen,
  Lightbulb,
  Target
} from "lucide-react";
import fashionHero from "@/assets/fashion-hero.jpg";

export default function Welcome() {
  const [currentFeature, setCurrentFeature] = useState(0);
  const navigate = useNavigate();

  const features = [
    {
      icon: Users,
      title: "Customer Management",
      description: "Manage your customers with ease",
      details: [
        "Store customer contact information",
        "Track customer order history",
        "View customer details anytime",
        "Edit customer information quickly",
        "Organize customer data efficiently"
      ],
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950"
    },
    {
      icon: Package,
      title: "Inventory Management",
      description: "Keep track of all your fashion items",
      details: [
        "Add products with details (SKU, size, color)",
        "Monitor stock levels in real-time",
        "Get low stock alerts automatically",
        "Update inventory quantities easily",
        "Organize by categories and suppliers"
      ],
      color: "text-green-600",
      bgColor: "bg-green-50 dark:bg-green-950"
    },
    {
      icon: ShoppingCart,
      title: "Order Management",
      description: "Process and track orders efficiently",
      details: [
        "Create orders with multiple items",
        "Track order status (pending, processing, shipped)",
        "Manage payment status",
        "Add tracking numbers for shipments",
        "View comprehensive order details"
      ],
      color: "text-purple-600",
      bgColor: "bg-purple-50 dark:bg-purple-950"
    },
    {
      icon: UserCheck,
      title: "Employee Management",
      description: "Manage your team members",
      details: [
        "Store employee information",
        "Track positions and departments",
        "Monitor hire dates and tenure",
        "Manage employee status",
        "View detailed employee profiles"
      ],
      color: "text-orange-600",
      bgColor: "bg-orange-50 dark:bg-orange-950"
    }
  ];

  const quickActions = [
    { icon: Plus, title: "Add Customer", description: "Register new customers", path: "/customers" },
    { icon: Package, title: "Add Inventory", description: "Add new products", path: "/inventory" },
    { icon: ShoppingCart, title: "Create Order", description: "Process new orders", path: "/orders" },
    { icon: UserCheck, title: "Add Employee", description: "Register team members", path: "/employees" }
  ];

  const systemFeatures = [
    { icon: Database, title: "Real-time Data", description: "All data synced with MySQL database" },
    { icon: Shield, title: "User Isolation", description: "Your data is completely separate and secure" },
    { icon: BarChart3, title: "Live Dashboard", description: "Real-time statistics and insights" },
    { icon: Zap, title: "Fast & Responsive", description: "Built for speed and efficiency" }
  ];

  const handleSkip = () => {
    localStorage.setItem('fashion_forge_welcomed', 'true');
    navigate('/');
  };

  const handleGetStarted = () => {
    localStorage.setItem('fashion_forge_welcomed', 'true');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold">Fashion Forge Suite</h1>
          </div>
          <Button variant="ghost" onClick={handleSkip}>
            Skip Tutorial
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-12">
        {/* Hero Section */}
        <section className="text-center space-y-6">
          <div className="relative max-w-4xl mx-auto">
            <div 
              className="absolute inset-0 rounded-2xl opacity-10 blur-sm"
              style={{
                backgroundImage: `url(${fashionHero})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
            <div className="relative bg-gradient-to-r from-primary/90 to-accent/90 rounded-2xl p-12 text-white">
              <div className="flex items-center justify-center mb-4">
                <Sparkles className="w-12 h-12 mr-3" />
                <h1 className="text-4xl md:text-6xl font-bold">Welcome!</h1>
              </div>
              <p className="text-xl md:text-2xl mb-6 opacity-90">
                Welcome to Fashion Forge Suite - Your Complete Fashion Business Management System
              </p>
              <div className="flex flex-wrap justify-center gap-2 mb-8">
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  Customer Management
                </Badge>
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  Inventory Tracking
                </Badge>
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  Order Processing
                </Badge>
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  Team Management
                </Badge>
              </div>
              <Button 
                onClick={handleGetStarted}
                size="lg" 
                className="bg-white text-primary hover:bg-white/90 font-semibold"
              >
                <Play className="w-5 h-5 mr-2" />
                Get Started
              </Button>
            </div>
          </div>
        </section>

        {/* What You Can Do */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
              <Target className="w-8 h-8 mr-3 text-primary" />
              What You Can Do
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Fashion Forge Suite provides everything you need to manage your fashion business efficiently
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Feature Navigation */}
            <div className="space-y-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <Card 
                    key={index}
                    className={`cursor-pointer transition-all duration-300 ${
                      currentFeature === index ? 'border-primary shadow-lg scale-[1.02]' : 'hover:shadow-md'
                    }`}
                    onClick={() => setCurrentFeature(index)}
                  >
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center text-lg">
                        <div className={`p-2 rounded-lg mr-3 ${feature.bgColor}`}>
                          <Icon className={`w-5 h-5 ${feature.color}`} />
                        </div>
                        {feature.title}
                        {currentFeature === index && <ChevronRight className="w-5 h-5 ml-auto text-primary" />}
                      </CardTitle>
                      <p className="text-muted-foreground text-sm">{feature.description}</p>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>

            {/* Feature Details */}
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <div className={`p-3 rounded-lg mr-3 ${features[currentFeature].bgColor}`}>
                    {(() => {
                      const Icon = features[currentFeature].icon;
                      return <Icon className={`w-6 h-6 ${features[currentFeature].color}`} />;
                    })()}
                  </div>
                  {features[currentFeature].title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {features[currentFeature].details.map((detail, index) => (
                    <li key={index} className="flex items-start">
                      <Check className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{detail}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
              <Zap className="w-8 h-8 mr-3 text-primary" />
              Quick Actions
            </h2>
            <p className="text-muted-foreground text-lg">
              Get started quickly with these common tasks
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Link key={index} to={action.path} onClick={handleGetStarted}>
                  <Card className="h-full hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer border-dashed border-2 hover:border-primary">
                    <CardContent className="p-6 text-center">
                      <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Icon className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="font-semibold mb-2">{action.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{action.description}</p>
                      <Button size="sm" className="w-full">
                        Get Started
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* System Features */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
              <Star className="w-8 h-8 mr-3 text-primary" />
              Why Fashion Forge Suite?
            </h2>
            <p className="text-muted-foreground text-lg">
              Built with modern technology for reliability and performance
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {systemFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="text-center">
                  <CardContent className="p-6">
                    <div className="bg-gradient-to-r from-primary to-accent w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <Separator />

        {/* How to Get Started */}
        <section className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
              <Lightbulb className="w-8 h-8 mr-3 text-primary" />
              How to Get Started
            </h2>
            <p className="text-muted-foreground text-lg">
              Follow these simple steps to begin managing your fashion business
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="text-center">
                <CardContent className="p-8">
                  <div className="bg-primary text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    1
                  </div>
                  <h3 className="font-semibold mb-2">Add Your Data</h3>
                  <p className="text-sm text-muted-foreground">
                    Start by adding your customers, inventory items, and team members to the system
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center">
                <CardContent className="p-8">
                  <div className="bg-primary text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    2
                  </div>
                  <h3 className="font-semibold mb-2">Process Orders</h3>
                  <p className="text-sm text-muted-foreground">
                    Create and manage orders, track status, and handle payments efficiently
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center">
                <CardContent className="p-8">
                  <div className="bg-primary text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    3
                  </div>
                  <h3 className="font-semibold mb-2">Monitor & Grow</h3>
                  <p className="text-sm text-muted-foreground">
                    Use the dashboard to monitor your business performance and make informed decisions
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="text-center space-y-6 py-12">
          <Card className="max-w-2xl mx-auto bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4">Ready to Transform Your Fashion Business?</h2>
              <p className="text-muted-foreground mb-6">
                Join hundreds of fashion entrepreneurs who are already using Fashion Forge Suite to streamline their operations and grow their business.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={handleGetStarted} size="lg" className="font-semibold">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Start Your Journey
                </Button>
                <Button variant="outline" onClick={handleSkip} size="lg">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Skip & Explore
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
