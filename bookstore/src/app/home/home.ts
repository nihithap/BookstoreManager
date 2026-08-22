import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookService } from '../services/book.service';
import { CartService } from '../services/cart.service';
import { Book } from '../models/book.model';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  featuredBooks: Book[] = [];
  loading = true;
  apiUrl = environment.apiUrl;

  categories = [
    { name: 'Fiction', icon: '✨' },
    { name: 'Non-Fiction', icon: '🧠' },
    { name: 'Science', icon: '🔬' },
    { name: 'History', icon: '🏛️' },
    { name: 'Biography', icon: '👤' },
    { name: 'Children', icon: '🧸' },
    { name: 'Technology', icon: '💻' },
    { name: 'Self-Help', icon: '💪' },
  ];

  constructor(private bookService: BookService, private cartService: CartService) {}

  ngOnInit() {
    this.bookService.getFeaturedBooks().subscribe({
      next: books => { this.featuredBooks = books; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  addToCart(book: Book) {
    this.cartService.addToCart(book);
  }

  getImageUrl(book: Book): string {
    if (book.imageUrl?.startsWith('http')) return book.imageUrl;
    return book.imageUrl ? `${this.apiUrl}/books/image/${book.id}` : 'assets/book-placeholder.png';
  }
}
