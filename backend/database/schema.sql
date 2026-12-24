-- Grove Enterprise Workspace Studio
-- MySQL Relational Database Schema DDL
-- Character Set: utf8mb4, Collation: utf8mb4_unicode_ci

CREATE DATABASE IF NOT EXISTS `grove` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `grove`;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) NOT NULL,
  `username` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `avatar` TEXT DEFAULT NULL,
  `role` ENUM(
    'Super Admin',
    'Lead Developer',
    'DevOps Engineer',
    'UI/UX Designer',
    'Product Manager',
    'QA Specialist',
    'Frontend Developer',
    'Security Engineer'
  ) NOT NULL DEFAULT 'Frontend Developer',
  `status` ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active',
  `joined_date` DATE NOT NULL,
  `last_active_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_users_username` (`username`),
  UNIQUE KEY `idx_users_email` (`email`),
  KEY `idx_users_role` (`role`),
  KEY `idx_users_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Workspaces Table
CREATE TABLE IF NOT EXISTS `workspaces` (
  `id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `category` VARCHAR(50) NOT NULL,
  `category_color` VARCHAR(255) DEFAULT NULL,
  `icon_color` VARCHAR(255) DEFAULT NULL,
  `owner_id` VARCHAR(36) DEFAULT NULL,
  `plan` ENUM('Starter', 'Pro', 'Enterprise') NOT NULL DEFAULT 'Pro',
  `billing_amount` BIGINT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_workspaces_category` (`category`),
  KEY `idx_workspaces_owner` (`owner_id`),
  CONSTRAINT `fk_workspaces_owner` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- 3. Workspace Members Junction Table
CREATE TABLE IF NOT EXISTS `workspace_members` (
  `id` VARCHAR(36) NOT NULL,
  `workspace_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `role` ENUM('owner', 'lead', 'member') NOT NULL DEFAULT 'member',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_workspace_member_unique` (`workspace_id`, `user_id`),
  CONSTRAINT `fk_workspace_members_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_workspace_members_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tasks Table
CREATE TABLE IF NOT EXISTS `tasks` (
  `id` VARCHAR(36) NOT NULL,
  `workspace_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `cover_image` VARCHAR(500) DEFAULT NULL,
  `status` ENUM('todo', 'in-progress', 'completed') NOT NULL DEFAULT 'todo',
  `priority` ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  `due_date` DATE DEFAULT NULL,
  `due_date_label` VARCHAR(50) DEFAULT NULL,
  `assignee_id` VARCHAR(36) DEFAULT NULL,
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `order_index` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_tasks_workspace_status_order` (`workspace_id`, `status`, `order_index`),
  KEY `idx_tasks_workspace` (`workspace_id`),
  KEY `idx_tasks_status` (`status`),
  KEY `idx_tasks_priority` (`priority`),
  KEY `idx_tasks_assignee` (`assignee_id`),
  CONSTRAINT `fk_tasks_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tasks_assignee` FOREIGN KEY (`assignee_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Task Comments Table
CREATE TABLE IF NOT EXISTS `task_comments` (
  `id` VARCHAR(36) NOT NULL,
  `task_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_task_comments_task` (`task_id`),
  KEY `idx_task_comments_user` (`user_id`),
  CONSTRAINT `fk_task_comments_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_task_comments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Task Attachments Table
CREATE TABLE IF NOT EXISTS `task_attachments` (
  `id` VARCHAR(36) NOT NULL,
  `task_id` VARCHAR(36) NOT NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `file_url` VARCHAR(500) NOT NULL,
  `file_size` BIGINT DEFAULT NULL,
  `file_type` VARCHAR(100) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_task_attachments_task` (`task_id`),
  CONSTRAINT `fk_task_attachments_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Invoices Table
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` VARCHAR(50) NOT NULL,
  `workspace_id` VARCHAR(36) DEFAULT NULL,
  `client` VARCHAR(150) NOT NULL,
  `contact` VARCHAR(150) NOT NULL,
  `service` VARCHAR(255) NOT NULL,
  `amount` BIGINT NOT NULL,
  `issue_date` DATE NOT NULL,
  `due_date` DATE NOT NULL,
  `status` ENUM('pending', 'paid', 'overdue', 'cancelled') NOT NULL DEFAULT 'pending',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_invoices_workspace` (`workspace_id`),
  KEY `idx_invoices_status` (`status`),
  KEY `idx_invoices_issue_date` (`issue_date`),
  KEY `idx_invoices_due_date` (`due_date`),
  KEY `idx_invoices_client` (`client`),
  CONSTRAINT `fk_invoices_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Invoice Items Table
CREATE TABLE IF NOT EXISTS `invoice_items` (
  `id` VARCHAR(36) NOT NULL,
  `invoice_id` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `price` BIGINT NOT NULL,
  `amount` BIGINT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_invoice_items_invoice` (`invoice_id`),
  CONSTRAINT `fk_invoice_items_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Transactions Table
CREATE TABLE IF NOT EXISTS `transactions` (
  `id` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `type` ENUM('income', 'expense') NOT NULL,
  `amount` BIGINT NOT NULL,
  `payment_method` VARCHAR(100) NOT NULL,
  `status` ENUM('settled', 'pending', 'failed') NOT NULL DEFAULT 'settled',
  `transaction_date` DATE NOT NULL,
  `invoice_id` VARCHAR(50) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_transactions_date` (`transaction_date`),
  KEY `idx_transactions_type` (`type`),
  KEY `idx_transactions_category` (`category`),
  KEY `idx_transactions_status` (`status`),
  KEY `idx_transactions_invoice` (`invoice_id`),
  CONSTRAINT `fk_transactions_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Expense Categories Table
CREATE TABLE IF NOT EXISTS `expense_categories` (
  `id` VARCHAR(50) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `amount` BIGINT NOT NULL,
  `share` INT NOT NULL,
  `details` TEXT DEFAULT NULL,
  `color` VARCHAR(50) DEFAULT NULL,
  `icon` VARCHAR(50) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_expense_category_name` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Monthly Cash Flows Table
CREATE TABLE IF NOT EXISTS `monthly_cash_flows` (
  `id` VARCHAR(36) NOT NULL,
  `month` VARCHAR(20) NOT NULL,
  `year` INT NOT NULL DEFAULT 2026,
  `revenue` BIGINT NOT NULL DEFAULT 0,
  `expenses` BIGINT NOT NULL DEFAULT 0,
  `net` BIGINT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_cashflow_year_month` (`year`, `month`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Calendar Events Table
CREATE TABLE IF NOT EXISTS `calendar_events` (
  `id` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `date` DATE NOT NULL,
  `time` VARCHAR(20) NOT NULL,
  `end_time` VARCHAR(20) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `color` VARCHAR(255) DEFAULT NULL,
  `dot_color` VARCHAR(50) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `created_by_id` VARCHAR(36) DEFAULT NULL,
  `google_event_id` VARCHAR(255) DEFAULT NULL,
  `google_calendar_id` VARCHAR(255) DEFAULT NULL,
  `synced_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_calendar_events_date` (`date`),
  KEY `idx_calendar_events_category` (`category`),
  KEY `idx_calendar_events_creator` (`created_by_id`),
  KEY `idx_calendar_events_google_event` (`google_event_id`),
  CONSTRAINT `fk_calendar_events_user` FOREIGN KEY (`created_by_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12b. User Google Calendars Table
CREATE TABLE IF NOT EXISTS `user_google_calendars` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `google_email` VARCHAR(255) NOT NULL,
  `access_token` TEXT NOT NULL,
  `refresh_token` TEXT DEFAULT NULL,
  `token_expiry` BIGINT DEFAULT NULL,
  `calendar_id` VARCHAR(255) NOT NULL DEFAULT 'primary',
  `sync_token` VARCHAR(255) DEFAULT NULL,
  `last_synced_at` DATETIME DEFAULT NULL,
  `sync_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_user_google_calendars_user` (`user_id`),
  KEY `idx_user_google_calendars_email` (`google_email`),
  CONSTRAINT `fk_user_google_calendars_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Email Inquiries Table
CREATE TABLE IF NOT EXISTS `email_inquiries` (
  `id` VARCHAR(50) NOT NULL,
  `sender` VARCHAR(150) NOT NULL,
  `company` VARCHAR(150) DEFAULT NULL,
  `email` VARCHAR(150) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `budget` VARCHAR(100) DEFAULT NULL,
  `source` VARCHAR(50) NOT NULL,
  `origin` VARCHAR(100) DEFAULT NULL,
  `status` ENUM('New Inquiry', 'In Review', 'Contacted', 'Closed', 'Archived') NOT NULL DEFAULT 'New Inquiry',
  `message` TEXT NOT NULL,
  `journey` VARCHAR(255) DEFAULT NULL,
  `inquiry_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_email_inquiries_status` (`status`),
  KEY `idx_email_inquiries_source` (`source`),
  KEY `idx_email_inquiries_date` (`inquiry_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Acquisition Channels Table
CREATE TABLE IF NOT EXISTS `acquisition_channels` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `handle` VARCHAR(100) DEFAULT NULL,
  `visitors` INT NOT NULL DEFAULT 0,
  `share` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `emails_sent` INT NOT NULL DEFAULT 0,
  `trend` VARCHAR(20) DEFAULT NULL,
  `brand_color` VARCHAR(30) DEFAULT NULL,
  `badge` VARCHAR(50) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Top Visited Pages Table
CREATE TABLE IF NOT EXISTS `top_visited_pages` (
  `id` VARCHAR(36) NOT NULL,
  `path` VARCHAR(255) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `views` INT NOT NULL DEFAULT 0,
  `share` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `avg_time` VARCHAR(20) DEFAULT NULL,
  `bounce` VARCHAR(20) DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT NULL,
  `is_conversion_hub` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_top_pages_path` (`path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Domestic City Traffic Table
CREATE TABLE IF NOT EXISTS `domestic_city_traffics` (
  `id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `visitors` INT NOT NULL DEFAULT 0,
  `share` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `emails` INT NOT NULL DEFAULT 0,
  `growth` VARCHAR(20) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_city_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Website Contents Table
CREATE TABLE IF NOT EXISTS `website_contents` (
  `id` VARCHAR(36) NOT NULL,
  `section_key` VARCHAR(50) NOT NULL,
  `field_key` VARCHAR(50) NOT NULL,
  `field_label` VARCHAR(100) NOT NULL,
  `field_type` ENUM('text', 'textarea', 'image_url') NOT NULL DEFAULT 'text',
  `field_value` TEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_website_section_field` (`section_key`, `field_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. SEO Metadata Table (Google SERP, OpenGraph, Canonical, JSON-LD)
CREATE TABLE IF NOT EXISTS `seo_metadata` (
  `id` VARCHAR(36) NOT NULL,
  `page_path` VARCHAR(100) NOT NULL,
  `page_name` VARCHAR(100) NOT NULL,
  `meta_title` VARCHAR(150) NOT NULL,
  `meta_description` VARCHAR(255) NOT NULL,
  `meta_keywords` VARCHAR(255) DEFAULT NULL,
  `canonical_url` VARCHAR(255) DEFAULT NULL,
  `og_title` VARCHAR(150) DEFAULT NULL,
  `og_description` VARCHAR(255) DEFAULT NULL,
  `og_image` VARCHAR(500) DEFAULT NULL,
  `structured_data` JSON DEFAULT NULL,
  `is_indexed` TINYINT(1) NOT NULL DEFAULT 1,
  `change_frequency` ENUM('always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never') NOT NULL DEFAULT 'weekly',
  `priority` DECIMAL(2,1) NOT NULL DEFAULT 0.8,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_seo_page_path` (`page_path`),
  KEY `idx_seo_is_indexed` (`is_indexed`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- 19. Projects Table (Enterprise Portfolio Case Studies)
CREATE TABLE IF NOT EXISTS `projects` (
  `id` VARCHAR(36) NOT NULL,
  `slug` VARCHAR(150) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `industry` VARCHAR(100) DEFAULT NULL,
  `duration` VARCHAR(50) DEFAULT NULL,
  `services` VARCHAR(255) DEFAULT NULL,
  `client` VARCHAR(150) DEFAULT NULL,
  `cover_image` TEXT DEFAULT NULL,
  `gallery_images` JSON DEFAULT NULL,
  `challenge` TEXT DEFAULT NULL,
  `solution` TEXT DEFAULT NULL,
  `process` JSON DEFAULT NULL,
  `features` JSON DEFAULT NULL,
  `results` JSON DEFAULT NULL,
  `tags` JSON DEFAULT NULL,
  `order_index` INT NOT NULL DEFAULT 0,
  `status` ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_projects_slug` (`slug`),
  KEY `idx_projects_category` (`category`),
  KEY `idx_projects_status` (`status`),
  KEY `idx_projects_order` (`order_index`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. Blogs Table (Insights, Perspectives & Engineering Notes)
CREATE TABLE IF NOT EXISTS `blogs` (
  `id` VARCHAR(36) NOT NULL,
  `slug` VARCHAR(255) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `summary` TEXT DEFAULT NULL,
  `category` VARCHAR(100) NOT NULL,
  `read_time` VARCHAR(50) NOT NULL DEFAULT '5 min',
  `author_name` VARCHAR(100) NOT NULL DEFAULT 'Grove Team',
  `author_role` VARCHAR(100) DEFAULT 'Engineering Studio',
  `author_avatar` TEXT DEFAULT NULL,
  `cover_image` TEXT DEFAULT NULL,
  `sections` JSON DEFAULT NULL,
  `translations` JSON DEFAULT NULL,
  `status` ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_blogs_slug` (`slug`),
  KEY `idx_blogs_category` (`category`),
  KEY `idx_blogs_status` (`status`),
  KEY `idx_blogs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. Catalogue Items Table (Service Pricelist Packages & Add-ons)
CREATE TABLE IF NOT EXISTS `catalogue_items` (
  `id` VARCHAR(36) NOT NULL,
  `code` VARCHAR(100) NOT NULL,
  `item_type` ENUM('package', 'addon') NOT NULL DEFAULT 'package',
  `category` VARCHAR(100) NOT NULL DEFAULT 'General',
  `name` VARCHAR(200) NOT NULL,
  `summary` TEXT DEFAULT NULL,
  `price` BIGINT NOT NULL DEFAULT 0,
  `billing_cycle` ENUM('one-time', 'yearly', 'monthly', 'per-unit', 'per-request') NOT NULL DEFAULT 'one-time',
  `duration_label` VARCHAR(80) DEFAULT NULL,
  `duration_days_min` INT DEFAULT NULL,
  `duration_days_max` INT DEFAULT NULL,
  `renewal_price` BIGINT DEFAULT NULL,
  `renewal_label` VARCHAR(160) DEFAULT NULL,
  `deliverables` JSON NOT NULL,
  `keywords` JSON NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_catalogue_items_code` (`code`),
  KEY `idx_catalogue_type_active_sort` (`item_type`, `is_active`, `sort_order`),
  KEY `idx_catalogue_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 22. SDLC Phases Table (8-Phase Delivery Lifecycle per Workspace)
CREATE TABLE IF NOT EXISTS `sdlc_phases` (
  `id` VARCHAR(36) NOT NULL,
  `workspace_id` VARCHAR(36) NOT NULL,
  `phase_number` INT NOT NULL,
  `slug` VARCHAR(80) NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `status` ENUM('not-started', 'in-progress', 'blocked', 'completed') NOT NULL DEFAULT 'not-started',
  `owner_id` VARCHAR(36) DEFAULT NULL,
  `start_date` DATE DEFAULT NULL,
  `target_date` DATE DEFAULT NULL,
  `completed_at` DATETIME DEFAULT NULL,
  `sign_off_by` VARCHAR(120) DEFAULT NULL,
  `sign_off_at` DATETIME DEFAULT NULL,
  `summary_notes` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_sdlc_workspace_phase_num` (`workspace_id`, `phase_number`),
  KEY `idx_sdlc_workspace_status` (`workspace_id`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 23. SDLC Documents Table (Technical, Non-Technical, Non-IT Artifacts)
CREATE TABLE IF NOT EXISTS `sdlc_documents` (
  `id` VARCHAR(36) NOT NULL,
  `workspace_id` VARCHAR(36) NOT NULL,
  `phase_id` VARCHAR(36) NOT NULL,
  `track` ENUM('technical', 'non-technical', 'non-it') NOT NULL DEFAULT 'non-technical',
  `doc_type` ENUM('document', 'checklist', 'link', 'signoff') NOT NULL DEFAULT 'document',
  `title` VARCHAR(200) NOT NULL,
  `content` LONGTEXT DEFAULT NULL,
  `external_url` VARCHAR(500) DEFAULT NULL,
  `status` ENUM('draft', 'in-review', 'approved') NOT NULL DEFAULT 'draft',
  `owner_id` VARCHAR(36) DEFAULT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sdlc_docs_phase_track` (`phase_id`, `track`, `sort_order`),
  KEY `idx_sdlc_docs_workspace_track` (`workspace_id`, `track`),
  KEY `idx_sdlc_docs_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 24. AI Agents Table (Virtual Office AI Employees: Nadia, Aria, Balmond, Bima, Sena, Mike, Ixia)
CREATE TABLE IF NOT EXISTS `ai_agents` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(80) NOT NULL,
  `username` VARCHAR(60) NOT NULL,
  `role_title` VARCHAR(100) NOT NULL,
  `department` VARCHAR(60) NOT NULL DEFAULT 'Marketing',
  `platforms` JSON DEFAULT NULL,
  `system_prompt` TEXT NOT NULL,
  `router_model` VARCHAR(120) NOT NULL DEFAULT 'auto',
  `temperature` FLOAT NOT NULL DEFAULT 0.4,
  `max_tokens` INT NOT NULL DEFAULT 900,
  `allowed_tools` JSON DEFAULT NULL,
  `installed_skills` JSON DEFAULT NULL,
  `autonomy_mode` ENUM('manual', 'reactive', 'scheduled') NOT NULL DEFAULT 'reactive',
  `home_desk_id` VARCHAR(32) NOT NULL DEFAULT 'desk-c1',
  `appearance` JSON DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_ai_agents_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 25. AI Agent Tasks Table (Execution logs, approvals, and chat history)
CREATE TABLE IF NOT EXISTS `ai_agent_tasks` (
  `id` VARCHAR(50) NOT NULL,
  `agent_id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `prompt` TEXT NOT NULL,
  `status` ENUM('queued', 'running', 'waiting_approval', 'completed', 'failed', 'rejected') NOT NULL DEFAULT 'queued',
  `assigned_by_user_id` VARCHAR(36) DEFAULT NULL,
  `assigned_by_name` VARCHAR(120) DEFAULT NULL,
  `result_text` LONGTEXT DEFAULT NULL,
  `tool_logs` JSON DEFAULT NULL,
  `pending_action` JSON DEFAULT NULL,
  `source_meta` JSON DEFAULT NULL,
  `model_used` VARCHAR(120) DEFAULT NULL,
  `token_usage` JSON DEFAULT NULL,
  `error_message` TEXT DEFAULT NULL,
  `started_at` DATETIME DEFAULT NULL,
  `completed_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ai_tasks_agent_status` (`agent_id`, `status`),
  KEY `idx_ai_tasks_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 26. Content Items Table (Content Hub: Nadia Planner -> Mike Copywriter -> Sena Visual / Ixia Video)
CREATE TABLE IF NOT EXISTS `content_items` (
  `id` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `platform` ENUM('instagram', 'threads', 'tiktok') NOT NULL DEFAULT 'instagram',
  `media_format` ENUM('image', 'video', 'text') NOT NULL DEFAULT 'image',
  `aspect_ratio` VARCHAR(16) NOT NULL DEFAULT '1:1',
  `scheduled_date` DATE NOT NULL,
  `scheduled_time` VARCHAR(20) NOT NULL DEFAULT '10:00',
  `hook` TEXT DEFAULT NULL,
  `brief` TEXT NOT NULL,
  `visual_prompt` TEXT DEFAULT NULL,
  `slide_count` INT NOT NULL DEFAULT 1,
  `slide_copy` JSON DEFAULT NULL,
  `status` ENUM('pending_approval', 'copy_queued', 'copywriting', 'queued', 'in_production', 'ready', 'rejected', 'published') NOT NULL DEFAULT 'pending_approval',
  `rejection_reason` TEXT DEFAULT NULL,
  `media_url` VARCHAR(500) DEFAULT NULL,
  `media_type` ENUM('image', 'video', 'none') NOT NULL DEFAULT 'none',
  `caption` TEXT DEFAULT NULL,
  `hashtags` JSON DEFAULT NULL,
  `calendar_event_id` VARCHAR(50) DEFAULT NULL,
  `planned_by_agent_id` VARCHAR(64) DEFAULT 'ai-social-media-manager',
  `copy_by_agent_id` VARCHAR(64) DEFAULT 'ai-copywriter',
  `mike_task_id` VARCHAR(64) DEFAULT NULL,
  `produced_by_agent_id` VARCHAR(64) DEFAULT 'ai-visual-video-producer',
  `sena_task_id` VARCHAR(64) DEFAULT NULL,
  `canva_edit_url` TEXT DEFAULT NULL,
  `approved_by_user_id` VARCHAR(36) DEFAULT NULL,
  `approved_at` DATETIME DEFAULT NULL,
  `produced_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_content_status` (`status`),
  KEY `idx_content_platform` (`platform`),
  KEY `idx_content_scheduled_date` (`scheduled_date`),
  KEY `idx_content_calendar_event` (`calendar_event_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
