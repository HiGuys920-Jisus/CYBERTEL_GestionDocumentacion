package com.cybertel.gestion_documentacion.controller;

import com.cybertel.gestion_documentacion.dto.DocumentoDtos.*;
import com.cybertel.gestion_documentacion.entity.*;
import com.cybertel.gestion_documentacion.repository.*;
import com.cybertel.gestion_documentacion.security.CurrentUser;
import com.cybertel.gestion_documentacion.service.StorageService;
import com.cybertel.gestion_documentacion.util.Mappers;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/documentos")
public class DocumentoController {

    private final DocumentoRepository documentoRepo;
    private final VersionDocumentoRepository versionRepo;
    private final TipoDocumentoRepository tipoDocRepo;
    private final ProyectoRepository proyectoRepo;
    private final UsuarioRepository usuarioRepo;
    private final StorageService storage;

    public DocumentoController(DocumentoRepository documentoRepo, VersionDocumentoRepository versionRepo,
                              TipoDocumentoRepository tipoDocRepo, ProyectoRepository proyectoRepo,
                              UsuarioRepository usuarioRepo, StorageService storage) {
        this.documentoRepo = documentoRepo;
        this.versionRepo = versionRepo;
        this.tipoDocRepo = tipoDocRepo;
        this.proyectoRepo = proyectoRepo;
        this.usuarioRepo = usuarioRepo;
        this.storage = storage;
    }

    @GetMapping("/tipos")
    public List<TipoDocumentoResponse> tipos() {
        return tipoDocRepo.findAllByOrderByNombre().stream().map(Mappers::toDto).toList();
    }

    @GetMapping("/proyecto/{proyectoId}")
    public List<DocumentoResponse> porProyecto(@PathVariable Integer proyectoId) {
        Proyecto p = proyectoRepo.findById(proyectoId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Proyecto no encontrado"));
        verificarAccesoProyecto(p);
        return documentoRepo.findByProyecto_IdOrderByNombre(proyectoId).stream()
            .map(Mappers::toDto).toList();
    }

    @GetMapping("/pendientes")
    @PreAuthorize("hasRole('Administrador')")
    public List<DocumentoResponse> pendientes() {
        return documentoRepo.findConVersionesPendientes().stream().map(Mappers::toDto).toList();
    }

    @PostMapping
    public DocumentoResponse crear(@RequestBody CrearDocumentoRequest req) {
        if (req.nombre() == null || req.nombre().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre del documento es obligatorio");
        }
        Proyecto p = proyectoRepo.findById(req.proyectoId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Proyecto invalido"));
        verificarAccesoProyecto(p);
        TipoDocumento tipo = tipoDocRepo.findById(req.tipoDocumentoId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo de documento invalido"));
        Usuario responsable = usuarioRepo.findById(CurrentUser.id())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sesion invalida"));

        Documento d = new Documento();
        d.setNombre(req.nombre().trim());
        d.setDescripcion(req.descripcion());
        d.setProyecto(p);
        d.setTipoDocumento(tipo);
        d.setResponsable(responsable);
        return Mappers.toDto(documentoRepo.save(d));
    }

    @PostMapping("/{documentoId}/versiones")
    public DocumentoResponse subirVersion(@PathVariable Integer documentoId,
                                          @RequestParam("archivo") MultipartFile archivo) {
        if (archivo == null || archivo.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe adjuntar un archivo");
        }
        Documento d = documentoRepo.findById(documentoId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Documento no encontrado"));
        verificarAccesoProyecto(d.getProyecto());

        int siguiente = d.getVersiones().stream().mapToInt(VersionDocumento::getNumero).max().orElse(0) + 1;
        String ruta = storage.guardar(archivo, d.getProyecto().getId(), d.getId());
        Usuario actual = usuarioRepo.findById(CurrentUser.id())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sesion invalida"));

        VersionDocumento v = new VersionDocumento();
        v.setNumero(siguiente);
        v.setNombreArchivo(archivo.getOriginalFilename());
        v.setRutaAlmacen(ruta);
        v.setContentType(archivo.getContentType());
        v.setTamanoBytes(archivo.getSize());
        v.setEstado(EstadoVersion.PENDIENTE);
        v.setDocumento(d);
        v.setSubidoPor(actual);
        d.getVersiones().add(v);

        documentoRepo.save(d);
        return Mappers.toDto(documentoRepo.findById(documentoId).orElseThrow());
    }

    @PostMapping("/versiones/{versionId}/revisar")
    @PreAuthorize("hasRole('Administrador')")
    public VersionResponse revisar(@PathVariable Integer versionId, @RequestBody RevisarVersionRequest req) {
        VersionDocumento v = versionRepo.findById(versionId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Version no encontrada"));
        String accion = req.accion() == null ? "" : req.accion().trim().toUpperCase();
        Usuario revisor = usuarioRepo.findById(CurrentUser.id())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sesion invalida"));
        v.setRevisadoPor(revisor);
        v.setFechaRevision(java.time.LocalDateTime.now());

        if (accion.equals("APROBAR")) {
            v.setEstado(EstadoVersion.APROBADO);
            v.setResultadoRevision("Aprobado");
        } else if (accion.equals("CORREGIR") || accion.equals("OBSERVAR")) {
            if (req.comentario() == null || req.comentario().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El comentario es obligatorio para observar");
            }
            v.setEstado(EstadoVersion.OBSERVADO);
            v.setResultadoRevision("Observado");
            Observacion o = new Observacion();
            o.setComentario(req.comentario().trim());
            o.setVersionDocumento(v);
            o.setRevisor(revisor);
            v.getObservaciones().add(o);
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Accion invalida (use APROBAR o CORREGIR)");
        }
        return Mappers.toDto(versionRepo.save(v));
    }

    @GetMapping("/versiones/{versionId}/descargar")
    public ResponseEntity<Resource> descargar(@PathVariable Integer versionId) {
        VersionDocumento v = versionRepo.findById(versionId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Version no encontrada"));
        verificarAccesoProyecto(v.getDocumento().getProyecto());
        Resource resource = storage.cargar(v.getRutaAlmacen());
        String ct = v.getContentType() != null ? v.getContentType() : MediaType.APPLICATION_OCTET_STREAM_VALUE;
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(ct))
            .header(HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=\"" + v.getNombreArchivo() + "\"")
            .body(resource);
    }

    // ----- helpers -----

    private void verificarAccesoProyecto(Proyecto p) {
        if (!CurrentUser.esAdmin()) {
            Integer tecnicoId = p.getTecnico() != null ? p.getTecnico().getId() : null;
            if (tecnicoId == null || !tecnicoId.equals(CurrentUser.id())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tiene acceso a este proyecto");
            }
        }
    }
}
