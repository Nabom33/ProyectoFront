package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Facial;
import com.mapacheglam.backend.repositories.FacialRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/faciales")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:4200}")
public class FacialController {
    private final FacialRepository facialRepository;

    public FacialController(FacialRepository facialRepository) {
        this.facialRepository = facialRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<Facial> listarFaciales() {
        return facialRepository.findAll().stream()
                .filter(facial -> !Boolean.FALSE.equals(facial.getActivo()))
                .toList();
    }

    @PostMapping
    public ResponseEntity<Facial> crearFacial(@Valid @RequestBody Facial facial) {
        facial.setId(null);
        facial.setActivo(true);
        return ResponseEntity.status(HttpStatus.CREATED).body(facialRepository.save(facial));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Facial> actualizarFacial(
            @PathVariable Long id,
            @Valid @RequestBody Facial cambios) {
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
    public ResponseEntity<Void> eliminarFacial(@PathVariable Long id) {
        return facialRepository.findById(id)
                .map(facial -> {
                    facial.setActivo(false);
                    facialRepository.save(facial);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}