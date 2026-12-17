"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminFaqsPage() {
  return (
    <CrudPage
      title="FAQs"
      subtitle="Manage interactive FAQ accordion items on the Contact page."
      endpoint="/api/admin/faqs"
      defaultValues={{
        question: "",
        answer: "",
        sort_order: 1,
        is_published: true,
      }}
      columns={[
        { key: "sort_order", label: "Order" },
        { key: "question", label: "Question" },
        {
          key: "is_published",
          label: "Status",
          render: (r: { is_published?: boolean }) =>
            r.is_published ? "Published" : "Draft",
        },
      ]}
      fields={[
        { key: "question", label: "Question", type: "text", required: true },
        { key: "answer", label: "Answer", type: "textarea", required: true },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
