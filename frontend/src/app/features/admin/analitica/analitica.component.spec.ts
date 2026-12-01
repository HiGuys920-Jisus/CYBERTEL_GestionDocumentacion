import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AnaliticaComponent } from './analitica.component';
import { DataService } from '../../../core/services/data.service';
import { ResumenStats } from '../../../core/models/models';

function stats(): ResumenStats {
  return {
    usuariosTotal: 6, usuariosActivos: 5, usuariosInactivos: 1,
    usuariosPorRol: [{ label: 'Tecnico', value: 4 }, { label: 'Administrador', value: 2 }],
    usuariosPorMes: [{ label: '2026-09', value: 1 }, { label: '2026-10', value: 5 }],
    proyectosTotal: 3, proyectosPorConfirmar: 1, proyectosEnCurso: 1,
    proyectosTerminados: 1, proyectosInactivos: 0,
    proyectos: [
      { id: 1, codigo: 'PR-001', nombre: 'Fibra Norte', tecnico: 'Teo Tecnico',
        estado: 'EN_CURSO', pendientes: 2, aprobados: 3, fechaInicio: '01/10/2026' },
      { id: 2, codigo: 'PR-002', nombre: 'Datacenter Sur', tecnico: undefined,
        estado: 'POR_CONFIRMAR', pendientes: 0, aprobados: 0, fechaInicio: '03/10/2026' },
      { id: 3, codigo: 'PR-003', nombre: 'Red Campus', tecnico: 'Ana Admin',
        estado: 'TERMINADO', pendientes: 0, aprobados: 5, fechaInicio: '05/10/2026' }
    ],
    versionesTotal: 12, versionesPendientes: 4, versionesAprobadas: 7, versionesObservadas: 1,
    versionesPorMes: [{ label: '2026-10', value: 12 }],
    cargaTecnicos: [
      { tecnicoId: 1, tecnico: 'Teo Tecnico', porRealizar: 2, realizados: 3, observados: 1, ultimaActividad: '10/10/2026' }
    ]
  };
}

describe('AnaliticaComponent', () => {
  let fixture: ComponentFixture<AnaliticaComponent>;
  let comp: AnaliticaComponent;
  const dataMock = { estadisticas: () => of(stats()) };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [AnaliticaComponent],
      providers: [{ provide: DataService, useValue: dataMock }]
    });
    fixture = TestBed.createComponent(AnaliticaComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges(); // dispara ngOnInit -> cargar()
  });

  afterEach(() => localStorage.clear());

  it('se crea y carga las estadisticas', () => {
    expect(comp).toBeTruthy();
    expect(comp.stats()?.usuariosTotal).toBe(6);
  });

  it('arma el donut de proyectos solo con segmentos mayores a cero', () => {
    const seg = comp.donutProyectos();
    expect(seg.find(s => s.label === 'En curso')?.value).toBe(1);
    expect(seg.find(s => s.label === 'Terminados')?.value).toBe(1);
    // Inactivos = 0 debe quedar excluido
    expect(seg.find(s => s.label === 'Inactivos')).toBeUndefined();
  });

  it('arma el donut de usuarios (activos vs inactivos)', () => {
    const seg = comp.donutUsuarios();
    expect(seg.find(s => s.label === 'Activos')?.value).toBe(5);
    expect(seg.find(s => s.label === 'Inactivos')?.value).toBe(1);
  });

  it('traduce estado a etiqueta y a clase CSS', () => {
    expect(comp.etiqueta('POR_CONFIRMAR')).toBe('Por confirmar');
    expect(comp.etiqueta('TERMINADO')).toBe('Terminado');
    expect(comp.clase('EN_CURSO')).toBe('e');
    expect(comp.clase('TERMINADO')).toBe('t');
  });

  it('filtra los proyectos por estado', () => {
    comp.estado = 'TERMINADO';
    comp.texto = '';
    const r = comp.proyectosFiltrados();
    expect(r.length).toBe(1);
    expect(r[0].codigo).toBe('PR-003');
  });

  it('filtra los proyectos por texto (codigo, nombre o tecnico)', () => {
    comp.estado = '';
    comp.texto = 'datacenter';
    const r = comp.proyectosFiltrados();
    expect(r.length).toBe(1);
    expect(r[0].codigo).toBe('PR-002');
  });

  it('guarda y borra vistas en localStorage', () => {
    spyOn(window, 'prompt').and.returnValue('Vista terminados');
    comp.estado = 'TERMINADO';
    comp.texto = 'red';
    comp.guardarVista();
    expect(comp.vistas().length).toBe(1);
    expect(localStorage.getItem('cybertel_vistas')).toContain('Vista terminados');

    const vista = comp.vistas()[0];
    comp.estado = '';
    comp.texto = '';
    comp.aplicarVista(vista);
    expect(comp.estado).toBe('TERMINADO');
    expect(comp.texto).toBe('red');

    comp.borrarVista(vista, new Event('click'));
    expect(comp.vistas().length).toBe(0);
  });

  it('no guarda la vista si el usuario cancela el prompt', () => {
    spyOn(window, 'prompt').and.returnValue(null);
    comp.guardarVista();
    expect(comp.vistas().length).toBe(0);
  });
});
