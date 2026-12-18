package com.doramastream.service;

import com.doramastream.model.Drama;
import com.doramastream.model.Episode;
import com.doramastream.model.Genre;
import com.doramastream.repository.DramaRepository;
import com.doramastream.repository.EpisodeRepository;
import com.doramastream.repository.GenreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DramaService {

    private final DramaRepository dramas;
    private final GenreRepository genres;
    private final EpisodeRepository episodes;

    public Drama get(Long id) {
        return dramas.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public List<Drama> search(String q, String genre, String country, Integer year, String status) {
        return dramas.search(n(q), n(genre), n(country), year == null ? 0 : year, n(status));
    }

    private static String n(String s) { return s == null ? "" : s.trim(); }

    public List<Drama> all() { return dramas.findAll(); }
    public List<Drama> trending() { return dramas.findTop6ByOrderByAverageRatingDescIdDesc(); }
    public List<Drama> latest() { return dramas.findTop6ByOrderByReleaseYearDescIdDesc(); }
    public List<Drama> similar(Drama d) { return dramas.findTop6ByIdNotOrderByAverageRatingDesc(d.getId()); }
    public List<String> countries() { return dramas.countries(); }
    public List<Integer> years() { return dramas.years(); }
    public List<Genre> genres() { return genres.findAllByOrderByNameAsc(); }
    public List<Episode> episodes(Drama d) { return episodes.findByDramaOrderByEpisodeNumber(d); }
    public long countDramas() { return dramas.count(); }
    public long countEpisodes() { return episodes.count(); }

    @Transactional
    public Drama save(Long id, String title, String type, String synopsis, String country, int year,
                      String status, String cover, String cast, int totalEpisodes, List<Long> genreIds) {
        Drama d = id == null ? new Drama() : get(id);
        d.setTitle(title.trim());
        d.setType(type);
        d.setSynopsis(synopsis);
        d.setCountry(country);
        d.setReleaseYear(year);
        d.setStatus(status);
        d.setCoverImage(cover == null || cover.isBlank() ? null : cover.trim());
        d.setCastMembers(cast);
        d.setTotalEpisodes(totalEpisodes);
        d.setGenres(genreIds == null ? new HashSet<>() : new HashSet<>(genres.findAllById(genreIds)));
        return dramas.save(d);
    }

    @Transactional
    public void delete(Long id) { dramas.deleteById(id); }

    @Transactional
    public void addGenre(String name) {
        if (name == null || name.isBlank()) return;
        if (genres.findByNameIgnoreCase(name.trim()).isEmpty()) genres.save(new Genre(name.trim()));
    }

    @Transactional
    public void deleteGenre(Long id) {
        for (Drama d : dramas.findAll()) d.getGenres().removeIf(g -> g.getId().equals(id));
        genres.deleteById(id);
    }

    @Transactional
    public void addEpisode(Long dramaId, int number, String title, String description, String videoUrl) {
        Episode e = new Episode();
        e.setDrama(get(dramaId));
        e.setEpisodeNumber(number);
        e.setTitle(title);
        e.setDescription(description);
        e.setVideoUrl(videoUrl);
        episodes.save(e);
    }

    @Transactional
    public Drama updateEpisode(Long id, int number, String title, String description, String videoUrl) {
        Episode e = episodes.findById(id).orElseThrow();
        e.setEpisodeNumber(number);
        e.setTitle(title);
        e.setDescription(description);
        e.setVideoUrl(videoUrl);
        return e.getDrama();
    }

    @Transactional
    public void deleteEpisode(Long id) { episodes.deleteById(id); }
}
