"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminNavigationPage() {
  return (
    <div className="space-y-12">
      <CrudPage
        title="NAVIGATION LINKS"
        subtitle="Manage header, footer, and mobile drawer navigation items."
        endpoint="/api/admin/navigation"
        responseKey="navItems"
        extraBody={{ kind: "nav" }}
        defaultValues={{
          label: "",
          href: "/",
          location: "header",
          sort_order: 1,
          is_published: true,
          open_in_new_tab: false,
        }}
        columns={[
          { key: "location", label: "Location" },
          { key: "sort_order", label: "Order" },
          { key: "label", label: "Label" },
          { key: "href", label: "Path / URL" },
          {
            key: "is_published",
            label: "Status",
            render: (r: { is_published?: boolean }) =>
              r.is_published ? "Published" : "Hidden",
          },
        ]}
        fields={[
          { key: "label", label: "Link Label", type: "text", required: true },
          { key: "href", label: "Destination Path", type: "text", required: true },
          {
            key: "location",
            label: "Location",
            type: "select",
            options: ["header", "footer", "mobile_drawer"],
          },
          { key: "sort_order", label: "Sort Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
          { key: "open_in_new_tab", label: "Open in New Tab", type: "boolean" },
        ]}
      />

      <CrudPage
        title="SOCIAL LINKS"
        subtitle="Manage social profile links shown in the footer."
        endpoint="/api/admin/navigation?kind=social"
        responseKey="socialLinks"
        extraBody={{ kind: "social" }}
        defaultValues={{
          platform: "Instagram",
          label: "INSTAGRAM",
          url: "https://instagram.com",
          sort_order: 1,
          is_published: true,
        }}
        columns={[
          { key: "sort_order", label: "Order" },
          { key: "platform", label: "Platform" },
          { key: "label", label: "Display Label" },
          { key: "url", label: "URL" },
        ]}
        fields={[
          { key: "platform", label: "Platform", type: "text", required: true },
          { key: "label", label: "Display Label", type: "text", required: true },
          { key: "url", label: "URL", type: "text", required: true },
          { key: "sort_order", label: "Sort Order", type: "number" },
          { key: "is_published", label: "Published", type: "boolean" },
        ]}
      />
    </div>
  );
}
