-- TiDB Cloud (MySQL 8.0 compatible) Schema for TD_Axis / Tommy Jacobson CMS

CREATE TABLE IF NOT EXISTS admin_users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'editor') NOT NULL DEFAULT 'super_admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_settings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  site_name VARCHAR(120) NOT NULL,
  brand_mark VARCHAR(32) NOT NULL DEFAULT 'TJ',
  role_line_1 VARCHAR(120) NOT NULL,
  role_line_2 VARCHAR(120) NOT NULL,
  copyright_text VARCHAR(64) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(64) NOT NULL,
  footer_wordmark VARCHAR(120) NOT NULL,
  logo_url TEXT NULL,
  mobile_logo_url TEXT NULL,
  favicon_url TEXT NULL,
  color_canvas_dark VARCHAR(20) NOT NULL DEFAULT '#0f0f0f',
  color_surface_charcoal VARCHAR(20) NOT NULL DEFAULT '#2e2e2e',
  color_surface_light VARCHAR(20) NOT NULL DEFAULT '#dbdbd7',
  color_accent_lime VARCHAR(20) NOT NULL DEFAULT '#d4ff00',
  color_border_muted VARCHAR(20) NOT NULL DEFAULT '#5c5c5c',
  display_font VARCHAR(64) NOT NULL DEFAULT 'Antonio',
  body_font VARCHAR(64) NOT NULL DEFAULT 'IBM Plex Sans',
  animations_enabled TINYINT(1) NOT NULL DEFAULT 1,
  animation_preset ENUM('standard', 'subtle', 'none') NOT NULL DEFAULT 'standard',
  marquee_speed_seconds INT UNSIGNED NOT NULL DEFAULT 26,
  hero_reveal_duration_ms INT UNSIGNED NOT NULL DEFAULT 800,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS navigation_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  label VARCHAR(80) NOT NULL,
  href VARCHAR(255) NOT NULL,
  location ENUM('header', 'footer', 'mobile_drawer') NOT NULL DEFAULT 'header',
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  open_in_new_tab TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_nav_loc_order (location, is_published, sort_order)
);

CREATE TABLE IF NOT EXISTS social_links (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  platform VARCHAR(64) NOT NULL,
  label VARCHAR(80) NOT NULL,
  url VARCHAR(500) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_social_order (is_published, sort_order)
);

CREATE TABLE IF NOT EXISTS pages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL,
  theme_mode ENUM('dark', 'light', 'lime') NOT NULL DEFAULT 'dark',
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS page_sections (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  page_id BIGINT UNSIGNED NOT NULL,
  section_key VARCHAR(80) NOT NULL,
  section_type VARCHAR(64) NOT NULL,
  eyebrow VARCHAR(120) NULL,
  heading TEXT NULL,
  subheading TEXT NULL,
  body TEXT NULL,
  cta_label VARCHAR(120) NULL,
  cta_href VARCHAR(500) NULL,
  media_url TEXT NULL,
  mobile_media_url TEXT NULL,
  secondary_media_url TEXT NULL,
  meta_json JSON NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_page_section (page_id, section_key),
  INDEX idx_section_page_order (page_id, is_enabled, sort_order),
  CONSTRAINT fk_section_page FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS client_logos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  logo_url TEXT NOT NULL,
  mobile_logo_url TEXT NULL,
  alt_text VARCHAR(255) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_client_logo_order (is_published, sort_order)
);

CREATE TABLE IF NOT EXISTS project_categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  slug VARCHAR(80) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  year VARCHAR(16) NOT NULL,
  thumbnail_url TEXT NOT NULL,
  mobile_thumbnail_url TEXT NULL,
  hero_image_url TEXT NULL,
  mobile_hero_image_url TEXT NULL,
  deliverables_json JSON NULL,
  timeline_text VARCHAR(120) NULL,
  external_cta_label VARCHAR(120) NULL,
  external_cta_url VARCHAR(500) NULL,
  client_quote TEXT NULL,
  client_quote_author VARCHAR(160) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 1,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_project_pub_order (is_published, is_featured, sort_order)
);

CREATE TABLE IF NOT EXISTS project_category_map (
  project_id BIGINT UNSIGNED NOT NULL,
  category_id BIGINT UNSIGNED NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (project_id, category_id),
  CONSTRAINT fk_pcm_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_pcm_category FOREIGN KEY (category_id) REFERENCES project_categories(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS project_media (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  media_url TEXT NOT NULL,
  mobile_media_url TEXT NULL,
  caption VARCHAR(255) NULL,
  section_title VARCHAR(160) NULL,
  section_body TEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pmedia_order (project_id, sort_order),
  CONSTRAINT fk_pmedia_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS services (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sequence_number VARCHAR(16) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  price_amount VARCHAR(64) NOT NULL,
  price_label VARCHAR(64) NOT NULL DEFAULT 'STARTING FROM',
  image_url TEXT NOT NULL,
  mobile_image_url TEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_service_order (is_published, sort_order)
);

CREATE TABLE IF NOT EXISTS service_features (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  service_id BIGINT UNSIGNED NOT NULL,
  label VARCHAR(120) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_sf_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
  INDEX idx_sf_order (service_id, sort_order)
);

CREATE TABLE IF NOT EXISTS process_steps (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  step_number VARCHAR(16) NOT NULL,
  title VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_process_order (is_published, sort_order)
);

CREATE TABLE IF NOT EXISTS testimonials (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  headline VARCHAR(255) NOT NULL,
  quote TEXT NOT NULL,
  client_name VARCHAR(120) NOT NULL,
  designation VARCHAR(160) NOT NULL,
  avatar_url TEXT NULL,
  mobile_avatar_url TEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_testimonial_order (is_published, sort_order)
);

CREATE TABLE IF NOT EXISTS blog_categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  slug VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  excerpt TEXT NOT NULL,
  content_markdown LONGTEXT NOT NULL,
  cover_image_url TEXT NULL,
  mobile_cover_image_url TEXT NULL,
  author_name VARCHAR(120) NOT NULL DEFAULT 'TOMMY JACOBSON',
  author_role VARCHAR(120) NOT NULL DEFAULT 'CREATIVE DIRECTOR',
  tags_json JSON NULL,
  published_at DATE NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_blog_pub_order (is_published, sort_order)
);

CREATE TABLE IF NOT EXISTS faqs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  question VARCHAR(255) NOT NULL,
  answer TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_faq_order (is_published, sort_order)
);

CREATE TABLE IF NOT EXISTS about_stats (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  metric_value VARCHAR(32) NOT NULL,
  metric_label VARCHAR(120) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  INDEX idx_stat_order (is_published, sort_order)
);

CREATE TABLE IF NOT EXISTS media_assets (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  url TEXT NOT NULL,
  public_id VARCHAR(255) NULL,
  mime_type VARCHAR(80) NOT NULL DEFAULT 'image/jpeg',
  width INT UNSIGNED NULL,
  height INT UNSIGNED NULL,
  bytes INT UNSIGNED NULL,
  alt_text VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contact_submissions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  company VARCHAR(160) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(64) NULL,
  message TEXT NOT NULL,
  status ENUM('unread', 'read', 'archived') NOT NULL DEFAULT 'unread',
  ip_address VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contact_status_created (status, created_at)
);

CREATE TABLE IF NOT EXISTS seo_metadata (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  route_path VARCHAR(180) NOT NULL UNIQUE,
  meta_title VARCHAR(160) NOT NULL,
  meta_description VARCHAR(320) NOT NULL,
  canonical_url VARCHAR(500) NULL,
  og_image_url TEXT NULL,
  robots_directive VARCHAR(80) NOT NULL DEFAULT 'index, follow',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
