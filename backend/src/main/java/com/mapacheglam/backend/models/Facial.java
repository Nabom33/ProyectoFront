package com.mapacheglam.backend.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Entity
@Table(name = "faciales")
public class Facial {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String nombreFacial;

    private String descripcion;

    @NotNull
    @Min(5)
    private Integer duracionMinutos;

    @NotNull
    @DecimalMin("0.01")
    private BigDecimal precio;

    private Boolean activo = true;

    @NotBlank
    private String categoria = "Tratamientos";

    @NotBlank
    private String icono = "✨";
}