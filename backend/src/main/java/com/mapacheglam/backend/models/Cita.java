package com.mapacheglam.backend.models;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Entity
@Table(name = "citas")
public class Cita {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime fechaHora;
    private String estado = "Pendiente";
    private String nombreCliente;
    private String telefonoCliente;

    @ElementCollection
    @CollectionTable(name = "cita_servicios", joinColumns = @JoinColumn(name = "cita_id"))
    @Column(name = "servicio", nullable = false)
    private List<String> servicios = new ArrayList<>();

    @Column(precision = 10, scale = 2)
    private BigDecimal total;

    @ManyToOne
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @ManyToOne
    @JoinColumn(name = "cosmetologo_id", nullable = false)
    private Cosmetologo cosmetologo;

    @ManyToOne
    @JoinColumn(name = "facial_id", nullable = false)
    private Facial facial;

    @ManyToOne
    @JoinColumn(name = "cabina_id", nullable = false)
    private Cabina cabina;
}