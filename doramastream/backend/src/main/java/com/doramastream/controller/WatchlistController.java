package com.doramastream.controller;

import com.doramastream.dto.Dtos;
import com.doramastream.dto.Dtos.*;
import com.doramastream.model.ListStatus;
import com.doramastream.service.UserService;
import com.doramastream.service.WatchlistService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/watchlist")
@RequiredArgsConstructor
public class WatchlistController {

    private final WatchlistService watchlist;
    private final UserService users;

    @GetMapping
    public List<WatchItemDto> items(@RequestParam(defaultValue = "WATCHING") ListStatus list, Principal principal) {
        var u = users.byUsername(principal.getName());
        return watchlist.items(u, list).stream()
                .map(i -> new WatchItemDto(Dtos.drama(i.getDrama()), i.getListStatus())).toList();
    }

    @GetMapping("/counts")
    public Map<ListStatus, Long> counts(Principal principal) {
        return watchlist.counts(users.byUsername(principal.getName()));
    }

    @PutMapping("/{dramaId}")
    public void set(@PathVariable Long dramaId, @Valid @RequestBody StatusRequest r, Principal principal) {
        watchlist.setStatus(users.byUsername(principal.getName()), dramaId, r.listStatus());
    }

    @DeleteMapping("/{dramaId}")
    public void remove(@PathVariable Long dramaId, Principal principal) {
        watchlist.remove(users.byUsername(principal.getName()), dramaId);
    }
}
