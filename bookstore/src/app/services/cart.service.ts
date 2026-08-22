import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CartItem, Cart } from '../models/cart.model';
import { Book } from '../models/book.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cartSubject.asObservable();
  cartCount$ = new BehaviorSubject<number>(0);

  getCart(): Cart {
    const items = this.cartSubject.value;
    const total = items.reduce((sum, i) => sum + i.book.price * i.quantity, 0);
    return { items, total };
  }

  addToCart(book: Book, quantity = 1) {
    const items = [...this.cartSubject.value];
    const existing = items.find(i => i.book.id === book.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({ book, quantity });
    }
    this.cartSubject.next(items);
    this.updateCount(items);
  }

  updateQuantity(bookId: number, quantity: number) {
    const items = this.cartSubject.value
      .map(i => i.book.id === bookId ? { ...i, quantity } : i)
      .filter(i => i.quantity > 0);
    this.cartSubject.next(items);
    this.updateCount(items);
  }

  removeFromCart(bookId: number) {
    const items = this.cartSubject.value.filter(i => i.book.id !== bookId);
    this.cartSubject.next(items);
    this.updateCount(items);
  }

  clearCart() {
    this.cartSubject.next([]);
    this.cartCount$.next(0);
  }

  private updateCount(items: CartItem[]) {
    this.cartCount$.next(items.reduce((sum, i) => sum + i.quantity, 0));
  }
}
