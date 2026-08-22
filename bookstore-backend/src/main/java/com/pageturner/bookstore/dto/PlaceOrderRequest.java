package com.pageturner.bookstore.dto;

import lombok.Data;
import java.util.List;

@Data
public class PlaceOrderRequest {
    private List<OrderItemRequest> items;
    private String shippingAddress;
    private Double totalAmount;

    @Data
    public static class OrderItemRequest {
        private Long bookId;
        private Integer quantity;
    }
}
