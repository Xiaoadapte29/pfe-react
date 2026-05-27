-- Database Schema Definition for Amanah Caregiving Platform

CREATE DATABASE IF NOT EXISTS `amanah_db`;
USE `amanah_db`;

-- 1. Users Table (Core Auth Credentials)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(30) NULL,
  `address` VARCHAR(255) NULL,
  `avatar` VARCHAR(255) NULL,
  `role` ENUM('ADMIN', 'AIDANT', 'FAMILLE', 'BENEFICIAIRE') NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Aidants Table (Caregiver specific bio metrics)
CREATE TABLE IF NOT EXISTS `aidants` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(50) NOT NULL UNIQUE,
  `bio` TEXT NULL,
  `hourly_rate` INT NOT NULL DEFAULT 80,
  `experience_years` INT NOT NULL DEFAULT 0,
  `is_verified` BOOLEAN NOT NULL DEFAULT FALSE,
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  `reviews_count` INT NOT NULL DEFAULT 0,
  `city` VARCHAR(100) NOT NULL DEFAULT 'Casablanca',
  CONSTRAINT `fk_aidant_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Caregiver Availability Slots Table
CREATE TABLE IF NOT EXISTS `availabilities` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `caregiver_id` VARCHAR(50) NOT NULL,
  `available_date` DATE NOT NULL,
  UNIQUE KEY `idx_cg_date` (`caregiver_id`, `available_date`),
  CONSTRAINT `fk_avail_aidant` FOREIGN KEY (`caregiver_id`) REFERENCES `aidants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Documents Table (Credentials upload audits)
CREATE TABLE IF NOT EXISTS `documents` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `caregiver_id` VARCHAR(50) NOT NULL,
  `type` ENUM('DIPLOME', 'CIN', 'PASSEPORT', 'CASIER_JUDICIAIRE') NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `url` VARCHAR(255) NOT NULL,
  `status` ENUM('EN_ATTENTE', 'VALIDE', 'REJETE') NOT NULL DEFAULT 'EN_ATTENTE',
  `uploaded_at` DATE NOT NULL,
  `comment` VARCHAR(255) NULL,
  CONSTRAINT `fk_doc_aidant` FOREIGN KEY (`caregiver_id`) REFERENCES `aidants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Demandes Table (Caregiving Interventions booking requests)
CREATE TABLE IF NOT EXISTS `demandes` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `beneficiary_name` VARCHAR(100) NOT NULL,
  `beneficiary_age` INT NOT NULL,
  `family_name` VARCHAR(100) NOT NULL,
  `caregiver_id` VARCHAR(50) NOT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `hours_per_day` INT NOT NULL,
  `special_needs` TEXT NULL,
  `price_total` DECIMAL(10,2) NOT NULL,
  `status` ENUM('EN_ATTENTE', 'ACCEPTE', 'REFUSE', 'EN_COURS', 'TERMINE') NOT NULL DEFAULT 'EN_ATTENTE',
  `created_at` DATE NOT NULL,
  CONSTRAINT `fk_demande_aidant` FOREIGN KEY (`caregiver_id`) REFERENCES `aidants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Avis Table (Client reviews score ratings)
CREATE TABLE IF NOT EXISTS `avis` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `caregiver_id` VARCHAR(50) NOT NULL,
  `author_name` VARCHAR(100) NOT NULL,
  `author_role` ENUM('FAMILLE', 'BENEFICIAIRE') NOT NULL,
  `rating` INT NOT NULL,
  `comment` TEXT NOT NULL,
  `date` DATE NOT NULL,
  CONSTRAINT `fk_avis_aidant` FOREIGN KEY (`caregiver_id`) REFERENCES `aidants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Notifications Table
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `title` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `type` ENUM('INFO', 'SUCCESS', 'WARNING', 'EMERGENCY') NOT NULL DEFAULT 'INFO',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
  `target_role` ENUM('ADMIN', 'AIDANT', 'FAMILLE', 'BENEFICIAIRE', 'ALL') NOT NULL DEFAULT 'ALL'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
