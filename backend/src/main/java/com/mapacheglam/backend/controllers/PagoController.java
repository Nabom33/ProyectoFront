package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Pago;
import com.mapacheglam.backend.repositories.PagoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/pagos")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:4200}")
public class PagoController {
    @Autowired
    private PagoRepository pagoRepository;

    @GetMapping
    public List<Pago> listarPagos() {
        return pagoRepository.findAll();
    }

    @PostMapping
    public Pago registrarPago(@RequestBody Pago pago) {
        return pagoRepository.save(pago);
    }
}