package com.jalios.jcmsplugin.rainbow.model;

import com.jalios.jcms.Member;

public class RainbowUser {
    private String id;
    private String displayName;
    private String email;
    private String presence;
    private String token;

    public RainbowUser(Member member, String token) {
        this.id = member.getId();
        this.displayName = member.getFullName();
        this.email = member.getEmail();
        this.token = token;
        // Add presence if available, can be managed through additional data in the Member object or a separate API call
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPresence() {
        return presence;
    }

    public void setPresence(String presence) {
        this.presence = presence;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}

