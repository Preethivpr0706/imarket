import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Package, Globe, Shield, Zap, Star, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

// Mock product data
const featuredProducts = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    price: 49.99,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
    seller: "TechGear Store",
    rating: 4.5,
    inStock: true,
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    price: 129.99,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop",
    seller: "FitLife Co.",
    rating: 4.8,
    inStock: true,
  },
  {
    id: 3,
    name: "Bluetooth Airpodes 20000mAh",
    price: 34.99,
    image: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&h=800&fit=crop",
    seller: "PowerUp Electronics",
    rating: 4.6,
    inStock: true,
  },
  {
    id: 4,
    name: "HD Webcam 1080p",
    price: 59.99,
    image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=800&fit=crop",
    seller: "Vision Tech",
    rating: 4.4,
    inStock: false,
  },
  {
    id: 5,
    name: "Mechanical Gaming Keyboard",
    price: 89.99,
    image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&h=800&fit=crop",
    seller: "GamePro Store",
    rating: 4.7,
    inStock: true,
  },
  {
    id: 6,
    name: "Wireless Mouse",
    price: 24.99,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop",
    seller: "TechGear Store",
    rating: 4.3,
    inStock: true,
  },
];

const Index = () => {
  const scrollToFeaturedProducts = () => {
    const featuredSection = document.getElementById("featured-products");
    if (featuredSection) {
      featuredSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero py-20 text-white">
        <div className="container relative z-10">
          <div className="max-w-3xl animate-fade-in">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Shop Global, Ship Smart
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white/90">
              Your complete e-commerce solution with international forward shipping services
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" variant="secondary" className="shadow-elevated" onClick={scrollToFeaturedProducts}>
                Start Shopping
              </Button>
              <Button size="lg" variant="outline" asChild className="bg-white/10 backdrop-blur border-white/20 hover:bg-white/20 text-white">
                <Link to="/seller/register">Become a Seller</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-secondary/30">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="shadow-card">
              <CardHeader>
                <Globe className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Global Marketplace</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Shop from sellers worldwide with ease
                </CardDescription>
              </CardContent>
            </Card>
            
            <Card className="shadow-card">
              <CardHeader>
                <Package className="h-10 w-10 text-accent mb-2" />
                <CardTitle>Forward Shipping</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Ship packages from US/International sites to your doorstep
                </CardDescription>
              </CardContent>
            </Card>
            
            <Card className="shadow-card">
              <CardHeader>
                <Shield className="h-10 w-10 text-success mb-2" />
                <CardTitle>Secure Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Your transactions are protected and encrypted
                </CardDescription>
              </CardContent>
            </Card>
            
            <Card className="shadow-card">
              <CardHeader>
                <Zap className="h-10 w-10 text-warning mb-2" />
                <CardTitle>Fast Delivery</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Track your orders in real-time with quick delivery
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section id="featured-products" className="py-16">
        <div className="container">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Products</h2>
              <p className="text-muted-foreground">Discover amazing deals from trusted sellers</p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/customer/products">View All</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <Card key={product.id} className="shadow-card hover:shadow-elevated transition-shadow overflow-hidden">
                <div className="aspect-square bg-secondary/40 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-lg line-clamp-1">{product.name}</CardTitle>
                    {product.inStock ? (
                      <Badge variant="default" className="bg-success">In Stock</Badge>
                    ) : (
                      <Badge variant="secondary">Out of Stock</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-warning">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-sm font-medium">{product.rating}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">by {product.seller}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-primary">${product.price}</span>
                    <Button size="sm" asChild disabled={!product.inStock}>
                      <Link to={`/customer/products/${product.id}`}>View Details</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Forward Shipping CTA */}
      <section className="py-16 bg-gradient-to-br from-accent/10 to-primary/10">
        <div className="container">
          <Card className="shadow-elevated overflow-hidden">
            <div className="grid md:grid-cols-2 gap-8 p-8">
              <div className="flex flex-col justify-center">
                <h2 className="text-3xl font-bold mb-4">Need Forward Shipping?</h2>
                <p className="text-lg text-muted-foreground mb-6">
                  Order from Amazon US, eBay, or any international site and ship to our consolidation center. 
                  We'll deliver it to your doorstep anywhere in the world.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" variant="default" asChild>
                    <Link to="/customer/shipment/new">Request Shipment</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link to="/customer/shipments">Track Shipments</Link>
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-center">
                <Package className="h-48 w-48 text-primary/20" />
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t py-12">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <Link to="/" className="flex items-center gap-2 font-bold text-xl mb-4">
                <Package className="h-6 w-6 text-primary" />
                <span>iMarket</span>
              </Link>
              <p className="text-sm text-muted-foreground">
                Your trusted partner for global e-commerce and forward shipping
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">For Customers</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/customer/products" className="hover:text-primary">Browse Products</Link></li>
                <li><Link to="/customer/shipment/new" className="hover:text-primary">Forward Shipping</Link></li>
                <li><Link to="/customer/register" className="hover:text-primary">Create Account</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">For Sellers</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/seller/register" className="hover:text-primary">Become a Seller</Link></li>
                <li><Link to="/seller/login" className="hover:text-primary">Seller Login</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">Help Center</a></li>
                <li><a href="#" className="hover:text-primary">Contact Us</a></li>
                <li><a href="#" className="hover:text-primary">Terms & Privacy</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2025 iMarket. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
