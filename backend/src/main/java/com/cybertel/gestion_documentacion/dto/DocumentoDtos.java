package com.cybertel.gestion_documentacion.dto;

import java.time.LocalDateTime;
import java.util.List;

public class DocumentoDtos {

    public record TipoDocumentoResponse(Integer id, String nombre, String descripcion) {}

    public record ObservacionResponse(
        Integer id,
        String comentario,
        LocalDateTime creadoEn,
        Integer revisorId,
        String revisorNombre) {}

    public record VersionResponse(
        Integer id,
        int numero,
        String nombreArchivo,
        String contentType,
        long tamanoBytes,
        String estado,
        LocalDateTime subidoEn,
        Integer subidoPorId,
        String subidoPorNombre,
        List<ObservacionResponse> observaciones) {}

    public record DocumentoResponse(
        Integer id,
        String nombre,
        String descripcion,
        Integer proyectoId,
        String proyectoCodigo,
        Integer tipoDocumentoId,
        String tipoDocumentoNombre,
        LocalDateTime creadoEn,
        int totalVersiones,
        String estadoUltimaVersion,
        List<VersionResponse> versiones) {}

    public record CrearDocumentoRequest(
        String nombre,
        String descripcion,
        Integer proyectoId,
        Integer tipoDocumentoId) {}

    public record RevisarVersionRequest(
        String accion,     // APROBAR | CORREGIR
        String comentario) {}
}
