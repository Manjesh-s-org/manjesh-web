export interface SiteSettings {
  id: number;
  site_name: string;
  brand_mark: string;
  role_line_1: string;
  role_line_2: string;
  copyright_text: string;
  contact_email: string;
  contact_phone: string;
  footer_wordmark: string;
  logo_url: string | null;
  mobile_logo_url: string | null;
  favicon_url: string | null;
  color_canvas_dark: string;
  color_surface_charcoal: string;
  color_surface_light: string;
  color_accent_lime: string;
  color_border_muted: string;
  display_font: string;
  body_font: string;
  animations_enabled: boolean;
  animation_preset: "standard" | "subtle" | "none";
  marquee_speed_seconds: number;
  hero_reveal_duration_ms: number;
}

export interface NavigationItem {
  id: number;
  label: string;
  href: string;
  location: "header" | "footer" | "mobile_drawer";
  sort_order: number;
  is_published: boolean;
  open_in_new_tab: boolean;
}

export interface SocialLink {
  id: number;
  platform: string;
  label: string;
  url: string;
  sort_order: number;
  is_published: boolean;
}

export interface PageRecord {
  id: number;
  slug: string;
  title: string;
  theme_mode: "dark" | "light" | "lime";
  is_published: boolean;
}

export interface PageSection {
  id: number;
  page_id: number;
  section_key: string;
  section_type: string;
  eyebrow: string | null;
  heading: string | null;
  subheading: string | null;
  body: string | null;
  cta_label: string | null;
  cta_href: string | null;
  media_url: string | null;
  mobile_media_url: string | null;
  secondary_media_url: string | null;
  meta_json: Record<string, unknown> | null;
  sort_order: number;
  is_enabled: boolean;
}

export interface ClientLogo {
  id: number;
  name: string;
  logo_url: string;
  mobile_logo_url: string | null;
  alt_text: string;
  sort_order: number;
  is_published: boolean;
}

export interface ProjectMedia {
  id: number;
  project_id: number;
  media_url: string;
  mobile_media_url: string | null;
  caption: string | null;
  section_title: string | null;
  section_body: string | null;
  sort_order: number;
}

export interface ProjectItem {
  id: number;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  year: string;
  thumbnail_url: string;
  mobile_thumbnail_url: string | null;
  hero_image_url: string | null;
  mobile_hero_image_url: string | null;
  deliverables: string[];
  timeline_text: string | null;
  external_cta_label: string | null;
  external_cta_url: string | null;
  client_quote: string | null;
  client_quote_author: string | null;
  categories: string[];
  media: ProjectMedia[];
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface ServiceItem {
  id: number;
  sequence_number: string;
  title: string;
  description: string;
  price_amount: string;
  price_label: string;
  image_url: string;
  mobile_image_url: string | null;
  features: string[];
  sort_order: number;
  is_published: boolean;
}

export interface ProcessStep {
  id: number;
  step_number: string;
  title: string;
  description: string;
  sort_order: number;
  is_published: boolean;
}

export interface TestimonialItem {
  id: number;
  headline: string;
  quote: string;
  client_name: string;
  designation: string;
  avatar_url: string | null;
  mobile_avatar_url: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content_markdown: string;
  cover_image_url: string | null;
  mobile_cover_image_url: string | null;
  author_name: string;
  author_role: string;
  tags: string[];
  published_at: string | null;
  is_published: boolean;
  sort_order: number;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  is_published: boolean;
}

export interface AboutStat {
  id: number;
  metric_value: string;
  metric_label: string;
  sort_order: number;
  is_published: boolean;
}

export interface MediaAsset {
  id: number;
  title: string;
  url: string;
  public_id: string | null;
  mime_type: string;
  width: number | null;
  height: number | null;
  bytes: number | null;
  alt_text: string;
  created_at: string;
}

export interface ContactSubmission {
  id: number;
  name: string;
  company: string;
  email: string;
  message: string;
  status: "unread" | "read" | "archived";
  ip_address: string | null;
  created_at: string;
}

export interface SeoMetadata {
  id: number;
  route_path: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string | null;
  og_image_url: string | null;
  robots_directive: string;
}
