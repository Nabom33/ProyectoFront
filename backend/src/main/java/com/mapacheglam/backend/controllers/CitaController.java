package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Cabina;
import com.mapacheglam.backend.models.Cita;
import com.mapacheglam.backend.models.Cliente;
import com.mapacheglam.backend.models.Cosmetologo;
import com.mapacheglam.backend.models.Facial;
import com.mapacheglam.backend.repositories.CabinaRepository;
import com.mapacheglam.backend.repositories.CitaRepository;
import com.mapacheglam.backend.repositories.ClienteRepository;
import com.mapacheglam.backend.repositories.CosmetologoRepository;
import com.mapacheglam.backend.repositories.FacialRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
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
    private final CabinaRepository cabinaRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public CitaController(
            CitaRepository citaRepository,
            ClienteRepository clienteRepository,
            CosmetologoRepository cosmetologoRepository,
            FacialRepository facialRepository,
            CabinaRepository cabinaRepository,
            SimpMessagingTemplate messagingTemplate) {
        this.citaRepository = citaRepository;
        this.clienteRepository = clienteRepository;
        this.cosmetologoRepository = cosmetologoRepository;
        this.facialRepository = facialRepository;
        this.cabinaRepository = cabinaRepository;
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

        Cosmetologo cosmetologo = cosmetologoRepository.findAll().stream().findFirst().orElse(null);
        Cabina cabina = cabinaRepository.findAll().stream().findFirst().orElse(null);
        Facial facial = facialRepository.findAll().stream().findFirst().orElse(null);
        if (cosmetologo == null || cabina == null || facial == null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensaje", "Configura al menos una cosmetóloga, cabina y servicio antes de agendar."));
        }

        Cita cita = new Cita();
        cita.setCliente(cliente);
        cita.setCosmetologo(cosmetologo);
        cita.setCabina(cabina);
        cita.setFacial(facial);
        cita.setFechaHora(fechaHora);
        cita.setEstado("Pendiente");
        cita.setNombreCliente(solicitud.nombre().trim());
        cita.setTelefonoCliente(solicitud.telefono().trim());
        List<String> servicios = solicitud.servicios().stream()
                .map(String::trim)
                .filter(servicio -> !servicio.isEmpty())
                .toList();
        if (servicios.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", "Selecciona al menos un servicio."));
        }
        cita.setServicios(servicios);
        cita.setTotal(solicitud.total());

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
            @NotEmpty List<@NotBlank String> servicios,
            @NotNull @PositiveOrZero BigDecimal total) {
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
            List<String> servicios,
            BigDecimal total,
            String estado) {
    }
}
