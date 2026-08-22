package com.pageturner.bookstore.service;

import com.pageturner.bookstore.dto.PlaceOrderRequest;
import com.pageturner.bookstore.entity.*;
import com.pageturner.bookstore.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;

    @Transactional
    public Order placeOrder(PlaceOrderRequest request, User user) {
        List<OrderItem> items = request.getItems().stream().map(itemReq -> {
            Book book = bookRepository.findById(itemReq.getBookId())
                    .orElseThrow(() -> new IllegalArgumentException("Book not found: " + itemReq.getBookId()));
            if (book.getStock() < itemReq.getQuantity()) {
                throw new IllegalArgumentException("Not enough stock for: " + book.getTitle());
            }
            book.setStock(book.getStock() - itemReq.getQuantity());
            bookRepository.save(book);
            return OrderItem.builder()
                    .book(book)
                    .quantity(itemReq.getQuantity())
                    .price(book.getPrice())
                    .build();
        }).collect(Collectors.toList());

        Order order = Order.builder()
                .user(user)
                .items(items)
                .totalAmount(request.getTotalAmount())
                .shippingAddress(request.getShippingAddress())
                .status(Order.OrderStatus.PENDING)
                .orderDate(LocalDateTime.now())
                .build();

        Order saved = orderRepository.save(order);
        items.forEach(item -> item.setOrder(saved));
        return saved;
    }

    public List<Order> getMyOrders(User user) {
        return orderRepository.findByUserOrderByOrderDateDesc(user);
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Transactional
    public Order updateOrderStatus(Long id, String status) {
        Order order = getOrderById(id);
        order.setStatus(Order.OrderStatus.valueOf(status));
        return orderRepository.save(order);
    }

    @Transactional
    public Order markOrderPaid(Long orderId, String paymentId) {
        Order order = getOrderById(orderId);
        order.setStatus(Order.OrderStatus.PAID);
        order.setPaymentId(paymentId);
        return orderRepository.save(order);
    }
}
