import { cacheTag } from "next/cache";
import { RowDataPacket } from "mysql2/promise";
import { dbQuery } from "@/lib/db/pool";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type {
  AboutStat,
  BlogPost,
  ClientLogo,
  FaqItem,
  NavigationItem,
  PageSection,
  ProcessStep,
  ProjectItem,
  ProjectMedia,
  SeoMetadata,
  ServiceItem,
  SiteSettings,
  SocialLink,
  TestimonialItem,
} from "@/types/cms";

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(CACHE_TAGS.SITE_SETTINGS);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM site_settings LIMIT 1"
  );
  if (!rows[0]) {
    throw new Error("Site settings not initialized in database.");
  }
  const r = rows[0];
  return {
    id: Number(r.id),
    site_name: String(r.site_name),
    brand_mark: String(r.brand_mark),
    role_line_1: String(r.role_line_1),
    role_line_2: String(r.role_line_2),
    copyright_text: String(r.copyright_text),
    contact_email: String(r.contact_email),
    contact_phone: String(r.contact_phone),
    footer_wordmark: String(r.footer_wordmark),
    logo_url: r.logo_url ? String(r.logo_url) : null,
    mobile_logo_url: r.mobile_logo_url ? String(r.mobile_logo_url) : null,
    favicon_url: r.favicon_url ? String(r.favicon_url) : null,
    color_canvas_dark: String(r.color_canvas_dark),
    color_surface_charcoal: String(r.color_surface_charcoal),
    color_surface_light: String(r.color_surface_light),
    color_accent_lime: String(r.color_accent_lime),
    color_border_muted: String(r.color_border_muted),
    display_font: String(r.display_font),
    body_font: String(r.body_font),
    animations_enabled: Boolean(r.animations_enabled),
    animation_preset: r.animation_preset as SiteSettings["animation_preset"],
    marquee_speed_seconds: Number(r.marquee_speed_seconds),
    hero_reveal_duration_ms: Number(r.hero_reveal_duration_ms),
  };
}

export async function getNavigationItems(): Promise<NavigationItem[]> {
  "use cache";
  cacheTag(CACHE_TAGS.NAVIGATION);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, label, href, location, sort_order, is_published, open_in_new_tab FROM navigation_items WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map((r) => ({
    id: Number(r.id),
    label: String(r.label),
    href: String(r.href),
    location: r.location as NavigationItem["location"],
    sort_order: Number(r.sort_order),
    is_published: Boolean(r.is_published),
    open_in_new_tab: Boolean(r.open_in_new_tab),
  }));
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  "use cache";
  cacheTag(CACHE_TAGS.SOCIALS);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, platform, label, url, sort_order, is_published FROM social_links WHERE is_published = 1 ORDER BY sort_order ASC"
  );
  return rows.map((r) => ({
    id: Number(r.id),
    platform: String(r.platform),
    label: String(r.label),
    url: String(r.url),
    sort_order: Number(r.sort_order),
    is_published: Boolean(r.is_published),
  }));
}

export async function getPageSections(slug: string): Promise<PageSection[]> {
  "use cache";
  cacheTag(CACHE_TAGS.PAGES);

  const rows = await dbQuery<RowDataPacket[]>(
    `SELECT ps.*
     FROM page_sections ps
     JOIN pages p ON p.id = ps.page_id
     WHERE p.slug = ? AND p.is_published = 1 AND ps.is_enabled = 1
     ORDER BY ps.sort_order ASC, ps.id ASC`,
    [slug]
  );

  return rows.map((r) => ({
    id: Number(r.id),
    page_id: Number(r.page_id),
    section_key: String(r.section_key),
    section_type: String(r.section_type),
    eyebrow: r.eyebrow ? String(r.eyebrow) : null,
    heading: r.heading ? String(r.heading) : null,
    subheading: r.subheading ? String(r.subheading) : null,
    body: r.body ? String(r.body) : null,
    cta_label: r.cta_label ? String(r.cta_label) : null,
    cta_href: r.cta_href ? String(r.cta_href) : null,
    media_url: r.media_url ? String(r.media_url) : null,
    mobile_media_url: r.mobile_media_url ? String(r.mobile_media_url) : null,
    secondary_media_url: r.secondary_media_url
      ? String(r.secondary_media_url)
      : null,
    meta_json:
      typeof r.meta_json === "string"
        ? JSON.parse(r.meta_json)
        : (r.meta_json as Record<string, unknown> | null),
    sort_order: Number(r.sort_order),
    is_enabled: Boolean(r.is_enabled),
  }));
}

export async function getClientLogos(): Promise<ClientLogo[]> {
  "use cache";
  cacheTag(CACHE_TAGS.CLIENT_LOGOS);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT id, name, logo_url, mobile_logo_url, alt_text, sort_order, is_published FROM client_logos WHERE is_published = 1 ORDER BY sort_order ASC"
  );
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    logo_url: String(r.logo_url),
    mobile_logo_url: r.mobile_logo_url ? String(r.mobile_logo_url) : null,
    alt_text: String(r.alt_text || r.name),
    sort_order: Number(r.sort_order),
    is_published: Boolean(r.is_published),
  }));
}

export async function getPublishedProjects(
  featuredOnly = false
): Promise<ProjectItem[]> {
  "use cache";
  cacheTag(CACHE_TAGS.PROJECTS);

  const where = featuredOnly
    ? "WHERE is_published = 1 AND is_featured = 1"
    : "WHERE is_published = 1";

  const [projects, catMaps] = await Promise.all([
    dbQuery<RowDataPacket[]>(
      `SELECT * FROM projects ${where} ORDER BY sort_order ASC, id ASC`
    ),
    dbQuery<RowDataPacket[]>(
      `SELECT pcm.project_id, pc.name
       FROM project_category_map pcm
       JOIN project_categories pc ON pc.id = pcm.category_id
       ORDER BY pcm.sort_order ASC`
    ),
  ]);

  const catsByProject = new Map<number, string[]>();
  for (const c of catMaps) {
    const pid = Number(c.project_id);
    const arr = catsByProject.get(pid) ?? [];
    arr.push(String(c.name));
    catsByProject.set(pid, arr);
  }

  return projects.map((p) => ({
    id: Number(p.id),
    title: String(p.title),
    slug: String(p.slug),
    subtitle: String(p.subtitle),
    description: String(p.description),
    year: String(p.year),
    thumbnail_url: String(p.thumbnail_url),
    mobile_thumbnail_url: p.mobile_thumbnail_url ? String(p.mobile_thumbnail_url) : null,
    hero_image_url: p.hero_image_url ? String(p.hero_image_url) : null,
    mobile_hero_image_url: p.mobile_hero_image_url ? String(p.mobile_hero_image_url) : null,
    deliverables:
      typeof p.deliverables_json === "string"
        ? JSON.parse(p.deliverables_json)
        : (p.deliverables_json ?? []),
    timeline_text: p.timeline_text ? String(p.timeline_text) : null,
    external_cta_label: p.external_cta_label
      ? String(p.external_cta_label)
      : null,
    external_cta_url: p.external_cta_url ? String(p.external_cta_url) : null,
    client_quote: p.client_quote ? String(p.client_quote) : null,
    client_quote_author: p.client_quote_author
      ? String(p.client_quote_author)
      : null,
    categories: catsByProject.get(Number(p.id)) ?? [],
    media: [],
    is_featured: Boolean(p.is_featured),
    is_published: Boolean(p.is_published),
    sort_order: Number(p.sort_order),
  }));
}

export async function getProjectBySlug(slug: string): Promise<ProjectItem | null> {
  "use cache";
  cacheTag(CACHE_TAGS.PROJECTS);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM projects WHERE slug = ? AND is_published = 1 LIMIT 1",
    [slug]
  );
  const p = rows[0];
  if (!p) return null;

  const [catRows, mediaRows] = await Promise.all([
    dbQuery<RowDataPacket[]>(
      `SELECT pc.name
       FROM project_category_map pcm
       JOIN project_categories pc ON pc.id = pcm.category_id
       WHERE pcm.project_id = ?
       ORDER BY pcm.sort_order ASC`,
      [p.id]
    ),
    dbQuery<RowDataPacket[]>(
      "SELECT * FROM project_media WHERE project_id = ? ORDER BY sort_order ASC",
      [p.id]
    ),
  ]);

  const media: ProjectMedia[] = mediaRows.map((m) => ({
    id: Number(m.id),
    project_id: Number(m.project_id),
    media_url: String(m.media_url),
    mobile_media_url: m.mobile_media_url ? String(m.mobile_media_url) : null,
    caption: m.caption ? String(m.caption) : null,
    section_title: m.section_title ? String(m.section_title) : null,
    section_body: m.section_body ? String(m.section_body) : null,
    sort_order: Number(m.sort_order),
  }));

  return {
    id: Number(p.id),
    title: String(p.title),
    slug: String(p.slug),
    subtitle: String(p.subtitle),
    description: String(p.description),
    year: String(p.year),
    thumbnail_url: String(p.thumbnail_url),
    mobile_thumbnail_url: p.mobile_thumbnail_url ? String(p.mobile_thumbnail_url) : null,
    hero_image_url: p.hero_image_url ? String(p.hero_image_url) : null,
    mobile_hero_image_url: p.mobile_hero_image_url ? String(p.mobile_hero_image_url) : null,
    deliverables:
      typeof p.deliverables_json === "string"
        ? JSON.parse(p.deliverables_json)
        : (p.deliverables_json ?? []),
    timeline_text: p.timeline_text ? String(p.timeline_text) : null,
    external_cta_label: p.external_cta_label
      ? String(p.external_cta_label)
      : null,
    external_cta_url: p.external_cta_url ? String(p.external_cta_url) : null,
    client_quote: p.client_quote ? String(p.client_quote) : null,
    client_quote_author: p.client_quote_author
      ? String(p.client_quote_author)
      : null,
    categories: catRows.map((c) => String(c.name)),
    media,
    is_featured: Boolean(p.is_featured),
    is_published: Boolean(p.is_published),
    sort_order: Number(p.sort_order),
  };
}

export async function getPublishedServices(): Promise<ServiceItem[]> {
  "use cache";
  cacheTag(CACHE_TAGS.SERVICES);

  const [services, features] = await Promise.all([
    dbQuery<RowDataPacket[]>(
      "SELECT * FROM services WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
    ),
    dbQuery<RowDataPacket[]>(
      "SELECT service_id, label FROM service_features ORDER BY sort_order ASC"
    ),
  ]);

  const featMap = new Map<number, string[]>();
  for (const f of features) {
    const sid = Number(f.service_id);
    const list = featMap.get(sid) ?? [];
    list.push(String(f.label));
    featMap.set(sid, list);
  }

  return services.map((s) => ({
    id: Number(s.id),
    sequence_number: String(s.sequence_number),
    title: String(s.title),
    description: String(s.description),
    price_amount: String(s.price_amount),
    price_label: String(s.price_label),
    image_url: String(s.image_url),
    mobile_image_url: s.mobile_image_url ? String(s.mobile_image_url) : null,
    features: featMap.get(Number(s.id)) ?? [],
    sort_order: Number(s.sort_order),
    is_published: Boolean(s.is_published),
  }));
}

export async function getProcessSteps(): Promise<ProcessStep[]> {
  "use cache";
  cacheTag(CACHE_TAGS.PROCESS);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM process_steps WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map((r) => ({
    id: Number(r.id),
    step_number: String(r.step_number),
    title: String(r.title),
    description: String(r.description),
    sort_order: Number(r.sort_order),
    is_published: Boolean(r.is_published),
  }));
}

export async function getTestimonials(): Promise<TestimonialItem[]> {
  "use cache";
  cacheTag(CACHE_TAGS.TESTIMONIALS);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM testimonials WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map((r) => ({
    id: Number(r.id),
    headline: String(r.headline),
    quote: String(r.quote),
    client_name: String(r.client_name),
    designation: String(r.designation),
    avatar_url: r.avatar_url ? String(r.avatar_url) : null,
    mobile_avatar_url: r.mobile_avatar_url ? String(r.mobile_avatar_url) : null,
    sort_order: Number(r.sort_order),
    is_published: Boolean(r.is_published),
  }));
}

export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheTag(CACHE_TAGS.BLOG);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY sort_order ASC, id DESC"
  );
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    excerpt: String(r.excerpt),
    content_markdown: String(r.content_markdown),
    cover_image_url: r.cover_image_url ? String(r.cover_image_url) : null,
    mobile_cover_image_url: r.mobile_cover_image_url ? String(r.mobile_cover_image_url) : null,
    author_name: String(r.author_name),
    author_role: String(r.author_role),
    tags:
      typeof r.tags_json === "string"
        ? JSON.parse(r.tags_json)
        : (r.tags_json ?? []),
    published_at: r.published_at ? String(r.published_at) : null,
    is_published: Boolean(r.is_published),
    sort_order: Number(r.sort_order),
  }));
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  "use cache";
  cacheTag(CACHE_TAGS.BLOG);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1 LIMIT 1",
    [slug]
  );
  const r = rows[0];
  if (!r) return null;

  return {
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    excerpt: String(r.excerpt),
    content_markdown: String(r.content_markdown),
    cover_image_url: r.cover_image_url ? String(r.cover_image_url) : null,
    mobile_cover_image_url: r.mobile_cover_image_url ? String(r.mobile_cover_image_url) : null,
    author_name: String(r.author_name),
    author_role: String(r.author_role),
    tags:
      typeof r.tags_json === "string"
        ? JSON.parse(r.tags_json)
        : (r.tags_json ?? []),
    published_at: r.published_at ? String(r.published_at) : null,
    is_published: Boolean(r.is_published),
    sort_order: Number(r.sort_order),
  };
}

export async function getPublishedFaqs(): Promise<FaqItem[]> {
  "use cache";
  cacheTag(CACHE_TAGS.FAQS);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM faqs WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map((r) => ({
    id: Number(r.id),
    question: String(r.question),
    answer: String(r.answer),
    sort_order: Number(r.sort_order),
    is_published: Boolean(r.is_published),
  }));
}

export async function getAboutStats(): Promise<AboutStat[]> {
  "use cache";
  cacheTag(CACHE_TAGS.ABOUT_STATS);

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM about_stats WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
  );
  return rows.map((r) => ({
    id: Number(r.id),
    metric_value: String(r.metric_value),
    metric_label: String(r.metric_label),
    sort_order: Number(r.sort_order),
    is_published: Boolean(r.is_published),
  }));
}

export async function getSeoForRoute(routePath: string): Promise<SeoMetadata | null> {
  "use cache";
  cacheTag(CACHE_TAGS.SEO);
  if (!process.env.DB_HOST) return null;

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM seo_metadata WHERE route_path = ? LIMIT 1",
    [routePath]
  );
  const r = rows[0];
  if (!r) return null;

  return {
    id: Number(r.id),
    route_path: String(r.route_path),
    meta_title: String(r.meta_title),
    meta_description: String(r.meta_description),
    canonical_url: r.canonical_url ? String(r.canonical_url) : null,
    og_image_url: r.og_image_url ? String(r.og_image_url) : null,
    robots_directive: String(r.robots_directive),
  };
}
