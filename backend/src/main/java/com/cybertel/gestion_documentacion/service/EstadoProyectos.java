package com.cybertel.gestion_documentacion.service;

/**
 * Logica PURA (sin dependencias de Spring ni base de datos) que deriva el
 * estado de un proyecto para los graficos del dashboard.
 *
 * Al estar aislada aqui se puede validar facilmente con pruebas unitarias
 * JUnit, garantizando la calidad del seguimiento documental.
 *
 * Reglas:
 *   - INACTIVO     : el proyecto fue dado de baja (activo == false).
 *   - POR_CONFIRMAR: activo pero aun no tiene tecnico responsable asignado.
 *   - TERMINADO    : activo, con tecnico, tiene documentos y ninguno quedo
 *                    pendiente (todo revisado/aprobado).
 *   - EN_CURSO     : activo, con tecnico y con trabajo todavia por realizar.
 */
public final class EstadoProyectos {

    public static final String INACTIVO = "INACTIVO";
    public static final String POR_CONFIRMAR = "POR_CONFIRMAR";
    public static final String EN_CURSO = "EN_CURSO";
    public static final String TERMINADO = "TERMINADO";

    private EstadoProyectos() {}

    /**
     * @param activo          si el proyecto sigue vigente
     * @param tieneTecnico    si tiene un responsable asignado
     * @param totalDocumentos documentos registrados en el proyecto
     * @param pendientes      versiones pendientes de revision
     */
    public static String derivar(boolean activo, boolean tieneTecnico,
                                 long totalDocumentos, long pendientes) {
        if (!activo) return INACTIVO;
        if (!tieneTecnico) return POR_CONFIRMAR;
        if (totalDocumentos > 0 && pendientes == 0) return TERMINADO;
        return EN_CURSO;
    }

    /** Etiqueta legible en espanol para mostrar en la interfaz. */
    public static String etiqueta(String estado) {
        return switch (estado) {
            case INACTIVO -> "Inactivo";
            case POR_CONFIRMAR -> "Por confirmar";
            case TERMINADO -> "Terminado";
            case EN_CURSO -> "En curso";
            default -> estado;
        };
    }
}
