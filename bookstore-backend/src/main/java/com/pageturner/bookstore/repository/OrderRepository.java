package com.pageturner.bookstore.repository;

import com.pageturner.bookstore.entity.Order;
import com.pageturner.bookstore.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserOrderByOrderDateDesc(User user);
}
