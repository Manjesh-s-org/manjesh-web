"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminTestimonialsPage() {
  return (
    <CrudPage
      title="TESTIMONIALS"
      subtitle="Manage client quotes displayed in the interactive testimonials carousel."
      endpoint="/api/admin/testimonials"
      defaultValues={{
        headline: "",
        quote: "",
        client_name: "",
        designation: "",
        avatar_url: "",
        sort_order: 1,
        is_published: true,
      }}
      columns={[
        { key: "sort_order", label: "Order" },
        { key: "client_name", label: "Client" },
        { key: "designation", label: "Role" },
        { key: "headline", label: "Headline" },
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
        { key: "avatar_url", label: "Avatar Image URL", type: "image" },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
