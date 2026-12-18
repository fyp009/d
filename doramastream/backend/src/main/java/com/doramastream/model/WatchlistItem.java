package com.doramastream.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "drama_id"}))
@Getter @Setter @NoArgsConstructor
public class WatchlistItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false)
    private User user;
    @ManyToOne(optional = false)
    private Drama drama;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ListStatus listStatus = ListStatus.PLAN_TO_WATCH;
}
