"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminClientsPage() {
  return (
    <CrudPage
      title="CLIENT LOGOS"
      subtitle="Manage partner logos rendered when the Marquee section is set to Client Logos mode (in Pages & Sections)."
      endpoint="/api/admin/clients"
      defaultValues={{
        name: "",
        logo_url: "",
        alt_text: "",
        sort_order: 1,
        is_published: true,
      }}
      columns={[
        { key: "sort_order", label: "Order" },
        { key: "name", label: "Client Name" },
        {
          key: "is_published",
          label: "Status",
          render: (r: { is_published?: boolean }) =>
            r.is_published ? "Published" : "Draft",
        },
      ]}
      fields={[
        { key: "name", label: "Client Name", type: "text", required: true },
        {
          key: "logo_url",
          label: "SVG / Logo URL",
          type: "image",
          required: false,
          helpText: "Optional. Leave blank to render the client name as text.",
        },
        { key: "alt_text", label: "Alt Text", type: "text" },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
