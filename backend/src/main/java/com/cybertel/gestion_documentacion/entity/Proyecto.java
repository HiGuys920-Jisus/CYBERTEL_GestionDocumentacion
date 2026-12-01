package com.cybertel.gestion_documentacion.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "proyecto")
public class Proyecto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pro")
    private Integer id;

    @Column(name = "cod_pro", nullable = false, unique = true, length = 30)
    private String codigo;

    @Column(name = "nom_pro", nullable = false, length = 200)
    private String nombre;

    @Column(name = "des_pro", length = 4000)
    private String descripcion;

    // Columna adicional requerida por el frontend (planta EXTERNA / INTERNA).
    @Enumerated(EnumType.STRING)
    @Column(name = "planta", nullable = false, length = 20)
    private Planta planta = Planta.EXTERNA;

    // Columna adicional requerida por el frontend.
    @Column(name = "plazo_dias", nullable = false)
    private int plazoDias = 30;

    @Column(name = "fec_ini", nullable = false)
    private LocalDateTime fechaInicio = LocalDateTime.now();

    // Columna adicional requerida por el frontend (baja logica).
    @Column(name = "activo", nullable = false)
    private boolean activo = true;

    // Tipo del diseno base: 'Proyecto' o 'Servicio'.
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_tip", nullable = false)
    private Tipo tipo;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_cli")
    private Cliente cliente;

    // Responsable / tecnico asignado (id_usu en el diseno base).
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_usu")
    private Usuario tecnico;

    @OneToMany(mappedBy = "proyecto", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Documento> documentos = new ArrayList<>();

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String v) { this.codigo = v; }
    public String getNombre() { return nombre; }
    public void setNombre(String v) { this.nombre = v; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String v) { this.descripcion = v; }
    public Planta getPlanta() { return planta; }
    public void setPlanta(Planta v) { this.planta = v; }
    public int getPlazoDias() { return plazoDias; }
    public void setPlazoDias(int v) { this.plazoDias = v; }
    public LocalDateTime getFechaInicio() { return fechaInicio; }
    public void setFechaInicio(LocalDateTime v) { this.fechaInicio = v; }
    public boolean isActivo() { return activo; }
    public void setActivo(boolean v) { this.activo = v; }
    public Tipo getTipo() { return tipo; }
    public void setTipo(Tipo v) { this.tipo = v; }
    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente v) { this.cliente = v; }
    public Usuario getTecnico() { return tecnico; }
    public void setTecnico(Usuario v) { this.tecnico = v; }
    public List<Documento> getDocumentos() { return documentos; }
    public void setDocumentos(List<Documento> v) { this.documentos = v; }
}
