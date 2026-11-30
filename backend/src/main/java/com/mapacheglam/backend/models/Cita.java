package com.mapacheglam.backend.models;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "citas")
public class Cita {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime fechaHora;
    private String estado = "PENDIENTE"; // estado de la cita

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