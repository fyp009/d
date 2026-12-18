package com.doramastream.service;

import com.doramastream.model.*;
import com.doramastream.repository.WatchlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class WatchlistService {

    private final WatchlistRepository watchlist;
    private final DramaService dramas;

    @Transactional
    public void setStatus(User user, Long dramaId, ListStatus status) {
        Drama d = dramas.get(dramaId);
        WatchlistItem item = watchlist.findByUserAndDrama(user, d).orElseGet(() -> {
            WatchlistItem n = new WatchlistItem();
            n.setUser(user);
            n.setDrama(d);
            return n;
        });
        item.setListStatus(status);
        watchlist.save(item);
    }

    @Transactional
    public void remove(User user, Long dramaId) {
        watchlist.findByUserAndDrama(user, dramas.get(dramaId)).ifPresent(watchlist::delete);
    }

    public Optional<WatchlistItem> find(User user, Drama drama) { return watchlist.findByUserAndDrama(user, drama); }

    public List<WatchlistItem> items(User user, ListStatus status) {
        return watchlist.findByUserAndListStatusOrderByIdDesc(user, status);
    }

    public Map<ListStatus, Long> counts(User user) {
        Map<ListStatus, Long> map = new LinkedHashMap<>();
        for (ListStatus s : ListStatus.values()) map.put(s, watchlist.countByUserAndListStatus(user, s));
        return map;
    }
}
