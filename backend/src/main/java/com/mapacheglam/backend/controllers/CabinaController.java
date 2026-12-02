package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Cabina;
import com.mapacheglam.backend.repositories.CabinaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/cabinas")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:4200}")
public class CabinaController {
    @Autowired
    private CabinaRepository cabinaRepository;

    @GetMapping
    public List<Cabina> listarCabinas() {
        return cabinaRepository.findAll();
    }

    @PostMapping
    public Cabina crearCabina(@RequestBody Cabina cabina) {
        return cabinaRepository.save(cabina);
    }
}