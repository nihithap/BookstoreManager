// src/app/models/cart.model.ts
import { Book } from './book.model';

export interface CartItem {
  id?: number;
  book: Book;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}
