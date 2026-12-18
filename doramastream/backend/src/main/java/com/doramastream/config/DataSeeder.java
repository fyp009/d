package com.doramastream.config;

import com.doramastream.model.*;
import com.doramastream.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;

/** Fills an empty database with an admin, a demo user and sample titles. */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository users;
    private final GenreRepository genres;
    private final DramaRepository dramas;
    private final EpisodeRepository episodes;
    private final ReviewRepository reviews;
    private final PasswordEncoder encoder;
    private final Map<String, Genre> g = new HashMap<>();

    @Override
    @Transactional
    public void run(String... args) {
        if (users.count() > 0) return;

        User admin = user("admin", "admin@doramastream.kz", "admin123", Role.ADMIN);
        user("user", "user@doramastream.kz", "user123", Role.USER);
        User hana = user("Hana Kim", "hana@example.com", "user123", Role.USER);
        User daniel = user("Daniel Park", "daniel@example.com", "user123", Role.USER);

        for (String n : new String[]{"Romance", "Drama", "Thriller", "Historical", "Slice of Life", "Fantasy", "Comedy", "Mystery"})
            g.put(n, genres.save(new Genre(n)));

        Drama rain = mk("Under Seoul Rain", "Drama", "South Korea", 2025, "Published", 16, 9.2,
                "Lee Seo-jun, Kim Ha-neul, Park Min-ho, Choi Yu-na",
                "When a reserved architect lends his umbrella to a stranger outside a quiet bookstore, their paths begin to cross in the rain-soaked streets of Seoul. Between missed trains, late-night conversations and the lives they thought they had planned, two strangers discover that love often arrives on its own schedule.",
                "Romance", "Drama", "Slice of Life");
        String[] eps = {"A borrowed umbrella", "The way home", "Almost, again", "Things left unsaid",
                "A little closer", "When the rain stops", "The space between", "A familiar stranger"};
        for (int i = 0; i < eps.length; i++) {
            Episode e = new Episode();
            e.setDrama(rain); e.setEpisodeNumber(i + 1); e.setTitle(eps[i]);
            e.setDescription("Episode " + (i + 1) + " of Under Seoul Rain.");
            episodes.save(e);
        }

        mk("When Spring Finds You", "Drama", "South Korea", 2025, "Ongoing", 16, 9.0, "Han Ji-woo, Seo Da-eun",
                "A florist returns to her hometown just as the cherry blossoms open and meets the boy who left without saying goodbye.", "Romance", "Slice of Life");
        mk("The Moon Remembers", "Drama", "China", 2025, "Published", 24, 8.9, "Lin Yue, Zhao Chen",
                "A court scholar and a wandering swordswoman are bound by a promise made under a full moon three lifetimes ago.", "Historical", "Fantasy", "Romance");
        mk("Midnight in Tokyo", "Drama", "Japan", 2024, "Published", 10, 8.7, "Sato Ren, Mori Aoi",
                "A night-shift translator becomes the only witness to a crime that nobody else remembers.", "Thriller", "Mystery");
        mk("Our Blue Summer", "Drama", "South Korea", 2025, "Published", 12, 9.1, "Yoon Tae-oh, Kang Mi-rae",
                "Three childhood friends spend one last summer on the coast before their lives take them in different directions.", "Slice of Life", "Drama");
        mk("The Last Signal", "Drama", "South Korea", 2025, "Ongoing", 12, 8.8, "Jung Hyun-woo, Bae Soo-ah",
                "A radio engineer picks up a transmission from a station that closed twenty years ago.", "Thriller", "Mystery");
        mk("A Table for Two", "Drama", "Japan", 2025, "Published", 8, 8.8, "Ito Haru, Kimura Nana",
                "Two rival chefs are forced to share a tiny kitchen and discover what they have in common.", "Comedy", "Romance");
        mk("Snowbound Hearts", "Drama", "China", 2025, "Upcoming", 20, 8.6, "Wei Chen, Xu Lan",
                "A blizzard strands a train full of strangers in the mountains for three days.", "Drama", "Romance");
        mk("Beyond the River", "Movie", "Thailand", 2025, "Published", 1, 8.4, "Anan Prasert, Mali Chai",
                "A boatman and a returning daughter cross the river that divides their village.", "Drama", "Slice of Life");
        mk("Letters from Jeju", "Movie", "South Korea", 2025, "Upcoming", 1, 8.1, "Moon Se-yeon",
                "An aspiring writer returns to her grandmother's house and finds a box of unsent letters.", "Drama", "Romance");
        mk("The Paper Lantern", "Movie", "Japan", 2023, "Published", 1, 8.5, "Hayashi Kai, Ogawa Yui",
                "On the night of a lantern festival, a lost boy and an old lamp-maker help each other find their way.", "Fantasy", "Drama");
        mk("Capital Secrets", "Drama", "South Korea", 2024, "Published", 14, 8.3, "Oh Jae-hyun, Lee Soo-min",
                "A junior prosecutor uncovers a quiet scandal inside the most powerful law firm in Seoul.", "Thriller", "Drama");

        review(hana, rain, 9, "The kind of story that stays with you.",
                "Every quiet moment feels intentional. The chemistry, the rain-soaked streets, that soundtrack — I came for the romance and stayed for the beautifully human characters.");
        review(daniel, rain, 10, "A love letter to the little things.",
                "No dramatic shortcuts. Just two people slowly learning to be brave. The cinematography makes Seoul feel like a third character, and episode 6 absolutely broke me.");
    }

    private User user(String name, String email, String pass, Role role) {
        User u = new User();
        u.setUsername(name); u.setEmail(email); u.setPasswordHash(encoder.encode(pass)); u.setRole(role);
        return users.save(u);
    }

    private Drama mk(String title, String type, String country, int year, String status, int eps, double rating,
                     String cast, String synopsis, String... genreNames) {
        Drama d = new Drama();
        d.setTitle(title); d.setType(type); d.setCountry(country); d.setReleaseYear(year); d.setStatus(status);
        d.setTotalEpisodes(eps); d.setAverageRating(rating); d.setCastMembers(cast); d.setSynopsis(synopsis);
        d.setGenres(new HashSet<>());
        for (String n : genreNames) d.getGenres().add(g.get(n));
        return dramas.save(d);
    }

    private void review(User u, Drama d, int rating, String title, String comment) {
        Review r = new Review();
        r.setUser(u); r.setDrama(d); r.setRating(rating); r.setTitle(title); r.setComment(comment);
        reviews.save(r);
    }
}
