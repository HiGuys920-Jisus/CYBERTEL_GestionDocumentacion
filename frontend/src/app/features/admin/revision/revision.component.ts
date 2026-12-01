import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../core/services/data.service';
import { Documento, VersionDocumento } from '../../../core/models/models';
import { descargarBlob, formatoBytes } from '../../../core/services/descarga.util';
import { DraggableDirective } from '../../../shared/draggable.directive';

@Component({
  selector: 'app-revision',
  standalone: true,
  imports: [CommonModule, FormsModule, DraggableDirective],
  styles: [`
    .item { display:flex; justify-content:space-between; align-items:center; gap:14px; padding:16px; border:1px solid var(--border); border-radius:14px; margin-bottom:12px; background:rgba(255,255,255,.02); flex-wrap:wrap; }
    .item:hover { border-color: rgba(91,140,255,.35); }
    .vnum { width:46px;height:46px;border-radius:12px;background:var(--grad);display:grid;place-items:center;font-family:'Sora';font-weight:700; }
    .left { display:flex; align-items:center; gap:14px; }
  `],
  template: `
    <h1 style="font-size:22px">Revisi\u00f3n de documentos</h1>
    <p class="muted">Versiones pendientes de aprobaci\u00f3n. Descarga, aprueba u observa.</p>

    <div class="mt-3">
      <ng-container *ngFor="let d of docs()">
        <ng-container *ngFor="let v of pendientesDe(d)">
          <div class="item rise">
            <div class="left">
              <div class="vnum">v{{ v.numero }}</div>
              <div>
                <div><strong>{{ d.nombre }}</strong> <span class="muted">\u00b7 {{ d.tipoDocumentoNombre }}</span></div>
                <div class="muted" style="font-size:13px">{{ d.proyectoCodigo }} \u00b7 {{ v.nombreArchivo }} ({{ fmt(v.tamanoBytes) }})</div>
                <div class="muted" style="font-size:12.5px">Por {{ v.subidoPorNombre }} \u00b7 {{ v.subidoEn | date:'dd/MM/yy HH:mm' }}</div>
              </div>
            </div>
            <div class="row" style="gap:8px">
              <button class="btn ghost sm" (click)="descargar(v)">\u2193 Descargar</button>
              <button class="btn success sm" (click)="aprobar(v)">\u2714 Aprobar</button>
              <button class="btn warn sm" (click)="abrirCorregir(v)">\u270E Corregir</button>
            </div>
          </div>
        </ng-container>
      </ng-container>

      <div class="card" *ngIf="!totalPendientes()"><div class="empty"><div class="big">\u2728</div>\u00a1Todo al d\u00eda! No hay documentos por revisar.</div></div>
    </div>

    <div class="modal-backdrop" *ngIf="modal()" (click)="modal.set(false)">
      <div class="card modal" appDraggable (click)="$event.stopPropagation()">
        <h3>Observaci\u00f3n / correcci\u00f3n</h3>
        <p class="muted">Describe qu\u00e9 debe corregir el trabajador.</p>
        <div class="field mt-2"><textarea rows="4" [(ngModel)]="comentario" placeholder="Ej: Falta la firma en el plano, corregir cotas\u2026"></textarea></div>
        <div class="row between">
          <button class="btn ghost" (click)="modal.set(false)">Cancelar</button>
          <button class="btn warn" (click)="confirmarCorregir()" [disabled]="!comentario.trim()">Enviar observaci\u00f3n</button>
        </div>
      </div>
    </div>
  `
})
export class RevisionComponent implements OnInit {
  private data = inject(DataService);
  docs = signal<Documento[]>([]);
  modal = signal(false);
  comentario = '';
  seleccion: VersionDocumento | null = null;

  ngOnInit(): void { this.cargar(); }
  cargar(): void { this.data.pendientes().subscribe(d => this.docs.set(d)); }

  fmt = formatoBytes;
  pendientesDe(d: Documento): VersionDocumento[] { return d.versiones.filter(v => v.estado === 'PENDIENTE'); }
  totalPendientes(): number { return this.docs().reduce((a, d) => a + this.pendientesDe(d).length, 0); }

  descargar(v: VersionDocumento): void {
    this.data.descargar(v.id).subscribe(blob => descargarBlob(blob, v.nombreArchivo));
  }

  aprobar(v: VersionDocumento): void {
    this.data.revisar(v.id, 'APROBAR').subscribe(() => this.cargar());
  }

  abrirCorregir(v: VersionDocumento): void { this.seleccion = v; this.comentario = ''; this.modal.set(true); }

  confirmarCorregir(): void {
    if (!this.seleccion || !this.comentario.trim()) return;
    this.data.revisar(this.seleccion.id, 'CORREGIR', this.comentario.trim()).subscribe(() => { this.modal.set(false); this.cargar(); });
  }
}
