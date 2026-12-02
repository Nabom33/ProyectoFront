package com.mapacheglam.backend.config;

import com.mapacheglam.backend.models.Facial;
import com.mapacheglam.backend.repositories.FacialRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Component
public class CatalogoInicial implements CommandLineRunner {
    private final FacialRepository facialRepository;

    public CatalogoInicial(FacialRepository facialRepository) {
        this.facialRepository = facialRepository;
    }

    @Override
    public void run(String... args) {
        List<Facial> existentes = new ArrayList<>(facialRepository.findAll());
        for (Facial facial : existentes) {
            if (facial.getNombreFacial() == null || facial.getNombreFacial().isBlank()
                    || facial.getPrecio() == null || facial.getPrecio().signum() <= 0
                    || facial.getDuracionMinutos() == null || facial.getDuracionMinutos() < 5
                    || facial.getCategoria() == null || facial.getCategoria().isBlank()
                    || facial.getIcono() == null || facial.getIcono().isBlank()) {
                facial.setActivo(false);
            } else if (facial.getActivo() == null) {
                facial.setActivo(true);
            }
        }
        facialRepository.saveAll(existentes);

        List<Facial> catalogoBase = List.of(
                servicio("Limpieza facial profunda", "Extracción, vapor y exfoliación suave para una piel fresca y renovada.", "Limpiezas", 450, 60, "🧼"),
                servicio("Limpieza hidratante", "Ideal para piel seca o sensible: limpia sin resecar.", "Limpiezas", 380, 50, "💧"),
                servicio("Mascarilla de rosas", "Calma, hidrata y deja un brillo natural y suave.", "Mascarillas", 220, 30, "🌸"),
                servicio("Mascarilla de arcilla rosa", "Controla el exceso de grasa y purifica los poros.", "Mascarillas", 240, 30, "🧖‍♀️"),
                servicio("Mascarilla de colágeno", "Efecto firmeza y luminosidad para tu rostro.", "Mascarillas", 300, 35, "✨"),
                servicio("Tratamiento antiacné", "Protocolo calmante para reducir brotes e inflamación.", "Tratamientos", 550, 70, "🌿"),
                servicio("Tratamiento antimanchas", "Aclara y unifica el tono con activos despigmentantes.", "Tratamientos", 600, 75, "🍋"),
                servicio("Hidratación con vitamina C", "Antioxidante que devuelve energía a tu piel.", "Tratamientos", 520, 60, "🍊"),
                servicio("Masaje facial relajante", "Técnicas de drenaje y relajación con rodillo de cuarzo.", "Extras", 250, 30, "💆‍♀️"),
                servicio("Diseño y laminado de cejas", "Cejas definidas y esponjosas por semanas.", "Extras", 350, 45, "🪄")
        );
        List<Facial> faltantes = catalogoBase.stream()
                .filter(base -> existentes.stream().noneMatch(actual ->
                        actual.getNombreFacial() != null
                                && actual.getNombreFacial().trim().toLowerCase(Locale.ROOT)
                                .equals(base.getNombreFacial().toLowerCase(Locale.ROOT))))
                .toList();
        facialRepository.saveAll(faltantes);
    }

    private Facial servicio(String nombre, String descripcion, String categoria, int precio, int duracion, String icono) {
        Facial facial = new Facial();
        facial.setNombreFacial(nombre);
        facial.setDescripcion(descripcion);
        facial.setCategoria(categoria);
        facial.setPrecio(BigDecimal.valueOf(precio));
        facial.setDuracionMinutos(duracion);
        facial.setIcono(icono);
        facial.setActivo(true);
        return facial;
    }
}
