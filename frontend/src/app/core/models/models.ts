export interface AuthResponse {
  token: string;
  id: number;
  username: string;
  nombreCompleto: string;
  rol: string;
  expiraEn: string;
}

export interface CrearUsuarioRequest {
  nombreCompleto: string;
  username: string;
  password: string;
  email: string;
  cargo: string;
  rolId: number;
}

export interface ActualizarUsuarioRequest {
  nombreCompleto: string;
  email: string;
  cargo: string;
  rolId: number;
  activo: boolean;
  password: string;
}

export interface Rol { id: number; nombre: string; descripcion?: string; }

export interface Usuario {
  id: number;
  nombreCompleto: string;
  username: string;
  email?: string;
  cargo?: string;
  rol: string;
  rolId: number;
  activo: boolean;
  creadoEn: string;
}

export interface Cliente { id: number; razonSocial: string; ruc?: string; contacto?: string; }

export interface Proyecto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  planta: 'EXTERNA' | 'INTERNA';
  plazoDias: number;
  fechaInicio: string;
  activo: boolean;
  clienteId?: number;
  clienteNombre?: string;
  tecnicoId?: number;
  tecnicoNombre?: string;
  totalDocumentos: number;
  versionesPendientes: number;
}

export interface CrearProyectoRequest {
  codigo: string;
  nombre: string;
  descripcion: string;
  planta: 'EXTERNA' | 'INTERNA';
  plazoDias: number;
  clienteId: number | null;
  tecnicoId: number | null;
}

export interface ActualizarProyectoRequest {
  nombre: string;
  descripcion: string;
  planta: 'EXTERNA' | 'INTERNA';
  plazoDias: number;
  activo: boolean;
  clienteId: number | null;
  tecnicoId: number | null;
}

export interface TipoDocumento { id: number; nombre: string; descripcion?: string; }

export interface CrearDocumentoRequest {
  nombre: string;
  descripcion: string;
  proyectoId: number;
  tipoDocumentoId: number;
}

export interface Observacion {
  id: number;
  comentario: string;
  creadoEn: string;
  revisorId: number;
  revisorNombre: string;
}

export interface VersionDocumento {
  id: number;
  numero: number;
  nombreArchivo: string;
  contentType?: string;
  tamanoBytes: number;
  estado: 'PENDIENTE' | 'APROBADO' | 'OBSERVADO';
  subidoEn: string;
  subidoPorId: number;
  subidoPorNombre: string;
  observaciones: Observacion[];
}

export interface SerieItem { label: string; value: number; }

export interface CargaTecnico {
  tecnicoId: number;
  tecnico: string;
  porRealizar: number;
  realizados: number;
  observados: number;
  ultimaActividad: string;
}

export interface ProyectoEstado {
  id: number;
  codigo: string;
  nombre: string;
  tecnico?: string;
  estado: 'POR_CONFIRMAR' | 'EN_CURSO' | 'TERMINADO' | 'INACTIVO';
  pendientes: number;
  aprobados: number;
  fechaInicio: string;
}

export interface ResumenStats {
  usuariosTotal: number;
  usuariosActivos: number;
  usuariosInactivos: number;
  usuariosPorRol: SerieItem[];
  usuariosPorMes: SerieItem[];
  proyectosTotal: number;
  proyectosPorConfirmar: number;
  proyectosEnCurso: number;
  proyectosTerminados: number;
  proyectosInactivos: number;
  proyectos: ProyectoEstado[];
  versionesTotal: number;
  versionesPendientes: number;
  versionesAprobadas: number;
  versionesObservadas: number;
  versionesPorMes: SerieItem[];
  cargaTecnicos: CargaTecnico[];
}

export interface Documento {
  id: number;
  nombre: string;
  descripcion?: string;
  proyectoId: number;
  proyectoCodigo: string;
  tipoDocumentoId: number;
  tipoDocumentoNombre: string;
  creadoEn: string;
  totalVersiones: number;
  estadoUltimaVersion?: string;
  versiones: VersionDocumento[];
}
