import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../core/services/data.service';
import { ResumenStats, ProyectoEstado } from '../../../core/models/models';
import { DonutComponent, BarsComponent, LineComponent, Segmento } from '../../../shared/charts.component';

interface VistaGuardada { nombre: string; estado: string; texto: string; }

@Component({
  selector: 'app-analitica',
  standalone: true,
  imports: [CommonModule, FormsModule, DonutComponent, BarsComponent, LineComponent],
  styles: [`
    .head { display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:14px; }
    .tools { display:flex; gap:8px; flex-wrap:wrap; }
    .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:16px; }
    .kpi { position:relative; overflow:hidden; }
    .kpi .v { font-family:'Sora'; font-size:34px; font-weight:800; line-height:1; }
    .kpi .l { color:var(--muted); margin-top:6px; font-size:13px; }
    .kpi .ic { position:absolute; right:14px; top:12px; font-size:26px; opacity:.25; }
    .kpi .sub { margin-top:10px; font-size:12px; }
    .pill { font-weight:700; padding:2px 8px; border-radius:999px; font-size:11px; }
    .pill.g { color:#6ee7b7; background:rgba(52,211,153,.14); }
    .pill.y { color:#fcd34d; background:rgba(251,191,36,.14); }
    .pill.r { color:#fda4af; background:rgba(251,113,133,.14); }
    .grid2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:18px; }
    h3 { font-size:16px; } .ct { font-size:12.5px; color:var(--muted); margin:2px 0 14px; }
    .filtros { display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin-bottom:14px; }
    .filtros input, .filtros select { width:auto; min-width:160px; }
    .st { display:inline-flex; align-items:center; gap:6px; font-weight:600; font-size:12px;
          padding:4px 10px; border-radius:999px; border:1px solid var(--border); }
    .st.c { color:#fcd34d; background:rgba(251,191,36,.12); }
    .st.e { color:#93c5fd; background:rgba(91,140,255,.14); }
    .st.t { color:#6ee7b7; background:rgba(52,211,153,.12); }
    .st.i { color:#9aa3c7; background:rgba(255,255,255,.05); }
    .saved { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
    .chip { cursor:pointer; }
    .chip .x { margin-left:6px; opacity:.6; }
  `],
  template: `
    <div class="head">
      <div>
        <h1 class="title" style="font-size:22px">Analitica avanzada</h1>
        <p class="muted">Indicadores de usuarios, proyectos, versiones y carga de los tecnicos.</p>
      </div>
      <div class="tools">
        <button class="btn ghost sm" (click)="cargar()">Actualizar</button>
        <button class="btn ghost sm" (click)="exportarProyectos()">Exportar proyectos (CSV)</button>
        <button class="btn ghost sm" (click)="exportarTecnicos()">Exportar tecnicos (CSV)</button>
      </div>
    </div>

    <ng-container *ngIf="stats() as s; else cargando">
      <div class="kpis stagger mt-3">
        <div class="card kpi rise"><span class="ic">U</span>
          <div class="v">{{ s.usuariosTotal }}</div><div class="l">Usuarios registrados</div>
          <div class="sub"><span class="pill g">{{ s.usuariosActivos }} activos</span>
            <span class="pill r" *ngIf="s.usuariosInactivos">{{ s.usuariosInactivos }} inactivos</span></div>
        </div>
        <div class="card kpi rise"><span class="ic">P</span>
          <div class="v">{{ s.proyectosTotal }}</div><div class="l">Proyectos</div>
          <div class="sub"><span class="pill y">{{ s.proyectosPorConfirmar }} por confirmar</span></div>
        </div>
        <div class="card kpi rise"><span class="ic">OK</span>
          <div class="v">{{ s.proyectosTerminados }}</div><div class="l">Proyectos terminados</div>
          <div class="sub"><span class="pill g">{{ s.proyectosEnCurso }} en curso</span></div>
        </div>
        <div class="card kpi rise"><span class="ic">D</span>
          <div class="v">{{ s.versionesTotal }}</div><div class="l">Versiones de documentos</div>
          <div class="sub"><span class="pill y">{{ s.versionesPendientes }} pend.</span>
            <span class="pill g">{{ s.versionesAprobadas }} aprob.</span></div>
        </div>
      </div>

      <div class="grid2 mt-3">
        <div class="card rise">
          <h3>Proyectos por estado</h3><p class="ct">Confirmados, por confirmar y terminados</p>
          <cb-donut [data]="donutProyectos()" unidad="proyectos"></cb-donut>
        </div>
        <div class="card rise">
          <h3>Usuarios por estado</h3><p class="ct">Cuentas activas vs. inactivas</p>
          <cb-donut [data]="donutUsuarios()" unidad="usuarios"></cb-donut>
        </div>
        <div class="card rise">
          <h3>Usuarios por rol</h3><p class="ct">Distribucion del equipo</p>
          <cb-bars [data]="barsRoles()"></cb-bars>
        </div>
        <div class="card rise">
          <h3>Versiones de documentos por mes</h3><p class="ct">Ultimos 6 meses</p>
          <cb-line [data]="lineVersiones()"></cb-line>
        </div>
        <div class="card rise">
          <h3>Usuarios registrados por mes</h3><p class="ct">Altas en el sistema</p>
          <cb-line [data]="lineUsuarios()"></cb-line>
        </div>
        <div class="card rise">
          <h3>Carga de los tecnicos</h3><p class="ct">Trabajos por realizar vs. realizados</p>
          <cb-bars [data]="barsCarga()" color="linear-gradient(135deg,#22d3ee,#5b8cff)"></cb-bars>
        </div>
      </div>

      <div class="card mt-3 rise">
        <h3>Tecnicos: trabajos por realizar y realizados (con fecha)</h3>
        <p class="ct">Ultima actividad registrada por cada tecnico</p>
        <table class="table mt-2" *ngIf="s.cargaTecnicos.length; else sinTec">
          <thead><tr><th>Tecnico</th><th>Por realizar</th><th>Realizados</th><th>Observados</th><th>Ultima actividad</th></tr></thead>
          <tbody>
            <tr *ngFor="let t of s.cargaTecnicos">
              <td><strong>{{ t.tecnico }}</strong></td>
              <td><span class="badge pend">{{ t.porRealizar }}</span></td>
              <td><span class="badge aprob">{{ t.realizados }}</span></td>
              <td><span class="badge obs" *ngIf="t.observados">{{ t.observados }}</span><span *ngIf="!t.observados" class="muted">0</span></td>
              <td class="muted">{{ t.ultimaActividad }}</td>
            </tr>
          </tbody>
        </table>
        <ng-template #sinTec><div class="empty">Aun no hay actividad de tecnicos.</div></ng-template>
      </div>

      <div class="card mt-3 rise">
        <div class="row between" style="flex-wrap:wrap; gap:10px">
          <div><h3>Seguimiento de proyectos</h3><p class="ct">Filtra, guarda vistas y exporta</p></div>
          <button class="btn sm" (click)="guardarVista()">Guardar vista</button>
        </div>
        <div class="saved" *ngIf="vistas().length">
          <span class="badge chip" *ngFor="let v of vistas()" (click)="aplicarVista(v)">
            {{ v.nombre }}<span class="x" (click)="borrarVista(v, $event)">x</span></span>
        </div>
        <div class="filtros">
          <input placeholder="Buscar codigo, nombre o tecnico..." [(ngModel)]="texto"/>
          <select [(ngModel)]="estado">
            <option value="">Todos los estados</option>
            <option value="POR_CONFIRMAR">Por confirmar</option>
            <option value="EN_CURSO">En curso</option>
            <option value="TERMINADO">Terminado</option>
            <option value="INACTIVO">Inactivo</option>
          </select>
          <span class="muted">{{ proyectosFiltrados().length }} resultado(s)</span>
        </div>
        <table class="table" *ngIf="proyectosFiltrados().length; else sinProy">
          <thead><tr><th>Codigo</th><th>Proyecto</th><th>Tecnico</th><th>Estado</th><th>Pend.</th><th>Aprob.</th><th>Inicio</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of proyectosFiltrados()">
              <td><strong>{{ p.codigo }}</strong></td>
              <td>{{ p.nombre }}</td>
              <td>{{ p.tecnico || '-' }}</td>
              <td><span class="st" [ngClass]="clase(p.estado)">{{ etiqueta(p.estado) }}</span></td>
              <td>{{ p.pendientes }}</td><td>{{ p.aprobados }}</td>
              <td class="muted">{{ p.fechaInicio }}</td>
            </tr>
          </tbody>
        </table>
        <ng-template #sinProy><div class="empty">Sin proyectos para este filtro.</div></ng-template>
      </div>
    </ng-container>

    <ng-template #cargando><div class="card mt-3 center"><div class="empty">Cargando analitica...</div></div></ng-template>
  `
})
export class AnaliticaComponent implements OnInit {
  private data = inject(DataService);
  private readonly KEY = 'cybertel_vistas';
  stats = signal<ResumenStats | null>(null);
  texto = ''; estado = '';
  vistas = signal<VistaGuardada[]>([]);

  ngOnInit(): void {
    this.cargar();
    try { this.vistas.set(JSON.parse(localStorage.getItem(this.KEY) || '[]')); } catch { this.vistas.set([]); }
  }

  cargar(): void { this.data.estadisticas().subscribe(s => this.stats.set(s)); }

  donutProyectos = (): Segmento[] => {
    const s = this.stats(); if (!s) return [];
    return [
      { label: 'En curso', value: s.proyectosEnCurso, color: '#5b8cff' },
      { label: 'Por confirmar', value: s.proyectosPorConfirmar, color: '#fbbf24' },
      { label: 'Terminados', value: s.proyectosTerminados, color: '#34d399' },
      { label: 'Inactivos', value: s.proyectosInactivos, color: '#64748b' }
    ].filter(x => x.value > 0);
  };
  donutUsuarios = (): Segmento[] => {
    const s = this.stats(); if (!s) return [];
    return [
      { label: 'Activos', value: s.usuariosActivos, color: '#34d399' },
      { label: 'Inactivos', value: s.usuariosInactivos, color: '#fb7185' }
    ].filter(x => x.value > 0);
  };
  barsRoles = () => (this.stats()?.usuariosPorRol ?? []).map(r => ({ label: r.label, value: r.value }));
  lineVersiones = () => (this.stats()?.versionesPorMes ?? []).map(m => ({ label: m.label.slice(5), value: m.value }));
  lineUsuarios = () => (this.stats()?.usuariosPorMes ?? []).map(m => ({ label: m.label.slice(5), value: m.value }));
  barsCarga = () => (this.stats()?.cargaTecnicos ?? []).slice(0, 6)
    .map(t => ({ label: t.tecnico.split(' ')[0], value: t.porRealizar + t.realizados }));

  proyectosFiltrados(): ProyectoEstado[] {
    const s = this.stats(); if (!s) return [];
    const q = this.texto.trim().toLowerCase();
    return s.proyectos.filter(p =>
      (!this.estado || p.estado === this.estado) &&
      (!q || (p.codigo + ' ' + p.nombre + ' ' + (p.tecnico ?? '')).toLowerCase().includes(q)));
  }

  etiqueta(e: string): string {
    const m: Record<string, string> = { POR_CONFIRMAR: 'Por confirmar', EN_CURSO: 'En curso', TERMINADO: 'Terminado', INACTIVO: 'Inactivo' };
    return m[e] || e;
  }
  clase(e: string): string {
    const m: Record<string, string> = { POR_CONFIRMAR: 'c', EN_CURSO: 'e', TERMINADO: 't', INACTIVO: 'i' };
    return m[e] || 'i';
  }

  guardarVista(): void {
    const nombre = prompt('Nombre de la vista:', this.estado ? this.etiqueta(this.estado) : 'Mi vista');
    if (!nombre) return;
    const v = [...this.vistas(), { nombre, estado: this.estado, texto: this.texto }];
    this.vistas.set(v); localStorage.setItem(this.KEY, JSON.stringify(v));
  }
  aplicarVista(v: VistaGuardada): void { this.estado = v.estado; this.texto = v.texto; }
  borrarVista(v: VistaGuardada, ev: Event): void {
    ev.stopPropagation();
    const r = this.vistas().filter(x => x !== v);
    this.vistas.set(r); localStorage.setItem(this.KEY, JSON.stringify(r));
  }

  exportarProyectos(): void {
    const rows = this.proyectosFiltrados().map(p =>
      [p.codigo, p.nombre, p.tecnico ?? '', this.etiqueta(p.estado), p.pendientes, p.aprobados, p.fechaInicio]);
    this.descargar('proyectos_cybertel.csv',
      ['Codigo', 'Proyecto', 'Tecnico', 'Estado', 'Pendientes', 'Aprobados', 'Inicio'], rows);
  }
  exportarTecnicos(): void {
    const rows = (this.stats()?.cargaTecnicos ?? []).map(t =>
      [t.tecnico, t.porRealizar, t.realizados, t.observados, t.ultimaActividad]);
    this.descargar('tecnicos_cybertel.csv',
      ['Tecnico', 'Por realizar', 'Realizados', 'Observados', 'Ultima actividad'], rows);
  }
  private descargar(nombre: string, cab: string[], filas: (string | number)[][]): void {
    const q = String.fromCharCode(34);
    const esc = (v: string | number) => q + String(v).split(q).join(q + q) + q;
    const csv = [cab, ...filas].map(f => f.map(esc).join(';')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nombre; a.click();
    URL.revokeObjectURL(url);
  }
}
