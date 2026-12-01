package com.cybertel.gestion_documentacion.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "tipo_documento")
public class TipoDocumento {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_tip_doc")
    private Integer id;

    @Column(name = "nom_tip_doc", nullable = false, unique = true, length = 100)
    private String nombre;

    @Column(name = "des_tip_doc", length = 150)
    private String descripcion;

    @Column(name = "obligatorio", nullable = false)
    private boolean obligatorio = true;

    public TipoDocumento() {}
    public TipoDocumento(String nombre, String descripcion) { this.nombre = nombre; this.descripcion = descripcion; }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String v) { this.nombre = v; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String v) { this.descripcion = v; }
    public boolean isObligatorio() { return obligatorio; }
    public void setObligatorio(boolean v) { this.obligatorio = v; }
}
