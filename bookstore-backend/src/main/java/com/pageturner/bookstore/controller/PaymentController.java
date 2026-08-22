package com.pageturner.bookstore.controller;

import com.pageturner.bookstore.service.OrderService;
import com.pageturner.bookstore.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;
    private final OrderService orderService;

    @PostMapping("/create-order")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody Map<String, Object> body) {
        try {
            double amount = ((Number) body.get("amount")).doubleValue();
            Long appOrderId = ((Number) body.get("orderId")).longValue();
            JSONObject rzpOrder = paymentService.createRazorpayOrder(amount, appOrderId);
            return ResponseEntity.ok(Map.of(
                    "id", rzpOrder.getString("id"),
                    "amount", rzpOrder.getInt("amount"),
                    "currency", rzpOrder.getString("currency"),
                    "receipt", rzpOrder.getString("receipt")
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(@RequestBody Map<String, String> body) {
        String razorpayOrderId = body.get("razorpayOrderId");
        String razorpayPaymentId = body.get("razorpayPaymentId");
        String razorpaySignature = body.get("razorpaySignature");
        Long appOrderId = Long.parseLong(body.get("appOrderId"));

        boolean valid = paymentService.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
        if (valid) {
            orderService.markOrderPaid(appOrderId, razorpayPaymentId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Payment verified"));
        }
        return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Invalid signature"));
    }
}
