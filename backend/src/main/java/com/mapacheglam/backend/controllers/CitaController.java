package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.*;
import com.mapacheglam.backend.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/citas")
@CrossOrigin(origins = "http://localhost:4200")
public class CitaController {

    @Autowired
    private CitaRepository citaRepository;
    @Autowired
    private ClienteRepository clienteRepository;
    @Autowired
    private CosmetologoRepository cosmetologoRepository;
    @Autowired
    private FacialRepository facialRepository;
    @Autowired
    private CabinaRepository cabinaRepository;
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @GetMapping
    public List listarCitas() {
        List resultado = new ArrayList<>();
        for (Cita c : citaRepository.findAll()) {
            resultado.add(mapearCitaParaFront(c));
        }
        return resultado;
    }

    @PostMapping
    public ResponseEntity crearCita(@RequestBody Map<String, Object> payload) {
        String nombreCompleto = (String) payload.getOrDefault("nombre", "Cliente Web");
        String telefono = (String) payload.getOrDefault("telefono", "");
        String correo = (String) payload.getOrDefault("correo", "cliente@mapacheglam.com");
        String fecha = (String) payload.get("fecha");
        String hora = (String) payload.get("hora");

        Cliente cliente = clienteRepository.findAll().stream()
                .filter(cl -> cl.getEmail() != null && cl.getEmail().equalsIgnoreCase(correo))
                .findFirst()
                .orElseGet(() -> {
                    Cliente nuevo = new Cliente();
                    nuevo.setNombre(nombreCompleto);
                    nuevo.setApellidos("Cliente");
                    nuevo.setTelefono(telefono);
                    nuevo.setEmail(correo);
                    nuevo.setPassword("123456");
                    nuevo.setTipoPiel("Normal");
                    return clienteRepository.save(nuevo);
                });

        Cosmetologo cosmetologo = cosmetologoRepository.findAll().stream().findFirst().orElseGet(() -> {
            Cosmetologo cos = new Cosmetologo();
            cos.setNombre("Especialista Mapache");
            return cosmetologoRepository.save(cos);
        });
        
        Cabina cabina = cabinaRepository.findAll().stream().findFirst().orElseGet(() -> {
            Cabina cab = new Cabina();
            cab.setNombre("Cabina Principal");
            cab.setDireccion("Av. Principal #100, Centro");
            return cabinaRepository.save(cab);
        });

        Facial facial = facialRepository.findAll().stream().findFirst()
                .orElseGet(() -> facialRepository.save(new Facial()));

        Cita cita = new Cita();
        cita.setCliente(cliente);
        cita.setCosmetologo(cosmetologo);
        cita.setCabina(cabina);
        cita.setFacial(facial);
        cita.setEstado("Pendiente");
        cita.setFechaHora(LocalDateTime.parse(fecha + "T" + hora + ":00"));

        Cita guardada = citaRepository.save(cita);
        Map<String, Object> respuestaFront = mapearCitaParaFront(guardada);

        messagingTemplate.convertAndSend("/topic/citas",
                "Nueva cita agendada para " + nombreCompleto + " (" + fecha + " " + hora + ")");

        return ResponseEntity.ok(respuestaFront);
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity cambiarEstado(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return citaRepository.findById(id).map(cita -> {
            String nuevoEstado = body.get("estado");
            cita.setEstado(nuevoEstado);
            Cita actualizada = citaRepository.save(cita);
            messagingTemplate.convertAndSend("/topic/citas", "Cita #" + id + " actualizada a: " + nuevoEstado);
            return ResponseEntity.ok(mapearCitaParaFront(actualizada));
        }).orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> mapearCitaParaFront(Cita c) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", c.getId());
        map.put("nombre", c.getCliente().getNombre());
        map.put("telefono", c.getCliente().getTelefono() != null ? c.getCliente().getTelefono() : "");
        map.put("correo", c.getCliente().getEmail());
        map.put("fecha", c.getFechaHora().toLocalDate().toString());
        map.put("hora", c.getFechaHora().toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm")));
        map.put("servicios", List.of("Tratamiento Facial"));
        map.put("total", 450);
        map.put("estado", c.getEstado());
        return map;
    }
}