package com.mapacheglam.backend.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
@Entity
@Table(name = "cosmetologos")
public class Cosmetologo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String nombre;

    @Email
    @NotBlank
    @Column(unique = true)
    private String email;

    @NotBlank
    private String password;

    @NotBlank
    private String tipoUsuario; // Cosmetologo

    @NotNull
    @Min(1)
    private int experiencia;

    @NotBlank
    private String especialidadFacial;

    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] foto;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cabina_id", nullable = false)
    private Cabina cabina;
}