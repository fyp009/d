package com.doramastream.service;

import com.doramastream.model.Drama;
import com.doramastream.model.Review;
import com.doramastream.model.User;
import com.doramastream.repository.DramaRepository;
import com.doramastream.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviews;
    private final DramaRepository dramas;
    private final DramaService dramaService;

    /** One review per user per title: a second submission updates the first. */
    @Transactional
    public void submit(User user, Long dramaId, int rating, String title, String comment) {
        Drama d = dramaService.get(dramaId);
        Review r = reviews.findByUserAndDrama(user, d).orElseGet(() -> {
            Review n = new Review();
            n.setUser(user);
            n.setDrama(d);
            return n;
        });
        r.setRating(Math.max(1, Math.min(10, rating)));
        r.setTitle(title);
        r.setComment(comment);
        reviews.save(r);
        recalc(d);
    }

    @Transactional
    public void delete(Long reviewId) {
        reviews.findById(reviewId).ifPresent(r -> {
            Drama d = r.getDrama();
            reviews.delete(r);
            reviews.flush();
            recalc(d);
        });
    }

    private void recalc(Drama d) {
        Double avg = reviews.averageRating(d);
        d.setAverageRating(avg == null ? 0 : Math.round(avg * 10) / 10.0);
        dramas.save(d);
    }

    public List<Review> forDrama(Drama d) { return reviews.findByDramaOrderByCreatedAtDesc(d); }
    public Optional<Review> mine(User u, Drama d) { return reviews.findByUserAndDrama(u, d); }
    public List<Review> latest() { return reviews.findTop20ByOrderByCreatedAtDesc(); }
    public long count() { return reviews.count(); }
}
