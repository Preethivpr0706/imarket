import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShoppingBag, Search, Filter, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const mockProducts = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    price: 49.99,
    seller: "TechGear Store",
    category: "Electronics",
    rating: 4.5,
    inStock: true,
    image: "https://images.pexels.com/photos/3394664/pexels-photo-3394664.jpeg",
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    price: 129.99,
    seller: "FitLife Co.",
    category: "Electronics",
    rating: 4.8,
    inStock: true,
    image: "https://images.pexels.com/photos/2774062/pexels-photo-2774062.jpeg",
  },
  {
    id: 3,
    name: "Portable Power Bank 20000mAh",
    price: 34.99,
    seller: "PowerUp Electronics",
    category: "Electronics",
    rating: 4.6,
    inStock: true,
    image: "https://images.pexels.com/photos/3945684/pexels-photo-3945684.jpeg",
  },
  {
    id: 4,
    name: "HD Webcam 1080p",
    price: 59.99,
    seller: "Vision Tech",
    category: "Electronics",
    rating: 4.4,
    inStock: false,
    image: "https://images.pexels.com/photos/6898859/pexels-photo-6898859.jpeg",
  },
  {
    id: 5,
    name: "Mechanical Gaming Keyboard",
    price: 89.99,
    seller: "GamePro Store",
    category: "Electronics",
    rating: 4.7,
    inStock: true,
    image: "https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg",
  },
  {
    id: 6,
    name: "Wireless Mouse",
    price: 24.99,
    seller: "TechGear Store",
    category: "Electronics",
    rating: 4.3,
    inStock: true,
    image: "https://images.pexels.com/photos/5082564/pexels-photo-5082564.jpeg",
  },
  {
    id: 7,
    name: "USB-C Hub 7-in-1",
    price: 39.99,
    seller: "TechGear Store",
    category: "Accessories",
    rating: 4.5,
    inStock: true,
    image: "https://images.pexels.com/photos/325153/pexels-photo-325153.jpeg",
  },
  {
    id: 8,
    name: "Laptop Stand Aluminum",
    price: 44.99,
    seller: "WorkSpace Pro",
    category: "Accessories",
    rating: 4.6,
    inStock: true,
    image: "https://images.pexels.com/photos/834949/pexels-photo-834949.jpeg",
  },
];

const ProductList = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const filteredProducts = mockProducts.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.seller.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") {
      return a.price - b.price;
    }
    if (sortBy === "price-high") {
      return b.price - a.price;
    }
    if (sortBy === "rating") {
      return b.rating - a.rating;
    }
    // "featured" - leave original order
    return 0;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="customer" userName="John Doe" onLogout={handleLogout} />
      
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Browse Products</h1>
          <p className="text-muted-foreground">Discover amazing products from trusted sellers</p>
        </div>

        <div className="grid lg:grid-cols-[240px_1fr] gap-6">
          {/* Filters Sidebar */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Electronics">Electronics</SelectItem>
                    <SelectItem value="Accessories">Accessories</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button variant="outline" className="w-full" onClick={() => {
                setSearchQuery("");
                setCategoryFilter("all");
                setSortBy("featured");
              }}>
                Clear Filters
              </Button>
            </CardContent>
          </Card>

          {/* Products Grid */}
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products or sellers..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="text-sm text-muted-foreground">
              Showing {sortedProducts.length} products
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedProducts.map((product) => (
                <Card key={product.id} className="shadow-card hover:shadow-elevated transition-shadow">
                  <div className="aspect-square bg-secondary/40 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <CardTitle className="text-lg line-clamp-2">{product.name}</CardTitle>
                      {product.inStock ? (
                        <Badge variant="default" className="bg-success shrink-0">In Stock</Badge>
                      ) : (
                        <Badge variant="secondary" className="shrink-0">Out of Stock</Badge>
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
                        <Link to={`/customer/products/${product.id}`}>View</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductList;
