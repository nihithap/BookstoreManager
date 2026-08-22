import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book, BookPage } from '../models/book.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly API = `${environment.apiUrl}/books`;

  constructor(private http: HttpClient) {}

  getBooks(page = 0, size = 12, search = '', genre = ''): Observable<BookPage> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);
    if (search) params = params.set('search', search);
    if (genre) params = params.set('genre', genre);
    return this.http.get<BookPage>(this.API, { params });
  }

  getBookById(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.API}/${id}`);
  }

  getFeaturedBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.API}/featured`);
  }

  getGenres(): Observable<string[]> {
    return this.http.get<string[]>(`${this.API}/genres`);
  }

  // Admin operations
  createBook(formData: FormData): Observable<Book> {
    return this.http.post<Book>(this.API, formData);
  }

  updateBook(id: number, formData: FormData): Observable<Book> {
    return this.http.put<Book>(`${this.API}/${id}`, formData);
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`);
  }
}
