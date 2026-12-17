import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Store } from '@ngxs/store';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { catchError, EMPTY, switchMap, tap, timer } from 'rxjs';
import { SiteState } from '../../store/state/site.state';
import { AnalyticsState } from '../../store/state/analytics.state';
import { LoadEntryExit } from '../../store/actions/analytics.action';
import { siteDayRange, time12Label } from '../../utils/timezone.util';
import { LIVE_DATA_CONFIG } from '../../config/live-data.config';
import { Skeleton } from 'primeng/skeleton';

@Component({
  selector: 'app-crowd-entries',
  imports: [TableModule, Skeleton],
  templateUrl: './crowd-entries.component.html',
  styleUrl: './crowd-entries.component.scss'
})
export class CrowdEntriesComponent {
  private store = inject(Store);

  selectedSite = this.store.selectSignal(SiteState.selectedSite);
  entryExit = this.store.selectSignal(AnalyticsState.entryExit);
  isLoading = signal<boolean>(true);
  loadedRequest = signal<string | null>(null);


  customers = computed<any[]>(() => (this.entryExit() as any)?.records ?? []);
  totalRecords = computed<number>(() => (this.entryExit() as any)?.totalRecords ?? 0);

  page = linkedSignal<unknown, { first: number; rows: number }>({
    source: this.selectedSite,
    computation: (_, previous) => ({ first: 0, rows: previous?.value.rows ?? 10 })
  });

  private timeZone = computed<string | undefined>(() => (this.selectedSite() as any)?.timezone);

  private request = computed(() => ({ site: this.selectedSite(), ...this.page() }));

  constructor() {
    toObservable(this.request).pipe(
      switchMap(({ site, first, rows }) => {
        if (!site) {
          this.isLoading.set(false);
          return EMPTY;
        }

        const requestKey = `${site.siteId}-${first}-${rows}`;

        this.isLoading.set(true);

        return timer(0, LIVE_DATA_CONFIG.entriesRefreshMs).pipe(
          switchMap(() => {
            const timeZone = site.timezone ??
              Intl.DateTimeFormat().resolvedOptions().timeZone;

            const { from, to } = siteDayRange(timeZone);

            return this.store.dispatch(new LoadEntryExit({
              siteId: site.siteId,
              fromUtc: from,
              toUtc: to,
              pageSize: rows,
              pageNumber: first / rows + 1
            }));
          }),
          tap(() => {
            this.loadedRequest.set(requestKey);
            this.isLoading.set(false);
          }),
          catchError(err => {
            console.error('Entry exit API error:', err);
            this.isLoading.set(false);
            return EMPTY;
          })
        );
      }),
      takeUntilDestroyed()
    ).subscribe();
  }

  onPageChange(event: TableLazyLoadEvent) {
    this.page.set({ first: event.first ?? 0, rows: event.rows ?? this.page().rows });
  }

  formatTime(utc: number | null | undefined): string {
    return time12Label(utc, this.timeZone());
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