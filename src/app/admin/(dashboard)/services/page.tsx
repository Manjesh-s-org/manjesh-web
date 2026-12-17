"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminServicesPage() {
  return (
    <CrudPage
      title="SERVICES"
      subtitle="Manage service offerings, pricing, deliverables pills, and desktop & mobile imagery."
      endpoint="/api/admin/services"
      defaultValues={{
        sequence_number: "05",
        title: "",
        description: "",
        price_amount: "$3,000",
        price_label: "STARTING FROM",
        image_url: "",
        mobile_image_url: "",
        features: [],
        sort_order: 1,
        is_published: true,
      }}
      columns={[
        { key: "sequence_number", label: "#" },
        { key: "title", label: "Service" },
        { key: "price_amount", label: "Price" },
        {
          key: "mobile_image_url",
          label: "Mobile Img",
          render: (r: { mobile_image_url?: string }) => (
            <span className={r.mobile_image_url ? "text-[#d9ff1c]" : "text-[#dbdbd7]/40"}>
              {r.mobile_image_url ? "Custom" : "Auto"}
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
        { key: "sequence_number", label: "Sequence (e.g. 01)", type: "text", required: true },
        { key: "title", label: "Service Title", type: "text", required: true },
        { key: "price_label", label: "Price Label", type: "text", required: true },
        { key: "price_amount", label: "Starting Price", type: "text", required: true },
        {
          key: "image_url",
          mobileKey: "mobile_image_url",
          label: "Editorial Service Image",
          type: "image",
          required: true,
          mobileHelpText: "Optional (<1024px) for stacked mobile service cards. Falls back to desktop image if blank.",
        },
        { key: "features", label: "Feature Pills (comma-separated)", type: "tags" },
        { key: "description", label: "Description", type: "textarea", required: true },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
