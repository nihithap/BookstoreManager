import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BookService } from '../services/book.service';
import { Book } from '../models/book.model';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {
  books: Book[] = [];
  loading = true;
  showForm = false;
  editingBook: Book | null = null;
  bookForm: FormGroup;
  selectedFile: File | null = null;
  saving = false;
  apiUrl = environment.apiUrl;
  successMsg = '';
  errorMsg = '';

  constructor(private bookService: BookService, private fb: FormBuilder) {
    this.bookForm = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(1)]],
      genre: ['', Validators.required],
      stock: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    this.loadBooks();
  }

  loadBooks() {
    this.loading = true;
    this.bookService.getBooks(0, 100).subscribe({
      next: page => { this.books = page.content; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  openAddForm() {
    this.editingBook = null;
    this.bookForm.reset({ price: 0, stock: 0 });
    this.selectedFile = null;
    this.showForm = true;
  }

  openEditForm(book: Book) {
    this.editingBook = book;
    this.bookForm.patchValue(book);
    this.selectedFile = null;
    this.showForm = true;
  }

  cancelForm() {
    this.showForm = false;
    this.editingBook = null;
    this.errorMsg = '';
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFile = input.files[0];
    }
  }

  saveBook() {
    if (this.bookForm.invalid) { this.bookForm.markAllAsTouched(); return; }
    this.saving = true;
    this.errorMsg = '';
    const formData = new FormData();
    Object.entries(this.bookForm.value).forEach(([k, v]) => formData.append(k, String(v)));
    if (this.selectedFile) formData.append('image', this.selectedFile);

    const req = this.editingBook
      ? this.bookService.updateBook(this.editingBook.id, formData)
      : this.bookService.createBook(formData);

    req.subscribe({
      next: () => {
        this.successMsg = `Book ${this.editingBook ? 'updated' : 'created'} successfully!`;
        this.saving = false;
        this.showForm = false;
        this.loadBooks();
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: err => {
        this.errorMsg = err.error?.message ?? 'Failed to save book.';
        this.saving = false;
      }
    });
  }

  deleteBook(book: Book) {
    if (!confirm(`Delete "${book.title}"?`)) return;
    this.bookService.deleteBook(book.id).subscribe({
      next: () => { this.successMsg = 'Book deleted.'; this.loadBooks(); setTimeout(() => this.successMsg = '', 3000); },
      error: () => alert('Delete failed.')
    });
  }

  getImageUrl(book: Book): string {
    if (book.imageUrl?.startsWith('http')) return book.imageUrl;
    return book.imageUrl ? `${this.apiUrl}/books/image/${book.id}` : 'assets/book-placeholder.png';
  }
}
