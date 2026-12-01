package com.cybertel.gestion_documentacion.repository;

import com.cybertel.gestion_documentacion.entity.TipoDocumento;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TipoDocumentoRepository extends JpaRepository<TipoDocumento, Integer> {
    List<TipoDocumento> findAllByOrderByNombre();
}
