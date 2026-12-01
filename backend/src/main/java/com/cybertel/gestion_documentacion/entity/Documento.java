package com.cybertel.gestion_documentacion.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "documento")
public class Documento {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_doc")
    private Integer id;

    @Column(name = "tit_doc", nullable = false, length = 200)
    private String nombre;

    @Column(name = "des_doc", length = 4000)
    private String descripcion;

    @Column(name = "fec_reg", nullable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_pro", nullable = false)
    private Proyecto proyecto;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_tip_doc", nullable = false)
    private TipoDocumento tipoDocumento;

    // Responsable del documento (id_usu en el diseno base).
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_usu", nullable = false)
    private Usuario responsable;

    @OneToMany(mappedBy = "documento", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("numero DESC")
    private List<VersionDocumento> versiones = new ArrayList<>();

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String v) { this.nombre = v; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String v) { this.descripcion = v; }
    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime v) { this.creadoEn = v; }
    public Proyecto getProyecto() { return proyecto; }
    public void setProyecto(Proyecto v) { this.proyecto = v; }
    public TipoDocumento getTipoDocumento() { return tipoDocumento; }
    public void setTipoDocumento(TipoDocumento v) { this.tipoDocumento = v; }
    public Usuario getResponsable() { return responsable; }
    public void setResponsable(Usuario v) { this.responsable = v; }
    public List<VersionDocumento> getVersiones() { return versiones; }
    public void setVersiones(List<VersionDocumento> v) { this.versiones = v; }
}
