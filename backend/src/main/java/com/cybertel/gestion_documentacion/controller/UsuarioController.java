package com.cybertel.gestion_documentacion.controller;

import com.cybertel.gestion_documentacion.dto.UsuarioDtos.*;
import com.cybertel.gestion_documentacion.entity.Rol;
import com.cybertel.gestion_documentacion.entity.Usuario;
import com.cybertel.gestion_documentacion.repository.RolRepository;
import com.cybertel.gestion_documentacion.repository.UsuarioRepository;
import com.cybertel.gestion_documentacion.util.Mappers;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioRepository usuarioRepo;
    private final RolRepository rolRepo;
    private final PasswordEncoder encoder;

    public UsuarioController(UsuarioRepository usuarioRepo, RolRepository rolRepo, PasswordEncoder encoder) {
        this.usuarioRepo = usuarioRepo;
        this.rolRepo = rolRepo;
        this.encoder = encoder;
    }

    @GetMapping
    @PreAuthorize("hasRole('Administrador')")
    public List<UsuarioResponse> listar() {
        return usuarioRepo.findAllByOrderByNombresAsc().stream().map(Mappers::toDto).toList();
    }

    @GetMapping("/tecnicos")
    public List<UsuarioResponse> tecnicos() {
        return usuarioRepo.findByRol_NombreAndActivoTrueOrderByNombresAsc("Tecnico")
            .stream().map(Mappers::toDto).toList();
    }

    @GetMapping("/roles")
    @PreAuthorize("hasRole('Administrador')")
    public List<RolResponse> roles() {
        return rolRepo.findAll().stream()
            .map(r -> new RolResponse(r.getId(), r.getNombre(), r.getDescripcion()))
            .toList();
    }

    @PostMapping
    @PreAuthorize("hasRole('Administrador')")
    public UsuarioResponse crear(@RequestBody CrearUsuarioRequest req) {
        if (req.username() == null || req.username().isBlank()
            || req.password() == null || req.password().isBlank()
            || req.nombreCompleto() == null || req.nombreCompleto().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nombre, usuario y contrasena son obligatorios");
        }
        if (usuarioRepo.existsByUsername(req.username().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El nombre de usuario ya existe");
        }
        Rol rol = rolRepo.findById(req.rolId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rol invalido"));

        Usuario u = new Usuario();
        u.setNombreCompleto(req.nombreCompleto().trim());
        u.setUsername(req.username().trim());
        u.setPasswordHash(encoder.encode(req.password()));
        u.setEmail(req.email());
        u.setCargo(req.cargo());
        u.setRol(rol);
        u.setActivo(true);
        return Mappers.toDto(usuarioRepo.save(u));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('Administrador')")
    public UsuarioResponse actualizar(@PathVariable Integer id, @RequestBody ActualizarUsuarioRequest req) {
        Usuario u = usuarioRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        if (req.nombreCompleto() != null && !req.nombreCompleto().isBlank()) {
            u.setNombreCompleto(req.nombreCompleto().trim());
        }
        if (req.email() != null) u.setEmail(req.email());
        if (req.cargo() != null) u.setCargo(req.cargo());
        if (req.activo() != null) u.setActivo(req.activo());
        if (req.rolId() != null) {
            Rol rol = rolRepo.findById(req.rolId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rol invalido"));
            u.setRol(rol);
        }
        if (req.password() != null && !req.password().isBlank()) {
            u.setPasswordHash(encoder.encode(req.password()));
        }
        return Mappers.toDto(usuarioRepo.save(u));
    }

    /** Baja logica: desactiva al usuario sin borrar su historial. */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('Administrador')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desactivar(@PathVariable Integer id) {
        Usuario u = usuarioRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        u.setActivo(false);
        usuarioRepo.save(u);
    }
}
