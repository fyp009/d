package com.doramastream.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Admin only, because the path is under /api/admin/**. */
@RestController
public class UploadController {

    private static final Set<String> ALLOWED = Set.of("jpg", "jpeg", "png", "webp", "gif", "mp4", "webm");

    @Value("${app.upload.dir}")
    private String dir;

    @PostMapping("/api/admin/uploads")
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        String original = String.valueOf(file.getOriginalFilename());
        String ext = original.substring(original.lastIndexOf('.') + 1).toLowerCase();
        if (file.isEmpty() || !ALLOWED.contains(ext))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Allowed files: jpg, png, webp, gif, mp4, webm");

        Path folder = Path.of(dir).toAbsolutePath();
        Files.createDirectories(folder);
        String name = UUID.randomUUID() + "." + ext;
        file.transferTo(folder.resolve(name));
        return Map.of("url", ServletUriComponentsBuilder.fromCurrentContextPath().path("/uploads/").path(name).toUriString());
    }
}
