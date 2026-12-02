package com.mapacheglam.backend.controllers;

import com.mapacheglam.backend.models.Facial;
import com.mapacheglam.backend.repositories.FacialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/faciales")
@CrossOrigin(origins = "${app.cors.allowed-origin:http://localhost:4200}")
public class FacialController {
    @Autowired
    private FacialRepository facialRepository;

    @GetMapping
    public List<Facial> listarFaciales() {
        return facialRepository.findAll();
    }

    @PostMapping
    public Facial crearFacial(@RequestBody Facial facial) {
        return facialRepository.save(facial);
    }
}