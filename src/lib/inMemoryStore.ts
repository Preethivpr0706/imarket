// Simple in-memory store to simulate backend/state for the wireframe.
// This is intentionally minimal and not persisted across reloads.

export type Product = {
  id: number;
  name: string;
  price: number;
  seller: string;
  category: string;
  rating: number;
  inStock: boolean;
  image: string;
};

export type CartItem = {
  productId: number;
  quantity: number;
};

export type OrderItem = {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  customerId: number;
  date: string;
  items: OrderItem[];
  total: number;
  status: string;
};

export type Shipment = {
  id: string;
  date: string;
  product: string;
  origin: string;
  status: string;
  cost: number;
  days: string;
};

// --- Seed data for the app ---

const seedProducts: Product[] = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    price: 49.99,
    seller: "TechGear Store",
    category: "Electronics",
    rating: 4.5,
    inStock: true,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    price: 129.99,
    seller: "FitLife Co.",
    category: "Electronics",
    rating: 4.8,
    inStock: true,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop",
  },
  {
    id: 3,
    name: "Bluetooth Airpodes 20000mAh",
    price: 34.99,
    seller: "PowerUp Electronics",
    category: "Electronics",
    rating: 4.6,
    inStock: true,
    image: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&h=800&fit=crop",
  },
  {
    id: 4,
    name: "HD Webcam 1080p",
    price: 59.99,
    seller: "Vision Tech",
    category: "Electronics",
    rating: 4.4,
    inStock: false,
    image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=800&fit=crop",
  },
  {
    id: 5,
    name: "Mechanical Gaming Keyboard",
    price: 89.99,
    seller: "GamePro Store",
    category: "Electronics",
    rating: 4.7,
    inStock: true,
    image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&h=800&fit=crop",
  },
  {
    id: 6,
    name: "Wireless Mouse",
    price: 24.99,
    seller: "TechGear Store",
    category: "Electronics",
    rating: 4.3,
    inStock: true,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop",
  },
  {
    id: 7,
    name: "USB-C Hub 7-in-1",
    price: 39.99,
    seller: "TechGear Store",
    category: "Accessories",
    rating: 4.5,
    inStock: true,
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&h=800&fit=crop",
  },
  {
    id: 8,
    name: "Laptop Stand Aluminum",
    price: 44.99,
    seller: "WorkSpace Pro",
    category: "Accessories",
    rating: 4.6,
    inStock: true,
    image: "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&h=800&fit=crop",
  },
  {
    id: 9,
    name: "4K Ultra HD Monitor 27\"",
    price: 279.99,
    seller: "Vision Tech",
    category: "Electronics",
    rating: 4.7,
    inStock: true,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&h=800&fit=crop",
  },
  {
    id: 10,
    name: "True Wireless Earbuds with ANC",
    price: 89.99,
    seller: "SoundWave Audio",
    category: "Electronics",
    rating: 4.4,
    inStock: true,
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=800&fit=crop",
  },
  {
    id: 11,
    name: "Ergonomic Office Chair",
    price: 199.99,
    seller: "WorkSpace Pro",
    category: "Accessories",
    rating: 4.5,
    inStock: true,
    image: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=800&h=800&fit=crop",
  },
  {
    id: 12,
    name: "USB-C Laptop Docking Station",
    price: 94.99,
    seller: "TechGear Store",
    category: "Accessories",
    rating: 4.3,
    inStock: true,
    image: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&h=800&fit=crop",
  },
  {
    id: 13,
    name: "Compact Bluetooth Speaker",
    price: 39.99,
    seller: "SoundWave Audio",
    category: "Electronics",
    rating: 4.6,
    inStock: true,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&h=800&fit=crop",
  },
  {
    id: 14,
    name: "USB LED Desk Lamp",
    price: 29.99,
    seller: "HomeGlow",
    category: "Accessories",
    rating: 4.2,
    inStock: true,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=800&fit=crop",
  },
  {
    id: 15,
    name: "Waterproof Laptop Backpack 15\"",
    price: 59.99,
    seller: "UrbanCarry",
    category: "Accessories",
    rating: 4.5,
    inStock: true,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop",
  },
  {
    id: 16,
    name: "Mirrorless Camera Starter Kit",
    price: 649.99,
    seller: "PhotoPro Store",
    category: "Electronics",
    rating: 4.8,
    inStock: true,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&h=800&fit=crop",
  },
];

let products: Product[] = [...seedProducts];
let cart: CartItem[] = [
  // Pre-populate cart with a couple of items so "My Cart" is not empty
  { productId: 1, quantity: 1 },
  { productId: 3, quantity: 2 },
];

let shipments: Shipment[] = [
  {
    id: "SHIP-001",
    date: "2025-11-10",
    product: "iPhone Case from Amazon US",
    origin: "Amazon US",
    status: "Delivered",
    cost: 25.0,
    days: "7-10",
  },
  {
    id: "SHIP-002",
    date: "2025-11-16",
    product: "Nike Shoes from eBay",
    origin: "eBay",
    status: "In Transit",
    cost: 45.0,
    days: "10-15",
  },
  {
    id: "SHIP-003",
    date: "2025-11-22",
    product: "Laptop Sleeve",
    origin: "Amazon US",
    status: "Processing",
    cost: 30.0,
    days: "7-10",
  },
];

let orders: Order[] = [
  // Seed with a couple of historical orders so views are not empty
  {
    id: "ORD-001",
    customerId: 1,
    date: "2025-11-15",
    items: [
      {
        productId: 1,
        productName: "Wireless Bluetooth Headphones",
        price: 49.99,
        quantity: 1,
      },
    ],
    total: 49.99,
    status: "Delivered",
  },
  {
    id: "ORD-002",
    customerId: 1,
    date: "2025-11-18",
    items: [
      {
        productId: 2,
        productName: "Smart Fitness Watch",
        price: 129.99,
        quantity: 1,
      },
    ],
    total: 129.99,
    status: "Shipped",
  },
];

// --- Products ---

export function getAllProducts(): Product[] {
  return products;
}

export function setProductActive(productId: number, active: boolean) {
  products = products.map((p) =>
    p.id === productId ? { ...p, inStock: active } : p
  );
}

// --- Cart ---

export function getCartItems(): { items: CartItem[]; total: number } {
  const total = cart.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  return { items: cart, total };
}

export function addToCart(productId: number, quantity: number = 1) {
  const existing = cart.find((c) => c.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }
}

export function clearCart() {
  cart = [];
}

// --- Orders ---

export function getAllOrders(): Order[] {
  return orders;
}

export function getOrdersByCustomer(customerId: number): Order[] {
  return orders.filter((order) => order.customerId === customerId);
}

export function getOrderById(orderId: string): Order | undefined {
  return orders.find((order) => order.id === orderId);
}

export function checkoutCart(customerId: number): Order | null {
  if (!cart.length) return null;

  const items: OrderItem[] = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return {
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: item.quantity,
      };
    })
    .filter((i): i is OrderItem => i !== null);

  if (!items.length) return null;

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const nextIndex = orders.length + 1;
  const id = `ORD-${String(nextIndex).padStart(3, "0")}`;
  const date = new Date().toISOString().slice(0, 10);

  const newOrder: Order = {
    id,
    customerId,
    date,
    items,
    total: Number(total.toFixed(2)),
    status: "Processing",
  };

  orders = [newOrder, ...orders];
  clearCart();

  return newOrder;
}

// --- Shipments ---

export function getShipments(): Shipment[] {
  return shipments;
}

export function addShipment(shipment: Shipment) {
  shipments = [shipment, ...shipments];
}



