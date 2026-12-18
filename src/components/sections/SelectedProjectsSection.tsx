import ProjectsShowcase from "@/components/animations/ProjectsShowcase";
import { isMotionEnabled } from "@/lib/motion";
import type { ProjectItem, SiteSettings } from "@/types/cms";

/**
 * "Selected projects": pinned heading + growing first card, followed by
 * sticky stacked cards (home) or a 2-column grid (/projects).
 * Content stays fully database-driven; only presentation lives here.
 */
export default function SelectedProjectsSection({
  heading = "SELECTED\nPROJECTS",
  projects,
  settings,
  mode = "stack",
  as = "h2",
  header,
}: {
  heading?: string;
  projects: ProjectItem[];
  settings: SiteSettings;
  mode?: "stack" | "grid";
  as?: "h1" | "h2";
  header?: React.ReactNode;
}) {
  return (
    <ProjectsShowcase
      heading={heading}
      projects={projects}
      mode={mode}
      as={as}
      enabled={isMotionEnabled(settings)}
      header={header}
    />
  );
}
