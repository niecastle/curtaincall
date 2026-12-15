package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.CastActor;
import com.curtaincall.backend.domain.CastRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CastActorRepository extends JpaRepository<CastActor, Long> {
    List<CastActor> findByCastRole(CastRole castRole);
    void deleteByCastRole(CastRole castRole);
}