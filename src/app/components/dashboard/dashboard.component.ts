import { Component, DestroyRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Store } from '@ngxs/store';
import { ChartModule, UIChart } from 'primeng/chart';
import { Skeleton } from 'primeng/skeleton';
import {
  catchError, concatMap, defaultIfEmpty, defer, forkJoin, of, timer
} from 'rxjs';

import { SiteState } from '../../store/state/site.state';
import { AnalyticsState } from '../../store/state/analytics.state';
import {
  LoadDemographics, LoadDwell, LoadFootfall, LoadOccupancy, LoadYesterdayDwell, LoadYesterdayFootfall
} from '../../store/actions/analytics.action';
import { siteDayRange } from '../../utils/timezone.util';
import { OverviewService } from '../../services/overview-dashboard/overview.service';

const TICK_MS = 15 * 60_000;
const REFRESH_MS = 15 * 60_000;

@Component({
  selector: 'app-dashboard',
  imports: [NgTemplateOutlet, ChartModule, Skeleton],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);

  overview = inject(OverviewService);

  private occupancyChart = viewChild<UIChart>('occupancyChart');

  selectedSite = this.store.selectSignal(SiteState.selectedSite);
  footfall = this.store.selectSignal(AnalyticsState.footfall);
  occupancy = this.store.selectSignal(AnalyticsState.occupancy);
  dwell = this.store.selectSignal(AnalyticsState.dwell);
  demographics = this.store.selectSignal(AnalyticsState.demographics);
  yesterdayFootfall = this.store.selectSignal(AnalyticsState.yesterdayFootfall);
  yesterdayDwell = this.store.selectSignal(AnalyticsState.yesterdayDwell);

  private loadedSiteId = signal<string | null>(null);

  isLoading = computed(() => {
    const site = this.selectedSite();
    return !site || this.loadedSiteId() !== site.siteId;
  });

  constructor() {
    const tick = setInterval(() => this.overview.now.set(Date.now()), TICK_MS);
    this.destroyRef.onDestroy(() => clearInterval(tick));

    effect(() => {
      this.overview.now();
      this.occupancyChart()?.chart?.draw();
    });

    // Sync store data with calculation service
    effect(() => {
      this.overview.footfall.set(this.footfall());
      this.overview.occupancy.set(this.occupancy());
      this.overview.dwell.set(this.dwell());
      this.overview.demographics.set(this.demographics());
      this.overview.yesterdayFootfall.set(this.yesterdayFootfall());
      this.overview.yesterdayDwell.set(this.yesterdayDwell());
      this.overview.timeZone.set(
        (this.selectedSite() as any)?.timezone ?? this.occupancy()?.timezone
      );
    });

    // Load on site change, then every 15 minutes
    effect(onCleanup => {
      const site = this.selectedSite();
      if (!site) return;

      untracked(() => {
        if (this.loadedSiteId() !== site.siteId) this.loadedSiteId.set(null);

        const sub = timer(0, REFRESH_MS).pipe(
          concatMap(() => this.load(site))
        ).subscribe(() => this.loadedSiteId.set(site.siteId));

        onCleanup(() => sub.unsubscribe());
      });
    });
  }

  private load(site: any) {
    return defer(() => {
      const now = Date.now();
      this.overview.now.set(now);

      const timeZone: string = site.timezone ?? 'America/Los_Angeles';
      const today = siteDayRange(timeZone, now);
      const yesterday = siteDayRange(timeZone, today.from - 1);

      const todayParams = { siteId: site.siteId, fromUtc: today.from, toUtc: today.to };
      const yesterdayParams = { siteId: site.siteId, fromUtc: yesterday.from, toUtc: yesterday.to };

      const actions = [
        new LoadFootfall(todayParams),
        new LoadOccupancy({ siteId: site.siteId, fromUtc: yesterday.from, toUtc: today.to }),
        new LoadDwell(todayParams),
        new LoadDemographics(todayParams),
        new LoadYesterdayFootfall(yesterdayParams),
        new LoadYesterdayDwell(yesterdayParams)
      ];

      return forkJoin(actions.map(action =>
        this.store.dispatch(action).pipe(
          defaultIfEmpty(null),
          catchError(() => of(null))
        )
      ));
    });
  }
}