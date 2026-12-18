package com.doramastream.repository;

import com.doramastream.model.Drama;
import com.doramastream.model.Review;
import com.doramastream.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByDramaOrderByCreatedAtDesc(Drama drama);
    List<Review> findTop20ByOrderByCreatedAtDesc();
    Optional<Review> findByUserAndDrama(User user, Drama drama);

    @Query("select avg(r.rating) from Review r where r.drama = :drama")
    Double averageRating(@Param("drama") Drama drama);
}
