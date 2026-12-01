package com.cybertel.gestion_documentacion.repository;

import com.cybertel.gestion_documentacion.entity.Proyecto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProyectoRepository extends JpaRepository<Proyecto, Integer> {
    boolean existsByCodigo(String codigo);
    List<Proyecto> findAllByOrderByFechaInicioDesc();
    List<Proyecto> findByTecnico_IdOrderByFechaInicioDesc(Integer tecnicoId);
}
