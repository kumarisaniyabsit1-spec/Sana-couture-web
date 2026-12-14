import { auth } from '../lib/firebase';
import type { AppUser, Category, Order, Product } from '../types/store';

async function getOptionalAuthHeaders(): Promise<Record<string, string>> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) return {};
  try {
    const token = await user.getIdToken();
    return { Authorization: `Bearer ${token}` };
  } catch {
    return {};
  }
}

async function getRequiredAuthHeaders(): Promise<Record<string, string>> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to continue.');
  }
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'Request failed. Please try again.');
  }
  return data as T;
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch('/api/categories');
  const data = await handleJson<{ categories: Category[] }>(res);
  return data.categories;
}

export async function fetchProducts(params?: {
  category?: string;
  max?: string | number;
  size?: string;
  featured?: boolean;
  q?: string;
}): Promise<Product[]> {
  const search = new URLSearchParams();
  if (params?.category) search.set('category', params.category);
  if (params?.max !== undefined && String(params.max).trim() !== '') {
    search.set('max', String(params.max));
  }
  if (params?.size) search.set('size', params.size);
  if (params?.featured) search.set('featured', 'true');
  if (params?.q) search.set('q', params.q);

  const qs = search.toString();
  const res = await fetch(`/api/products${qs ? `?${qs}` : ''}`);
  const data = await handleJson<{ products: Product[] }>(res);
  return data.products;
}

export async function fetchProductsByBudget(
  maxBudget: string | number,
  categorySlug?: string,
): Promise<{ maxBudget: number; products: Product[] }> {
  const search = new URLSearchParams({ max: String(maxBudget).trim() });
  if (categorySlug && categorySlug !== 'all') {
    search.set('category', categorySlug);
  }
  const res = await fetch(`/api/products/budget?${search.toString()}`);
  return handleJson<{ maxBudget: number; products: Product[] }>(res);
}

export async function fetchProductById(
  idOrSku: string | number,
): Promise<{ product: Product; related: Product[] }> {
  const res = await fetch(`/api/products/${encodeURIComponent(String(idOrSku))}`);
  return handleJson<{ product: Product; related: Product[] }>(res);
}

export async function submitOrder(payload: {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: string;
  deliveryMethod: string;
  items: { productId: number; selectedSize: string; quantity: number }[];
}): Promise<Order> {
  const authHeaders = await getOptionalAuthHeaders();
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
    },
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ order: Order }>(res);
  return data.order;
}

export async function fetchCurrentUser(): Promise<AppUser | null> {
  const authHeaders = await getOptionalAuthHeaders();
  if (!authHeaders['Authorization']) return null;
  const res = await fetch('/api/auth/me', { headers: authHeaders });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user ?? null;
}

export async function fetchMyOrders(): Promise<Order[]> {
  const authHeaders = await getRequiredAuthHeaders();
  const res = await fetch('/api/orders/my', { headers: authHeaders });
  const data = await handleJson<{ orders: Order[] }>(res);
  return data.orders;
}

export async function adminFetchProducts(): Promise<Product[]> {
  const authHeaders = await getRequiredAuthHeaders();
  const res = await fetch('/api/admin/products', { headers: authHeaders });
  const data = await handleJson<{ products: Product[] }>(res);
  return data.products;
}

export async function adminCreateProduct(payload: {
  sku: string;
  categorySlug: string;
  name: string;
  description: string;
  fabric: string;
  colorName: string;
  colorHex: string;
  sizes: string[];
  price: number;
  imageUrl: string;
  stockQty: number;
  isFeatured: boolean;
}): Promise<Product> {
  const authHeaders = await getRequiredAuthHeaders();
  const res = await fetch('/api/admin/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
    },
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ product: Product }>(res);
  return data.product;
}

export async function adminUpdateProduct(
  id: number,
  payload: Partial<{
    price: number;
    stockQty: number;
    isActive: boolean;
    isFeatured: boolean;
    name: string;
  }>,
): Promise<Product> {
  const authHeaders = await getRequiredAuthHeaders();
  const res = await fetch(`/api/admin/products/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
    },
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ product: Product }>(res);
  return data.product;
}
