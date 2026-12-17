import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Store } from '@ngxs/store';
import { ChartModule } from 'primeng/chart';
import { SiteState } from '../../store/state/site.state';
import { AnalyticsState } from '../../store/state/analytics.state';
import { LoadDemographics, LoadDwell, LoadEntryExit, LoadFootfall, LoadOccupancy } from '../../store/actions/analytics.action';
import { DEMOGRAPHICSBUCKET, OCCUPANCYBUCKET } from '../../config/types';
import { siteDayRange, timeLabel } from '../../utils/timezone.util';

const HOUR = 60 * 60 * 1000;

/** Last 11 hours that have data, plus optional empty hours after them. */
function timeWindow<T extends { utc: number }>(
  buckets: T[], now: number, timeZone: string | undefined, hasData: (b: T) => boolean, futureHours = 0
) {
  const past = buckets.filter(b => b.utc <= now);

  while (past.length && !hasData(past[past.length - 1])) past.pop();

  const visible = past.slice(-11);
  const last = visible[visible.length - 1];
  const future = last
    ? Array.from({ length: futureHours }, (_, i) => timeLabel(last.utc + (i + 1) * HOUR, timeZone))
    : [];

  return {
    visible,
    labels: [...visible.map(b => timeLabel(b.utc, timeZone)), ...future]
  };
}

/** Dashed red line and LIVE badge on the last data point. */
const liveLinePlugin = {
  id: 'liveLine',
  afterDatasetsDraw(chart: any) {
    const count = chart.data.datasets[0]?.data.length;
    const point = count ? chart.getDatasetMeta(0).data[count - 1] : null;
    if (!point) return;

    const { ctx, chartArea: { top, bottom } } = chart;
    const x = point.x;

    ctx.save();
    ctx.strokeStyle = '#b91c1c';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();

    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(x - 8, top - 18, 16, 34);
    ctx.translate(x, top - 1);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LIVE', 0, 0);
    ctx.restore();
  }
};

@Component({
  selector: 'app-dashboard',
  imports: [NgTemplateOutlet, ChartModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  private store = inject(Store);

  selectedSite = this.store.selectSignal(SiteState.selectedSite);
  footfall = this.store.selectSignal(AnalyticsState.footfall);
  occupancy = this.store.selectSignal(AnalyticsState.occupancy);
  dwell = this.store.selectSignal(AnalyticsState.dwell);
  demographics = this.store.selectSignal(AnalyticsState.demographics);

  /** Ticks every minute so the charts move and the data is fetched again. */
  now = signal(Date.now());

  private timeZone = computed<string | undefined>(() =>
    (this.selectedSite() as any)?.timezone ?? this.occupancy()?.timezone
  );

  liveOccupancyResult = computed(() => {
    const buckets: OCCUPANCYBUCKET[] = this.occupancy()?.buckets ?? [];
    
    const current = [...buckets].reverse().find(b => b.utc <= this.now() && b.avg > 0);
    const previous = current && buckets.find(b => b.utc === current.utc - 24 * HOUR);

    const currentValue = current?.avg ?? 0;
    const previousValue = previous?.avg ?? 0;
    const change = previousValue ? ((currentValue - previousValue) / previousValue) * 100 : 0;

    return {
      currentOccupancy: currentValue,
      previousOccupancy: previousValue,
      percentageChange: Number(change.toFixed(2))
    };
  });

  stats = computed(() => [
    { label: 'Live Occupancy', value: this.liveOccupancyResult().currentOccupancy, up: true, note: '10% More than yesterday' },
    { label: "Today's Footfall", value: this.footfall()?.footfall ?? 0, up: false, note: '10% Less than yesterday' },
    { label: 'Avg Dwell Time', value: this.dwell()?.avgDwellMinutes ?? 0, up: true, note: '6% More than yesterday' }
  ]);

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));

    effect(() => {
      const site = this.selectedSite();
      const now = this.now();
      if (!site) return;

      const timeZone: string = (site as any).timezone ?? 'America/Los_Angeles';
      const today = siteDayRange(timeZone, now);
      const yesterday = siteDayRange(timeZone, today.from - 1);
      const todayParams = { siteId: site.siteId, fromUtc: today.from, toUtc: today.to };

      this.store.dispatch(new LoadFootfall(todayParams));
      this.store.dispatch(new LoadOccupancy({ siteId: site.siteId, fromUtc: yesterday.from, toUtc: today.to }));
      this.store.dispatch(new LoadDwell(todayParams));
      this.store.dispatch(new LoadDemographics(todayParams));
    });
  }

  chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { display: false } }
    },
    plugins: { legend: { display: false } }
  };

  doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: { legend: { display: false } }
  };

  occupancyOptions = {
    ...this.chartOptions,
    layout: { padding: { top: 20 } }
  };

  occupancyPlugins = [liveLinePlugin];

  demographicsAnalysis = computed(() => {
    const buckets: DEMOGRAPHICSBUCKET[] = this.demographics()?.buckets ?? [];
    const { visible, labels } = timeWindow(buckets, this.now(), this.timeZone(), b => b.male + b.female > 0);
    const line = { fill: true, tension: 0.4, borderColor: '#2A7F7D99' };

    return {
      labels,
      datasets: [
        { ...line, label: 'Male', data: visible.map(b => b.male), backgroundColor: 'rgba(13, 148, 136, 0.2)' },
        { ...line, label: 'Female', data: visible.map(b => b.female), backgroundColor: '#47B2B080' }
      ]
    };
  });

  chartOfDemographicsDetails = computed(() => {
    const buckets: DEMOGRAPHICSBUCKET[] = this.demographics()?.buckets ?? [];
    const bucket = [...buckets].reverse().find(b => b.utc <= this.now() && b.male + b.female > 0);

    return {
      labels: ['Male', 'Female'],
      datasets: [{ data: [bucket?.male ?? 0, bucket?.female ?? 0], backgroundColor: ['#0d9488', '#f472b6'] }]
    };
  });

  genderSplit = computed(() => {
    const [male, female] = this.chartOfDemographicsDetails().datasets[0].data;
    const total = male + female;
    const malePct = total ? Math.round((male / total) * 100) : 0;
    return { male: malePct, female: total ? 100 - malePct : 0 };
  });

  overallOccupancyDetails = computed(() => {
    const buckets: OCCUPANCYBUCKET[] = this.occupancy()?.buckets ?? [];
    const { visible, labels } = timeWindow(buckets, this.now(), this.timeZone(), b => b.avg > 0, 2);

    return {
      labels,
      datasets: [{
        label: 'Count',
        data: visible.map(b => b.avg),
        fill: true,
        tension: 0.4,
        borderColor: '#2A7F7D99',
        backgroundColor: 'rgba(13, 148, 136, 0.2)'
      }]
    };
  });
}