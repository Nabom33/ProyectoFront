package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Cita;
import com.mapacheglam.backend.repositories.CitaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/citas")
@CrossOrigin(origins = "http://localhost:4200")
public class CitaController {

    @Autowired
    private CitaRepository citaRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // Obtener todas las citas
    @GetMapping
    public List<Cita> listarCitas() {
        return citaRepository.findAll();
    }

    // Obtener una cita por su ID
    @GetMapping("/{id}")
    public ResponseEntity<Cita> obtenerCitaPorId(@PathVariable Long id) {
        return citaRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Crear una nueva cita y notificar por WebSocket
    @PostMapping
    public Cita crearCita(@RequestBody Cita cita) {
        Cita nuevaCita = citaRepository.save(cita);
        
        // Dispara la notificación en vivo hacia Angular (/topic/citas)
        messagingTemplate.convertAndSend("/topic/citas", "Nueva cita agendada (ID: " + nuevaCita.getId() + ")");
        
        return nuevaCita;
    }

    // Eliminar una cita y notificar el cambio
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarCita(@PathVariable Long id) {
        if (!citaRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        citaRepository.deleteById(id);
        messagingTemplate.convertAndSend("/topic/citas", "Cita cancelada o eliminada (ID: " + id + ")");
        return ResponseEntity.noContent().build();
    }
}