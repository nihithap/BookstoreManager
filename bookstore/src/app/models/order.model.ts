// src/app/models/order.model.ts
import { Book } from './book.model';

export interface OrderItem {
  id?: number;
  book: Book;
  quantity: number;
  price: number;
}

export interface Order {
  id?: number;
  orderDate?: string;
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  totalAmount: number;
  paymentId?: string;
  items: OrderItem[];
  shippingAddress?: string;
}

export interface PlaceOrderRequest {
  items: { bookId: number; quantity: number }[];
  shippingAddress: string;
  totalAmount: number;
}
