import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../services/cart.service';
import { CartItem } from '../models/cart.model';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart implements OnInit {
  items: CartItem[] = [];
  apiUrl = environment.apiUrl;

  constructor(private cartService: CartService) {}

  ngOnInit() {
    this.cartService.cart$.subscribe(items => this.items = items);
  }

  get total(): number {
    return this.items.reduce((s, i) => s + i.book.price * i.quantity, 0);
  }

  updateQty(bookId: number, qty: number) {
    this.cartService.updateQuantity(bookId, qty);
  }

  remove(bookId: number) {
    this.cartService.removeFromCart(bookId);
  }

  getImageUrl(item: CartItem): string {
    const book = item.book;
    if (book.imageUrl?.startsWith('http')) return book.imageUrl;
    return book.imageUrl ? `${this.apiUrl}/books/image/${book.id}` : 'assets/book-placeholder.png';
  }
}
