package com.pageturner.bookstore.service;

import com.pageturner.bookstore.entity.Book;
import com.pageturner.bookstore.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    public Page<Book> getBooks(String search, String genre, Pageable pageable) {
        String s = (search == null || search.isBlank()) ? null : search;
        String g = (genre == null || genre.isBlank()) ? null : genre;
        return bookRepository.findBySearchAndGenre(s, g, pageable);
    }

    public Book getBookById(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Book not found: " + id));
    }

    public List<Book> getFeaturedBooks() {
        return bookRepository.findByFeaturedTrue();
    }

    public List<String> getAllGenres() {
        return bookRepository.findAllGenres();
    }

    public byte[] getBookImage(Long id) throws IOException {
        Book book = getBookById(id);
        if (book.getImageUrl() == null) throw new IllegalArgumentException("No image for this book");
        Path path = Paths.get(uploadDir, book.getImageUrl());
        return Files.readAllBytes(path);
    }

    public Book createBook(Book book, MultipartFile image) throws IOException {
        if (image != null && !image.isEmpty()) {
            book.setImageUrl(saveImage(image));
        }
        return bookRepository.save(book);
    }

    public Book updateBook(Long id, Book updated, MultipartFile image) throws IOException {
        Book book = getBookById(id);
        book.setTitle(updated.getTitle());
        book.setAuthor(updated.getAuthor());
        book.setDescription(updated.getDescription());
        book.setPrice(updated.getPrice());
        book.setGenre(updated.getGenre());
        book.setStock(updated.getStock());
        if (image != null && !image.isEmpty()) {
            book.setImageUrl(saveImage(image));
        }
        return bookRepository.save(book);
    }

    public void deleteBook(Long id) {
        bookRepository.deleteById(id);
    }

    private String saveImage(MultipartFile file) throws IOException {
        Files.createDirectories(Paths.get(uploadDir));
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path dest = Paths.get(uploadDir, filename);
        Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);
        return filename;
    }
}
