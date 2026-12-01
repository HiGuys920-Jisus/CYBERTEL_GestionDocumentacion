package com.cybertel.gestion_documentacion.controller;

import com.cybertel.gestion_documentacion.dto.AuthDtos.*;
import com.cybertel.gestion_documentacion.dto.UsuarioDtos.UsuarioResponse;
import com.cybertel.gestion_documentacion.entity.Usuario;
import com.cybertel.gestion_documentacion.repository.UsuarioRepository;
import com.cybertel.gestion_documentacion.security.CurrentUser;
import com.cybertel.gestion_documentacion.security.JwtService;
import com.cybertel.gestion_documentacion.util.Mappers;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioRepository usuarioRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    public AuthController(UsuarioRepository usuarioRepo, PasswordEncoder encoder, JwtService jwtService) {
        this.usuarioRepo = usuarioRepo;
        this.encoder = encoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest req) {
        if (req.username() == null || req.password() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Usuario y contrasena son obligatorios");
        }
        Usuario u = usuarioRepo.findByUsername(req.username().trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales invalidas"));
        if (!u.isActivo()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "El usuario esta inactivo");
        }
        if (!encoder.matches(req.password(), u.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales invalidas");
        }
        String token = jwtService.generarToken(u);
        return new AuthResponse(token, u.getId(), u.getUsername(), u.getNombreCompleto(),
            u.getRol().getNombre(), jwtService.expiracion());
    }

    @GetMapping("/me")
    public UsuarioResponse me() {
        Usuario u = usuarioRepo.findById(CurrentUser.id())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sesion invalida"));
        return Mappers.toDto(u);
    }
}
