import { z } from "zod";

const optionalText = (max: number) =>
  z.preprocess(
    (v) => (v === null || v === undefined ? "" : String(v)),
    z.string().trim().max(max)
  );

const optionalHexColor = (fallback: string) =>
  z.preprocess(
    (v) => {
      const s = v === null || v === undefined ? "" : String(v).trim();
      return s === "" ? fallback : s;
    },
    z.string().regex(/^#[0-9a-fA-F]{6}$/, "Must be a valid 6-digit hex color")
  );

const optionalEmailSchema = z.preprocess(
  (v) => (v === null || v === undefined ? "" : String(v).trim()),
  z
    .string()
    .max(255)
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Must be a valid email or left blank"
    )
);

const optionalUrlSchema = z.preprocess(
  (v) => (v === null || v === undefined ? "" : String(v).trim()),
  z
    .string()
    .max(500)
    .refine(
      (v) =>
        v === "" ||
        v.startsWith("/") ||
        v.startsWith("#") ||
        v.startsWith("https://") ||
        v.startsWith("http://") ||
        v.startsWith("mailto:") ||
        v.startsWith("tel:"),
      "Must be a valid URL, /path, or left blank"
    )
);

const mediaUrlSchema = z.preprocess(
  (v) => (v === null || v === undefined ? "" : String(v).trim()),
  z
    .string()
    .max(1000)
    .refine(
      (v) =>
        v === "" ||
        v.startsWith("/") ||
        v.startsWith("https://") ||
        v.startsWith("http://"),
      "Must be a valid URL or local /media path"
    )
);

const optionalSlugSchema = (max: number) =>
  z.preprocess(
    (v) => (v === null || v === undefined ? "" : String(v).trim().toLowerCase()),
    z
      .string()
      .max(max)
      .refine(
        (v) => v === "" || /^[a-z0-9-]+$/.test(v),
        "Slug must contain lowercase letters, numbers, or hyphens"
      )
  );

const optionalInt = (fallback: number, min?: number, max?: number) =>
  z.preprocess((v) => {
    if (v === "" || v === null || v === undefined) return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n) : fallback;
  }, (() => {
    let schema = z.number().int();
    if (min !== undefined) schema = schema.min(min);
    if (max !== undefined) schema = schema.max(max);
    return schema;
  })());

const stringArraySchema = z.preprocess(
  (v) =>
    Array.isArray(v)
      ? v.map((s) => String(s ?? "").trim()).filter(Boolean)
      : [],
  z.array(z.string())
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
  site_name: optionalText(120),
  brand_mark: optionalText(32),
  role_line_1: optionalText(120),
  role_line_2: optionalText(120),
  copyright_text: optionalText(64),
  contact_email: optionalEmailSchema,
  contact_phone: optionalText(64),
  footer_wordmark: optionalText(120),
  logo_url: mediaUrlSchema.nullable().optional(),
  mobile_logo_url: mediaUrlSchema.nullable().optional(),
  favicon_url: mediaUrlSchema.nullable().optional(),
  color_canvas_dark: optionalHexColor("#0f0f0f"),
  color_surface_charcoal: optionalHexColor("#2e2e2e"),
  color_surface_light: optionalHexColor("#dbdbd7"),
  color_accent_lime: optionalHexColor("#d4ff00"),
  color_border_muted: optionalHexColor("#5c5c5c"),
  display_font: z.enum(["Antonio", "IBM Plex Sans", "Instrument Sans"]).default("Antonio"),
  body_font: z.enum(["IBM Plex Sans", "Instrument Sans", "Inter"]).default("IBM Plex Sans"),
  animations_enabled: z.boolean().default(true),
  animation_preset: z.enum(["standard", "subtle", "none"]).default("standard"),
  marquee_speed_seconds: optionalInt(26, 10, 60),
  hero_reveal_duration_ms: optionalInt(800, 200, 2000),
});

export const navigationItemSchema = z.object({
  id: z.number().int().positive().optional(),
  label: optionalText(80),
  href: optionalText(255),
  location: z.enum(["header", "footer", "mobile_drawer"]).default("header"),
  sort_order: optionalInt(0),
  is_published: z.boolean().default(true),
  open_in_new_tab: z.boolean().default(false),
});

export const socialLinkSchema = z.object({
  id: z.number().int().positive().optional(),
  platform: optionalText(64),
  label: optionalText(80),
  url: optionalUrlSchema,
  sort_order: optionalInt(0),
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
  sort_order: optionalInt(0),
  is_enabled: z.boolean().default(true),
});

export const clientLogoSchema = z.object({
  id: z.number().int().positive().optional(),
  name: optionalText(120),
  logo_url: mediaUrlSchema.default(""),
  mobile_logo_url: mediaUrlSchema.nullable().optional(),
  alt_text: optionalText(255),
  sort_order: optionalInt(0),
  is_published: z.boolean().default(true),
});

export const projectMediaItemSchema = z.object({
  id: z.number().int().positive().optional(),
  media_url: mediaUrlSchema.default(""),
  mobile_media_url: mediaUrlSchema.nullable().optional(),
  caption: z.string().trim().max(255).nullable().optional(),
  section_title: z.string().trim().max(160).nullable().optional(),
  section_body: z.string().trim().max(3000).nullable().optional(),
  sort_order: optionalInt(0),
});

export const projectSchema = z.object({
  id: z.number().int().positive().optional(),
  title: optionalText(160),
  slug: optionalSlugSchema(160),
  subtitle: optionalText(1000),
  description: optionalText(5000),
  year: optionalText(16),
  thumbnail_url: mediaUrlSchema.default(""),
  mobile_thumbnail_url: mediaUrlSchema.nullable().optional(),
  hero_image_url: mediaUrlSchema.nullable().optional(),
  mobile_hero_image_url: mediaUrlSchema.nullable().optional(),
  deliverables: stringArraySchema,
  categories: stringArraySchema,
  media: z.array(projectMediaItemSchema).optional(),
  timeline_text: z.string().trim().max(120).nullable().optional(),
  external_cta_label: z.string().trim().max(120).nullable().optional(),
  external_cta_url: z.string().trim().max(500).nullable().optional(),
  client_quote: z.string().trim().max(2000).nullable().optional(),
  client_quote_author: z.string().trim().max(160).nullable().optional(),
  is_featured: z.boolean().default(true),
  is_published: z.boolean().default(true),
  sort_order: optionalInt(0),
});

export const serviceSchema = z.object({
  id: z.number().int().positive().optional(),
  sequence_number: optionalText(16),
  title: optionalText(160),
  description: optionalText(3000),
  price_amount: optionalText(64),
  price_label: optionalText(64),
  image_url: mediaUrlSchema.default(""),
  mobile_image_url: mediaUrlSchema.nullable().optional(),
  features: stringArraySchema,
  sort_order: optionalInt(0),
  is_published: z.boolean().default(true),
});

export const processStepSchema = z.object({
  id: z.number().int().positive().optional(),
  step_number: optionalText(16),
  title: optionalText(120),
  description: optionalText(2000),
  sort_order: optionalInt(0),
  is_published: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  id: z.number().int().positive().optional(),
  headline: optionalText(255),
  quote: optionalText(3000),
  client_name: optionalText(120),
  designation: optionalText(160),
  avatar_url: mediaUrlSchema.nullable().optional(),
  mobile_avatar_url: mediaUrlSchema.nullable().optional(),
  sort_order: optionalInt(0),
  is_published: z.boolean().default(true),
});

export const blogPostSchema = z.object({
  id: z.number().int().positive().optional(),
  title: optionalText(255),
  slug: optionalSlugSchema(180),
  excerpt: optionalText(1000),
  content_markdown: optionalText(100000),
  cover_image_url: mediaUrlSchema.nullable().optional(),
  mobile_cover_image_url: mediaUrlSchema.nullable().optional(),
  author_name: optionalText(120),
  author_role: optionalText(120),
  tags: stringArraySchema,
  published_at: z.string().trim().nullable().optional(),
  is_published: z.boolean().default(true),
  sort_order: optionalInt(0),
});

export const faqSchema = z.object({
  id: z.number().int().positive().optional(),
  question: optionalText(255),
  answer: optionalText(3000),
  sort_order: optionalInt(0),
  is_published: z.boolean().default(true),
});

export const aboutStatSchema = z.object({
  id: z.number().int().positive().optional(),
  metric_value: optionalText(32),
  metric_label: optionalText(120),
  sort_order: optionalInt(0),
  is_published: z.boolean().default(true),
});

export const seoSchema = z.object({
  id: z.number().int().positive().optional(),
  route_path: optionalText(180),
  meta_title: optionalText(160),
  meta_description: optionalText(320),
  canonical_url: z.string().trim().max(500).nullable().optional(),
  og_image_url: z.string().trim().max(1000).nullable().optional(),
  robots_directive: optionalText(80),
});
