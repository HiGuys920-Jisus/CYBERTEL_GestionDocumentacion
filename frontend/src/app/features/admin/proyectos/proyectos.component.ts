import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { DataService } from '../../../core/services/data.service';
import { Cliente, CrearProyectoRequest, Proyecto, Usuario } from '../../../core/models/models';
import { DraggableDirective } from '../../../shared/draggable.directive';

interface ProyectoForm {
  codigo: string;
  nombre: string;
  descripcion: string;
  planta: 'EXTERNA' | 'INTERNA';
  plazoDias: number;
  clienteId: number | null;
  tecnicoId: number | null;
  activo: boolean;
}

@Component({
  selector: 'app-proyectos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DraggableDirective],
  styles: [`
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 18px; }
    .pcard { transition: transform .18s, box-shadow .18s; }
    .pcard:hover { transform: translateY(-4px); box-shadow: 0 22px 46px rgba(0,0,0,.5); }
    .code { font-family: 'Sora'; font-weight: 700; font-size: 16px; }
    .meta { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
    .stat { display: flex; justify-content: space-between; margin-top: 14px; font-size: 13px; color: var(--muted); }
  `],
  template: `
    <div class="row between wrap">
      <div><h1 style="font-size:22px">Proyectos</h1><p class="muted">C\u00f3digo, planta, plazo y t\u00e9cnico asignado.</p></div>
      <button class="btn" (click)="abrir()">+ Nuevo proyecto</button>
    </div>

    <div class="cards stagger mt-3" *ngIf="proyectos().length; else vacio">
      <div class="card pcard" *ngFor="let p of proyectos()">
        <div class="row between">
          <span class="code">{{ p.codigo }}</span>
          <span class="badge" [class.aprob]="p.activo" [class.obs]="!p.activo">{{ p.activo ? 'Activo' : 'Cerrado' }}</span>
        </div>
        <p style="margin:6px 0 0">{{ p.nombre }}</p>
        <div class="meta">
          <span class="badge">\u{1F3ED} {{ p.planta }}</span>
          <span class="badge">\u23F1 {{ p.plazoDias }} d\u00edas</span>
          <span class="badge pend" *ngIf="p.versionesPendientes">{{ p.versionesPendientes }} pend.</span>
        </div>
        <div class="stat"><span>T\u00e9cnico: {{ p.tecnicoNombre || 'sin asignar' }}</span><span>{{ p.totalDocumentos }} docs</span></div>
        <div class="row between mt-2">
          <a class="btn ghost sm" [routerLink]="['/app/proyecto', p.id]">Abrir</a>
          <div class="row" style="gap:8px">
            <button class="btn ghost sm" (click)="editar(p)">Editar</button>
            <button class="btn danger sm" (click)="eliminar(p)">\u{1F5D1}</button>
          </div>
        </div>
      </div>
    </div>
    <ng-template #vacio><div class="card"><div class="empty"><div class="big">\u{1F4C1}</div>Crea tu primer proyecto.</div></div></ng-template>

    <div class="modal-backdrop" *ngIf="modal()" (click)="cerrar()">
      <div class="card modal" appDraggable (click)="$event.stopPropagation()">
        <h3>{{ editando ? 'Editar proyecto' : 'Nuevo proyecto' }}</h3>
        <div class="mt-2">
          <div class="field"><label>C\u00f3digo (PROYECTO_SOLICITUD_CID)</label><input [(ngModel)]="form.codigo" [disabled]="editando" placeholder="P-2026-001_S12_C34" /></div>
          <div class="field"><label>Nombre</label><input [(ngModel)]="form.nombre" /></div>
          <div class="field"><label>Descripci\u00f3n</label><textarea rows="2" [(ngModel)]="form.descripcion"></textarea></div>
          <div class="row" style="gap:12px">
            <div class="field" style="flex:1"><label>Planta</label>
              <select [(ngModel)]="form.planta"><option value="EXTERNA">EXTERNA</option><option value="INTERNA">INTERNA</option></select>
            </div>
            <div class="field" style="flex:1"><label>Plazo (d\u00edas)</label><input type="number" [(ngModel)]="form.plazoDias" /></div>
          </div>
          <div class="row" style="gap:12px">
            <div class="field" style="flex:1"><label>Cliente</label>
              <select [(ngModel)]="form.clienteId"><option [ngValue]="null">\u2014</option><option *ngFor="let c of clientes()" [ngValue]="c.id">{{ c.razonSocial }}</option></select>
            </div>
            <div class="field" style="flex:1"><label>T\u00e9cnico</label>
              <select [(ngModel)]="form.tecnicoId"><option [ngValue]="null">\u2014</option><option *ngFor="let t of tecnicos()" [ngValue]="t.id">{{ t.nombreCompleto }}</option></select>
            </div>
          </div>
          <div class="field" *ngIf="editando"><label>Estado</label>
            <select [(ngModel)]="form.activo"><option [ngValue]="true">Activo</option><option [ngValue]="false">Cerrado</option></select>
          </div>
          <p style="color:var(--danger);font-size:13px" *ngIf="error()">{{ error() }}</p>
        </div>
        <div class="row between mt-2">
          <button class="btn ghost" (click)="cerrar()">Cancelar</button>
          <button class="btn" (click)="guardar()" [disabled]="guardando()">{{ guardando() ? 'Guardando\u2026' : 'Guardar' }}</button>
        </div>
      </div>
    </div>
  `
})
export class ProyectosComponent implements OnInit {
  private data = inject(DataService);
  proyectos = signal<Proyecto[]>([]);
  clientes = signal<Cliente[]>([]);
  tecnicos = signal<Usuario[]>([]);
  modal = signal(false);
  guardando = signal(false);
  error = signal('');
  editando = false;
  editId = 0;
  form: ProyectoForm = this.vacia();

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    forkJoin({ p: this.data.proyectos(), c: this.data.clientes(), t: this.data.tecnicos() })
      .subscribe(({ p, c, t }) => { this.proyectos.set(p); this.clientes.set(c); this.tecnicos.set(t); });
  }

  vacia(): ProyectoForm {
    return { codigo: '', nombre: '', descripcion: '', planta: 'EXTERNA', plazoDias: 30, clienteId: null, tecnicoId: null, activo: true };
  }

  abrir(): void { this.editando = false; this.form = this.vacia(); this.error.set(''); this.modal.set(true); }

  editar(p: Proyecto): void {
    this.editando = true; this.editId = p.id; this.error.set('');
    this.form = { codigo: p.codigo, nombre: p.nombre, descripcion: p.descripcion ?? '', planta: p.planta, plazoDias: p.plazoDias, clienteId: p.clienteId ?? null, tecnicoId: p.tecnicoId ?? null, activo: p.activo };
    this.modal.set(true);
  }

  cerrar(): void { this.modal.set(false); }

  guardar(): void {
    this.error.set('');
    if (!this.form.codigo || !this.form.nombre) { this.error.set('C\u00f3digo y nombre son obligatorios.'); return; }
    this.guardando.set(true);
    const dto: CrearProyectoRequest = {
      codigo: this.form.codigo,
      nombre: this.form.nombre,
      descripcion: this.form.descripcion,
      planta: this.form.planta,
      plazoDias: Number(this.form.plazoDias),
      clienteId: this.form.clienteId,
      tecnicoId: this.form.tecnicoId
    };
    const req = this.editando
      ? this.data.actualizarProyecto(this.editId, {
          nombre: dto.nombre,
          descripcion: dto.descripcion,
          planta: dto.planta,
          plazoDias: dto.plazoDias,
          activo: this.form.activo,
          clienteId: dto.clienteId,
          tecnicoId: dto.tecnicoId
        })
      : this.data.crearProyecto(dto);
    req.subscribe({
      next: () => { this.guardando.set(false); this.modal.set(false); this.cargar(); },
      error: (e) => { this.guardando.set(false); this.error.set(e?.error?.mensaje ?? 'Error al guardar.'); }
    });
  }

  eliminar(p: Proyecto): void {
    if (!confirm(`\u00bfEliminar el proyecto ${p.codigo}? Se borran sus documentos.`)) return;
    this.data.eliminarProyecto(p.id).subscribe(() => this.cargar());
  }
}
