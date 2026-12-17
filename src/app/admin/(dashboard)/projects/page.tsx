"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminProjectsPage() {
  return (
    <CrudPage
      title="PROJECTS"
      subtitle="Manage portfolio case studies, desktop & mobile imagery, gallery slides, categories, and featured order."
      endpoint="/api/admin/projects"
      defaultValues={{
        title: "",
        slug: "",
        subtitle: "",
        description: "",
        year: "2026",
        thumbnail_url: "",
        mobile_thumbnail_url: "",
        hero_image_url: "",
        mobile_hero_image_url: "",
        media: [],
        categories: ["STRATEGY"],
        deliverables: ["BRAND GUIDELINES"],
        timeline_text: "",
        external_cta_label: "",
        external_cta_url: "",
        client_quote: "",
        client_quote_author: "",
        sort_order: 1,
        is_featured: true,
        is_published: true,
      }}
      columns={[
        { key: "sort_order", label: "Order" },
        { key: "title", label: "Title" },
        { key: "year", label: "Year" },
        {
          key: "categories",
          label: "Tags",
          render: (r: { categories?: string[] }) => (r.categories || []).join(", "),
        },
        {
          key: "mobile_thumbnail_url",
          label: "Mobile Img",
          render: (r: { mobile_thumbnail_url?: string; mobile_hero_image_url?: string }) => {
            const hasMobile = Boolean(r.mobile_thumbnail_url || r.mobile_hero_image_url);
            return (
              <span className={hasMobile ? "text-[#d9ff1c]" : "text-[#dbdbd7]/40"}>
                {hasMobile ? "Custom" : "Auto"}
              </span>
            );
          },
        },
        {
          key: "is_featured",
          label: "Featured",
          render: (r: { is_featured?: boolean }) => (r.is_featured ? "Yes" : "No"),
        },
        {
          key: "is_published",
          label: "Status",
          render: (r: { is_published?: boolean }) => (
            <span className={r.is_published ? "text-[#d9ff1c]" : "text-[#dbdbd7]/40"}>
              {r.is_published ? "Published" : "Draft"}
            </span>
          ),
        },
      ]}
      fields={[
        { key: "title", label: "Project Title", type: "text", required: true },
        { key: "slug", label: "Slug", type: "text", required: true, placeholder: "fringe-sports" },
        { key: "year", label: "Year", type: "text", required: true },
        { key: "subtitle", label: "Card Subtitle", type: "textarea", required: true },
        { key: "description", label: "Case Study Description", type: "textarea", required: true },
        {
          key: "thumbnail_url",
          mobileKey: "mobile_thumbnail_url",
          label: "Project Card Cover Image",
          type: "image",
          required: true,
          spec: {
            dimensions: "1920 × 1200 px",
            ratio: "16:10 or 16:9 landscape",
            formats: "JPG / WebP",
            note: "Full-bleed desktop project stack & grid cards. Keep corners clean for tags & title.",
          },
          mobileSpec: {
            dimensions: "900 × 1600 px",
            ratio: "9:16 or 4:5 portrait",
            formats: "JPG / WebP",
            note: "Tall portrait framing for mobile sticky stack cards (<1024px).",
          },
          helpText: "Landscape artwork for desktop project cards & listings.",
          mobileHelpText: "Optional portrait cover for mobile cards (<1024px). Falls back to desktop cover if blank.",
        },
        {
          key: "hero_image_url",
          mobileKey: "mobile_hero_image_url",
          label: "Project Detail Hero Image",
          type: "image",
          spec: {
            dimensions: "1920 × 1080 px",
            ratio: "16:9 landscape",
            formats: "JPG / WebP",
            note: "Wide top banner on /projects/[slug]. Darker bottom edge improves title contrast.",
          },
          mobileSpec: {
            dimensions: "1080 × 1620 px",
            ratio: "2:3 or 9:16 portrait",
            formats: "JPG / WebP",
            note: "Vertical case-study hero for mobile screens (<1024px).",
          },
          helpText: "Optional wide hero for /projects/[slug]. Falls back to Cover Image if blank.",
          mobileHelpText: "Optional portrait hero for /projects/[slug] on mobile (<1024px).",
        },
        {
          key: "media",
          label: "Case Study Gallery",
          type: "project-media",
        },
        { key: "categories", label: "Category Tags (comma-separated)", type: "tags" },
        { key: "deliverables", label: "Deliverables (comma-separated)", type: "tags" },
        { key: "timeline_text", label: "Timeline", type: "text" },
        {
          key: "external_cta_label",
          label: "External CTA Label (Optional)",
          type: "text",
          placeholder: "e.g. VIEW LIVE SITE",
        },
        {
          key: "external_cta_url",
          label: "External CTA URL (Optional)",
          type: "text",
          placeholder: "https://... or /contact (leave blank to hide button)",
        },
        { key: "client_quote", label: "Client Quote", type: "textarea" },
        { key: "client_quote_author", label: "Quote Author", type: "text" },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_featured", label: "Show on Homepage", type: "boolean" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
