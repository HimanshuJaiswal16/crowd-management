
import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Store } from '@ngxs/store';
import {
  catchError,
  EMPTY,
  finalize,
  Subscription,
  switchMap,
  tap,
  timer
} from 'rxjs';

import { SiteState } from '../../store/state/site.state';

import { lastMinutesRange, time12Label } from '../../utils/timezone.util';
import { LIVE_DATA_CONFIG } from '../../config/live-data.config';
import { NotificationState } from '../../store/state/notification.state';
import { LoadNotification } from '../../store/actions/notification.action';

const {
  notificationsWindowMinutes: WINDOW_MINUTES,
  notificationsRefreshMs: REFRESH
} = LIVE_DATA_CONFIG;

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private store = inject(Store);
  private selectedSite = this.store.selectSignal(SiteState.selectedSite);
  private notification = this.store.selectSignal(NotificationState.notifications);

  private now = signal(Date.now());
  private loadedSiteId = signal<string | null>(null);
  private known: Set<string> | null = null;
  private drawerOpen = false;

  isLoading = signal(false);
  hasNew = signal(false);
  unread = signal<ReadonlySet<string>>(new Set());

  private pollSub?: Subscription;

  getNotifications() {
    return this.notification();
  }

  events = computed(() => {
    const site: any = this.selectedSite();

    if (!site || site.siteId !== this.loadedSiteId()) {
      return [];
    }

    const response = this.getNotifications();
    const records = response?.records ?? [];
    const { from, to } = lastMinutesRange(
      WINDOW_MINUTES,
      this.now()
    );

    return records
      .flatMap((item: any) => [
        {
          item,
          utc: item.entryUtc,
          action: 'Entered'
        },
        {
          item,
          utc: item.exitUtc,
          action: 'Exited'
        }
      ])
      .filter(e =>
        e.utc &&
        e.utc >= from &&
        e.utc <= to
      )
      .sort((a, b) => b.utc - a.utc)
      .map(e => ({
        ...e,
        key: `${e.item.personName}|${e.item.zoneName}|${e.action}|${e.utc}`,
        time: time12Label(e.utc, site.timezone)
      }));
  });

  constructor() {
    // restart polling whenever the site changes
    toObservable(this.selectedSite)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.start());
  }

  start() {
    this.stop(); // never run two timers at once

    const site = this.selectedSite();
    if (!site) return;

    this.isLoading.set(true);

    this.pollSub = timer(0, REFRESH).pipe(
      switchMap(() => {
        const { from, to } = lastMinutesRange(WINDOW_MINUTES);

        return this.store.dispatch(
          new LoadNotification({
            siteId: site.siteId,
            fromUtc: from,
            toUtc: to,
            pageSize: 100,
            pageNumber: 1
          })
        ).pipe(
          tap(() => {
            this.now.set(to);
            this.loadedSiteId.set(site.siteId);
            this.trackNew();
          }),
          catchError(error => {
            console.error('Error loading entry/exit notifications:', error);
            return EMPTY;
          }),
          finalize(() => this.isLoading.set(false))
        );
      })
    ).subscribe();
  }

  stop() {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
    this.drawerOpen = false;
    this.reset();
  }

  open() {
    this.drawerOpen = true;
    this.hasNew.set(false);
  }

  close() {
    this.drawerOpen = false;
  }

  markRead(key: string) {
    this.unread.update(keys =>
      new Set([...keys].filter(k => k !== key))
    );
  }


  private trackNew() {
    const keys = this.events().map(e => e.key);

    if (!this.known) {
      this.known = new Set(keys);
      return;
    }

    const fresh = keys.filter(k => !this.known!.has(k));

    if (!fresh.length) return;

    fresh.forEach(k => this.known!.add(k));

    this.unread.update(old =>
      new Set([...old, ...fresh])
    );

    if (!this.drawerOpen) {
      this.hasNew.set(true);
    }
  }

  private reset() {
    this.known = null;
    this.loadedSiteId.set(null);
    this.hasNew.set(false);
    this.unread.set(new Set());
  }
}
