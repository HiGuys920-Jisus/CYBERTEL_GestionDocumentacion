package com.cybertel.gestion_documentacion.repository;

import com.cybertel.gestion_documentacion.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {
    Optional<Usuario> findByUsername(String username);
    boolean existsByUsername(String username);
    List<Usuario> findByRol_NombreAndActivoTrueOrderByNombresAsc(String rolNombre);
    List<Usuario> findAllByOrderByNombresAsc();
}
