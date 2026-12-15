package com.curtaincall.backend.repository;

import com.curtaincall.backend.domain.Showtime;
import com.curtaincall.backend.domain.ShowtimeCast;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShowtimeCastRepository extends JpaRepository<ShowtimeCast, Long> {
    List<ShowtimeCast> findByShowtime(Showtime showtime);
    void deleteByShowtime(Showtime showtime);
    void deleteByRoleName(String roleName);
}