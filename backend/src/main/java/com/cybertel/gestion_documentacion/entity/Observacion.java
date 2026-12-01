package com.cybertel.gestion_documentacion.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "observacion")
public class Observacion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_obs")
    private Integer id;

    @Column(name = "des_obs", nullable = false, length = 2000)
    private String comentario;

    @Column(name = "fec_obs", nullable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_ver", nullable = false)
    private VersionDocumento versionDocumento;

    // Usuario que registra la observacion (revisor).
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_usu", nullable = false)
    private Usuario revisor;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getComentario() { return comentario; }
    public void setComentario(String v) { this.comentario = v; }
    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime v) { this.creadoEn = v; }
    public VersionDocumento getVersionDocumento() { return versionDocumento; }
    public void setVersionDocumento(VersionDocumento v) { this.versionDocumento = v; }
    public Usuario getRevisor() { return revisor; }
    public void setRevisor(Usuario v) { this.revisor = v; }
}
