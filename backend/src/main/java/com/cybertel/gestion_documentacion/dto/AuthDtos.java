package com.cybertel.gestion_documentacion.dto;

import java.time.LocalDateTime;

public class AuthDtos {

    public record LoginRequest(String username, String password) {}

    public record AuthResponse(
        String token,
        Integer id,
        String username,
        String nombreCompleto,
        String rol,
        LocalDateTime expiraEn) {}
}
