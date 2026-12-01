import { Component, inject, signal, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { CrearDocumentoRequest, Documento, Proyecto, TipoDocumento, VersionDocumento } from '../../core/models/models';
import { descargarBlob, formatoBytes } from '../../core/services/descarga.util';
import { DraggableDirective } from '../../shared/draggable.directive';

interface DocumentoForm {
  nombre: string;
  descripcion: string;
  tipoDocumentoId: number;
}

@Component({
  selector: 'app-proyecto-detalle',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DraggableDirective],
  styles: [`
    .head { display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:16px; }
    .doc { border:1px solid var(--border); border-radius: var(--radius); padding:18px; margin-bottom:16px; background: rgba(255,255,255,.02); }
    .doc:hover { border-color: rgba(91,140,255,.35); }
    .ver { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 14px; border-radius:12px; background: rgba(255,255,255,.03); margin-top:10px; flex-wrap:wrap; }
    .ver .info { display:flex; align-items:center; gap:12px; }
    .vnum { width:44px;height:44px;border-radius:12px;background:var(--grad);display:grid;place-items:center;font-family:'Sora';font-weight:700; }
    .obs { border-left:3px solid var(--danger); padding:8px 12px; margin-top:8px; background:rgba(251,113,133,.07); border-radius:8px; font-size:13px; }
    .drop { border:2px dashed var(--border); border-radius:14px; padding:22px; text-align:center; cursor:pointer; transition:.15s; }
    .drop:hover { border-color:var(--primary); background:rgba(91,140,255,.06); }
  `],
  template: `
    <a class="btn ghost sm" [routerLink]="backLink">\u2190 Volver</a>

    <div *ngIf="proyecto() as p" class="head mt-2">
      <div>
        <h1 style="font-size:24px">{{ p.codigo }}</h1>
        <p class="muted" style="margin:4px 0">{{ p.nombre }}</p>
        <div class="row" style="gap:8px">
          <span class="badge">\u{1F3ED} {{ p.planta }}</span>
          <span class="badge">\u23F1 {{ p.plazoDias }} d\u00edas</span>
          <span class="badge" *ngIf="p.clienteNombre">\u{1F3E2} {{ p.clienteNombre }}</span>
        </div>
      </div>
      <button class="btn" (click)="abrirDoc()">+ Nuevo documento</button>
    </div>

    <div class="mt-3">
      <div class="doc rise" *ngFor="let d of documentos()">
        <div class="row between wrap">
          <div>
            <h3>{{ d.nombre }}</h3>
            <span class="badge">{{ d.tipoDocumentoNombre }}</span>
            <span class="muted" style="margin-left:8px">{{ d.descripcion }}</span>
          </div>
          <label class="btn sm">
            \u2191 Subir versi\u00f3n
            <input type="file" hidden (change)="subir(d, $event)" />
          </label>
        </div>

        <div *ngIf="subiendoId === d.id" class="muted mt-2">Subiendo archivo\u2026</div>

        <div class="ver" *ngFor="let v of d.versiones">
          <div class="info">
            <div class="vnum">v{{ v.numero }}</div>
            <div>
              <div>{{ v.nombreArchivo }} <span class="muted">({{ fmt(v.tamanoBytes) }})</span></div>
              <div class="muted" style="font-size:12.5px">Por {{ v.subidoPorNombre }} \u00b7 {{ v.subidoEn | date:'dd/MM/yy HH:mm' }}</div>
              <div class="obs" *ngFor="let o of v.observaciones">
                \u{1F4AC} {{ o.comentario }} <span class="muted">\u2014 {{ o.revisorNombre }}</span>
              </div>
            </div>
          </div>
          <div class="row" style="gap:8px; align-items:center">
            <span class="badge" [ngClass]="badge(v.estado)">{{ estado(v.estado) }}</span>
            <button class="btn ghost sm" (click)="descargar(v)">\u2193</button>
            <ng-container *ngIf="auth.isAdmin() && v.estado === 'PENDIENTE'">
              <button class="btn success sm" (click)="aprobar(v)">Aprobar</button>
              <button class="btn warn sm" (click)="corregir(v)">Corregir</button>
            </ng-container>
          </div>
        </div>
        <p class="muted" *ngIf="!d.versiones.length" style="margin-top:10px">Sin versiones a\u00fan.</p>
      </div>

      <div class="card" *ngIf="!documentos().length"><div class="empty"><div class="big">\u{1F4C4}</div>Crea el primer documento del proyecto.</div></div>
    </div>

    <div class="modal-backdrop" *ngIf="modalDoc()" (click)="modalDoc.set(false)">
      <div class="card modal" appDraggable (click)="$event.stopPropagation()">
        <h3>Nuevo documento</h3>
        <div class="mt-2">
          <div class="field"><label>Nombre</label><input [(ngModel)]="docForm.nombre" placeholder="Plano el\u00e9ctrico general" /></div>
          <div class="field"><label>Descripci\u00f3n</label><input [(ngModel)]="docForm.descripcion" /></div>
          <div class="field"><label>Tipo de documento</label>
            <select [(ngModel)]="docForm.tipoDocumentoId"><option *ngFor="let t of tipos()" [value]="t.id">{{ t.nombre }}</option></select>
          </div>
        </div>
        <div class="row between mt-2">
          <button class="btn ghost" (click)="modalDoc.set(false)">Cancelar</button>
          <button class="btn" (click)="crearDoc()">Crear</button>
        </div>
      </div>
    </div>
  `
})
export class ProyectoDetalleComponent implements OnInit {
  @Input() id!: string;
  auth = inject(AuthService);
  private data = inject(DataService);

  proyecto = signal<Proyecto | null>(null);
  documentos = signal<Documento[]>([]);
  tipos = signal<TipoDocumento[]>([]);
  modalDoc = signal(false);
  subiendoId = 0;
  docForm: DocumentoForm = { nombre: '', descripcion: '', tipoDocumentoId: 1 };

  get backLink(): string { return this.auth.isAdmin() ? '/app/proyectos' : '/app/mis-proyectos'; }

  ngOnInit(): void {
    const pid = Number(this.id);
    forkJoin({ p: this.data.proyecto(pid), d: this.data.documentosPorProyecto(pid), t: this.data.tiposDocumento() })
      .subscribe(({ p, d, t }) => { this.proyecto.set(p); this.documentos.set(d); this.tipos.set(t); if (t.length) this.docForm.tipoDocumentoId = t[0].id; });
  }

  recargar(): void {
    const pid = Number(this.id);
    this.data.documentosPorProyecto(pid).subscribe(d => this.documentos.set(d));
  }

  fmt = formatoBytes;
  estado(e: string): string { return e === 'APROBADO' ? 'Aprobado' : e === 'OBSERVADO' ? 'Observado' : 'Pendiente'; }
  badge(e: string): string { return e === 'APROBADO' ? 'aprob' : e === 'OBSERVADO' ? 'obs' : 'pend'; }

  abrirDoc(): void { this.docForm = { nombre: '', descripcion: '', tipoDocumentoId: this.tipos()[0]?.id ?? 1 }; this.modalDoc.set(true); }

  crearDoc(): void {
    if (!this.docForm.nombre) return;
    const dto: CrearDocumentoRequest = {
      ...this.docForm,
      proyectoId: Number(this.id),
      tipoDocumentoId: Number(this.docForm.tipoDocumentoId)
    };
    this.data.crearDocumento(dto)
      .subscribe(() => { this.modalDoc.set(false); this.recargar(); });
  }

  subir(d: Documento, ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.subiendoId = d.id;
    this.data.subirVersion(d.id, file).subscribe({
      next: () => { this.subiendoId = 0; input.value = ''; this.recargar(); },
      error: () => { this.subiendoId = 0; alert('No se pudo subir el archivo.'); }
    });
  }

  descargar(v: VersionDocumento): void {
    this.data.descargar(v.id).subscribe(blob => descargarBlob(blob, v.nombreArchivo));
  }

  aprobar(v: VersionDocumento): void {
    this.data.revisar(v.id, 'APROBAR').subscribe(() => this.recargar());
  }

  corregir(v: VersionDocumento): void {
    const c = prompt('Comentario de la observaci\u00f3n:');
    if (!c) return;
    this.data.revisar(v.id, 'CORREGIR', c).subscribe(() => this.recargar());
  }
}
