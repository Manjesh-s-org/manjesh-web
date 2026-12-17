"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminProjectsPage() {
  return (
    <CrudPage
      title="PROJECTS"
      subtitle="Manage portfolio case studies, categories, deliverables, and homepage featured order."
      endpoint="/api/admin/projects"
      defaultValues={{
        title: "",
        slug: "",
        subtitle: "",
        description: "",
        year: "2026",
        thumbnail_url: "",
        hero_image_url: "",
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
        { key: "thumbnail_url", label: "Cover Image URL", type: "image", required: true },
        { key: "hero_image_url", label: "Detail Hero Image URL", type: "image" },
        { key: "categories", label: "Category Tags (comma-separated)", type: "tags" },
        { key: "deliverables", label: "Deliverables (comma-separated)", type: "tags" },
        { key: "timeline_text", label: "Timeline", type: "text" },
        { key: "external_cta_label", label: "External CTA Label", type: "text" },
        { key: "external_cta_url", label: "External CTA URL", type: "text" },
        { key: "client_quote", label: "Client Quote", type: "textarea" },
        { key: "client_quote_author", label: "Quote Author", type: "text" },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_featured", label: "Show on Homepage", type: "boolean" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
