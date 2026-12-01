import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ActualizarProyectoRequest, ActualizarUsuarioRequest, Cliente, CrearDocumentoRequest,
  CrearProyectoRequest, CrearUsuarioRequest, Documento, Proyecto, ResumenStats, Rol,
  TipoDocumento, Usuario, VersionDocumento
} from '../models/models';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class DataService {
  constructor(private http: HttpClient) {}

  // ── Analítica / estadísticas ──
  estadisticas(): Observable<ResumenStats> { return this.http.get<ResumenStats>(`${API}/stats/resumen`); }

  // ── Usuarios ──
  usuarios(): Observable<Usuario[]> { return this.http.get<Usuario[]>(`${API}/usuarios`); }
  tecnicos(): Observable<Usuario[]> { return this.http.get<Usuario[]>(`${API}/usuarios/tecnicos`); }
  roles(): Observable<Rol[]> { return this.http.get<Rol[]>(`${API}/usuarios/roles`); }
  crearUsuario(dto: CrearUsuarioRequest): Observable<Usuario> { return this.http.post<Usuario>(`${API}/usuarios`, dto); }
  actualizarUsuario(id: number, dto: ActualizarUsuarioRequest): Observable<Usuario> { return this.http.put<Usuario>(`${API}/usuarios/${id}`, dto); }
  desactivarUsuario(id: number): Observable<void> { return this.http.delete<void>(`${API}/usuarios/${id}`); }

  // ── Proyectos ──
  proyectos(): Observable<Proyecto[]> { return this.http.get<Proyecto[]>(`${API}/proyectos`); }
  proyecto(id: number): Observable<Proyecto> { return this.http.get<Proyecto>(`${API}/proyectos/${id}`); }
  clientes(): Observable<Cliente[]> { return this.http.get<Cliente[]>(`${API}/proyectos/clientes`); }
  crearProyecto(dto: CrearProyectoRequest): Observable<Proyecto> { return this.http.post<Proyecto>(`${API}/proyectos`, dto); }
  actualizarProyecto(id: number, dto: ActualizarProyectoRequest): Observable<Proyecto> { return this.http.put<Proyecto>(`${API}/proyectos/${id}`, dto); }
  eliminarProyecto(id: number): Observable<void> { return this.http.delete<void>(`${API}/proyectos/${id}`); }

  // ── Documentos / versiones ──
  tiposDocumento(): Observable<TipoDocumento[]> { return this.http.get<TipoDocumento[]>(`${API}/documentos/tipos`); }
  documentosPorProyecto(proyectoId: number): Observable<Documento[]> {
    return this.http.get<Documento[]>(`${API}/documentos/proyecto/${proyectoId}`);
  }
  crearDocumento(dto: CrearDocumentoRequest): Observable<Documento> { return this.http.post<Documento>(`${API}/documentos`, dto); }
  pendientes(): Observable<Documento[]> { return this.http.get<Documento[]>(`${API}/documentos/pendientes`); }

  subirVersion(documentoId: number, archivo: File): Observable<VersionDocumento> {
    const form = new FormData();
    form.append('archivo', archivo);
    return this.http.post<VersionDocumento>(`${API}/documentos/${documentoId}/versiones`, form);
  }

  revisar(versionId: number, accion: 'APROBAR' | 'CORREGIR', comentario?: string): Observable<VersionDocumento> {
    return this.http.post<VersionDocumento>(`${API}/documentos/versiones/${versionId}/revisar`, { accion, comentario });
  }

  descargar(versionId: number): Observable<Blob> {
    return this.http.get(`${API}/documentos/versiones/${versionId}/descargar`, { responseType: 'blob' });
  }
}
