package com.doramastream.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter @Setter @NoArgsConstructor
public class Episode {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false)
    private Drama drama;
    private int episodeNumber;
    private String title;
    @Column(length = 1000)
    private String description;
    @Column(length = 1000)
    private String videoUrl;
}
