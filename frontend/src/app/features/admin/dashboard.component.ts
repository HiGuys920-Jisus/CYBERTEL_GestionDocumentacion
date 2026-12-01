import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { DataService } from '../../core/services/data.service';
import { Documento, Proyecto, Usuario } from '../../core/models/models';
import { DonutComponent, Segmento } from '../../shared/charts.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DonutComponent],
  styles: [`
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 18px; }
    .kpi { position: relative; overflow: hidden; }
    .kpi .v { font-family: 'Sora'; font-size: 40px; font-weight: 800; line-height: 1; }
    .kpi .l { color: var(--muted); margin-top: 8px; font-size: 14px; }
    .kpi .ic { position: absolute; right: 16px; top: 14px; font-size: 30px; opacity: .28; }
    .bar { height: 10px; border-radius: 999px; background: rgba(255,255,255,.08); overflow: hidden; margin-top: 14px; }
    .bar > span { display: block; height: 100%; background: var(--grad); border-radius: 999px; transition: width .8s ease; }
    .title { font-size: 22px; margin-bottom: 4px; }
    .promo { display:flex; align-items:center; justify-content:space-between; gap:18px; flex-wrap:wrap;
             background:linear-gradient(135deg, rgba(91,140,255,.18), rgba(167,139,250,.12));
             border:1px solid var(--border); }
    .promo .mini { width:120px; flex:0 0 auto; }
    .promo h3 { font-size:17px; margin:0 0 4px; }
  `],
  template: `
    <h1 class="title">Hola, {{ nombre }} \u{1F44B}</h1>
    <p class="muted">Resumen general de la operaci\u00f3n documental.</p>

    <div class="kpis stagger mt-3">
      <div class="card kpi"><span class="ic">\u{1F4C1}</span><div class="v">{{ proyectos().length }}</div><div class="l">Proyectos activos</div></div>
      <div class="card kpi"><span class="ic">\u{1F465}</span><div class="v">{{ tecnicos }}</div><div class="l">Trabajadores</div></div>
      <div class="card kpi"><span class="ic">\u23F3</span><div class="v">{{ pendientes() }}</div><div class="l">Versiones pendientes</div></div>
      <div class="card kpi">
        <span class="ic">\u2705</span><div class="v">{{ aprobadas() }}</div><div class="l">Versiones aprobadas</div>
        <div class="bar"><span [style.width.%]="progreso()"></span></div>
      </div>
    </div>

    <div class="card promo mt-3 rise">
      <div class="mini"><cb-donut [data]="miniDonut()" unidad="versiones"></cb-donut></div>
      <div style="flex:1; min-width:220px">
        <h3>Anal\u00edtica avanzada</h3>
        <p class="muted">Gr\u00e1ficos de usuarios, proyectos por estado y carga de los t\u00e9cnicos con fecha, filtros, vistas guardadas y exportaci\u00f3n a CSV.</p>
      </div>
      <a class="btn" routerLink="/app/analitica">Abrir panel</a>
    </div>

    <div class="row wrap mt-3" style="gap:18px">
      <div class="card" style="flex:1; min-width:280px">
        <div class="row between"><h3>Proyectos recientes</h3><a class="btn ghost sm" routerLink="/app/proyectos">Ver todos</a></div>
        <table class="table mt-2" *ngIf="proyectos().length; else vacio">
          <thead><tr><th>C\u00f3digo</th><th>Planta</th><th>T\u00e9cnico</th><th>Pend.</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of proyectos().slice(0,6)">
              <td><strong>{{ p.codigo }}</strong><br><span class="muted">{{ p.nombre }}</span></td>
              <td><span class="badge">{{ p.planta }}</span></td>
              <td>{{ p.tecnicoNombre || '\u2014' }}</td>
              <td><span class="badge pend" *ngIf="p.versionesPendientes">{{ p.versionesPendientes }}</span><span *ngIf="!p.versionesPendientes" class="muted">0</span></td>
            </tr>
          </tbody>
        </table>
        <ng-template #vacio><div class="empty"><div class="big">\u{1F4C1}</div>Sin proyectos a\u00fan.</div></ng-template>
      </div>

      <div class="card" style="flex:1; min-width:280px">
        <div class="row between"><h3>Por revisar</h3><a class="btn ghost sm" routerLink="/app/revision">Ir a revisi\u00f3n</a></div>
        <table class="table mt-2" *ngIf="porRevisar.length; else vacio2">
          <thead><tr><th>Documento</th><th>Proyecto</th><th>Versi\u00f3n</th></tr></thead>
          <tbody>
            <tr *ngFor="let d of porRevisar.slice(0,6)">
              <td>{{ d.nombre }}</td><td class="muted">{{ d.proyectoCodigo }}</td>
              <td><span class="badge pend" *ngIf="d.versiones.length">v{{ d.versiones[0].numero }}</span></td>
            </tr>
          </tbody>
        </table>
        <ng-template #vacio2><div class="empty"><div class="big">\u2728</div>Todo revisado.</div></ng-template>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private data = inject(DataService);
  proyectos = signal<Proyecto[]>([]);
  usuarios = signal<Usuario[]>([]);
  porRevisar: Documento[] = [];
  nombre = '';

  ngOnInit(): void {
    const raw = JSON.parse(localStorage.getItem('cybertel_auth') || '{}');
    this.nombre = String(raw.nombreCompleto || 'Administrador').split(' ')[0];
    forkJoin({
      p: this.data.proyectos(),
      u: this.data.usuarios(),
      r: this.data.pendientes()
    }).subscribe(({ p, u, r }) => {
      this.proyectos.set(p);
      this.usuarios.set(u);
      this.porRevisar = r;
    });
  }

  get tecnicos(): number { return this.usuarios().filter(u => u.rol === 'Tecnico').length; }
  miniDonut = (): Segmento[] => {
    const pend = this.pendientes(), aprob = this.aprobadas();
    return [
      { label: 'Aprobadas', value: aprob, color: '#34d399' },
      { label: 'Pendientes', value: pend, color: '#fbbf24' }
    ].filter(x => x.value > 0);
  };
  pendientes = () => this.proyectos().reduce((a, p) => a + p.versionesPendientes, 0);
  aprobadas = () => {
    const total = this.proyectos().reduce((a, p) => a + p.totalDocumentos, 0);
    return Math.max(0, total - this.pendientes());
  };
  progreso = () => {
    const total = this.proyectos().reduce((a, p) => a + p.totalDocumentos, 0);
    if (!total) return 0;
    return Math.round(((total - this.pendientes()) / total) * 100);
  };
}
