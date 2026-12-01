package com.cybertel.gestion_documentacion.repository;

import com.cybertel.gestion_documentacion.entity.Tipo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TipoRepository extends JpaRepository<Tipo, Integer> {
    Optional<Tipo> findByNombre(String nombre);
}
