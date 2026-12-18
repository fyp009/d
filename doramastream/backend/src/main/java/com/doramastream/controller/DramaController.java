package com.doramastream.controller;

import com.doramastream.dto.Dtos;
import com.doramastream.dto.Dtos.*;
import com.doramastream.model.Drama;
import com.doramastream.model.User;
import com.doramastream.service.DramaService;
import com.doramastream.service.ReviewService;
import com.doramastream.service.UserService;
import com.doramastream.service.WatchlistService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DramaController {

    private final DramaService dramas;
    private final ReviewService reviews;
    private final WatchlistService watchlist;
    private final UserService users;

    /** Search and filters: GET /api/dramas?q=rain&genre=Romance&country=South Korea&year=2025&status=Ongoing */
    @GetMapping("/dramas")
    public List<DramaDto> list(@RequestParam(required = false) String q,
                               @RequestParam(required = false) String genre,
                               @RequestParam(required = false) String country,
                               @RequestParam(required = false) Integer year,
                               @RequestParam(required = false) String status) {
        return Dtos.dramas(dramas.search(q, genre, country, year, status));
    }

    @GetMapping("/dramas/trending")
    public List<DramaDto> trending() { return Dtos.dramas(dramas.trending()); }

    @GetMapping("/dramas/latest")
    public List<DramaDto> latest() { return Dtos.dramas(dramas.latest()); }

    @GetMapping("/dramas/{id}")
    public DramaDto get(@PathVariable Long id) { return Dtos.drama(dramas.get(id)); }

    @GetMapping("/dramas/{id}/episodes")
    public List<EpisodeDto> episodes(@PathVariable Long id) {
        return dramas.episodes(dramas.get(id)).stream().map(Dtos::episode).toList();
    }

    @GetMapping("/dramas/{id}/reviews")
    public List<ReviewDto> reviews(@PathVariable Long id) {
        return reviews.forDrama(dramas.get(id)).stream().map(Dtos::review).toList();
    }

    @GetMapping("/dramas/{id}/similar")
    public List<DramaDto> similar(@PathVariable Long id) { return Dtos.dramas(dramas.similar(dramas.get(id))); }

    @GetMapping("/filters")
    public FiltersDto filters() {
        return new FiltersDto(dramas.genres().stream().map(g -> new GenreDto(g.getId(), g.getName())).toList(),
                dramas.countries(), dramas.years(), List.of("Published", "Ongoing", "Upcoming"));
    }

    /** The current user's list status and review for one title. */
    @GetMapping("/dramas/{id}/me")
    public MeState me(@PathVariable Long id, Principal principal) {
        User u = users.byUsername(principal.getName());
        Drama d = dramas.get(id);
        var status = watchlist.find(u, d).map(i -> i.getListStatus()).orElse(null);
        var review = reviews.mine(u, d).map(Dtos::review).orElse(null);
        return new MeState(status, review);
    }

    @PostMapping("/dramas/{id}/reviews")
    public ReviewDto review(@PathVariable Long id, @Valid @RequestBody ReviewRequest r, Principal principal) {
        User u = users.byUsername(principal.getName());
        reviews.submit(u, id, r.rating(), r.title(), r.comment());
        return Dtos.review(reviews.mine(u, dramas.get(id)).orElseThrow());
    }
}
