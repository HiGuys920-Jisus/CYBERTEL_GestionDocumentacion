package com.cybertel.gestion_documentacion.repository;

import com.cybertel.gestion_documentacion.entity.Documento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface DocumentoRepository extends JpaRepository<Documento, Integer> {
    List<Documento> findByProyecto_IdOrderByNombre(Integer proyectoId);

    @Query("select distinct d from Documento d join d.versiones v " +
           "where v.estado = com.cybertel.gestion_documentacion.entity.EstadoVersion.PENDIENTE " +
           "order by d.proyecto.codigo")
    List<Documento> findConVersionesPendientes();
}
