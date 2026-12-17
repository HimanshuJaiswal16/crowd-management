import { inject, Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private messages = inject(MessageService);

  constructor() { }

  success(message: string): void {
    this.messages.add({severity: 'success', summary: 'Success', detail: message, life: 3000});
  };

  error(message: string): void {
     this.messages.add({severity: 'error', summary: 'Error', detail: message, life: 3000});
  }
}
