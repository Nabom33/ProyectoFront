package com.mapacheglam.backend.repositories;

import com.mapacheglam.backend.models.Cosmetologo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CosmetologoRepository extends JpaRepository<Cosmetologo, Long> {
}