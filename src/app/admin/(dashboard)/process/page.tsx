"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminProcessPage() {
  return (
    <CrudPage
      title="PROCESS STEPS"
      subtitle="Manage the numbered workflow steps in the Process section."
      endpoint="/api/admin/process"
      defaultValues={{
        step_number: "01",
        title: "",
        description: "",
        sort_order: 1,
        is_published: true,
      }}
      columns={[
        { key: "step_number", label: "Step" },
        { key: "title", label: "Title" },
        { key: "sort_order", label: "Order" },
        {
          key: "is_published",
          label: "Status",
          render: (r: { is_published?: boolean }) =>
            r.is_published ? "Published" : "Draft",
        },
      ]}
      fields={[
        { key: "step_number", label: "Step Number (01–04)", type: "text", required: true },
        { key: "title", label: "Step Title", type: "text", required: true },
        { key: "description", label: "Description", type: "textarea", required: true },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
