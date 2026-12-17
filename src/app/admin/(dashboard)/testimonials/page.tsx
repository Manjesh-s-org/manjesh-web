"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminTestimonialsPage() {
  return (
    <CrudPage
      title="TESTIMONIALS"
      subtitle="Manage client quotes and desktop & mobile portraits displayed in the testimonials carousel."
      endpoint="/api/admin/testimonials"
      defaultValues={{
        headline: "",
        quote: "",
        client_name: "",
        designation: "",
        avatar_url: "",
        mobile_avatar_url: "",
        sort_order: 1,
        is_published: true,
      }}
      columns={[
        { key: "sort_order", label: "Order" },
        { key: "client_name", label: "Client" },
        { key: "designation", label: "Role" },
        { key: "headline", label: "Headline" },
        {
          key: "mobile_avatar_url",
          label: "Mobile Img",
          render: (r: { mobile_avatar_url?: string }) => (
            <span className={r.mobile_avatar_url ? "text-[#d9ff1c]" : "text-[#dbdbd7]/40"}>
              {r.mobile_avatar_url ? "Custom" : "Auto"}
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
        { key: "headline", label: "Headline", type: "text", required: true },
        { key: "quote", label: "Quote", type: "textarea", required: true },
        { key: "client_name", label: "Client Name", type: "text", required: true },
        { key: "designation", label: "Designation / Company", type: "text", required: true },
        {
          key: "avatar_url",
          mobileKey: "mobile_avatar_url",
          label: "Client Portrait / Avatar",
          type: "image",
          spec: {
            dimensions: "800 × 1000 px",
            ratio: "4:5 portrait",
            formats: "JPG / PNG / WebP",
            note: "Top-aligned portrait crop — keep client face in upper-center.",
          },
          mobileSpec: {
            dimensions: "640 × 800 px",
            ratio: "4:5 portrait",
            formats: "JPG / PNG / WebP",
            note: "Optional mobile portrait crop (<1024px).",
          },
          mobileHelpText: "Optional (<1024px) mobile portrait. Falls back to desktop avatar if blank.",
        },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
