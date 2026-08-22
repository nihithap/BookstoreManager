package com.pageturner.bookstore.controller;

import com.pageturner.bookstore.entity.Book;
import com.pageturner.bookstore.service.BookService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {

    private final BookService bookService;

    // ── Public Endpoints ─────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<Page<Book>> getBooks(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String genre,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        return ResponseEntity.ok(bookService.getBooks(search, genre, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Book> getBook(@PathVariable Long id) {
        return ResponseEntity.ok(bookService.getBookById(id));
    }

    @GetMapping("/featured")
    public ResponseEntity<List<Book>> getFeatured() {
        return ResponseEntity.ok(bookService.getFeaturedBooks());
    }

    @GetMapping("/genres")
    public ResponseEntity<List<String>> getGenres() {
        return ResponseEntity.ok(bookService.getAllGenres());
    }

    @GetMapping("/image/{id}")
    public ResponseEntity<byte[]> getBookImage(@PathVariable Long id) throws IOException {
        byte[] image = bookService.getBookImage(id);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG)
                .body(image);
    }

    // ── Admin Endpoints ───────────────────────────────────────────────────────

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Book> createBook(
            @RequestParam String title,
            @RequestParam String author,
            @RequestParam String description,
            @RequestParam Double price,
            @RequestParam String genre,
            @RequestParam Integer stock,
            @RequestParam(required = false) MultipartFile image) throws IOException {
        Book book = Book.builder()
                .title(title).author(author).description(description)
                .price(price).genre(genre).stock(stock).build();
        return ResponseEntity.ok(bookService.createBook(book, image));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Book> updateBook(
            @PathVariable Long id,
            @RequestParam String title,
            @RequestParam String author,
            @RequestParam String description,
            @RequestParam Double price,
            @RequestParam String genre,
            @RequestParam Integer stock,
            @RequestParam(required = false) MultipartFile image) throws IOException {
        Book updated = Book.builder()
                .title(title).author(author).description(description)
                .price(price).genre(genre).stock(stock).build();
        return ResponseEntity.ok(bookService.updateBook(id, updated, image));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
        return ResponseEntity.noContent().build();
    }
}
