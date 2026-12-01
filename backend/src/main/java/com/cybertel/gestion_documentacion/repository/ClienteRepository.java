package com.cybertel.gestion_documentacion.repository;

import com.cybertel.gestion_documentacion.entity.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClienteRepository extends JpaRepository<Cliente, Integer> {
    List<Cliente> findAllByOrderByRazonSocial();
}
