package com.doramastream.controller;

import com.doramastream.dto.Dtos;
import com.doramastream.dto.Dtos.*;
import com.doramastream.service.DramaService;
import com.doramastream.service.ReviewService;
import com.doramastream.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** All /api/admin/** routes require ROLE_ADMIN (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final DramaService dramas;
    private final ReviewService reviews;
    private final UserService users;

    @GetMapping("/stats")
    public Map<String, Long> stats() {
        Map<String, Long> m = new LinkedHashMap<>();
        m.put("dramas", dramas.countDramas());
        m.put("episodes", dramas.countEpisodes());
        m.put("reviews", reviews.count());
        m.put("users", users.count());
        return m;
    }

    @PostMapping("/dramas")
    public DramaDto create(@Valid @RequestBody DramaRequest r) { return save(null, r); }

    @PutMapping("/dramas/{id}")
    public DramaDto update(@PathVariable Long id, @Valid @RequestBody DramaRequest r) { return save(id, r); }

    @DeleteMapping("/dramas/{id}")
    public void delete(@PathVariable Long id) { dramas.delete(id); }

    private DramaDto save(Long id, DramaRequest r) {
        return Dtos.drama(dramas.save(id, r.title(), r.type() == null || r.type().isBlank() ? "Drama" : r.type(),
                r.synopsis(), r.country(), r.releaseYear(), r.status(), r.coverImage(), r.castMembers(),
                r.totalEpisodes(), r.genreIds()));
    }

    @PostMapping("/genres")
    public List<GenreDto> addGenre(@Valid @RequestBody GenreRequest r) {
        dramas.addGenre(r.name());
        return dramas.genres().stream().map(g -> new GenreDto(g.getId(), g.getName())).toList();
    }

    @DeleteMapping("/genres/{id}")
    public void deleteGenre(@PathVariable Long id) { dramas.deleteGenre(id); }

    @PostMapping("/dramas/{id}/episodes")
    public List<EpisodeDto> addEpisode(@PathVariable Long id, @Valid @RequestBody EpisodeRequest r) {
        dramas.addEpisode(id, r.episodeNumber(), r.title(), r.description(), r.videoUrl());
        return dramas.episodes(dramas.get(id)).stream().map(Dtos::episode).toList();
    }

    @PutMapping("/episodes/{id}")
    public List<EpisodeDto> updateEpisode(@PathVariable Long id, @Valid @RequestBody EpisodeRequest r) {
        var drama = dramas.updateEpisode(id, r.episodeNumber(), r.title(), r.description(), r.videoUrl());
        return dramas.episodes(drama).stream().map(Dtos::episode).toList();
    }

    @DeleteMapping("/episodes/{id}")
    public void deleteEpisode(@PathVariable Long id) { dramas.deleteEpisode(id); }

    @GetMapping("/reviews")
    public List<ReviewDto> reviews() { return reviews.latest().stream().map(Dtos::review).toList(); }

    @DeleteMapping("/reviews/{id}")
    public void deleteReview(@PathVariable Long id) { reviews.delete(id); }
}
