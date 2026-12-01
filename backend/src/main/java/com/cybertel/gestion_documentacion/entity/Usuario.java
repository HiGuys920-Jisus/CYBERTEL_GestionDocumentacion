package com.cybertel.gestion_documentacion.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "usuario")
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usu")
    private Integer id;

    // El esquema intranet_doc separa nombres y apellidos.
    @Column(name = "nom_usu", nullable = false, length = 100)
    private String nombres;

    @Column(name = "ape_usu", nullable = false, length = 100)
    private String apellidos = "";

    @Column(name = "username", nullable = false, unique = true, length = 50)
    private String username;

    @Column(name = "password", nullable = false, length = 255)
    private String passwordHash;

    @Column(name = "correo", length = 150)
    private String email;

    // Columna adicional requerida por el frontend (no existe en el diseno base).
    @Column(name = "cargo", length = 100)
    private String cargo;

    @Column(name = "activo", nullable = false)
    private boolean activo = true;

    @Column(name = "fec_reg", nullable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_rol", nullable = false)
    private Rol rol;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getNombres() { return nombres; }
    public void setNombres(String v) { this.nombres = v; }
    public String getApellidos() { return apellidos; }
    public void setApellidos(String v) { this.apellidos = v; }

    /** Nombre para mostrar (nombres + apellidos), tal como lo espera el frontend. */
    @Transient
    public String getNombreCompleto() {
        String n = nombres == null ? "" : nombres;
        String a = apellidos == null ? "" : apellidos;
        return (n + " " + a).trim();
    }

    /** Recibe el nombre completo del frontend y lo divide en nombres / apellidos. */
    public void setNombreCompleto(String completo) {
        if (completo == null || completo.isBlank()) {
            this.nombres = "";
            this.apellidos = "";
            return;
        }
        String limpio = completo.trim();
        int idx = limpio.indexOf(' ');
        if (idx < 0) {
            this.nombres = limpio;
            this.apellidos = "";
        } else {
            this.nombres = limpio.substring(0, idx).trim();
            this.apellidos = limpio.substring(idx + 1).trim();
        }
    }

    public String getUsername() { return username; }
    public void setUsername(String v) { this.username = v; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String v) { this.passwordHash = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getCargo() { return cargo; }
    public void setCargo(String v) { this.cargo = v; }
    public boolean isActivo() { return activo; }
    public void setActivo(boolean v) { this.activo = v; }
    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime v) { this.creadoEn = v; }
    public Rol getRol() { return rol; }
    public void setRol(Rol rol) { this.rol = rol; }
}
