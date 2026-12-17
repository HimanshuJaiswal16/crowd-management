import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Store } from '@ngxs/store';
import { Skeleton } from 'primeng/skeleton';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { EMPTY, catchError, defaultIfEmpty, switchMap, tap, timer } from 'rxjs';

import { LIVE_DATA_CONFIG } from '../../config/live-data.config';
import { LoadEntryExit } from '../../store/actions/analytics.action';
import { AnalyticsState } from '../../store/state/analytics.state';
import { SiteState } from '../../store/state/site.state';
import { siteDayRange, time12Label } from '../../utils/timezone.util';

@Component({
  selector: 'app-crowd-entries',
  imports: [TableModule, Skeleton],
  templateUrl: './crowd-entries.component.html',
  styleUrl: './crowd-entries.component.scss'
})
export class CrowdEntriesComponent {
  private store = inject(Store);

  private selectedSite = this.store.selectSignal(SiteState.selectedSite);
  private entryExit = this.store.selectSignal(AnalyticsState.entryExit);
  private loadedKey = signal<string | null>(null);

  page = linkedSignal<unknown, { first: number; rows: number }>({
    source: this.selectedSite,
    computation: (_, previous) => ({ first: 0, rows: previous?.value.rows ?? 10 })
  });

  private request = computed(() => {
    const site = this.selectedSite();
    const { first, rows } = this.page();
    return { site, first, rows, key: `${site?.siteId}-${first}-${rows}` };
  });

  isLoading = computed(() => this.loadedKey() !== this.request().key);
  totalRecords = computed<number>(() => (this.entryExit() as any)?.totalRecords ?? 0);

  rows = computed<any[]>(() =>
    this.isLoading()
      ? Array.from({ length: this.page().rows }, () => ({}))
      : (this.entryExit() as any)?.records ?? []
  );

  constructor() {
    toObservable(this.request).pipe(
      tap(() => this.loadedKey.set(null)),
      switchMap(({ site, first, rows, key }) => {
        if (!site) return EMPTY;

        return timer(0, LIVE_DATA_CONFIG.entriesRefreshMs).pipe(
          switchMap(() => {
            const timeZone = site.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
            const { from, to } = siteDayRange(timeZone);

            return this.store.dispatch(new LoadEntryExit({
              siteId: site.siteId,
              fromUtc: from,
              toUtc: to,
              pageSize: rows,
              pageNumber: first / rows + 1
            })).pipe(
              defaultIfEmpty(null),
              catchError(() => EMPTY)
            );
          }),
          tap(() => this.loadedKey.set(key))
        );
      }),
      takeUntilDestroyed()
    ).subscribe();
  }

  onPageChange(event: TableLazyLoadEvent) {
    const first = event.first ?? 0;
    const rows = event.rows ?? this.page().rows;
    if (first !== this.page().first || rows !== this.page().rows) {
      this.page.set({ first, rows });
    }
  }

  formatTime(utc: number | null | undefined): string {
    return time12Label(utc, this.selectedSite()?.timezone);
  }

  /** Same person + gender always gives the same face. */
  avatarUrl(customer: any): string {
    const folder = customer.gender?.toLowerCase().startsWith('f') ? 'women' : 'men';
    const key = String(customer.personId ?? customer.personName);
    const number = [...key].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 100, 0);
    return `https://randomuser.me/api/portraits/${folder}/${number}.jpg`;
  }

  formatDwell(minutes: number | null | undefined): string {
    if (minutes == null) return '--';
    const total = Math.round(minutes);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
  }
}