import axios from 'axios';
import type { Cart, Order, Product, User } from '../types';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api' });

/** Identifiant de panier anonyme, généré une fois puis conservé dans le navigateur. */
export function getCartId(): string {
  let id = localStorage.getItem('cartId');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('cartId', id);
  }
  return id;
}

// Intercepteur : ajoute automatiquement x-cart-id et le JWT (s'il existe) à chaque requête
api.interceptors.request.use((config) => {
  config.headers['x-cart-id'] = getCartId();
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const productApi = {
  list: () => api.get<Product[]>('/products').then((r) => r.data),
};

export const cartApi = {
  get: () => api.get<Cart>('/cart').then((r) => r.data),
  add: (productId: string, quantity = 1) => api.post<Cart>('/cart/items', { productId, quantity }).then((r) => r.data),
  update: (productId: string, quantity: number) => api.put<Cart>(`/cart/items/${productId}`, { quantity }).then((r) => r.data),
  remove: (productId: string) => api.delete<Cart>(`/cart/items/${productId}`).then((r) => r.data),
};

export const paymentApi = {
  createIntent: (email: string) =>
    api.post<{ clientSecret: string; orderId: string; amount: number }>('/payment/create-intent', { email }).then((r) => r.data),
  confirm: (orderId: string) => api.post<Order>(`/payment/confirm/${orderId}`).then((r) => r.data),
};

export const orderApi = {
  mine: () => api.get<Order[]>('/orders/mine').then((r) => r.data),
};

export const authApi = {
  login: (email: string, password: string) => api.post<{ token: string; user: User }>('/auth/login', { email, password }).then((r) => r.data),
  register: (name: string, email: string, password: string) =>
    api.post<{ token: string; user: User }>('/auth/register', { name, email, password }).then((r) => r.data),
};
