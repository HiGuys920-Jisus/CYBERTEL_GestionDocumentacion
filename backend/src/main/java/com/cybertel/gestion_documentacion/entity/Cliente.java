package com.cybertel.gestion_documentacion.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "cliente")
public class Cliente {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_cli")
    private Integer id;

    @Column(name = "raz_soc", nullable = false, length = 150)
    private String razonSocial;

    @Column(name = "ruc", length = 11)
    private String ruc;

    @Column(name = "cont_cli", length = 100)
    private String contacto;

    @Column(name = "tel_cli", length = 20)
    private String telefono;

    @Column(name = "cor_cli", length = 150)
    private String correo;

    @Column(name = "dir_cli", length = 200)
    private String direccion;

    public Cliente() {}
    public Cliente(String razonSocial, String ruc, String contacto) {
        this.razonSocial = razonSocial; this.ruc = ruc; this.contacto = contacto;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getRazonSocial() { return razonSocial; }
    public void setRazonSocial(String v) { this.razonSocial = v; }
    public String getRuc() { return ruc; }
    public void setRuc(String v) { this.ruc = v; }
    public String getContacto() { return contacto; }
    public void setContacto(String v) { this.contacto = v; }
    public String getTelefono() { return telefono; }
    public void setTelefono(String v) { this.telefono = v; }
    public String getCorreo() { return correo; }
    public void setCorreo(String v) { this.correo = v; }
    public String getDireccion() { return direccion; }
    public void setDireccion(String v) { this.direccion = v; }
}
