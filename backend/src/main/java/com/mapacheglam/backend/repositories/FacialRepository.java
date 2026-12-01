package com.mapacheglam.backend.repositories;

import com.mapacheglam.backend.models.Facial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FacialRepository extends JpaRepository<Facial, Long> {
}