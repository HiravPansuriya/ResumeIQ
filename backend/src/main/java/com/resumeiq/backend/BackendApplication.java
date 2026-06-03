package com.resumeiq.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BackendApplication {

	public static void main(String[] args) {
		loadEnv();
		SpringApplication.run(BackendApplication.class, args);
	}

	private static void loadEnv() {
		java.io.File envFile = new java.io.File(".env");
		if (envFile.exists()) {
			try (java.util.Scanner scanner = new java.util.Scanner(envFile)) {
				while (scanner.hasNextLine()) {
					String line = scanner.nextLine().trim();
					if (line.isEmpty() || line.startsWith("#")) continue;
					String[] parts = line.split("=", 2);
					if (parts.length == 2) {
						System.setProperty(parts[0], parts[1]);
					}
				}
			} catch (Exception e) {
				System.err.println("Could not load .env file: " + e.getMessage());
			}
		}
	}

}
