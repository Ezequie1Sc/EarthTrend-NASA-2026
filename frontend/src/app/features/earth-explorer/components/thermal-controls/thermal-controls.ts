import { Component, input, output, signal } from '@angular/core';
import { ThermalGrid, ThermalProvider, ThermalSource } from '../../../../core/models/thermal.model';
import { TEMPERATURE_STOPS } from '../earth-globe/thermal-raster';

@Component({
  selector: 'app-thermal-controls',
  standalone: true,
  templateUrl: './thermal-controls.html',
  styleUrl: './thermal-controls.css',
})
export class ThermalControls {
  readonly expanded = signal(false);
  readonly layer = input<'surface' | 'temperature'>('temperature');
  readonly sources = input<ThermalSource[]>([]);
  readonly provider = input<ThermalProvider>('noaa');
  readonly date = input('2024-06-15');
  readonly opacity = input(100);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly grid = input<ThermalGrid | null>(null);
  readonly layerChange = output<'surface' | 'temperature'>();
  readonly providerChange = output<ThermalProvider>();
  readonly dateChange = output<string>();
  readonly opacityChange = output<number>();
  readonly retry = output<void>();
  readonly ticks = [-20, -10, 0, 10, 20, 30, 40];
  readonly gradient =
    'linear-gradient(to right, ' +
    TEMPERATURE_STOPS.map(([t, r, g, b]) => `rgb(${r},${g},${b}) ${((t + 20) / 60) * 100}%`).join(
      ', ',
    ) +
    ')';
  private readonly fallbackSources: ThermalSource[] = [
    {
      id: 'noaa',
      name: 'NOAA / NCEP–NCAR R1',
      resolution: '192 × 94 · ~1.9°',
      start: '1948-01-01',
      end: '2026-03-17',
      dates: null,
      available: true,
      note: 'Daily mean at 2 m · archive ends 17 March 2026',
    },
    {
      id: 'merra2',
      name: 'NASA / MERRA-2',
      resolution: '576 × 361 · 0.5° × 0.625°',
      start: null,
      end: null,
      dates: [],
      available: false,
      note: 'Imported daily means; requires local MERRA-2 import.',
    },
  ];
  displaySources(): ThermalSource[] {
    const loaded = this.sources();
    return loaded.length > 0 ? loaded : this.fallbackSources;
  }
  source() {
    return this.displaySources().find((s) => s.id === this.provider());
  }
  value(event: Event) {
    return (event.target as HTMLInputElement).value;
  }
  selectProvider(event: Event) {
    this.providerChange.emit(this.value(event) as ThermalProvider);
  }
  selectOpacity(event: Event) {
    this.opacityChange.emit(Number(this.value(event)));
  }
}
