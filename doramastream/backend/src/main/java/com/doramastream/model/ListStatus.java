package com.doramastream.model;

public enum ListStatus {
    WATCHING("Watching"), PLAN_TO_WATCH("Plan to Watch"), COMPLETED("Completed"), FAVORITES("Favorites");

    private final String label;
    ListStatus(String label) { this.label = label; }
    public String getLabel() { return label; }
}
