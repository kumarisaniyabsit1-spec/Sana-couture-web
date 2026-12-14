export interface ProductImage {
  id: number;
  imageUrl: string;
  caption: string;
  sortOrder: number;
}

export interface Product {
  id: number;
  sku: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  name: string;
  description: string;
  fabric: string;
  colorName: string;
  colorHex: string;
  sizes: string[];
  price: number;
  priceFormatted: string;
  imageUrl: string;
  stockQty: number;
  isActive: boolean;
  isFeatured: boolean;
  images: ProductImage[];
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  quantity: number;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productNameSnapshot: string;
  unitPriceSnapshot: number;
  selectedSize: string;
  quantity: number;
}

export interface Order {
  id: number;
  orderReference: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: string;
  deliveryMethod: string;
  status: string;
  totalAmount: number;
  deliveryFee?: number;
  createdAt: string;
  items: OrderItem[];
}

export interface AppUser {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'admin' | string;
}
