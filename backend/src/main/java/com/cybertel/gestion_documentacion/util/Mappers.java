package com.cybertel.gestion_documentacion.util;

import com.cybertel.gestion_documentacion.dto.DocumentoDtos.*;
import com.cybertel.gestion_documentacion.dto.ProyectoDtos.*;
import com.cybertel.gestion_documentacion.dto.UsuarioDtos.*;
import com.cybertel.gestion_documentacion.entity.*;

import java.util.List;

public final class Mappers {
    private Mappers() {}

    public static UsuarioResponse toDto(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getNombreCompleto(), u.getUsername(),
            u.getEmail(), u.getCargo(),
            u.getRol() != null ? u.getRol().getNombre() : "",
            u.getRol() != null ? u.getRol().getId() : null,
            u.isActivo(), u.getCreadoEn());
    }

    public static ClienteResponse toDto(Cliente c) {
        return new ClienteResponse(c.getId(), c.getRazonSocial(), c.getRuc(), c.getContacto());
    }

    public static TipoDocumentoResponse toDto(TipoDocumento t) {
        return new TipoDocumentoResponse(t.getId(), t.getNombre(), t.getDescripcion());
    }

    public static ObservacionResponse toDto(Observacion o) {
        return new ObservacionResponse(o.getId(), o.getComentario(), o.getCreadoEn(),
            o.getRevisor() != null ? o.getRevisor().getId() : null,
            o.getRevisor() != null ? o.getRevisor().getNombreCompleto() : "");
    }

    public static VersionResponse toDto(VersionDocumento v) {
        List<ObservacionResponse> obs = v.getObservaciones().stream().map(Mappers::toDto).toList();
        return new VersionResponse(v.getId(), v.getNumero(), v.getNombreArchivo(),
            v.getContentType(), v.getTamanoBytes(), v.getEstado().name(), v.getSubidoEn(),
            v.getSubidoPor() != null ? v.getSubidoPor().getId() : null,
            v.getSubidoPor() != null ? v.getSubidoPor().getNombreCompleto() : "",
            obs);
    }

    public static DocumentoResponse toDto(Documento d) {
        List<VersionResponse> versiones = d.getVersiones().stream()
            .sorted((a, b) -> Integer.compare(b.getNumero(), a.getNumero()))
            .map(Mappers::toDto).toList();
        String estadoUltima = versiones.isEmpty() ? null : versiones.get(0).estado();
        return new DocumentoResponse(d.getId(), d.getNombre(), d.getDescripcion(),
            d.getProyecto().getId(), d.getProyecto().getCodigo(),
            d.getTipoDocumento().getId(), d.getTipoDocumento().getNombre(),
            d.getCreadoEn(), versiones.size(), estadoUltima, versiones);
    }

    public static ProyectoResponse toDto(Proyecto p) {
        int totalDocs = p.getDocumentos().size();
        int pendientes = (int) p.getDocumentos().stream()
            .flatMap(d -> d.getVersiones().stream())
            .filter(v -> v.getEstado() == EstadoVersion.PENDIENTE)
            .count();
        return new ProyectoResponse(p.getId(), p.getCodigo(), p.getNombre(), p.getDescripcion(),
            p.getPlanta().name(), p.getPlazoDias(), p.getFechaInicio(), p.isActivo(),
            p.getCliente() != null ? p.getCliente().getId() : null,
            p.getCliente() != null ? p.getCliente().getRazonSocial() : null,
            p.getTecnico() != null ? p.getTecnico().getId() : null,
            p.getTecnico() != null ? p.getTecnico().getNombreCompleto() : null,
            totalDocs, pendientes);
    }
}
