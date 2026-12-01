import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DataService } from '../../core/services/data.service';
import { Proyecto } from '../../core/models/models';

@Component({
  selector: 'app-mis-proyectos',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styles: [`
    .cards { display:grid; grid-template-columns:repeat(auto-fill, minmax(300px,1fr)); gap:18px; }
    .pcard { transition:transform .18s, box-shadow .18s; cursor:pointer; }
    .pcard:hover { transform:translateY(-4px); box-shadow:0 22px 46px rgba(0,0,0,.5); }
    .code { font-family:'Sora'; font-weight:700; font-size:16px; }
  `],
  template: `
    <h1 style="font-size:22px">Mis proyectos</h1>
    <p class="muted">Proyectos asignados. Sube versiones y revisa observaciones.</p>

    <div class="cards stagger mt-3" *ngIf="proyectos().length; else vacio">
      <a class="card pcard" *ngFor="let p of proyectos()" [routerLink]="['/app/proyecto', p.id]">
        <div class="row between"><span class="code">{{ p.codigo }}</span><span class="badge">{{ p.planta }}</span></div>
        <p style="margin:6px 0 0">{{ p.nombre }}</p>
        <div class="row" style="gap:8px; margin-top:12px">
          <span class="badge">\u23F1 {{ p.plazoDias }} d\u00edas</span>
          <span class="badge">\u{1F4C4} {{ p.totalDocumentos }} docs</span>
          <span class="badge pend" *ngIf="p.versionesPendientes">{{ p.versionesPendientes }} pend.</span>
        </div>
      </a>
    </div>
    <ng-template #vacio><div class="card"><div class="empty"><div class="big">\u{1F4C2}</div>No tienes proyectos asignados a\u00fan.</div></div></ng-template>
  `
})
export class MisProyectosComponent implements OnInit {
  private data = inject(DataService);
  proyectos = signal<Proyecto[]>([]);
  ngOnInit(): void { this.data.proyectos().subscribe(p => this.proyectos.set(p)); }
}
