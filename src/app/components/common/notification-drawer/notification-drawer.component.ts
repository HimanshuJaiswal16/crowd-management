import { Component, computed, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { ZoneNamePipe } from '../../../pipes/zone-name/zone-name.pipe';
import { NotificationService } from '../../../services/notification-service/notification.service';

@Component({
  selector: 'app-notification-drawer',
  imports: [ZoneNamePipe, NgClass],
  templateUrl: './notification-drawer.component.html',
  styleUrl: './notification-drawer.component.scss'
})
export class NotificationDrawerComponent {
  notifications = inject(NotificationService);

  events = this.notifications.events;
  isLoading = this.notifications.isLoading;

}