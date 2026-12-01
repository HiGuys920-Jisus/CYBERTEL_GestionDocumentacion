package com.cybertel.gestion_documentacion.controller;

import com.cybertel.gestion_documentacion.dto.ProyectoDtos.*;
import com.cybertel.gestion_documentacion.entity.Cliente;
import com.cybertel.gestion_documentacion.entity.Planta;
import com.cybertel.gestion_documentacion.entity.Proyecto;
import com.cybertel.gestion_documentacion.entity.Tipo;
import com.cybertel.gestion_documentacion.entity.Usuario;
import com.cybertel.gestion_documentacion.repository.ClienteRepository;
import com.cybertel.gestion_documentacion.repository.ProyectoRepository;
import com.cybertel.gestion_documentacion.repository.TipoRepository;
import com.cybertel.gestion_documentacion.repository.UsuarioRepository;
import com.cybertel.gestion_documentacion.security.CurrentUser;
import com.cybertel.gestion_documentacion.util.Mappers;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/proyectos")
public class ProyectoController {

    private final ProyectoRepository proyectoRepo;
    private final ClienteRepository clienteRepo;
    private final UsuarioRepository usuarioRepo;
    private final TipoRepository tipoRepo;

    public ProyectoController(ProyectoRepository proyectoRepo, ClienteRepository clienteRepo,
                              UsuarioRepository usuarioRepo, TipoRepository tipoRepo) {
        this.proyectoRepo = proyectoRepo;
        this.clienteRepo = clienteRepo;
        this.usuarioRepo = usuarioRepo;
        this.tipoRepo = tipoRepo;
    }

    /**
     * El administrador ve todos los proyectos; el tecnico solo los asignados a el.
     */
    @GetMapping
    public List<ProyectoResponse> listar() {
        List<Proyecto> proyectos = CurrentUser.esAdmin()
            ? proyectoRepo.findAllByOrderByFechaInicioDesc()
            : proyectoRepo.findByTecnico_IdOrderByFechaInicioDesc(CurrentUser.id());
        return proyectos.stream().map(Mappers::toDto).toList();
    }

    @GetMapping("/{id}")
    public ProyectoResponse detalle(@PathVariable Integer id) {
        Proyecto p = proyectoRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Proyecto no encontrado"));
        verificarAcceso(p);
        return Mappers.toDto(p);
    }

    @GetMapping("/clientes")
    public List<ClienteResponse> clientes() {
        return clienteRepo.findAllByOrderByRazonSocial().stream().map(Mappers::toDto).toList();
    }

    @PostMapping
    @PreAuthorize("hasRole('Administrador')")
    public ProyectoResponse crear(@RequestBody CrearProyectoRequest req) {
        if (req.codigo() == null || req.codigo().isBlank()
            || req.nombre() == null || req.nombre().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Codigo y nombre son obligatorios");
        }
        if (proyectoRepo.existsByCodigo(req.codigo().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El codigo de proyecto ya existe");
        }
        Proyecto p = new Proyecto();
        p.setCodigo(req.codigo().trim());
        p.setNombre(req.nombre().trim());
        p.setDescripcion(req.descripcion());
        p.setPlanta(parsePlanta(req.planta()));
        p.setPlazoDias(req.plazoDias());
        p.setTipo(tipoPorDefecto());
        if (req.clienteId() != null) p.setCliente(buscarCliente(req.clienteId()));
        if (req.tecnicoId() != null) p.setTecnico(buscarTecnico(req.tecnicoId()));
        return Mappers.toDto(proyectoRepo.save(p));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('Administrador')")
    public ProyectoResponse actualizar(@PathVariable Integer id, @RequestBody ActualizarProyectoRequest req) {
        Proyecto p = proyectoRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Proyecto no encontrado"));
        if (req.nombre() != null && !req.nombre().isBlank()) p.setNombre(req.nombre().trim());
        if (req.descripcion() != null) p.setDescripcion(req.descripcion());
        if (req.planta() != null) p.setPlanta(parsePlanta(req.planta()));
        if (req.plazoDias() > 0) p.setPlazoDias(req.plazoDias());
        if (req.activo() != null) p.setActivo(req.activo());
        if (req.clienteId() != null) p.setCliente(buscarCliente(req.clienteId()));
        if (req.tecnicoId() != null) p.setTecnico(buscarTecnico(req.tecnicoId()));
        return Mappers.toDto(proyectoRepo.save(p));
    }

    /** Baja logica del proyecto (lo marca inactivo). */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('Administrador')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Integer id) {
        Proyecto p = proyectoRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Proyecto no encontrado"));
        p.setActivo(false);
        proyectoRepo.save(p);
    }

    // ----- helpers -----

    private void verificarAcceso(Proyecto p) {
        if (!CurrentUser.esAdmin()) {
            Integer tecnicoId = p.getTecnico() != null ? p.getTecnico().getId() : null;
            if (tecnicoId == null || !tecnicoId.equals(CurrentUser.id())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tiene acceso a este proyecto");
            }
        }
    }

    private Planta parsePlanta(String valor) {
        if (valor == null || valor.isBlank()) return Planta.EXTERNA;
        try {
            return Planta.valueOf(valor.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Planta invalida (use EXTERNA o INTERNA)");
        }
    }

    private Cliente buscarCliente(Integer id) {
        return clienteRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cliente invalido"));
    }

    /** Todos los proyectos creados desde la app se clasifican como 'Proyecto'. */
    private Tipo tipoPorDefecto() {
        return tipoRepo.findByNombre("Proyecto")
            .orElseGet(() -> tipoRepo.save(new Tipo("Proyecto", "Proyecto de infraestructura tecnologica")));
    }

    private Usuario buscarTecnico(Integer id) {
        return usuarioRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tecnico invalido"));
    }
}
