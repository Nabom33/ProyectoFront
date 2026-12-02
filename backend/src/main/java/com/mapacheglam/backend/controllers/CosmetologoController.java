package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Cabina;
import com.mapacheglam.backend.models.Cosmetologo;
import com.mapacheglam.backend.repositories.CabinaRepository;
import com.mapacheglam.backend.repositories.CosmetologoRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cosmetologos")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:4200}", allowCredentials = "true")
public class CosmetologoController {

    @Autowired
    private CosmetologoRepository cosmetologoRepository;

    @Autowired
    private CabinaRepository cabinaRepository;

    @GetMapping
    public List<Cosmetologo> listarCosmetologos() {
        return cosmetologoRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> registrarCosmetologo(@Valid @RequestBody RegistroCosmetologa solicitud) {
        boolean existe = cosmetologoRepository.findAll().stream()
                .anyMatch(c -> c.getEmail() != null && c.getEmail().equalsIgnoreCase(solicitud.email()));

        if (existe) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensaje", "Ese correo de equipo ya está registrado."));
        }

        Cabina cabina = cabinaRepository.findAll().stream().findFirst().orElseGet(() -> {
            Cabina nueva = new Cabina();
            nueva.setNombre("Cabina Principal");
            nueva.setDireccion("Av. Principal #100, Centro");
            return cabinaRepository.save(nueva);
        });

        Cosmetologo cos = new Cosmetologo();
        cos.setNombre(solicitud.nombre().trim());
        cos.setEmail(solicitud.email().trim().toLowerCase());
        cos.setPassword(solicitud.password());
        cos.setEspecialidadFacial(solicitud.especialidadFacial().trim());
        cos.setExperiencia(solicitud.experiencia());
        cos.setTipoUsuario("COSMETOLOGA");
        cos.setCabina(cabina);

        Cosmetologo guardado = cosmetologoRepository.save(cos);
        return ResponseEntity.ok(guardado);
    }

    public record RegistroCosmetologa(
            @NotBlank String nombre,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6) String password,
            @NotBlank String especialidadFacial,
            @NotNull @Min(1) Integer experiencia) {
    }

    @PostMapping("/login")
    public ResponseEntity<?> iniciarSesion(
            @RequestBody Map<String, String> credenciales,
            HttpServletRequest request) {
        String email = credenciales.getOrDefault("email", "").trim();
        String password = credenciales.getOrDefault("password", "");

        return cosmetologoRepository.findAll().stream()
                .filter(c -> c.getEmail() != null && c.getEmail().equalsIgnoreCase(email)
                        && c.getPassword() != null && c.getPassword().equals(password))
                .findFirst()
                .<ResponseEntity<?>>map(cosmetologo -> {
                    HttpSession session = request.getSession(true);
                    session.setMaxInactiveInterval(30 * 60);
                    session.setAttribute("authenticatedStaffId", cosmetologo.getId());
                    return ResponseEntity.ok(cosmetologo);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("mensaje", "Correo o contraseña de equipo incorrectos")));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> cerrarSesion(HttpSession session) {
        session.invalidate();
        return ResponseEntity.noContent().build();
    }
}