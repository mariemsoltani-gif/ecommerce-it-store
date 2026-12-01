// Types partagés avec les réponses de l'API
export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image?: string;
}
export interface CartItem { product: Product; quantity: number; subtotal: number }
export interface Cart { items: CartItem[]; total: number; count: number }
export interface OrderItem { name: string; price: number; quantity: number }
export interface Order {
  _id: string;
  email: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'paid' | 'failed';
  createdAt: string;
}
export interface User { id: string; name: string; email: string }
