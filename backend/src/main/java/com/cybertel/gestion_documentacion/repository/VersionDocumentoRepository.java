package com.cybertel.gestion_documentacion.repository;

import com.cybertel.gestion_documentacion.entity.VersionDocumento;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VersionDocumentoRepository extends JpaRepository<VersionDocumento, Integer> {
}
