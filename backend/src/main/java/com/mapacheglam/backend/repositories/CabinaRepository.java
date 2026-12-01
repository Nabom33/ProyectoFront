package com.mapacheglam.backend.repositories;

import com.mapacheglam.backend.models.Cabina;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CabinaRepository extends JpaRepository<Cabina, Long> {
}