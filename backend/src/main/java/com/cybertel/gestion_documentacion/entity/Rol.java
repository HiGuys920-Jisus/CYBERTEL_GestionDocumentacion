package com.cybertel.gestion_documentacion.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "rol")
public class Rol {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_rol")
    private Integer id;

    @Column(name = "nom_rol", nullable = false, unique = true, length = 50)
    private String nombre;

    @Column(name = "des_rol", length = 150)
    private String descripcion;

    public Rol() {}
    public Rol(String nombre, String descripcion) { this.nombre = nombre; this.descripcion = descripcion; }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
}
