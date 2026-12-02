package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Facial;
import com.mapacheglam.backend.models.Cosmetologo;
import com.mapacheglam.backend.repositories.CosmetologoRepository;
import com.mapacheglam.backend.repositories.FacialRepository;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/faciales")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:4200}", allowCredentials = "true")
public class FacialController {
    private final FacialRepository facialRepository;
    private final CosmetologoRepository cosmetologoRepository;

    public FacialController(
            FacialRepository facialRepository,
            CosmetologoRepository cosmetologoRepository) {
        this.facialRepository = facialRepository;
        this.cosmetologoRepository = cosmetologoRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<Facial> listarFaciales() {
        return facialRepository.findAll().stream()
                .filter(facial -> !Boolean.FALSE.equals(facial.getActivo()))
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> crearFacial(
            @Valid @RequestBody Facial facial,
            HttpSession session) {
        if (!esAdministrador(session)) {
            return accesoDenegado();
        }
        facial.setId(null);
        facial.setActivo(true);
        return ResponseEntity.status(HttpStatus.CREATED).body(facialRepository.save(facial));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarFacial(
            @PathVariable Long id,
            @Valid @RequestBody Facial cambios,
            HttpSession session) {
        if (!esAdministrador(session)) {
            return accesoDenegado();
        }
        return facialRepository.findById(id)
                .map(facial -> {
                    facial.setNombreFacial(cambios.getNombreFacial().trim());
                    facial.setDescripcion(cambios.getDescripcion());
                    facial.setCategoria(cambios.getCategoria());
                    facial.setIcono(cambios.getIcono());
                    facial.setDuracionMinutos(cambios.getDuracionMinutos());
                    facial.setPrecio(cambios.getPrecio());
                    facial.setActivo(true);
                    return ResponseEntity.ok(facialRepository.save(facial));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarFacial(@PathVariable Long id, HttpSession session) {
        if (!esAdministrador(session)) {
            return accesoDenegado();
        }
        return facialRepository.findById(id)
                .map(facial -> {
                    facial.setActivo(false);
                    facialRepository.save(facial);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private boolean esAdministrador(HttpSession session) {
        Object usuarioId = session.getAttribute("authenticatedStaffId");
        if (!(usuarioId instanceof Long id)) {
            return false;
        }
        return cosmetologoRepository.findById(id)
                .map(Cosmetologo::getTipoUsuario)
                .map(tipo -> "ADMIN".equalsIgnoreCase(tipo.trim())
                        || "ADMINISTRADOR".equalsIgnoreCase(tipo.trim()))
                .orElse(false);
    }

    private ResponseEntity<Map<String, String>> accesoDenegado() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("mensaje", "Solo los administradores pueden modificar los servicios."));
    }
}