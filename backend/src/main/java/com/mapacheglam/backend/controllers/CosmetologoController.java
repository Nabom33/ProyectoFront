package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Cosmetologo;
import com.mapacheglam.backend.repositories.CosmetologoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/cosmetologos")
@CrossOrigin(origins = "http://localhost:4200")
public class CosmetologoController {
    @Autowired
    private CosmetologoRepository cosmetologoRepository;

    @GetMapping
    public List<Cosmetologo> listarCosmetologos() {
        return cosmetologoRepository.findAll();
    }

    @PostMapping
    public Cosmetologo registrarCosmetologo(@RequestBody Cosmetologo cosmetologo) {
        return cosmetologoRepository.save(cosmetologo);
    }
}