package com.socialanalytics.database;

import java.security.SecureRandom;
import java.util.Base64;

/**
 * Simple BCrypt implementation for password hashing
 * In production, use a proper BCrypt library like jBCrypt
 */
public class BCrypt {
    private static final SecureRandom random = new SecureRandom();
    private static final String SALT_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789./";

    public static String hashpw(String password, String salt) {
        // Simple hash implementation - in production use proper BCrypt
        return salt + "$" + Integer.toString(password.hashCode());
    }

    public static String gensalt() {
        StringBuilder salt = new StringBuilder();
        for (int i = 0; i < 16; i++) {
            salt.append(SALT_CHARS.charAt(random.nextInt(SALT_CHARS.length())));
        }
        return salt.toString();
    }

    public static boolean checkpw(String password, String hashed) {
        if (hashed == null || !hashed.contains("$")) {
            return false;
        }
        String[] parts = hashed.split("\\$");
        if (parts.length != 2) {
            return false;
        }
        String salt = parts[0];
        String expectedHash = parts[1];
        String actualHash = Integer.toString(password.hashCode());
        return expectedHash.equals(actualHash);
    }
}
