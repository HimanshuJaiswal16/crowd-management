import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Store } from '@ngxs/store';
import { catchError, EMPTY, finalize, switchMap, tap, timer } from 'rxjs';
import { SiteState } from '../../store/state/site.state';
import { AnalyticsService } from '../analytics-service/analytics.service';
import { lastMinutesRange, time12Label } from '../../utils/timezone.util';
import { LIVE_DATA_CONFIG } from '../../config/live-data.config';

const { notificationsWindowMinutes: WINDOW_MINUTES, notificationsRefreshMs: REFRESH } = LIVE_DATA_CONFIG;

@Injectable(
  { providedIn: 'root' }
)
export class NotificationService {
  private store = inject(Store);
  private selectedSite = this.store.selectSignal(SiteState.selectedSite);
  private analyticsService = inject(AnalyticsService);
  private records = signal<any[]>([]);

  private now = signal(Date.now());
  private loadedSiteId = signal<string | null>(null);
  private known: Set<string> | null = null;
  private drawerOpen = false;

  isLoading = signal(false);
  hasNew = signal(false);
  unread = signal<ReadonlySet<string>>(new Set());

  events = computed(() => {
    const site: any = this.selectedSite();
    if (!site || site.siteId !== this.loadedSiteId()) return [];

    const { from, to } = lastMinutesRange(WINDOW_MINUTES, this.now());

    return this.records()
      .flatMap(item => [
        { item, utc: item.entryUtc, action: 'Entered' },
        { item, utc: item.exitUtc, action: 'Exited' }
      ])
      .filter(e => e.utc && e.utc >= from && e.utc <= to)
      .sort((a, b) => b.utc - a.utc)
      .map(e => ({
        ...e,
        key: `${e.item.personName}|${e.item.zoneName}|${e.action}|${e.utc}`,
        time: time12Label(e.utc, site.timezone)
      }));
  });

  constructor() {
    toObservable(this.selectedSite).pipe(
      switchMap(site => {
        this.reset();
        if (!site) return EMPTY;
        this.isLoading.set(true);

        return timer(0, REFRESH).pipe(
          switchMap(() => {
            const { from, to } = lastMinutesRange(WINDOW_MINUTES);

            return this.analyticsService.getEntryExit(
              { siteId: site.siteId, fromUtc: from, toUtc: to, pageSize: 100, pageNumber: 1 }
            ).pipe(
              tap((response: any) => {
                this.records.set(response?.records ?? []);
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
        );
      }),
      takeUntilDestroyed()
    ).subscribe();
  }

  open() {
    this.drawerOpen = true;
    this.hasNew.set(false);
  }

  close() {
    this.drawerOpen = false;
  }

  markRead(key: string) {
    this.unread.update(keys => new Set([...keys].filter(k => k !== key)));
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
    this.unread.update(old => new Set([...old, ...fresh]));
    if (!this.drawerOpen) this.hasNew.set(true);
  }

  private reset() {
    this.known = null;
    this.records.set([]);
    this.loadedSiteId.set(null);
    this.hasNew.set(false);
    this.unread.set(new Set());
  }
}