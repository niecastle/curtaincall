package com.curtaincall.backend.service;

import com.curtaincall.backend.domain.*;
import com.curtaincall.backend.dto.CastActorDTO;
import com.curtaincall.backend.dto.CastRoleDTO;
import com.curtaincall.backend.dto.ShowtimeCastDTO;
import com.curtaincall.backend.dto.ShowtimeDTO;
import com.curtaincall.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.curtaincall.backend.domain.ShowtimePattern;
import com.curtaincall.backend.dto.ShowtimePatternDTO;
import com.curtaincall.backend.repository.ShowtimePatternRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ShowtimeServiceImpl implements ShowtimeService {

    private final PerformanceRepository performanceRepository;
    private final ShowtimeRepository showtimeRepository;
    private final CastRoleRepository castRoleRepository;
    private final CastActorRepository castActorRepository;
    private final ShowtimeCastRepository showtimeCastRepository;
    private final ShowtimePatternRepository showtimePatternRepository;


    private Performance findPerformance(String slug) {
        return performanceRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "공연이 없어"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ShowtimeDTO> getBySlug(String slug) {
        Performance performance = findPerformance(slug);
        return showtimeRepository.findByPerformanceOrderByShowDateAscShowTimeAsc(performance).stream()
                .map(s -> new ShowtimeDTO(s.getId(), s.getShowDate(), s.getShowTime(), s.getStatus()))
                .toList();
    }

    @Override
    public ShowtimeDTO create(String slug, ShowtimeDTO dto) {
        Performance performance = findPerformance(slug);
        Showtime showtime = showtimeRepository.save(Showtime.builder()
                .performance(performance)
                .showDate(dto.getShowDate())
                .showTime(dto.getShowTime())
                .status("ON_SALE")
                .build());
        return new ShowtimeDTO(showtime.getId(), showtime.getShowDate(), showtime.getShowTime(), showtime.getStatus());
    }

    @Override
    public void delete(Long id) {
        Showtime showtime = showtimeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회차가 없어"));
        showtimeCastRepository.deleteByShowtime(showtime);
        showtimeCastRepository.flush();
        showtimeRepository.delete(showtime);
    }

    @Override
    public void updateStatus(Long id, String status) {
        Showtime showtime = showtimeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회차가 없어"));
        showtime.changeStatus(status);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CastRoleDTO> getRoles(String slug) {
        Performance performance = findPerformance(slug);
        return castRoleRepository.findByPerformanceOrderBySortOrderAsc(performance).stream()
                .map(r -> new CastRoleDTO(r.getId(), r.getRoleName(), r.getSortOrder()))
                .toList();
    }

    @Override
    public void saveRoles(String slug, List<CastRoleDTO> dtos) {
        Performance performance = findPerformance(slug);
        dtos.forEach(d -> {
            if (d.getId() != null) {
                CastRole role = castRoleRepository.findById(d.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "배역이 없어"));
                role.changeRoleName(d.getRoleName());
                role.changeSortOrder(d.getSortOrder());
            } else {
                castRoleRepository.save(CastRole.builder()
                        .performance(performance)
                        .roleName(d.getRoleName())
                        .sortOrder(d.getSortOrder())
                        .build());
            }
        });
    }

    @Override
    public void deleteRole(Long roleId) {
        CastRole role = castRoleRepository.findById(roleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "배역이 없어"));
        showtimeCastRepository.deleteByRoleName(role.getRoleName());
        castActorRepository.deleteByCastRole(role);
        castActorRepository.flush();
        castRoleRepository.delete(role);
    }

    @Override
    public CastRoleDTO createRole(String slug, CastRoleDTO dto) {
        Performance performance = findPerformance(slug);
        CastRole role = castRoleRepository.save(CastRole.builder()
                .performance(performance)
                .roleName(dto.getRoleName())
                .sortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0)
                .build());
        return new CastRoleDTO(role.getId(), role.getRoleName(), role.getSortOrder());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CastActorDTO> getActors(Long roleId) {
        CastRole role = castRoleRepository.findById(roleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "배역이 없어"));
        return castActorRepository.findByCastRole(role).stream()
                .map(a -> new CastActorDTO(a.getId(), role.getId(), a.getActorName()))
                .toList();
    }

    @Override
    public void saveActors(Long roleId, List<CastActorDTO> dtos) {
        CastRole role = castRoleRepository.findById(roleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "배역이 없어"));
        castActorRepository.deleteByCastRole(role);
        castActorRepository.flush();
        dtos.forEach(d -> castActorRepository.save(CastActor.builder()
                .castRole(role)
                .actorName(d.getActorName())
                .build()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ShowtimeCastDTO> getCasts(Long showtimeId) {
        Showtime showtime = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회차가 없어"));
        return showtimeCastRepository.findByShowtime(showtime).stream()
                .map(c -> new ShowtimeCastDTO(c.getId(), c.getRoleName(), c.getActorName()))
                .toList();
    }

    @Override
    public void saveCasts(Long showtimeId, List<ShowtimeCastDTO> dtos) {
        Showtime showtime = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "회차가 없어"));
        showtimeCastRepository.deleteByShowtime(showtime);
        showtimeCastRepository.flush();
        dtos.forEach(d -> showtimeCastRepository.save(ShowtimeCast.builder()
                .showtime(showtime)
                .roleName(d.getRoleName())
                .actorName(d.getActorName())
                .build()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ShowtimePatternDTO> getPattern(String slug) {
        Performance performance = findPerformance(slug);
        return showtimePatternRepository.findByPerformanceOrderByDayOfWeekAsc(performance).stream()
                .map(p -> new ShowtimePatternDTO(p.getDayOfWeek(), p.getClosed(), p.getTimes()))
                .toList();
    }

    @Override
    public void savePattern(String slug, List<ShowtimePatternDTO> dtos) {
        Performance performance = findPerformance(slug);
        showtimePatternRepository.deleteByPerformance(performance);
        showtimePatternRepository.flush();
        dtos.forEach(d -> showtimePatternRepository.save(ShowtimePattern.builder()
                .performance(performance)
                .dayOfWeek(d.getDayOfWeek())
                .closed(d.getClosed())
                .times(d.getTimes())
                .build()));
    }

    @Override
    public void deleteAll(String slug) {
        Performance performance = findPerformance(slug);
        List<Showtime> showtimes = showtimeRepository.findByPerformanceOrderByShowDateAscShowTimeAsc(performance);
        for (Showtime showtime : showtimes) {
            showtimeCastRepository.deleteByShowtime(showtime);
        }
        showtimeCastRepository.flush();
        showtimeRepository.deleteAll(showtimes);
    }
}
