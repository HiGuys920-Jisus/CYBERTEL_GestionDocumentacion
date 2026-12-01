import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { DashboardComponent } from './dashboard.component';
import { DataService } from '../../core/services/data.service';
import { Proyecto, Usuario } from '../../core/models/models';

function proyecto(parcial: Partial<Proyecto>): Proyecto {
  return {
    id: 1, codigo: 'PR-001', nombre: 'Proyecto', planta: 'EXTERNA', plazoDias: 30,
    fechaInicio: '01/10/2026', activo: true, totalDocumentos: 0, versionesPendientes: 0,
    ...parcial
  } as Proyecto;
}

function usuario(rol: string): Usuario {
  return {
    id: 1, nombreCompleto: 'X', username: 'x', rol, rolId: 1, activo: true, creadoEn: '2026-10-01'
  } as Usuario;
}

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let comp: DashboardComponent;

  const dataMock = {
    proyectos: () => of([
      proyecto({ id: 1, totalDocumentos: 4, versionesPendientes: 1 }),
      proyecto({ id: 2, totalDocumentos: 6, versionesPendientes: 3 })
    ]),
    usuarios: () => of([usuario('Administrador'), usuario('Tecnico'), usuario('Tecnico')]),
    pendientes: () => of([])
  };

  beforeEach(() => {
    localStorage.setItem('cybertel_auth', JSON.stringify({ nombreCompleto: 'Ana Admin' }));
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideRouter([]), { provide: DataService, useValue: dataMock }]
    });
    fixture = TestBed.createComponent(DashboardComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('se crea y toma el primer nombre del usuario autenticado', () => {
    expect(comp).toBeTruthy();
    expect(comp.nombre).toBe('Ana');
  });

  it('cuenta los tecnicos', () => {
    expect(comp.tecnicos).toBe(2);
  });

  it('suma las versiones pendientes y calcula las aprobadas', () => {
    expect(comp.pendientes()).toBe(4);   // 1 + 3
    expect(comp.aprobadas()).toBe(6);    // (4+6) - 4
  });

  it('calcula el progreso como porcentaje de documentos revisados', () => {
    expect(comp.progreso()).toBe(60);    // 6 de 10
  });

  it('construye el mini-donut con aprobadas y pendientes', () => {
    const seg = comp.miniDonut();
    expect(seg.find(s => s.label === 'Aprobadas')?.value).toBe(6);
    expect(seg.find(s => s.label === 'Pendientes')?.value).toBe(4);
  });
});
