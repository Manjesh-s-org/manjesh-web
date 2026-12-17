"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminBlogPage() {
  return (
    <CrudPage
      title="BLOG POSTS"
      subtitle="Manage studio essays, journal articles, and desktop & mobile cover imagery."
      endpoint="/api/admin/blog"
      defaultValues={{
        title: "",
        slug: "",
        excerpt: "",
        content_markdown: "",
        cover_image_url: "",
        mobile_cover_image_url: "",
        author_name: "TOMMY JACOBSON",
        author_role: "CREATIVE DIRECTOR",
        tags: ["BRANDING"],
        published_at: new Date().toISOString().slice(0, 10),
        sort_order: 1,
        is_published: true,
      }}
      columns={[
        { key: "sort_order", label: "Order" },
        { key: "title", label: "Title" },
        { key: "slug", label: "Slug" },
        {
          key: "mobile_cover_image_url",
          label: "Mobile Img",
          render: (r: { mobile_cover_image_url?: string }) => (
            <span className={r.mobile_cover_image_url ? "text-[#d9ff1c]" : "text-[#dbdbd7]/40"}>
              {r.mobile_cover_image_url ? "Custom" : "Auto"}
            </span>
          ),
        },
        {
          key: "is_published",
          label: "Status",
          render: (r: { is_published?: boolean }) =>
            r.is_published ? "Published" : "Draft",
        },
      ]}
      fields={[
        { key: "title", label: "Article Title", type: "text", required: true },
        { key: "slug", label: "Slug", type: "text", required: true },
        { key: "excerpt", label: "Excerpt", type: "textarea", required: true },
        { key: "content_markdown", label: "Article Content (Markdown)", type: "textarea", required: true },
        {
          key: "cover_image_url",
          mobileKey: "mobile_cover_image_url",
          label: "Article Cover Image",
          type: "image",
          mobileHelpText: "Optional (<1024px) for blog cards and article view on mobile.",
        },
        { key: "author_name", label: "Author Name", type: "text", required: true },
        { key: "author_role", label: "Author Role", type: "text", required: true },
        { key: "tags", label: "Tags (comma-separated)", type: "tags" },
        { key: "published_at", label: "Publish Date (YYYY-MM-DD)", type: "text" },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
