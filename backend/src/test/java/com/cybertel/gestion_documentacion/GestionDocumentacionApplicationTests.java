package com.cybertel.gestion_documentacion;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Prueba de integracion que verifica que TODO el contexto de Spring Boot
 * (JPA + SQLite + seguridad JWT + beans de servicio y controladores,
 * incluido el nuevo StatsController del panel de analitica) se levanta
 * correctamente. Si algun bean esta mal configurado, esta prueba falla.
 */
@SpringBootTest
@DisplayName("Contexto de la aplicacion CYBERTEL")
class GestionDocumentacionApplicationTests {

    @Test
    @DisplayName("El contexto de Spring arranca sin errores")
    void contextLoads() {
        // Exito = el contexto se inicializo sin lanzar excepciones.
    }
}
