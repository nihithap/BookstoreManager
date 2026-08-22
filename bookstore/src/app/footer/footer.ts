import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './footer.html',
  styleUrls: ['./footer.css']
})
export class Footer {
  email = '';
  isSubscribed = false;

  onSubscribe(event: Event) {
    event.preventDefault();
    if (this.email.trim()) {
      this.isSubscribed = true;
      this.email = '';
    }
  }
}
