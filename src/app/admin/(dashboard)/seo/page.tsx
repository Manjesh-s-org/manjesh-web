"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminSeoPage() {
  return (
    <CrudPage
      title="SEO METADATA"
      subtitle="Manage page titles, meta descriptions, canonical URLs, Open Graph images, and robots directives."
      endpoint="/api/admin/seo"
      defaultValues={{
        route_path: "/",
        meta_title: "",
        meta_description: "",
        canonical_url: "",
        og_image_url: "",
        robots_directive: "index, follow",
      }}
      columns={[
        { key: "route_path", label: "Route" },
        { key: "meta_title", label: "Meta Title" },
        { key: "robots_directive", label: "Robots" },
      ]}
      fields={[
        { key: "route_path", label: "Route Path (e.g. / or /about)", type: "text", required: true },
        { key: "meta_title", label: "Meta Title", type: "text", required: true },
        { key: "meta_description", label: "Meta Description", type: "textarea", required: true },
        { key: "canonical_url", label: "Canonical URL", type: "text" },
        {
          key: "og_image_url",
          label: "Open Graph Image URL",
          type: "image",
          spec: {
            dimensions: "1200 × 630 px",
            ratio: "1.91:1 landscape",
            formats: "JPG / PNG / WebP",
            note: "Social link preview image for WhatsApp, LinkedIn, X, and Facebook.",
          },
        },
        { key: "robots_directive", label: "Robots Directive", type: "text", required: true },
      ]}
    />
  );
}
