import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Select, SelectChangeEvent } from 'primeng/select';
import { Store } from '@ngxs/store';
import { SiteState } from '../../../store/state/site.state';
import { LoadSites, SelectSite } from '../../../store/actions/site.action';
import { DrawerModule } from 'primeng/drawer';
import { ButtonModule } from 'primeng/button';
import { NotificationDrawerComponent } from '../notification-drawer/notification-drawer.component';
import { NotificationService } from '../../../services/notification-service/notification.service';

@Component({
  selector: 'app-header',
  imports: [
    FormsModule,
    Select,
    DrawerModule,
    ButtonModule,
    NotificationDrawerComponent
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {
  private store = inject(Store);

  notifications = inject(NotificationService);

  sites = this.store.selectSignal(SiteState.sites);
  selectedSite = this.store.selectSignal(SiteState.selectedSite);

  isNotificationVisible = false;
  isOpen = false;

  ngOnInit(): void {
    if (!this.sites().length) {
      this.store.dispatch(new LoadSites());
    }

     this.notifications.start();
  }

  onSiteChange(event: SelectChangeEvent): void {
    this.store.dispatch(new SelectSite(event.value));
  }

  openNotifications(): void {
    this.isNotificationVisible = true;
    this.notifications.open();
  }

  ngOnDestroy(): void {
    this.notifications.stop();
  }
}