package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Cliente;
import com.mapacheglam.backend.repositories.ClienteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:4200}")
public class ClienteController {

    @Autowired
    private ClienteRepository clienteRepository;

    @GetMapping
    public List<Cliente> listarClientes() {
        return clienteRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> registrarCliente(@RequestBody Cliente cliente) {
        boolean existe = clienteRepository.findAll().stream()
                .anyMatch(c -> c.getEmail() != null && c.getEmail().equalsIgnoreCase(cliente.getEmail()));

        if (existe) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensaje", "Ese correo ya tiene una cuenta. ¡Inicia sesión!"));
        }

        Cliente guardado = clienteRepository.save(cliente);
        return ResponseEntity.ok(guardado);
    }

    @PostMapping("/login")
    public ResponseEntity<?> iniciarSesion(@RequestBody Map<String, String> credenciales) {
        String email = credenciales.getOrDefault("email", "").trim();
        String password = credenciales.getOrDefault("password", "");

        return clienteRepository.findAll().stream()
                .filter(c -> c.getEmail() != null && c.getEmail().equalsIgnoreCase(email)
                        && c.getPassword() != null && c.getPassword().equals(password))
                .findFirst()
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("mensaje", "Correo o contraseña incorrectos")));
    }

    @PutMapping("/{id}/tipo-piel")
    public ResponseEntity<?> actualizarTipoPiel(
            @PathVariable Long id,
            @RequestBody Map<String, String> cambios) {
        String tipoPiel = cambios.getOrDefault("tipoPiel", "").trim();
        if (!List.of("Normal", "Seca", "Grasa", "Mixta", "Sensible").contains(tipoPiel)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("mensaje", "El tipo de piel seleccionado no es válido."));
        }

        return clienteRepository.findById(id)
                .<ResponseEntity<?>>map(cliente -> {
                    cliente.setTipoPiel(tipoPiel);
                    clienteRepository.save(cliente);
                    return ResponseEntity.ok(Map.of("tipoPiel", tipoPiel));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}