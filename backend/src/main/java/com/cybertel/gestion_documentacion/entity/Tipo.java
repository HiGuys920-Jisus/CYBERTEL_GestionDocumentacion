package com.cybertel.gestion_documentacion.entity;

import jakarta.persistence.*;

/**
 * Clasifica un registro de la tabla proyecto como 'Proyecto' o 'Servicio'
 * (segun el diseno de la base de datos intranet_doc).
 */
@Entity
@Table(name = "tipo")
public class Tipo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_tip")
    private Integer id;

    @Column(name = "nom_tip", nullable = false, unique = true, length = 50)
    private String nombre;

    @Column(name = "des_tip", length = 150)
    private String descripcion;

    public Tipo() {}
    public Tipo(String nombre, String descripcion) { this.nombre = nombre; this.descripcion = descripcion; }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
}
