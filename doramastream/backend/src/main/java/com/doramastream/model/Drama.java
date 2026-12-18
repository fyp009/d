package com.doramastream.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Getter @Setter @NoArgsConstructor
public class Drama {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String title;
    /** "Drama" or "Movie" */
    private String type = "Drama";
    @Column(length = 2000)
    private String synopsis;
    private String country;
    private int releaseYear;
    /** Published, Ongoing or Upcoming */
    private String status = "Published";
    private String coverImage;
    @Column(length = 500)
    private String castMembers;
    private int totalEpisodes;
    private double averageRating;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "drama_genre",
            joinColumns = @JoinColumn(name = "drama_id"),
            inverseJoinColumns = @JoinColumn(name = "genre_id"))
    private Set<Genre> genres = new HashSet<>();

    @OneToMany(mappedBy = "drama", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Episode> episodes = new ArrayList<>();
    @OneToMany(mappedBy = "drama", cascade = CascadeType.REMOVE)
    private List<Review> reviews = new ArrayList<>();
    @OneToMany(mappedBy = "drama", cascade = CascadeType.REMOVE)
    private List<WatchlistItem> watchlistItems = new ArrayList<>();
}
