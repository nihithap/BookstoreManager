// src/app/models/book.model.ts
export interface Book {
  id: number;
  title: string;
  author: string;
  description: string;
  price: number;
  genre: string;
  stock: number;
  imageUrl?: string;
  rating?: number;
  createdAt?: string;
}

export interface BookPage {
  content: Book[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
