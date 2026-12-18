package com.doramastream.dto;

import com.doramastream.model.*;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

/** Request and response objects of the REST API (the entities are never sent to the client directly). */
public final class Dtos {
    private Dtos() {}

    // ----- auth -----
    public record UserDto(Long id, String username, String email, String role) {}
    public record AuthResponse(String token, UserDto user) {}
    public record LoginRequest(
            @NotBlank(message = "Enter your username or email") String username,
            @NotBlank(message = "Enter your password") String password) {}
    public record RegisterRequest(
            @NotBlank(message = "Choose a username") @Size(min = 3, max = 30, message = "Use 3 to 30 characters") String username,
            @NotBlank(message = "Enter your email address") @Email(message = "Enter a valid email address") String email,
            @NotBlank(message = "Choose a password") @Size(min = 6, message = "Use at least 6 characters") String password) {}

    // ----- catalogue -----
    public record GenreDto(Long id, String name) {}
    public record DramaDto(Long id, String title, String type, String synopsis, String country, int releaseYear,
                           String status, String coverImage, String castMembers, int totalEpisodes,
                           double averageRating, List<GenreDto> genres) {}
    public record EpisodeDto(Long id, int episodeNumber, String title, String description, String videoUrl) {}
    public record ReviewDto(Long id, Long dramaId, String dramaTitle, String username, int rating,
                            String title, String comment, LocalDateTime createdAt) {}
    public record FiltersDto(List<GenreDto> genres, List<String> countries, List<Integer> years, List<String> statuses) {}

    // ----- user state -----
    public record WatchItemDto(DramaDto drama, ListStatus listStatus) {}
    public record MeState(ListStatus listStatus, ReviewDto review) {}
    public record StatusRequest(@NotNull(message = "Choose a list") ListStatus listStatus) {}
    public record ReviewRequest(@Min(value = 1, message = "Rate from 1 to 10") @Max(value = 10, message = "Rate from 1 to 10") int rating,
                                @Size(max = 120, message = "Keep the headline under 120 characters") String title,
                                @Size(max = 2000, message = "Keep the review under 2000 characters") String comment) {}

    // ----- admin -----
    public record DramaRequest(
            @NotBlank(message = "Enter a title") String title,
            String type,
            @Size(max = 2000, message = "Keep the synopsis under 2000 characters") String synopsis,
            @NotBlank(message = "Enter a country") String country,
            @Min(value = 1900, message = "Enter a valid year") @Max(value = 2100, message = "Enter a valid year") int releaseYear,
            @NotBlank(message = "Choose a status") String status,
            String coverImage,
            String castMembers,
            @Min(value = 1, message = "At least 1 episode") int totalEpisodes,
            List<Long> genreIds) {}
    public record EpisodeRequest(
            @Min(value = 1, message = "Enter an episode number") int episodeNumber,
            @NotBlank(message = "Enter a title") String title,
            String description,
            String videoUrl) {}
    public record GenreRequest(@NotBlank(message = "Enter a genre name") String name) {}

    // ----- mapping -----
    public static UserDto user(User u) {
        return new UserDto(u.getId(), u.getUsername(), u.getEmail(), u.getRole().name());
    }

    public static DramaDto drama(Drama d) {
        List<GenreDto> genres = d.getGenres().stream()
                .map(g -> new GenreDto(g.getId(), g.getName()))
                .sorted(Comparator.comparing(GenreDto::name)).toList();
        return new DramaDto(d.getId(), d.getTitle(), d.getType(), d.getSynopsis(), d.getCountry(), d.getReleaseYear(),
                d.getStatus(), d.getCoverImage(), d.getCastMembers(), d.getTotalEpisodes(), d.getAverageRating(), genres);
    }

    public static List<DramaDto> dramas(List<Drama> list) { return list.stream().map(Dtos::drama).toList(); }

    public static EpisodeDto episode(Episode e) {
        return new EpisodeDto(e.getId(), e.getEpisodeNumber(), e.getTitle(), e.getDescription(), e.getVideoUrl());
    }

    public static ReviewDto review(Review r) {
        return new ReviewDto(r.getId(), r.getDrama().getId(), r.getDrama().getTitle(), r.getUser().getUsername(),
                r.getRating(), r.getTitle(), r.getComment(), r.getCreatedAt());
    }
}
