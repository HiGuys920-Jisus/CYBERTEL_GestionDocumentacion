package com.cybertel.gestion_documentacion.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Pruebas unitarias JUnit 5 de la logica pura {@link EstadoProyectos}.
 *
 * Al no depender de Spring ni de la base de datos se ejecutan en milisegundos
 * y garantizan que la clasificacion de estados (que alimenta los graficos del
 * panel de analitica: "por confirmar / en curso / terminado") sea correcta.
 * Forma parte del documento de seguimiento de calidad del proyecto.
 */
@DisplayName("EstadoProyectos - derivacion de estado de proyectos")
class EstadoProyectosTest {

    // ---- Prueba unitaria 1: proyecto dado de baja ----
    @Test
    @DisplayName("Un proyecto inactivo siempre se clasifica como INACTIVO")
    void proyectoInactivo() {
        // aunque tenga tecnico, documentos y nada pendiente, prima la baja
        assertEquals(EstadoProyectos.INACTIVO,
                EstadoProyectos.derivar(false, true, 5, 0));
        assertEquals(EstadoProyectos.INACTIVO,
                EstadoProyectos.derivar(false, false, 0, 0));
    }

    // ---- Prueba unitaria 2: sin tecnico asignado ----
    @Test
    @DisplayName("Un proyecto activo sin tecnico queda POR_CONFIRMAR")
    void proyectoSinTecnico() {
        assertEquals(EstadoProyectos.POR_CONFIRMAR,
                EstadoProyectos.derivar(true, false, 0, 0));
        assertEquals(EstadoProyectos.POR_CONFIRMAR,
                EstadoProyectos.derivar(true, false, 3, 2));
    }

    // ---- Prueba unitaria 3 (la "3a prueba" solicitada): trabajo terminado ----
    @Test
    @DisplayName("Un proyecto activo, con tecnico, con documentos y sin pendientes = TERMINADO")
    void proyectoTerminado() {
        assertEquals(EstadoProyectos.TERMINADO,
                EstadoProyectos.derivar(true, true, 4, 0));
    }

    @Test
    @DisplayName("Un proyecto activo con pendientes o sin documentos sigue EN_CURSO")
    void proyectoEnCurso() {
        assertEquals(EstadoProyectos.EN_CURSO,
                EstadoProyectos.derivar(true, true, 4, 2)); // tiene pendientes
        assertEquals(EstadoProyectos.EN_CURSO,
                EstadoProyectos.derivar(true, true, 0, 0)); // aun sin documentos
    }

    @ParameterizedTest(name = "[{index}] activo={0} tec={1} docs={2} pend={3} -> {4}")
    @DisplayName("Tabla de decision completa de derivar()")
    @CsvSource({
            "false, true,  5, 0, INACTIVO",
            "false, false, 0, 0, INACTIVO",
            "true,  false, 0, 0, POR_CONFIRMAR",
            "true,  false, 9, 9, POR_CONFIRMAR",
            "true,  true,  0, 0, EN_CURSO",
            "true,  true,  3, 1, EN_CURSO",
            "true,  true,  3, 0, TERMINADO",
            "true,  true,  1, 0, TERMINADO"
    })
    void tablaDeDecision(boolean activo, boolean tieneTecnico, long docs, long pend, String esperado) {
        assertEquals(esperado, EstadoProyectos.derivar(activo, tieneTecnico, docs, pend));
    }

    @Test
    @DisplayName("etiqueta() traduce cada estado a texto legible en espanol")
    void etiquetasLegibles() {
        assertEquals("Inactivo", EstadoProyectos.etiqueta(EstadoProyectos.INACTIVO));
        assertEquals("Por confirmar", EstadoProyectos.etiqueta(EstadoProyectos.POR_CONFIRMAR));
        assertEquals("En curso", EstadoProyectos.etiqueta(EstadoProyectos.EN_CURSO));
        assertEquals("Terminado", EstadoProyectos.etiqueta(EstadoProyectos.TERMINADO));
        assertEquals("OTRO", EstadoProyectos.etiqueta("OTRO")); // valor desconocido se devuelve tal cual
    }
}
