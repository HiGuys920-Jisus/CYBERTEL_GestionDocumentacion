package com.cybertel.gestion_documentacion.dto;

import java.time.LocalDateTime;

public class ProyectoDtos {

    public record ProyectoResponse(
        Integer id,
        String codigo,
        String nombre,
        String descripcion,
        String planta,
        int plazoDias,
        LocalDateTime fechaInicio,
        boolean activo,
        Integer clienteId,
        String clienteNombre,
        Integer tecnicoId,
        String tecnicoNombre,
        int totalDocumentos,
        int versionesPendientes) {}

    public record CrearProyectoRequest(
        String codigo,
        String nombre,
        String descripcion,
        String planta,
        int plazoDias,
        Integer clienteId,
        Integer tecnicoId) {}

    public record ActualizarProyectoRequest(
        String nombre,
        String descripcion,
        String planta,
        int plazoDias,
        Boolean activo,
        Integer clienteId,
        Integer tecnicoId) {}

    public record ClienteResponse(Integer id, String razonSocial, String ruc, String contacto) {}
}
