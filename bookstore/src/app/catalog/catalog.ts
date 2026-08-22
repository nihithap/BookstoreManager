import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookService } from '../services/book.service';
import { CartService } from '../services/cart.service';
import { Book } from '../models/book.model';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css'
})
export class Catalog implements OnInit {
  books: Book[] = [];
  genres: string[] = [];
  loading = true;
  totalPages = 0;
  currentPage = 0;
  pageSize = 12;
  searchTerm = '';
  selectedGenre = '';
  apiUrl = environment.apiUrl;

  constructor(
    private bookService: BookService,
    private cartService: CartService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.searchTerm = params['search'] ?? '';
      this.selectedGenre = params['genre'] ?? '';
      this.currentPage = 0;
      this.loadBooks();
    });
    this.bookService.getGenres().subscribe(g => this.genres = g);
  }

  loadBooks() {
    this.loading = true;
    this.bookService.getBooks(this.currentPage, this.pageSize, this.searchTerm, this.selectedGenre)
      .subscribe({
        next: page => {
          this.books = page.content;
          this.totalPages = page.totalPages;
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }

  onSearch() {
    this.currentPage = 0;
    this.loadBooks();
  }

  onGenreChange() {
    this.currentPage = 0;
    this.loadBooks();
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.loadBooks();
  }

  addToCart(book: Book) {
    this.cartService.addToCart(book);
  }

  getImageUrl(book: Book): string {
    if (book.imageUrl?.startsWith('http')) return book.imageUrl;
    return book.imageUrl ? `${this.apiUrl}/books/image/${book.id}` : 'assets/book-placeholder.png';
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }
}
