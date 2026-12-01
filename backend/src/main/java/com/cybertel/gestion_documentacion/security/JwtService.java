package com.cybertel.gestion_documentacion.security;

import com.cybertel.gestion_documentacion.entity.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey key;
    private final long expirationMs;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-ms}") long expirationMs) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    public String generarToken(Usuario usuario) {
        Date ahora = new Date();
        Date exp = new Date(ahora.getTime() + expirationMs);
        return Jwts.builder()
            .subject(String.valueOf(usuario.getId()))
            .claim("username", usuario.getUsername())
            .claim("rol", usuario.getRol() != null ? usuario.getRol().getNombre() : "Tecnico")
            .claim("nombre", usuario.getNombreCompleto())
            .issuedAt(ahora)
            .expiration(exp)
            .signWith(key)
            .compact();
    }

    public LocalDateTime expiracion() {
        return new Date(System.currentTimeMillis() + expirationMs)
            .toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime();
    }

    public Claims parse(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}
