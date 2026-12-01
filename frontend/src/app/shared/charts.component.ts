import { Component, Input, OnChanges, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Segmento { label: string; value: number; color: string; }
export interface Punto { label: string; value: number; }

/* =========================================================
   Donut / Anillo con leyenda  (proyectos por estado, etc.)
   ========================================================= */
@Component({
  selector: 'cb-donut',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    .wrap { display:flex; align-items:center; gap:22px; flex-wrap:wrap; }
    svg { overflow: visible; }
    .seg { transition: stroke-dasharray .9s cubic-bezier(.2,.8,.2,1); }
    .total { font-family:'Sora'; font-weight:800; }
    .tl { fill: var(--muted); font-size:11px; }
    .leg { display:flex; flex-direction:column; gap:9px; min-width:160px; }
    .li { display:flex; align-items:center; gap:9px; font-size:13.5px; }
    .sw { width:12px; height:12px; border-radius:4px; flex:none; }
    .lv { margin-left:auto; font-weight:700; font-family:'Sora'; }
    .lp { color: var(--muted); font-size:12px; margin-left:6px; }
  `],
  template: `
    <div class="wrap">
      <svg [attr.width]="size" [attr.height]="size" [attr.viewBox]="'0 0 '+size+' '+size">
        <g [attr.transform]="'rotate(-90 '+c+' '+c+')'">
          <circle [attr.cx]="c" [attr.cy]="c" [attr.r]="r" fill="none"
                  stroke="rgba(255,255,255,.07)" [attr.stroke-width]="stroke"/>
          <circle *ngFor="let s of arcos" class="seg"
                  [attr.cx]="c" [attr.cy]="c" [attr.r]="r" fill="none"
                  [attr.stroke]="s.color" [attr.stroke-width]="stroke"
                  stroke-linecap="round"
                  [attr.stroke-dasharray]="s.dash"
                  [attr.stroke-dashoffset]="s.offset"/>
        </g>
        <text [attr.x]="c" [attr.y]="c-2" text-anchor="middle" class="total"
              [style.fontSize.px]="size*0.22" fill="var(--text)">{{ total }}</text>
        <text [attr.x]="c" [attr.y]="c+16" text-anchor="middle" class="tl">{{ unidad }}</text>
      </svg>
      <div class="leg">
        <div class="li" *ngFor="let s of data">
          <span class="sw" [style.background]="s.color"></span>{{ s.label }}
          <span class="lv">{{ s.value }}</span>
          <span class="lp">{{ pct(s.value) }}%</span>
        </div>
      </div>
    </div>
  `
})
export class DonutComponent implements OnChanges {
  @Input() data: Segmento[] = [];
  @Input() size = 170;
  @Input() unidad = 'total';
  stroke = 20; c = 85; r = 70; total = 0;
  arcos: { color: string; dash: string; offset: number }[] = [];

  ngOnChanges(): void {
    this.c = this.size / 2;
    this.r = this.size / 2 - this.stroke / 2 - 2;
    const circ = 2 * Math.PI * this.r;
    this.total = this.data.reduce((a, s) => a + s.value, 0);
    let acc = 0;
    this.arcos = this.data.map(s => {
      const frac = this.total ? s.value / this.total : 0;
      const len = frac * circ;
      const seg = { color: s.color, dash: `${Math.max(len - 2, 0)} ${circ}`, offset: -acc };
      acc += len;
      return seg;
    });
  }
  pct(v: number): number { return this.total ? Math.round((v / this.total) * 100) : 0; }
}

/* =========================================================
   Barras verticales (usuarios por rol, carga tecnica, etc.)
   ========================================================= */
@Component({
  selector: 'cb-bars',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    .chart { display:flex; align-items:flex-end; gap:14px; height:190px; padding-top:8px; }
    .col { flex:1; display:flex; flex-direction:column; align-items:center; gap:8px; height:100%; justify-content:flex-end; }
    .track { width:100%; display:flex; align-items:flex-end; justify-content:center; flex:1; }
    .bar { width:72%; border-radius:10px 10px 4px 4px;
           animation: grow .9s cubic-bezier(.2,.8,.2,1) both; position:relative; }
    .bar .n { position:absolute; top:-22px; left:0; right:0; text-align:center;
              font-family:'Sora'; font-weight:700; font-size:13px; }
    .lb { font-size:12px; color:var(--muted); text-align:center; line-height:1.2; }
    @keyframes grow { from { height:0 !important; opacity:.3; } }
  `],
  template: `
    <div class="chart">
      <div class="col" *ngFor="let p of data">
        <div class="track">
          <div class="bar" [style.height.%]="alto(p.value)" [style.background]="color">
            <span class="n">{{ p.value }}</span>
          </div>
        </div>
        <div class="lb">{{ p.label }}</div>
      </div>
    </div>
  `
})
export class BarsComponent implements OnChanges {
  @Input() data: Punto[] = [];
  @Input() color = 'var(--grad)';
  max = 1;
  ngOnChanges(): void { this.max = Math.max(1, ...this.data.map(d => d.value)); }
  alto(v: number): number { return Math.round((v / this.max) * 100); }
}

/* =========================================================
   Linea / area (evolucion temporal - "con fecha")
   ========================================================= */
@Component({
  selector: 'cb-line',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    svg { width:100%; height:auto; display:block; }
    .area { fill:url(#gradArea); opacity:.85; }
    .ln { fill:none; stroke:var(--primary); stroke-width:2.5; stroke-linecap:round;
          stroke-linejoin:round; animation: draw 1.4s ease forwards; }
    .pt { fill:var(--bg-2); stroke:var(--primary); stroke-width:2.5; }
    .gl { stroke: rgba(255,255,255,.06); stroke-width:1; }
    .xl { fill:var(--muted); font-size:10px; }
    @keyframes draw { from { stroke-dasharray:1400; stroke-dashoffset:1400; } to { stroke-dashoffset:0; } }
  `],
  template: `
    <svg [attr.viewBox]="'0 0 '+w+' '+h">
      <defs>
        <linearGradient id="gradArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(91,140,255,.35)"/>
          <stop offset="100%" stop-color="rgba(91,140,255,0)"/>
        </linearGradient>
      </defs>
      <line *ngFor="let g of grid" class="gl" x1="0" [attr.y1]="g" [attr.x2]="w" [attr.y2]="g"/>
      <path class="area" [attr.d]="areaPath"></path>
      <path class="ln" [attr.d]="linePath"></path>
      <circle *ngFor="let p of pts" class="pt" [attr.cx]="p.x" [attr.cy]="p.y" r="3.5"/>
      <text *ngFor="let p of pts" class="xl" [attr.x]="p.x" [attr.y]="h-4"
            text-anchor="middle">{{ p.label }}</text>
    </svg>
  `
})
export class LineComponent implements OnChanges {
  @Input() data: Punto[] = [];
  w = 520; h = 190; pad = 26;
  grid: number[] = []; pts: { x: number; y: number; label: string }[] = [];
  linePath = ''; areaPath = '';
  ngOnChanges(): void {
    const n = this.data.length;
    const max = Math.max(1, ...this.data.map(d => d.value));
    const innerH = this.h - this.pad * 2;
    const step = n > 1 ? this.w / (n - 1) : this.w;
    this.pts = this.data.map((d, i) => ({
      x: n > 1 ? i * step : this.w / 2,
      y: this.pad + innerH - (d.value / max) * innerH,
      label: d.label
    }));
    this.grid = [0, .25, .5, .75, 1].map(f => this.pad + innerH * f);
    if (this.pts.length) {
      this.linePath = this.pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
      const first = this.pts[0], last = this.pts[this.pts.length - 1];
      this.areaPath = `${this.linePath} L${last.x},${this.h - this.pad} L${first.x},${this.h - this.pad} Z`;
    }
  }
}
