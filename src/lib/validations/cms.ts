import { z } from "zod";

const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Must be a valid 6-digit hex color");

const mediaUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (v) =>
      v === "" ||
      v.startsWith("/") ||
      v.startsWith("https://") ||
      v.startsWith("http://"),
    "Must be a valid URL or local /media path"
  );

export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  company: z.string().trim().min(1, "Company is required").max(160),
  email: z.string().trim().email("Valid email is required").max(255),
  phone: z
    .string()
    .trim()
    .min(6, "Phone number is required")
    .max(40, "Phone number is too long")
    .regex(/^[+\d\s().-]+$/, "Please enter a valid phone number"),
  message: z.string().trim().min(2, "Message is required").max(4000),
});

export const siteSettingsSchema = z.object({
  site_name: z.string().trim().min(1).max(120),
  brand_mark: z.string().trim().min(1).max(32),
  role_line_1: z.string().trim().min(1).max(120),
  role_line_2: z.string().trim().min(1).max(120),
  copyright_text: z.string().trim().min(1).max(64),
  contact_email: z.string().trim().email().max(255),
  contact_phone: z.string().trim().min(1).max(64),
  footer_wordmark: z.string().trim().min(1).max(120),
  logo_url: mediaUrlSchema.nullable().optional(),
  mobile_logo_url: mediaUrlSchema.nullable().optional(),
  favicon_url: mediaUrlSchema.nullable().optional(),
  color_canvas_dark: hexColorSchema,
  color_surface_charcoal: hexColorSchema,
  color_surface_light: hexColorSchema,
  color_accent_lime: hexColorSchema,
  color_border_muted: hexColorSchema,
  display_font: z.enum(["Antonio", "IBM Plex Sans", "Instrument Sans"]),
  body_font: z.enum(["IBM Plex Sans", "Instrument Sans", "Inter"]),
  animations_enabled: z.boolean(),
  animation_preset: z.enum(["standard", "subtle", "none"]),
  marquee_speed_seconds: z.coerce.number().int().min(10).max(60),
  hero_reveal_duration_ms: z.coerce.number().int().min(200).max(2000),
});

export const navigationItemSchema = z.object({
  id: z.number().int().positive().optional(),
  label: z.string().trim().min(1).max(80),
  href: z.string().trim().min(1).max(255),
  location: z.enum(["header", "footer", "mobile_drawer"]),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
  open_in_new_tab: z.boolean().default(false),
});

export const socialLinkSchema = z.object({
  id: z.number().int().positive().optional(),
  platform: z.string().trim().min(1).max(64),
  label: z.string().trim().min(1).max(80),
  url: z.string().trim().url().max(500),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const pageSectionSchema = z.object({
  id: z.number().int().positive(),
  eyebrow: z.string().trim().max(120).nullable().optional(),
  heading: z.string().trim().max(2000).nullable().optional(),
  subheading: z.string().trim().max(2000).nullable().optional(),
  body: z.string().trim().max(10000).nullable().optional(),
  cta_label: z.string().trim().max(120).nullable().optional(),
  cta_href: z.string().trim().max(500).nullable().optional(),
  media_url: mediaUrlSchema.nullable().optional(),
  mobile_media_url: mediaUrlSchema.nullable().optional(),
  secondary_media_url: mediaUrlSchema.nullable().optional(),
  meta_json: z.record(z.string(), z.unknown()).nullable().optional(),
  sort_order: z.coerce.number().int().default(0),
  is_enabled: z.boolean().default(true),
});

export const clientLogoSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1).max(120),
  logo_url: mediaUrlSchema.default(""),
  mobile_logo_url: mediaUrlSchema.nullable().optional(),
  alt_text: z.string().trim().max(255).default(""),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const projectMediaItemSchema = z.object({
  id: z.number().int().positive().optional(),
  media_url: mediaUrlSchema.default(""),
  mobile_media_url: mediaUrlSchema.nullable().optional(),
  caption: z.string().trim().max(255).nullable().optional(),
  section_title: z.string().trim().max(160).nullable().optional(),
  section_body: z.string().trim().max(3000).nullable().optional(),
  sort_order: z.coerce.number().int().default(0),
});

export const projectSchema = z.object({
  id: z.number().int().positive().optional(),
  title: z.string().trim().min(1).max(160),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens"),
  subtitle: z.string().trim().min(1).max(1000),
  description: z.string().trim().min(1).max(5000),
  year: z.string().trim().min(2).max(16),
  thumbnail_url: mediaUrlSchema.default(""),
  mobile_thumbnail_url: mediaUrlSchema.nullable().optional(),
  hero_image_url: mediaUrlSchema.nullable().optional(),
  mobile_hero_image_url: mediaUrlSchema.nullable().optional(),
  deliverables: z.array(z.string().trim().min(1)).default([]),
  categories: z.array(z.string().trim().min(1)).default([]),
  media: z.array(projectMediaItemSchema).optional(),
  timeline_text: z.string().trim().max(120).nullable().optional(),
  external_cta_label: z.string().trim().max(120).nullable().optional(),
  external_cta_url: z.string().trim().max(500).nullable().optional(),
  client_quote: z.string().trim().max(2000).nullable().optional(),
  client_quote_author: z.string().trim().max(160).nullable().optional(),
  is_featured: z.boolean().default(true),
  is_published: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(0),
});

export const serviceSchema = z.object({
  id: z.number().int().positive().optional(),
  sequence_number: z.string().trim().min(1).max(16),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(3000),
  price_amount: z.string().trim().min(1).max(64),
  price_label: z.string().trim().min(1).max(64).default("STARTING FROM"),
  image_url: mediaUrlSchema.default(""),
  mobile_image_url: mediaUrlSchema.nullable().optional(),
  features: z.array(z.string().trim().min(1)).default([]),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const processStepSchema = z.object({
  id: z.number().int().positive().optional(),
  step_number: z.string().trim().min(1).max(16),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(2000),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  id: z.number().int().positive().optional(),
  headline: z.string().trim().min(1).max(255),
  quote: z.string().trim().min(1).max(3000),
  client_name: z.string().trim().min(1).max(120),
  designation: z.string().trim().min(1).max(160),
  avatar_url: mediaUrlSchema.nullable().optional(),
  mobile_avatar_url: mediaUrlSchema.nullable().optional(),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const blogPostSchema = z.object({
  id: z.number().int().positive().optional(),
  title: z.string().trim().min(1).max(255),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(180)
    .regex(/^[a-z0-9-]+$/),
  excerpt: z.string().trim().min(1).max(1000),
  content_markdown: z.string().trim().min(1),
  cover_image_url: mediaUrlSchema.nullable().optional(),
  mobile_cover_image_url: mediaUrlSchema.nullable().optional(),
  author_name: z.string().trim().min(1).max(120).default("TOMMY JACOBSON"),
  author_role: z.string().trim().min(1).max(120).default("CREATIVE DIRECTOR"),
  tags: z.array(z.string().trim().min(1)).default([]),
  published_at: z.string().trim().nullable().optional(),
  is_published: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(0),
});

export const faqSchema = z.object({
  id: z.number().int().positive().optional(),
  question: z.string().trim().min(1).max(255),
  answer: z.string().trim().min(1).max(3000),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const aboutStatSchema = z.object({
  id: z.number().int().positive().optional(),
  metric_value: z.string().trim().min(1).max(32),
  metric_label: z.string().trim().min(1).max(120),
  sort_order: z.coerce.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const seoSchema = z.object({
  id: z.number().int().positive().optional(),
  route_path: z.string().trim().min(1).max(180),
  meta_title: z.string().trim().min(1).max(160),
  meta_description: z.string().trim().min(1).max(320),
  canonical_url: z.string().trim().max(500).nullable().optional(),
  og_image_url: z.string().trim().max(1000).nullable().optional(),
  robots_directive: z.string().trim().min(1).max(80).default("index, follow"),
});
