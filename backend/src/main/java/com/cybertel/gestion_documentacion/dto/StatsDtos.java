package com.cybertel.gestion_documentacion.dto;

import java.util.List;

/**
 * DTOs del panel de analitica avanzada (graficos del dashboard).
 * Todas las cifras se calculan en memoria a partir de los repositorios,
 * sin consultas adicionales que puedan romper el esquema SQLite.
 */
public class StatsDtos {

    /** Par generico etiqueta/valor usado por los graficos de barras y lineas. */
    public record SerieItem(String label, long value) {}

    /** Carga de trabajo por tecnico, con la fecha de su ultima actividad. */
    public record CargaTecnico(
        Integer tecnicoId,
        String tecnico,
        long porRealizar,   // versiones pendientes a su cargo
        long realizados,    // versiones aprobadas a su cargo
        long observados,    // versiones devueltas con observaciones
        String ultimaActividad) {}

    /** Proyecto resumido con su estado derivado y fecha. */
    public record ProyectoEstado(
        Integer id,
        String codigo,
        String nombre,
        String tecnico,
        String estado,       // POR_CONFIRMAR | EN_CURSO | TERMINADO | INACTIVO
        long pendientes,
        long aprobados,
        String fechaInicio) {}

    /** Respuesta global del panel de analitica. */
    public record ResumenResponse(
        // --- Usuarios ---
        long usuariosTotal,
        long usuariosActivos,
        long usuariosInactivos,
        List<SerieItem> usuariosPorRol,
        List<SerieItem> usuariosPorMes,
        // --- Proyectos ---
        long proyectosTotal,
        long proyectosPorConfirmar,
        long proyectosEnCurso,
        long proyectosTerminados,
        long proyectosInactivos,
        List<ProyectoEstado> proyectos,
        // --- Documentos / versiones ---
        long versionesTotal,
        long versionesPendientes,
        long versionesAprobadas,
        long versionesObservadas,
        List<SerieItem> versionesPorMes,
        // --- Tecnicos ---
        List<CargaTecnico> cargaTecnicos) {}
}
