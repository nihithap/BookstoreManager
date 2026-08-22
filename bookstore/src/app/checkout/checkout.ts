import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CartService } from '../services/cart.service';
import { OrderService } from '../services/order.service';
import { PaymentService } from '../services/payment.service';
import { CartItem } from '../models/cart.model';

declare const Razorpay: any;

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout implements OnInit {
  items: CartItem[] = [];
  addressForm: FormGroup;
  loading = false;
  step: 'address' | 'payment' | 'success' = 'address';
  placedOrderId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private paymentService: PaymentService,
    private router: Router
  ) {
    this.addressForm = this.fb.group({
      fullName: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      address: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      pincode: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]]
    });
  }

  ngOnInit() {
    this.cartService.cart$.subscribe(items => {
      this.items = items;
      if (items.length === 0 && this.step !== 'success') {
        this.router.navigate(['/cart']);
      }
    });
  }

  get total(): number {
    return this.items.reduce((s, i) => s + i.book.price * i.quantity, 0);
  }

  get shippingCost(): number {
    return this.total >= 500 ? 0 : 50;
  }

  get grandTotal(): number {
    return this.total + this.shippingCost;
  }

  onProceedToPayment() {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    const { fullName, phone, address, city, state, pincode } = this.addressForm.value;
    const shippingAddress = `${fullName}, ${phone}, ${address}, ${city}, ${state} - ${pincode}`;

    const orderReq = {
      items: this.items.map(i => ({ bookId: i.book.id, quantity: i.quantity })),
      shippingAddress,
      totalAmount: this.grandTotal
    };

    this.orderService.placeOrder(orderReq).subscribe({
      next: order => {
        this.placedOrderId = order.id!;
        this.initiateRazorpay(order.id!, this.grandTotal);
        this.loading = false;
      },
      error: () => { this.loading = false; alert('Order placement failed. Please try again.'); }
    });
  }

  initiateRazorpay(orderId: number, amount: number) {
    this.paymentService.createRazorpayOrder(amount, orderId).subscribe(rzpOrder => {
      const options = {
        key: 'YOUR_RAZORPAY_KEY_ID', // Replace with your Razorpay key
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: 'PageTurner Bookstore',
        description: 'Book Purchase',
        order_id: rzpOrder.id,
        handler: (response: any) => {
          this.paymentService.verifyPayment({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            appOrderId: orderId
          }).subscribe({
            next: () => {
              this.cartService.clearCart();
              this.step = 'success';
            },
            error: () => alert('Payment verification failed. Contact support.')
          });
        },
        prefill: {
          name: this.addressForm.value.fullName,
          contact: this.addressForm.value.phone
        },
        theme: { color: '#2563eb' }
      };
      const rzp = new Razorpay(options);
      rzp.open();
    });
  }
}
