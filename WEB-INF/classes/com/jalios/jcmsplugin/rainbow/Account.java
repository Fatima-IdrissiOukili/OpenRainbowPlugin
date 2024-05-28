package com.jalios.jcmsplugin.rainbow;

import java.util.List;

public class Account {
	 private String token;
	    private UserData userData;

	    // Constructor
	    public Account(String token, UserData userData) {
	        this.token = token;
	        this.userData = userData;
	    }

	    // Getters and setters
	    public String getToken() {
	        return token;
	    }

	    public void setToken(String token) {
	        this.token = token;
	    }

	    public UserData getUserData() {
	        return userData;
	    }

	    public void setUserData(UserData userData) {
	        this.userData = userData;
	    }

	    // Inner class for UserData
	    public static class UserData {
	        private String userId;
	        private String companyId;
	        private String loginEmail;
	        private List<String> roles;

	        // Constructor
	        public UserData(String userId, String companyId, String loginEmail, List<String> roles) {
	            this.userId = userId;
	            this.companyId = companyId;
	            this.loginEmail = loginEmail;
	            this.roles = roles;
	        }

	        // Getters and setters
	        public String getUserId() {
	            return userId;
	        }

	        public void setUserId(String userId) {
	            this.userId = userId;
	        }

	        public String getCompanyId() {
	            return companyId;
	        }

	        public void setCompanyId(String companyId) {
	            this.companyId = companyId;
	        }

	        public String getLoginEmail() {
	            return loginEmail;
	        }

	        public void setLoginEmail(String loginEmail) {
	            this.loginEmail = loginEmail;
	        }

	        public List<String> getRoles() {
	            return roles;
	        }

	        public void setRoles(List<String> roles) {
	            this.roles = roles;
	        }
	    }
}