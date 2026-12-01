import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DataService } from './data.service';
import { ResumenStats } from '../models/models';
import { environment } from '../../../environments/environment';

const API = environment.apiUrl;

/** Objeto de estadisticas minimo para simular la respuesta del backend. */
function fakeStats(): ResumenStats {
  return {
    usuariosTotal: 5, usuariosActivos: 4, usuariosInactivos: 1,
    usuariosPorRol: [{ label: 'Administrador', value: 1 }, { label: 'Tecnico', value: 4 }],
    usuariosPorMes: [{ label: '2026-10', value: 2 }],
    proyectosTotal: 3, proyectosPorConfirmar: 1, proyectosEnCurso: 1,
    proyectosTerminados: 1, proyectosInactivos: 0,
    proyectos: [],
    versionesTotal: 10, versionesPendientes: 3, versionesAprobadas: 6, versionesObservadas: 1,
    versionesPorMes: [{ label: '2026-10', value: 10 }],
    cargaTecnicos: []
  };
}

describe('DataService', () => {
  let service: DataService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DataService]
    });
    service = TestBed.inject(DataService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('se crea correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('estadisticas() hace GET a /stats/resumen y devuelve el resumen', () => {
    let recibido: ResumenStats | undefined;
    service.estadisticas().subscribe(r => (recibido = r));

    const req = httpMock.expectOne(`${API}/stats/resumen`);
    expect(req.request.method).toBe('GET');
    req.flush(fakeStats());

    expect(recibido?.usuariosTotal).toBe(5);
    expect(recibido?.proyectosTerminados).toBe(1);
    expect(recibido?.cargaTecnicos).toEqual([]);
  });

  it('proyectos() hace GET a /proyectos', () => {
    service.proyectos().subscribe();
    const req = httpMock.expectOne(`${API}/proyectos`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('crearUsuario() hace POST a /usuarios con el cuerpo enviado', () => {
    const dto = {
      nombreCompleto: 'Nuevo',
      username: 'nuevo',
      password: 'secreto',
      email: 'nuevo@example.com',
      cargo: 'Tecnico',
      rolId: 2
    };
    service.crearUsuario(dto).subscribe();
    const req = httpMock.expectOne(`${API}/usuarios`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);
    req.flush({});
  });

  it('subirVersion() envia un FormData por POST', () => {
    const archivo = new File(['contenido'], 'plano.pdf', { type: 'application/pdf' });
    service.subirVersion(7, archivo).subscribe();
    const req = httpMock.expectOne(`${API}/documentos/7/versiones`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBeTrue();
    req.flush({});
  });

  it('descargar() solicita un blob', () => {
    service.descargar(3).subscribe();
    const req = httpMock.expectOne(`${API}/documentos/versiones/3/descargar`);
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    req.flush(new Blob(['x']));
  });
});
