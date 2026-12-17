
import { Injectable, computed, signal } from '@angular/core';
import {
  DEMOGRAPHICSBUCKET,
  OCCUPANCYBUCKET
} from '../../config/types';
import { timeLabel } from '../../utils/timezone.util';

const HOUR = 60 * 60 * 1000;

@Injectable({
  providedIn: 'root'
})
export class OverviewService {

  readonly liveLinePlugin = {
    id: 'liveLine',
    afterDatasetsDraw(chart: any) {
      const count = chart.data.datasets[0]?.data.length;
      const point = count
        ? chart.getDatasetMeta(0).data[count - 1]
        : null;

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

  readonly chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { display: false } }
    },
    plugins: { legend: { display: false } }
  };

  readonly doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: { legend: { display: false } }
  };

  readonly occupancyOptions = {
    ...this.chartOptions,
    layout: { padding: { top: 20 } }
  };

  readonly occupancyPlugins = [this.liveLinePlugin];

  readonly now = signal(Date.now());

  readonly footfall = signal<any>(null);
  readonly occupancy = signal<any>(null);
  readonly dwell = signal<any>(null);
  readonly demographics = signal<any>(null);

  readonly yesterdayFootfall = signal<any>(null);
  readonly yesterdayDwell = signal<any>(null);

  readonly timeZone = signal<string | undefined>(undefined);

  readonly liveOccupancyResult = computed(() => {
    const buckets: OCCUPANCYBUCKET[] =
      this.occupancy()?.buckets ?? [];

    const current = [...buckets]
      .reverse()
      .find(b => b.utc <= this.now() && b.avg > 0);

    if (!current) {
      return {
        currentOccupancy: 0,
        previousOccupancy: 0,
        percentageChange: 0,
        up: false
      };
    }

    const previous = buckets.find(
      b => b.utc === current.utc - 24 * HOUR
    );

    const currentValue = current.avg;
    const previousValue = previous?.avg ?? 0;

    const change = previousValue > 0
      ? ((currentValue - previousValue) / previousValue) * 100
      : 0;

    return {
      currentOccupancy: currentValue,
      previousOccupancy: previousValue,
      percentageChange: Number(change.toFixed(2)),
      up: currentValue >= previousValue
    };
  });


  readonly stats = computed(() => {
    const occupancy = this.liveOccupancyResult();

    const todayFootfall = this.footfall()?.footfall ?? 0;
    const previousFootfall = this.yesterdayFootfall()?.footfall ?? 0;
    const todayDwell = this.dwell()?.avgDwellMinutes ?? 0;
    const previousDwell = this.yesterdayDwell()?.avgDwellMinutes ?? 0;

    const footfallChange = this.calculateChange(
      todayFootfall,
      previousFootfall
    );

    const dwellChange = this.calculateChange(
      todayDwell,
      previousDwell
    );

    return [
      {
        label: 'Live Occupancy',
        value: occupancy.currentOccupancy,
        up: occupancy.up,
        note: `${Math.abs(occupancy.percentageChange)}% ${
          occupancy.up ? 'More' : 'Less'
        } than yesterday`
      },
      {
        label: "Today's Footfall",
        value: todayFootfall,
        up: footfallChange.up,
        note: footfallChange.available
          ? `${footfallChange.percentage}% ${
              footfallChange.up ? 'More' : 'Less'
            } than yesterday`
          : 'No comparison available'
      },
      {
        label: 'Avg Dwell Time',
        value: this.formatDwell(todayDwell),
        up: dwellChange.up,
        note: dwellChange.available
          ? `${dwellChange.percentage}% ${
              dwellChange.up ? 'More' : 'Less'
            } than yesterday`
          : 'No comparison available'
      }
    ];
  });

  readonly genderDistribution = computed(() => {
    const buckets: DEMOGRAPHICSBUCKET[] =
      this.demographics()?.buckets ?? [];

    const bucket = [...buckets]
      .filter(b => b.utc <= this.now())
      .reverse()
      .find(b => b.male + b.female > 0);

    const male = bucket?.male ?? 0;
    const female = bucket?.female ?? 0;
    const total = male + female;

    const malePercentage = total ? Math.round((male / total) * 100): 0;
    const femalePercentage = total ? 100 - malePercentage: 0;

    return {
      male,
      female,
      total,
      malePercentage,
      femalePercentage
    };
  });

  readonly genderSplit = computed(() => {
    const gender = this.genderDistribution();

    return {
      male: gender.malePercentage,
      female: gender.femalePercentage
    };
  });

  readonly chartOfDemographicsDetails = computed(() => {
    const gender = this.genderDistribution();

    return {
      labels: ['Male', 'Female'],
      datasets: [{
        data: [gender.male, gender.female],
        backgroundColor: [
          '#2A7F7D99',
          '#47B2B066'
        ],
        borderRadius: 8,
        spacing: 3,
        borderWidth: 0,
        hoverOffset: 4
      }]
    };
  });

  readonly demographicsAnalysis = computed(() => {
    const buckets: DEMOGRAPHICSBUCKET[] =
      this.demographics()?.buckets ?? [];

    const { visible, labels } = this.timeWindow(
      buckets,
      this.now(),
      this.timeZone(),
      b => b.male + b.female > 0
    );

    const maleColor = '#2A7F7D99';
    const femaleColor = '#47B2B066';

    return {
      labels,
      datasets: [
        {
          label: 'Male',
          data: visible.map(b => b.male),
          fill: true,
          tension: 0.4,
          borderColor: maleColor,
          borderWidth: 2,
          backgroundColor: (context: any) =>
            this.createAreaGradient(context, 'male')
        },
        {
          label: 'Female',
          data: visible.map(b => b.female),
          fill: true,
          tension: 0.4,
          borderColor: femaleColor,
          borderWidth: 2,
          backgroundColor: (context: any) =>
            this.createAreaGradient(context, 'female')
        }
      ]
    };
  });

  readonly overallOccupancyDetails = computed(() => {
    const buckets: OCCUPANCYBUCKET[] =
      this.occupancy()?.buckets ?? [];

    const { visible, labels } = this.timeWindow(
      buckets,
      this.now(),
      this.timeZone(),
      b => b.avg > 0,
      2
    );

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

  private timeWindow<T extends { utc: number }>(
    buckets: T[],
    now: number,
    timeZone: string | undefined,
    hasData: (b: T) => boolean,
    futureHours = 0
  ) {
    const past = buckets.filter(b => b.utc <= now);

    while (
      past.length &&
      !hasData(past[past.length - 1])
    ) {
      past.pop();
    }

    const visible = past.slice(-11);
    const last = visible[visible.length - 1];

    const future = last
      ? Array.from(
          { length: futureHours },
          (_, i) => timeLabel(
            last.utc + (i + 1) * HOUR,
            timeZone
          )
        )
      : [];

    return {
      visible,
      labels: [
        ...visible.map(b => timeLabel(b.utc, timeZone)),
        ...future
      ]
    };
  }

  createAreaGradient(
    context: any,
    type: 'male' | 'female'
  ) {
    const chart = context.chart;
    const { ctx, chartArea } = chart;

    if (!chartArea) return 'transparent';

    const gradient = ctx.createLinearGradient(
      0,
      chartArea.top,
      0,
      chartArea.bottom
    );

    if (type === 'male') {
      gradient.addColorStop(
        0,
        'rgba(42, 127, 125, 0.18)'
      );
      gradient.addColorStop(
        1,
        'rgba(42, 127, 125, 0.01)'
      );
    } else {
      gradient.addColorStop(
        0,
        'rgba(71, 178, 176, 0.14)'
      );
      gradient.addColorStop(
        1,
        'rgba(71, 178, 176, 0.01)'
      );
    }

    return gradient;
  }

  formatDwell(minutes: number | null | undefined): string {
    if (minutes == null) return '--';

    const totalSeconds = Math.round(minutes * 60);

    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const pad = (n: number) =>
      String(n).padStart(2, '0');

    if (hours > 0) {
      return `${pad(hours)}hr ${pad(mins)}min`;
    }

    return `${pad(mins)}min ${pad(secs)}sec`;
  }

  private calculateChange(
    current: number,
    previous: number
  ) {
    if (previous <= 0) {
      return {
        percentage: 0,
        up: false,
        available: false
      };
    }

    const change =
      ((current - previous) / previous) * 100;

    return {
      percentage: Number(Math.abs(change).toFixed(2)),
      up: change >= 0,
      available: true
    };
  }
}
