"use client";

import CrudPage from "@/components/admin/CrudPage";

export default function AdminClientsPage() {
  return (
    <CrudPage
      title="CLIENT LOGOS"
      subtitle="Manage partner logos (desktop & mobile) rendered when the Marquee section is set to Client Logos mode."
      endpoint="/api/admin/clients"
      defaultValues={{
        name: "",
        logo_url: "",
        mobile_logo_url: "",
        alt_text: "",
        sort_order: 1,
        is_published: true,
      }}
      columns={[
        { key: "sort_order", label: "Order" },
        { key: "name", label: "Client Name" },
        {
          key: "mobile_logo_url",
          label: "Mobile Img",
          render: (r: { mobile_logo_url?: string }) => (
            <span className={r.mobile_logo_url ? "text-[#d9ff1c]" : "text-[#dbdbd7]/40"}>
              {r.mobile_logo_url ? "Custom" : "Auto"}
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
        { key: "name", label: "Client Name", type: "text", required: true },
        {
          key: "logo_url",
          mobileKey: "mobile_logo_url",
          label: "Client Logo Image",
          type: "image",
          required: false,
          spec: {
            dimensions: "320 × 80 px",
            ratio: "4:1 wide logo",
            formats: "SVG / transparent PNG",
            note: "Dark monochrome mark on transparent background (shown at 40px height on light strip).",
          },
          mobileSpec: {
            dimensions: "240 × 64 px",
            ratio: "compact mark",
            formats: "SVG / transparent PNG",
            note: "Optional compact logo mark for mobile marquee (32px height).",
          },
          helpText: "Optional. Leave blank to render the client name as text.",
          mobileHelpText: "Optional compact/mobile logo (<1024px). Reuses desktop logo if blank.",
        },
        { key: "alt_text", label: "Alt Text", type: "text" },
        { key: "sort_order", label: "Sort Order", type: "number" },
        { key: "is_published", label: "Published", type: "boolean" },
      ]}
    />
  );
}
