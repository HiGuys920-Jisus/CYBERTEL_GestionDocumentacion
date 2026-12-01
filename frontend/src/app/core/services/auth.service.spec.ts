import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { AuthResponse } from '../models/models';
import { environment } from '../../../environments/environment';

/** Respuesta de login simulada para las pruebas. */
function fakeAuth(rol: string): AuthResponse {
  const manana = new Date(Date.now() + 3600_000).toISOString();
  return {
    token: 'jwt-de-prueba',
    id: 1,
    username: rol === 'Administrador' ? 'admin' : 'tecnico',
    nombreCompleto: rol === 'Administrador' ? 'Ana Admin' : 'Teo Tecnico',
    rol,
    expiraEn: manana
  };
}

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('se crea correctamente y arranca sin sesion', () => {
    expect(service).toBeTruthy();
    expect(service.isLoggedIn()).toBeFalse();
    expect(service.token).toBeNull();
  });

  it('login guarda la sesion y expone el token, el nombre y el rol admin', () => {
    let recibido: AuthResponse | undefined;
    service.login('admin', 'admin').subscribe(r => (recibido = r));

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'admin', password: 'admin' });
    req.flush(fakeAuth('Administrador'));

    expect(recibido?.token).toBe('jwt-de-prueba');
    expect(service.isLoggedIn()).toBeTrue();
    expect(service.isAdmin()).toBeTrue();
    expect(service.nombre()).toBe('Ana Admin');
    expect(service.token).toBe('jwt-de-prueba');
    expect(localStorage.getItem('cybertel_auth')).toContain('jwt-de-prueba');
  });

  it('un tecnico NO es administrador', () => {
    service.login('tecnico', 'tecnico').subscribe();
    httpMock.expectOne(`${environment.apiUrl}/auth/login`).flush(fakeAuth('Tecnico'));
    expect(service.isAdmin()).toBeFalse();
    expect(service.isLoggedIn()).toBeTrue();
  });

  it('logout limpia la sesion y el almacenamiento', () => {
    service.login('admin', 'admin').subscribe();
    httpMock.expectOne(`${environment.apiUrl}/auth/login`).flush(fakeAuth('Administrador'));
    expect(service.isLoggedIn()).toBeTrue();

    service.logout();
    expect(service.isLoggedIn()).toBeFalse();
    expect(service.token).toBeNull();
    expect(localStorage.getItem('cybertel_auth')).toBeNull();
  });

  it('ignora una sesion previa ya expirada', () => {
    httpMock.verify();
    // Reconstruimos el modulo de pruebas para forzar la lectura del almacenamiento.
    TestBed.resetTestingModule();
    const expirada = { ...fakeAuth('Administrador'), expiraEn: new Date(Date.now() - 1000).toISOString() };
    localStorage.setItem('cybertel_auth', JSON.stringify(expirada));
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    const nuevo = TestBed.inject(AuthService);
    expect(nuevo.isLoggedIn()).toBeFalse();
    // Ademas, la sesion vencida debe borrarse del almacenamiento.
    expect(localStorage.getItem('cybertel_auth')).toBeNull();
  });
});
