package com.cybertel.gestion_documentacion.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "version_documento",
       uniqueConstraints = @UniqueConstraint(name = "uq_ver_doc", columnNames = {"id_doc", "num_ver"}))
public class VersionDocumento {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_ver")
    private Integer id;

    @Column(name = "num_ver", nullable = false)
    private int numero;

    @Column(name = "nom_arc", nullable = false, length = 255)
    private String nombreArchivo;

    @Column(name = "rut_arc", nullable = false, length = 500)
    private String rutaAlmacen;

    @Column(name = "tip_arc", length = 100)
    private String contentType;

    @Column(name = "tam_arc")
    private long tamanoBytes;

    @Enumerated(EnumType.STRING)
    @Column(name = "est_ver", nullable = false, length = 30)
    private EstadoVersion estado = EstadoVersion.PENDIENTE;

    @Column(name = "fec_car", nullable = false)
    private LocalDateTime subidoEn = LocalDateTime.now();

    // Datos de revision (id_usu_rev, fec_rev, des_rev del diseno base).
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_usu_rev")
    private Usuario revisadoPor;

    @Column(name = "fec_rev")
    private LocalDateTime fechaRevision;

    @Column(name = "des_rev", length = 500)
    private String resultadoRevision;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_doc", nullable = false)
    private Documento documento;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_usu_car", nullable = false)
    private Usuario subidoPor;

    @OneToMany(mappedBy = "versionDocumento", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("creadoEn DESC")
    private List<Observacion> observaciones = new ArrayList<>();

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public int getNumero() { return numero; }
    public void setNumero(int v) { this.numero = v; }
    public String getNombreArchivo() { return nombreArchivo; }
    public void setNombreArchivo(String v) { this.nombreArchivo = v; }
    public String getRutaAlmacen() { return rutaAlmacen; }
    public void setRutaAlmacen(String v) { this.rutaAlmacen = v; }
    public String getContentType() { return contentType; }
    public void setContentType(String v) { this.contentType = v; }
    public long getTamanoBytes() { return tamanoBytes; }
    public void setTamanoBytes(long v) { this.tamanoBytes = v; }
    public EstadoVersion getEstado() { return estado; }
    public void setEstado(EstadoVersion v) { this.estado = v; }
    public LocalDateTime getSubidoEn() { return subidoEn; }
    public void setSubidoEn(LocalDateTime v) { this.subidoEn = v; }
    public Usuario getRevisadoPor() { return revisadoPor; }
    public void setRevisadoPor(Usuario v) { this.revisadoPor = v; }
    public LocalDateTime getFechaRevision() { return fechaRevision; }
    public void setFechaRevision(LocalDateTime v) { this.fechaRevision = v; }
    public String getResultadoRevision() { return resultadoRevision; }
    public void setResultadoRevision(String v) { this.resultadoRevision = v; }
    public Documento getDocumento() { return documento; }
    public void setDocumento(Documento v) { this.documento = v; }
    public Usuario getSubidoPor() { return subidoPor; }
    public void setSubidoPor(Usuario v) { this.subidoPor = v; }
    public List<Observacion> getObservaciones() { return observaciones; }
    public void setObservaciones(List<Observacion> v) { this.observaciones = v; }
}
