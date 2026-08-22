import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { BookService } from '../services/book.service';
import { CartService } from '../services/cart.service';
import { Book } from '../models/book.model';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './book-detail.html',
  styleUrl: './book-detail.css'
})
export class BookDetail implements OnInit {
  book: Book | null = null;
  loading = true;
  quantity = 1;
  addedToCart = false;
  apiUrl = environment.apiUrl;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookService: BookService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.bookService.getBookById(id).subscribe({
      next: book => { this.book = book; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  addToCart() {
    if (!this.book) return;
    this.cartService.addToCart(this.book, this.quantity);
    this.addedToCart = true;
    setTimeout(() => this.addedToCart = false, 2000);
  }

  buyNow() {
    if (!this.book) return;
    this.cartService.addToCart(this.book, this.quantity);
    this.router.navigate(['/checkout']);
  }

  getImageUrl(): string {
    if (!this.book) return 'assets/book-placeholder.png';
    if (this.book.imageUrl?.startsWith('http')) return this.book.imageUrl;
    return this.book.imageUrl ? `${this.apiUrl}/books/image/${this.book.id}` : 'assets/book-placeholder.png';
  }
}
