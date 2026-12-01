package com.cybertel.gestion_documentacion.dto;

import java.time.LocalDateTime;

public class UsuarioDtos {

    public record UsuarioResponse(
        Integer id,
        String nombreCompleto,
        String username,
        String email,
        String cargo,
        String rol,
        Integer rolId,
        boolean activo,
        LocalDateTime creadoEn) {}

    public record CrearUsuarioRequest(
        String nombreCompleto,
        String username,
        String password,
        String email,
        String cargo,
        Integer rolId) {}

    public record ActualizarUsuarioRequest(
        String nombreCompleto,
        String email,
        String cargo,
        Integer rolId,
        Boolean activo,
        String password) {}

    public record RolResponse(Integer id, String nombre, String descripcion) {}
}
