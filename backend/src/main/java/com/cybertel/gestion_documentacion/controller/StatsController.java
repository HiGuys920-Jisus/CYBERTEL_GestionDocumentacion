package com.cybertel.gestion_documentacion.controller;

import com.cybertel.gestion_documentacion.dto.StatsDtos.*;
import com.cybertel.gestion_documentacion.entity.*;
import com.cybertel.gestion_documentacion.repository.*;
import com.cybertel.gestion_documentacion.service.EstadoProyectos;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Panel de analitica avanzada: alimenta los graficos del dashboard
 * (usuarios registrados, proyectos por estado, carga de los tecnicos con
 * fecha y evolucion temporal de versiones). Solo lectura y solo admin.
 */
@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private static final DateTimeFormatter MES = DateTimeFormatter.ofPattern("yyyy-MM");
    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final ProyectoRepository proyectoRepo;
    private final UsuarioRepository usuarioRepo;
    private final VersionDocumentoRepository versionRepo;

    public StatsController(ProyectoRepository proyectoRepo, UsuarioRepository usuarioRepo,
                           VersionDocumentoRepository versionRepo) {
        this.proyectoRepo = proyectoRepo;
        this.usuarioRepo = usuarioRepo;
        this.versionRepo = versionRepo;
    }

    @GetMapping("/resumen")
    @PreAuthorize("hasRole('Administrador')")
    public ResumenResponse resumen() {
        List<Usuario> usuarios = usuarioRepo.findAll();
        List<Proyecto> proyectos = proyectoRepo.findAll();
        List<VersionDocumento> versiones = versionRepo.findAll();

        // ---------- Usuarios ----------
        long usActivos = usuarios.stream().filter(Usuario::isActivo).count();
        List<SerieItem> usPorRol = contar(usuarios.stream()
            .map(u -> u.getRol() != null ? u.getRol().getNombre() : "Sin rol"));
        List<SerieItem> usPorMes = serieMensual(usuarios.stream()
            .map(Usuario::getCreadoEn).filter(Objects::nonNull));

        // ---------- Proyectos ----------
        Map<Integer, long[]> conteoDocs = conteoVersionesPorProyecto(versiones);
        List<ProyectoEstado> estados = new ArrayList<>();
        long porConfirmar = 0, enCurso = 0, terminados = 0, inactivos = 0;
        for (Proyecto p : proyectos) {
            long[] c = conteoDocs.getOrDefault(p.getId(), new long[]{0, 0, 0});
            long pend = c[0], aprob = c[1];
            long totalDocs = p.getDocumentos() != null ? p.getDocumentos().size() : (c[0] + c[1] + c[2]);
            boolean tieneTec = p.getTecnico() != null;
            String estado = EstadoProyectos.derivar(p.isActivo(), tieneTec, totalDocs, pend);
            switch (estado) {
                case EstadoProyectos.POR_CONFIRMAR -> porConfirmar++;
                case EstadoProyectos.EN_CURSO -> enCurso++;
                case EstadoProyectos.TERMINADO -> terminados++;
                default -> inactivos++;
            }
            estados.add(new ProyectoEstado(
                p.getId(), p.getCodigo(), p.getNombre(),
                tieneTec ? p.getTecnico().getNombreCompleto() : null,
                estado, pend, aprob,
                p.getFechaInicio() != null ? p.getFechaInicio().format(FECHA) : ""));
        }

        // ---------- Versiones ----------
        long vPend = versiones.stream().filter(v -> v.getEstado() == EstadoVersion.PENDIENTE).count();
        long vAprob = versiones.stream().filter(v -> v.getEstado() == EstadoVersion.APROBADO).count();
        long vObs = versiones.stream().filter(v -> v.getEstado() == EstadoVersion.OBSERVADO).count();
        List<SerieItem> vPorMes = serieMensual(versiones.stream()
            .map(VersionDocumento::getSubidoEn).filter(Objects::nonNull));

        // ---------- Carga por tecnico (con fecha de ultima actividad) ----------
        List<CargaTecnico> carga = cargaTecnicos(versiones);

        return new ResumenResponse(
            usuarios.size(), usActivos, usuarios.size() - usActivos, usPorRol, usPorMes,
            proyectos.size(), porConfirmar, enCurso, terminados, inactivos, estados,
            versiones.size(), vPend, vAprob, vObs, vPorMes,
            carga);
    }

    // ---------- helpers ----------

    /** Cuenta ocurrencias por etiqueta ordenadas de mayor a menor. */
    private List<SerieItem> contar(java.util.stream.Stream<String> stream) {
        return stream.collect(Collectors.groupingBy(s -> s, Collectors.counting()))
            .entrySet().stream()
            .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
            .map(e -> new SerieItem(e.getKey(), e.getValue()))
            .toList();
    }

    /** Serie de los ultimos 6 meses (incluye meses sin datos como 0). */
    private List<SerieItem> serieMensual(java.util.stream.Stream<LocalDateTime> fechas) {
        Map<String, Long> conteo = fechas.map(f -> f.format(MES))
            .collect(Collectors.groupingBy(s -> s, Collectors.counting()));
        List<SerieItem> salida = new ArrayList<>();
        LocalDateTime hoy = LocalDateTime.now();
        for (int i = 5; i >= 0; i--) {
            String clave = hoy.minusMonths(i).format(MES);
            salida.add(new SerieItem(clave, conteo.getOrDefault(clave, 0L)));
        }
        return salida;
    }

    /** Devuelve por proyecto -> [pendientes, aprobadas, observadas]. */
    private Map<Integer, long[]> conteoVersionesPorProyecto(List<VersionDocumento> versiones) {
        Map<Integer, long[]> map = new HashMap<>();
        for (VersionDocumento v : versiones) {
            Proyecto p = v.getDocumento() != null ? v.getDocumento().getProyecto() : null;
            if (p == null) continue;
            long[] c = map.computeIfAbsent(p.getId(), k -> new long[]{0, 0, 0});
            switch (v.getEstado()) {
                case PENDIENTE -> c[0]++;
                case APROBADO -> c[1]++;
                case OBSERVADO -> c[2]++;
            }
        }
        return map;
    }

    /** Agrupa las versiones por el tecnico asignado al proyecto. */
    private List<CargaTecnico> cargaTecnicos(List<VersionDocumento> versiones) {
        Map<Integer, CargaAcc> acc = new LinkedHashMap<>();
        for (VersionDocumento v : versiones) {
            Proyecto p = v.getDocumento() != null ? v.getDocumento().getProyecto() : null;
            Usuario tec = p != null ? p.getTecnico() : null;
            if (tec == null) continue;
            CargaAcc a = acc.computeIfAbsent(tec.getId(), k -> new CargaAcc(tec.getId(), tec.getNombreCompleto()));
            switch (v.getEstado()) {
                case PENDIENTE -> a.porRealizar++;
                case APROBADO -> a.realizados++;
                case OBSERVADO -> a.observados++;
            }
            LocalDateTime cuando = v.getFechaRevision() != null ? v.getFechaRevision() : v.getSubidoEn();
            if (cuando != null && (a.ultima == null || cuando.isAfter(a.ultima))) a.ultima = cuando;
        }
        return acc.values().stream()
            .sorted((x, y) -> Long.compare(y.porRealizar, x.porRealizar))
            .map(a -> new CargaTecnico(a.id, a.nombre, a.porRealizar, a.realizados, a.observados,
                a.ultima != null ? a.ultima.format(FECHA) : "-"))
            .toList();
    }

    private static final class CargaAcc {
        final Integer id; final String nombre;
        long porRealizar, realizados, observados;
        LocalDateTime ultima;
        CargaAcc(Integer id, String nombre) { this.id = id; this.nombre = nombre; }
    }
}
