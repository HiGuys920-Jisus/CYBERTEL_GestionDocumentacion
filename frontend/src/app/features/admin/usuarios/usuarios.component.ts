import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { DataService } from '../../../core/services/data.service';
import { CrearUsuarioRequest, Rol, Usuario } from '../../../core/models/models';
import { DraggableDirective } from '../../../shared/draggable.directive';

interface UsuarioForm {
  nombreCompleto: string;
  username: string;
  password: string;
  email: string;
  cargo: string;
  rolId: number;
  activo: boolean;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, DraggableDirective],
  template: `
    <div class="row between wrap">
      <div><h1 style="font-size:22px">Trabajadores</h1><p class="muted">Gestiona los usuarios del sistema.</p></div>
      <button class="btn" (click)="abrir()">+ Nuevo trabajador</button>
    </div>

    <div class="card mt-3">
      <table class="table" *ngIf="usuarios().length; else vacio">
        <thead><tr><th>Nombre</th><th>Usuario</th><th>Cargo</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
        <tbody class="stagger">
          <tr *ngFor="let u of usuarios()">
            <td><strong>{{ u.nombreCompleto }}</strong><br><span class="muted">{{ u.email || '\u2014' }}</span></td>
            <td>{{ u.username }}</td>
            <td>{{ u.cargo || '\u2014' }}</td>
            <td><span class="badge">{{ u.rol }}</span></td>
            <td><span class="badge" [class.aprob]="u.activo" [class.obs]="!u.activo">{{ u.activo ? 'Activo' : 'Inactivo' }}</span></td>
            <td class="row" style="gap:8px">
              <button class="btn ghost sm" (click)="editar(u)">Editar</button>
              <button class="btn danger sm" *ngIf="u.activo" (click)="desactivar(u)">Desactivar</button>
            </td>
          </tr>
        </tbody>
      </table>
      <ng-template #vacio><div class="empty"><div class="big">\u{1F465}</div>A\u00fan no hay trabajadores.</div></ng-template>
    </div>

    <div class="modal-backdrop" *ngIf="modal()" (click)="cerrar()">
      <div class="card modal" appDraggable (click)="$event.stopPropagation()">
        <h3>{{ editando ? 'Editar trabajador' : 'Nuevo trabajador' }}</h3>
        <div class="mt-2">
          <div class="field"><label>Nombre completo</label><input [(ngModel)]="form.nombreCompleto" /></div>
          <div class="row" style="gap:12px">
            <div class="field" style="flex:1"><label>Usuario</label><input [(ngModel)]="form.username" [disabled]="editando" /></div>
            <div class="field" style="flex:1"><label>Rol</label>
              <select [(ngModel)]="form.rolId"><option *ngFor="let r of roles()" [value]="r.id">{{ r.nombre }}</option></select>
            </div>
          </div>
          <div class="row" style="gap:12px">
            <div class="field" style="flex:1"><label>Email</label><input [(ngModel)]="form.email" /></div>
            <div class="field" style="flex:1"><label>Cargo</label><input [(ngModel)]="form.cargo" /></div>
          </div>
          <div class="field"><label>{{ editando ? 'Nueva contrase\u00f1a (opcional)' : 'Contrase\u00f1a' }}</label>
            <input type="password" [(ngModel)]="form.password" placeholder="\u2022\u2022\u2022\u2022\u2022" /></div>
          <div class="field" *ngIf="editando"><label>Estado</label>
            <select [(ngModel)]="form.activo"><option [ngValue]="true">Activo</option><option [ngValue]="false">Inactivo</option></select>
          </div>
          <p class="muted" style="color:var(--danger)" *ngIf="error()">{{ error() }}</p>
        </div>
        <div class="row between mt-2">
          <button class="btn ghost" (click)="cerrar()">Cancelar</button>
          <button class="btn" (click)="guardar()" [disabled]="guardando()">{{ guardando() ? 'Guardando\u2026' : 'Guardar' }}</button>
        </div>
      </div>
    </div>
  `
})
export class UsuariosComponent implements OnInit {
  private data = inject(DataService);
  usuarios = signal<Usuario[]>([]);
  roles = signal<Rol[]>([]);
  modal = signal(false);
  guardando = signal(false);
  error = signal('');
  editando = false;
  editId = 0;
  form: UsuarioForm = this.vacia();

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    forkJoin({ u: this.data.usuarios(), r: this.data.roles() })
      .subscribe(({ u, r }) => { this.usuarios.set(u); this.roles.set(r); });
  }

  vacia(): UsuarioForm {
    return { nombreCompleto: '', username: '', password: '', email: '', cargo: '', rolId: 2, activo: true };
  }

  abrir(): void { this.editando = false; this.form = this.vacia(); this.error.set(''); this.modal.set(true); }

  editar(u: Usuario): void {
    this.editando = true; this.editId = u.id; this.error.set('');
    this.form = {
      nombreCompleto: u.nombreCompleto,
      username: u.username,
      password: '',
      email: u.email ?? '',
      cargo: u.cargo ?? '',
      rolId: u.rolId,
      activo: u.activo
    };
    this.modal.set(true);
  }

  cerrar(): void { this.modal.set(false); }

  guardar(): void {
    this.error.set('');
    if (!this.form.nombreCompleto || !this.form.username || (!this.editando && !this.form.password)) {
      this.error.set('Completa nombre, usuario y contrase\u00f1a.'); return;
    }
    this.guardando.set(true);
    const dto: CrearUsuarioRequest = {
      nombreCompleto: this.form.nombreCompleto,
      username: this.form.username,
      password: this.form.password,
      email: this.form.email,
      cargo: this.form.cargo,
      rolId: Number(this.form.rolId)
    };
    const req = this.editando
      ? this.data.actualizarUsuario(this.editId, {
          nombreCompleto: dto.nombreCompleto,
          email: dto.email,
          cargo: dto.cargo,
          rolId: dto.rolId,
          activo: this.form.activo,
          password: dto.password
        })
      : this.data.crearUsuario(dto);
    req.subscribe({
      next: () => { this.guardando.set(false); this.modal.set(false); this.cargar(); },
      error: (e) => { this.guardando.set(false); this.error.set(e?.error?.mensaje ?? 'Error al guardar.'); }
    });
  }

  desactivar(u: Usuario): void {
    if (!confirm(`\u00bfDesactivar a ${u.nombreCompleto}?`)) return;
    this.data.desactivarUsuario(u.id).subscribe(() => this.cargar());
  }
}
