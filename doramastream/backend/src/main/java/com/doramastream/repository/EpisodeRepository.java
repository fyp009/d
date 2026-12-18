package com.doramastream.repository;

import com.doramastream.model.Drama;
import com.doramastream.model.Episode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EpisodeRepository extends JpaRepository<Episode, Long> {
    List<Episode> findByDramaOrderByEpisodeNumber(Drama drama);
}
