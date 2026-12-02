//Aver si ya aaparece 
package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Cita;
import com.mapacheglam.backend.repositories.CitaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/citas")
public class CitaController {

    @Autowired
    private CitaRepository citaRepository;

    @GetMapping
    public List<Cita> listar() {
        return citaRepository.findAll();
    }

    @PostMapping
    public Cita agendar(@RequestBody Cita cita) {
        return citaRepository.save(cita);
    }

    @PutMapping("/{id}/estado")
    public Cita cambiarEstado(@PathVariable Long id, @RequestBody String nuevoEstado) {
        Cita cita = citaRepository.findById(id).orElseThrow();
        cita.setEstado(nuevoEstado.replace("\"", ""));
        return citaRepository.save(cita);
    }

    @DeleteMapping("/{id}")
    public void cancelar(@PathVariable Long id) {
        citaRepository.deleteById(id);
    }
}