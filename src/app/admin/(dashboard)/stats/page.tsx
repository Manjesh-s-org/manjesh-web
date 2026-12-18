"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminAboutStatsPage() {
  return (
    <CrudPage
      title="About Statistics"
      subtitle="Manage the key metrics displayed below the Intro section on the About page."
      endpoint="/api/admin/stats"
      defaultValues={{
        metric_value: "10+",
        metric_label: "YEARS EXPERIENCE",
        sort_order: 1,
        is_published: true,
      }}
      columns={[
        { key: "sort_order", label: "Order" },
        {
          key: "metric_value",
          label: "Value",
          render: (r: { metric_value?: string }) => (
            <span className="font-mono font-semibold text-[#d9ff1c]">
              {r.metric_value}
            </span>
          ),
        },
        { key: "metric_label", label: "Label" },
        {
          key: "is_published",
          label: "Status",
          render: (r: { is_published?: boolean }) =>
            r.is_published ? "Visible" : "Hidden",
        },
      ]}
      fields={[
        {
          key: "metric_value",
          label: "Metric Value",
          type: "text",
          required: true,
          placeholder: "e.g. 350+ or 12+",
        },
        {
          key: "metric_label",
          label: "Metric Label",
          type: "text",
          required: true,
          placeholder: "e.g. COMPLETED PROJECTS",
        },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_published", label: "Visible on About Page", type: "boolean" },
      ]}
    />
  );
}
