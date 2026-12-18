package com.doramastream.repository;

import com.doramastream.model.Drama;
import com.doramastream.model.ListStatus;
import com.doramastream.model.User;
import com.doramastream.model.WatchlistItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WatchlistRepository extends JpaRepository<WatchlistItem, Long> {
    Optional<WatchlistItem> findByUserAndDrama(User user, Drama drama);
    List<WatchlistItem> findByUserAndListStatusOrderByIdDesc(User user, ListStatus status);
    long countByUserAndListStatus(User user, ListStatus status);
}
