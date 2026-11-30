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
    private Integer duracionMinutos;

    @NotNull
    private BigDecimal precio;

    private Boolean activo = true;
}