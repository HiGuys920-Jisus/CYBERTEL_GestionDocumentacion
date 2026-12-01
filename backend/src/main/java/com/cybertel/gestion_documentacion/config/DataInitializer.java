package com.cybertel.gestion_documentacion.config;

import com.cybertel.gestion_documentacion.entity.*;
import com.cybertel.gestion_documentacion.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Siembra los datos iniciales la primera vez que arranca la aplicacion:
 * roles, tipos (categorias de planta), tipos de documento, clientes
 * y dos usuarios de prueba (admin / tecnico).
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final RolRepository rolRepo;
    private final TipoRepository tipoRepo;
    private final TipoDocumentoRepository tipoDocRepo;
    private final ClienteRepository clienteRepo;
    private final UsuarioRepository usuarioRepo;
    private final PasswordEncoder encoder;

    public DataInitializer(RolRepository rolRepo, TipoRepository tipoRepo,
                           TipoDocumentoRepository tipoDocRepo, ClienteRepository clienteRepo,
                           UsuarioRepository usuarioRepo, PasswordEncoder encoder) {
        this.rolRepo = rolRepo;
        this.tipoRepo = tipoRepo;
        this.tipoDocRepo = tipoDocRepo;
        this.clienteRepo = clienteRepo;
        this.usuarioRepo = usuarioRepo;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        // --- Roles ---
        Rol admin = rolRepo.findByNombre("Administrador").orElseGet(() ->
            rolRepo.save(new Rol("Administrador", "Gestiona usuarios, proyectos y revisa documentos")));
        rolRepo.findByNombre("Jefe de Proyecto").orElseGet(() ->
            rolRepo.save(new Rol("Jefe de Proyecto", "Planifica proyectos y asigna responsables")));
        rolRepo.findByNombre("Supervisor").orElseGet(() ->
            rolRepo.save(new Rol("Supervisor", "Supervisa el avance de los proyectos")));
        Rol tecnicoRol = rolRepo.findByNombre("Tecnico").orElseGet(() ->
            rolRepo.save(new Rol("Tecnico", "Sube documentos y da seguimiento a sus proyectos")));
        rolRepo.findByNombre("Revisor").orElseGet(() ->
            rolRepo.save(new Rol("Revisor", "Revisa y aprueba las versiones de documentos")));

        // --- Tipos (categorias de proyecto) ---
        if (tipoRepo.count() == 0) {
            tipoRepo.saveAll(List.of(
                new Tipo("Proyecto", "Proyecto de infraestructura tecnologica"),
                new Tipo("Servicio", "Servicio de mantenimiento o soporte")
            ));
        }

        // --- Tipos de documento ---
        if (tipoDocRepo.count() == 0) {
            tipoDocRepo.saveAll(List.of(
                new TipoDocumento("Informe Tecnico", "Informe de avance o cierre tecnico"),
                new TipoDocumento("Plano", "Planos y diagramas del proyecto"),
                new TipoDocumento("Acta", "Actas de reunion o conformidad"),
                new TipoDocumento("Certificado", "Certificados y constancias")
            ));
        }

        // --- Clientes ---
        if (clienteRepo.count() == 0) {
            clienteRepo.saveAll(List.of(
                new Cliente("Telefonica del Peru S.A.A.", "20100017491", "Coordinacion de Redes"),
                new Cliente("Claro Peru S.A.", "20467534026", "Area de Infraestructura")
            ));
        }

        // --- Usuarios de prueba ---
        if (!usuarioRepo.existsByUsername("admin")) {
            Usuario u = new Usuario();
            u.setNombreCompleto("Administrador CyberTel");
            u.setUsername("admin");
            u.setPasswordHash(encoder.encode("admin"));
            u.setEmail("admin@cybertel.pe");
            u.setCargo("Jefe de Proyectos");
            u.setRol(admin);
            u.setActivo(true);
            usuarioRepo.save(u);
        }
        if (!usuarioRepo.existsByUsername("tecnico")) {
            Usuario u = new Usuario();
            u.setNombreCompleto("Tecnico de Campo");
            u.setUsername("tecnico");
            u.setPasswordHash(encoder.encode("tecnico"));
            u.setEmail("tecnico@cybertel.pe");
            u.setCargo("Tecnico de Telecomunicaciones");
            u.setRol(tecnicoRol);
            u.setActivo(true);
            usuarioRepo.save(u);
        }
    }
}
