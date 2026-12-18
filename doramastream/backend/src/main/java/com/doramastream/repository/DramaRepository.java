package com.doramastream.repository;

import com.doramastream.model.Drama;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DramaRepository extends JpaRepository<Drama, Long> {

    @Query("""
            select distinct d from Drama d left join d.genres g
            where (:q = '' or lower(d.title) like lower(concat('%', :q, '%')))
              and (:genre = '' or g.name = :genre)
              and (:country = '' or d.country = :country)
              and (:year = 0 or d.releaseYear = :year)
              and (:status = '' or d.status = :status)
            order by d.averageRating desc, d.id desc
            """)
    List<Drama> search(@Param("q") String q, @Param("genre") String genre, @Param("country") String country,
                       @Param("year") int year, @Param("status") String status);

    List<Drama> findTop6ByOrderByAverageRatingDescIdDesc();
    List<Drama> findTop6ByOrderByReleaseYearDescIdDesc();
    List<Drama> findTop6ByIdNotOrderByAverageRatingDesc(Long id);

    @Query("select distinct d.country from Drama d where d.country is not null order by d.country")
    List<String> countries();

    @Query("select distinct d.releaseYear from Drama d order by d.releaseYear desc")
    List<Integer> years();
}
