// Simple in-memory store to simulate backend/state for the wireframe.
// This is intentionally minimal and not persisted across reloads.

export type ProductStatus = "pending" | "approved" | "rejected";

export type Product = {
  id: number;
  name: string;
  price: number;
  seller: string;
  category: string;
  rating: number;
  inStock: boolean;
  image: string; // Keep for backward compatibility (first image)
  images?: string[]; // Multiple images support
  upc?: string; // Universal Product Code
  description?: string;
  adminStatus: ProductStatus;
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
  trackingId?: string;
  sourceInfo?: string;
};

export type Shipment = {
  id: string;
  date: string;
  product: string;
  /**
   * High-level origin (e.g. marketplace / consolidation country)
   */
  origin: string;
  /**
   * High-level destination (e.g. country / city)
   */
  destination?: string;
  /**
   * Shipment progress status (New, Processing, In Transit, Delivered, etc.)
   */
  status: string;
  /**
   * Finance status (Pending Payment, Pending Finance Verification, Paid, Failed, etc.)
   */
  paymentStatus?: string;
  /**
   * Selected payment method (card, wallet, bank-transfer, etc.)
   */
  paymentMethod?: string;
  /**
   * Optional URL / base64 preview for bank transfer proof screenshot
   */
  paymentProof?: string;
  /**
   * Final shipping cost that customer needs to pay
   */
  cost: number;
  /**
   * Estimated delivery days label
   */
  days: string;
};

export type LocationAddress = {
  id: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  latitude: number;
  longitude: number;
  createdAt: string;
};

export type CustomerTier = "normal" | "prime" | "pro";

export type Customer = {
  id: number;
  cin: string;
  fullName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  locationId?: string;
  tier?: CustomerTier;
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
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=800&fit=crop",
      "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&h=800&fit=crop",
    ],
    upc: "123456789012",
    adminStatus: "approved",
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
    upc: "234567890123",
    adminStatus: "approved",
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
    upc: "345678901234",
    adminStatus: "approved",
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
    upc: "456789012345",
    adminStatus: "approved",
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
    upc: "567890123456",
    adminStatus: "approved",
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
    upc: "678901234567",
    adminStatus: "approved",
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
    upc: "789012345678",
    adminStatus: "approved",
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
    upc: "890123456789",
    adminStatus: "approved",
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
    upc: "901234567890",
    adminStatus: "approved",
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
    upc: "012345678901",
    adminStatus: "approved",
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
    upc: "123456789012",
    adminStatus: "approved",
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
    upc: "234567890123",
    adminStatus: "approved",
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
    upc: "345678901234",
    adminStatus: "approved",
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
    upc: "456789012345",
    adminStatus: "approved",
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
    upc: "567890123456",
    adminStatus: "approved",
  },
  {
    id: 16,
    name: "Mirrorless Camera Starter Kit",
    price: 649.99,
    seller: "PhotoPro Store",
    category: "Electronics",
    rating: 4.8,
    inStock: true,
    upc: "678901234567",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&h=800&fit=crop",
    adminStatus: "approved",
  },
];

// Sample pending products for admin approval
const pendingProducts: Product[] = [
  {
    id: 17,
    name: "Wireless Gaming Mouse Pro",
    price: 79.99,
    seller: "GamePro Store",
    category: "Electronics",
    rating: 0,
    inStock: true,
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&h=800&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&h=800&fit=crop",
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop",
      "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&h=800&fit=crop",
    ],
    upc: "123456789012",
    description: "High-performance wireless gaming mouse with RGB lighting and precision sensor",
    adminStatus: "pending",
  },
  {
    id: 18,
    name: "Ergonomic Keyboard with Wrist Rest",
    price: 129.99,
    seller: "WorkSpace Pro",
    category: "Accessories",
    rating: 0,
    inStock: true,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&h=800&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&h=800&fit=crop",
      "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&h=800&fit=crop",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
    ],
    upc: "234567890123",
    description: "Comfortable ergonomic keyboard designed for long typing sessions",
    adminStatus: "pending",
  },
  {
    id: 19,
    name: "Portable SSD 1TB External Drive",
    price: 149.99,
    seller: "TechGear Store",
    category: "Electronics",
    rating: 0,
    inStock: true,
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&h=800&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&h=800&fit=crop",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop",
    ],
    upc: "345678901234",
    description: "Fast USB-C portable SSD with 1TB storage capacity",
    adminStatus: "pending",
  },
  {
    id: 20,
    name: "Smart Desk Lamp with Wireless Charging",
    price: 89.99,
    seller: "HomeGlow",
    category: "Accessories",
    rating: 0,
    inStock: true,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=800&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=800&fit=crop",
      "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&h=800&fit=crop",
    ],
    upc: "456789012345",
    description: "Modern desk lamp with built-in wireless charging pad and adjustable brightness",
    adminStatus: "pending",
  },
];

let products: Product[] = [...seedProducts, ...pendingProducts];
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
    destination: "India / Mumbai",
    status: "Delivered",
    paymentStatus: "Paid",
    paymentMethod: "card",
    cost: 25.0,
    days: "7-10",
  },
  {
    id: "SHIP-002",
    date: "2025-11-16",
    product: "Nike Shoes from eBay",
    origin: "eBay",
    destination: "India / Delhi",
    status: "In Transit",
    paymentStatus: "Paid",
    paymentMethod: "wallet",
    cost: 45.0,
    days: "10-15",
  },
  {
    id: "SHIP-003",
    date: "2025-11-22",
    product: "Laptop Sleeve",
    origin: "Amazon US",
    destination: "India / Bengaluru",
    status: "Processing",
    paymentStatus: "Pending Finance Verification",
    paymentMethod: "bank-transfer",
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
    sourceInfo: "Marketplace Order",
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
    sourceInfo: "Marketplace Order",
  },
  {
    id: "ORD-003",
    customerId: 1,
    date: "2025-11-20",
    items: [
      {
        productId: 3,
        productName: "Bluetooth Airpodes 20000mAh",
        price: 34.99,
        quantity: 2,
      },
    ],
    total: 69.98,
    status: "Ready for Shipping",
    sourceInfo: "Marketplace Order",
  },
  {
    id: "ORD-004",
    customerId: 1,
    date: "2025-11-21",
    items: [
      {
        productId: 5,
        productName: "Mechanical Gaming Keyboard",
        price: 89.99,
        quantity: 1,
      },
    ],
    total: 89.99,
    status: "Processing",
    sourceInfo: "Marketplace Order",
  },
  {
    id: "ORD-005",
    customerId: 1,
    date: "2025-11-22",
    items: [
      {
        productId: 7,
        productName: "USB-C Hub 7-in-1",
        price: 39.99,
        quantity: 1,
      },
    ],
    total: 39.99,
    status: "New",
    sourceInfo: "Marketplace Order",
  },
];

let customers: Customer[] = [
  // Seed with a demo customer
  {
    id: 1,
    cin: "CIN-000001",
    fullName: "John Doe",
    email: "john.doe@example.com",
    phone: "+1234567890",
    address1: "123 Main Street",
    address2: "",
    city: "New York",
    state: "NY",
    postalCode: "10001",
    country: "USA",
    tier: "normal",
  },
];

let currentCustomerId: number | null = 1; // Default to demo customer

const seedLocationAddresses: LocationAddress[] = [
  {
    id: "LOC-00000001",
    address1: "501, Palm Residency",
    address2: "Near Global Mall",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560001",
    country: "India",
    latitude: 12.9716,
    longitude: 77.5946,
    createdAt: new Date("2025-01-15").toISOString(),
  },
  {
    id: "LOC-00000002",
    address1: "22, Green Park",
    address2: "Opp. Metro Station",
    city: "New Delhi",
    state: "Delhi",
    postalCode: "110016",
    country: "India",
    latitude: 28.5672,
    longitude: 77.2100,
    createdAt: new Date("2025-02-10").toISOString(),
  },
];

let locationAddresses: LocationAddress[] = [...seedLocationAddresses];

// --- Products ---

export function getAllProducts(): Product[] {
  return products;
}

export function getApprovedProducts(): Product[] {
  return products.filter((p) => p.adminStatus === "approved");
}

export function getPendingProducts(): Product[] {
  return products.filter((p) => p.adminStatus === "pending");
}

export function addProduct(product: Omit<Product, "id">): Product {
  const newProduct: Product = {
    id: products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1,
    ...product,
  };
  products.push(newProduct);
  return newProduct;
}

export function updateProductStatus(productId: number, status: ProductStatus) {
  products = products.map((p) =>
    p.id === productId ? { ...p, adminStatus: status } : p
  );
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
    status: "New",
  };

  orders = [newOrder, ...orders];
  clearCart();

  return newOrder;
}

export function updateOrderStatus(orderId: string, status: string) {
  orders = orders.map((o) =>
    o.id === orderId ? { ...o, status } : o
  );
}

export function updateOrdersStatus(orderIds: string[], status: string) {
  orders = orders.map((o) =>
    orderIds.includes(o.id) ? { ...o, status } : o
  );
}

export function getOrdersByStatus(status: string): Order[] {
  return orders.filter((o) => o.status === status);
}

// --- Shipments ---

export function getShipments(): Shipment[] {
  return shipments;
}

export function addShipment(shipment: Shipment) {
  shipments = [shipment, ...shipments];
}

export function getShipmentById(id: string): Shipment | undefined {
  return shipments.find((s) => s.id === id);
}

export function updateShipment(
  id: string,
  changes: Partial<Omit<Shipment, "id">>,
): Shipment | undefined {
  let updated: Shipment | undefined;
  shipments = shipments.map((s) => {
    if (s.id !== id) return s;
    updated = { ...s, ...changes };
    return updated;
  });
  return updated;
}

// --- Customers ---

function generateCIN(): string {
  const count = customers.length + 1;
  return `CIN-${String(count).padStart(6, "0")}`;
}

export function createCustomer(customerData: Omit<Customer, "id" | "cin">): Customer {
  const newCustomer: Customer = {
    id: customers.length + 1,
    cin: generateCIN(),
    ...customerData,
  };
  customers.push(newCustomer);
  return newCustomer;
}

export function getCustomerById(customerId: number): Customer | undefined {
  return customers.find((c) => c.id === customerId);
}

export function getCurrentCustomer(): Customer | null {
  if (!currentCustomerId) return null;
  return getCustomerById(currentCustomerId) || null;
}

export function setCurrentCustomer(customerId: number | null) {
  currentCustomerId = customerId;
}

export function clearCurrentCustomer() {
  currentCustomerId = null;
}

export function getCustomerByEmail(email: string): Customer | undefined {
  return customers.find((c) => c.email === email);
}

// --- Warehouse Addresses ---

export type WarehouseAddress = {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export function getWarehouseAddress(countryCode: string, customerCIN?: string): WarehouseAddress {
  const addressMap: Record<string, Omit<WarehouseAddress, "line2">> = {
    us: {
      line1: "iMarket US Warehouse, 123 Commerce Way",
      city: "Newark",
      state: "NJ",
      postalCode: "07114",
      country: "USA",
    },
    uk: {
      line1: "iMarket UK Warehouse, 45 Global Trade Park",
      city: "London",
      state: "",
      postalCode: "NW10 0PX",
      country: "United Kingdom",
    },
    de: {
      line1: "iMarket EU Warehouse, 9 Logistikstrasse",
      city: "Hamburg",
      state: "",
      postalCode: "20457",
      country: "Germany",
    },
  };

  const baseAddress = addressMap[countryCode] || {
    line1: "iMarket Warehouse",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  };

  return {
    ...baseAddress,
    // line2: customerCIN ? `CIN: ${customerCIN}` : "",
    line2: customerCIN ? `${customerCIN}` : "",
  };
}

// --- Location Addresses ---

function generateLocationId(): string {
  const count = locationAddresses.length + 1;
  return `LOC-${String(count).padStart(8, "0")}`;
}

export function createLocationAddress(addressData: Omit<LocationAddress, "id" | "createdAt">): LocationAddress {
  const newLocation: LocationAddress = {
    id: generateLocationId(),
    ...addressData,
    createdAt: new Date().toISOString(),
  };
  locationAddresses.push(newLocation);
  return newLocation;
}

export function getLocationAddressById(locationId: string): LocationAddress | undefined {
  return locationAddresses.find((loc) => loc.id === locationId);
}

export function getAllLocationAddresses(): LocationAddress[] {
  return locationAddresses;
}

