import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly API = `${environment.apiUrl}/payment`;

  constructor(private http: HttpClient) {}

  createRazorpayOrder(amount: number, orderId: number): Observable<RazorpayOrder> {
    return this.http.post<RazorpayOrder>(`${this.API}/create-order`, { amount, orderId });
  }

  verifyPayment(data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    appOrderId: number;
  }): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.API}/verify`, data);
  }
}
