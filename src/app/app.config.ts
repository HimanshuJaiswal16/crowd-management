import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { httpInterceptor } from './http-interceptor/http-interceptor.interceptor';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { provideStore } from '@ngxs/store';
import { SiteState } from './store/state/site.state';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { AnalyticsState } from './store/state/analytics.state';
import { MessageService } from 'primeng/api';
import { NotificationState } from './store/state/notification.state';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([httpInterceptor])),
    provideAnimationsAsync(),
    providePrimeNG({
      theme: { preset: Aura },
    }),
    provideStore(
      [SiteState, AnalyticsState, NotificationState],
      withNgxsStoragePlugin({
        keys: '*',
        beforeSerialize: (state: any) => ({
          site: state.site
        }),
      })
    ),
    MessageService,
  ]
};
