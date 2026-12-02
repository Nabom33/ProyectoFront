package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Cita;
import com.mapacheglam.backend.models.Cliente;
import com.mapacheglam.backend.models.Cosmetologo;
import com.mapacheglam.backend.models.Facial;
import com.mapacheglam.backend.repositories.CitaRepository;
import com.mapacheglam.backend.repositories.ClienteRepository;
import com.mapacheglam.backend.repositories.CosmetologoRepository;
import com.mapacheglam.backend.repositories.FacialRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/citas")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:4200}")
public class CitaController {
    private static final Set<String> ESTADOS_VALIDOS =
            Set.of("Pendiente", "Confirmada", "Completada", "Cancelada");

    private final CitaRepository citaRepository;
    private final ClienteRepository clienteRepository;
    private final CosmetologoRepository cosmetologoRepository;
    private final FacialRepository facialRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public CitaController(
            CitaRepository citaRepository,
            ClienteRepository clienteRepository,
            CosmetologoRepository cosmetologoRepository,
            FacialRepository facialRepository,
            SimpMessagingTemplate messagingTemplate) {
        this.citaRepository = citaRepository;
        this.clienteRepository = clienteRepository;
        this.cosmetologoRepository = cosmetologoRepository;
        this.facialRepository = facialRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<CitaRespuesta> listarCitas() {
        return citaRepository.findAll().stream().map(this::mapearCita).toList();
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> crearCita(@Valid @RequestBody NuevaCita solicitud) {
        LocalDateTime fechaHora = LocalDateTime.of(solicitud.fecha(), solicitud.hora());
        if (!fechaHora.isAfter(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "La fecha y hora deben ser futuras."));
        }

        Cliente cliente = clienteRepository.findAll().stream()
                .filter(c -> c.getEmail() != null && c.getEmail().equalsIgnoreCase(solicitud.correo()))
                .findFirst()
                .orElse(null);
        if (cliente == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("mensaje", "No se encontró una cuenta para el correo de la cita."));
        }

        Cosmetologo cosmetologo = cosmetologoRepository.findById(solicitud.personalId()).orElse(null);
        List<Facial> facialesSeleccionados = facialRepository.findAll().stream()
                .filter(facial -> !Boolean.FALSE.equals(facial.getActivo()))
                .filter(facial -> solicitud.servicioIds().contains(facial.getId()))
                .toList();
        if (cosmetologo == null || cosmetologo.getCabina() == null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensaje", "La cosmetóloga seleccionada no tiene una cabina configurada."));
        }
        if (facialesSeleccionados.size() != solicitud.servicioIds().size()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "Uno o más servicios ya no están disponibles."));
        }

        Cita cita = new Cita();
        cita.setCliente(cliente);
        cita.setCosmetologo(cosmetologo);
        cita.setCabina(cosmetologo.getCabina());
        cita.setFacial(facialesSeleccionados.get(0));
        cita.setFechaHora(fechaHora);
        cita.setEstado("Pendiente");
        cita.setNombreCliente(solicitud.nombre().trim());
        cita.setTelefonoCliente(solicitud.telefono().trim());
        cita.setServicios(facialesSeleccionados.stream().map(Facial::getNombreFacial).toList());
        cita.setTotal(facialesSeleccionados.stream()
                .map(Facial::getPrecio)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        Cita guardada = citaRepository.save(cita);
        messagingTemplate.convertAndSend("/topic/citas", "Nueva cita agendada para " + cliente.getEmail());
        return ResponseEntity.ok(mapearCita(guardada));
    }

    @PutMapping("/{id}/estado")
    @Transactional
    public ResponseEntity<?> cambiarEstado(@PathVariable Long id, @Valid @RequestBody CambioEstado solicitud) {
        if (!ESTADOS_VALIDOS.contains(solicitud.estado())) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "El estado de la cita no es válido."));
        }

        return citaRepository.findById(id)
                .<ResponseEntity<?>>map(cita -> {
                    cita.setEstado(solicitud.estado());
                    Cita actualizada = citaRepository.save(cita);
                    messagingTemplate.convertAndSend(
                            "/topic/citas", "La cita #" + id + " cambió a " + solicitud.estado());
                    return ResponseEntity.ok(mapearCita(actualizada));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private CitaRespuesta mapearCita(Cita cita) {
        LocalDateTime fechaHora = cita.getFechaHora();
        return new CitaRespuesta(
                cita.getId(),
                cita.getNombreCliente() == null ? cita.getCliente().getNombre() : cita.getNombreCliente(),
                cita.getTelefonoCliente() == null
                        ? (cita.getCliente().getTelefono() == null ? "" : cita.getCliente().getTelefono())
                        : cita.getTelefonoCliente(),
                cita.getCliente().getEmail(),
                fechaHora.toLocalDate().toString(),
                fechaHora.toLocalTime().format(DateTimeFormatter.ofPattern("HH:mm")),
                cita.getCosmetologo().getNombre(),
                cita.getServicios() == null ? List.of() : cita.getServicios(),
                cita.getTotal() == null ? BigDecimal.ZERO : cita.getTotal(),
                cita.getEstado());
    }

    public record NuevaCita(
            @NotBlank String nombre,
            @NotBlank String telefono,
            @NotBlank @Email String correo,
            @NotNull LocalDate fecha,
            @NotNull LocalTime hora,
            @NotNull Long personalId,
            @NotEmpty List<@NotNull Long> servicioIds) {
    }

    public record CambioEstado(@NotBlank String estado) {
    }

    public record CitaRespuesta(
            Long id,
            String nombre,
            String telefono,
            String correo,
            String fecha,
            String hora,
            String personal,
            List<String> servicios,
            BigDecimal total,
            String estado) {
    }
}
