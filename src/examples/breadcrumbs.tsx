import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export default function BreadcrumbsExample() {
  return (
    <Breadcrumbs
      items={[
        { label: "Home", href: "#home" },
        { label: "Teams", href: "#teams" },
        { label: "Design", href: "#design" },
        { label: "Atlas", href: "#atlas" },
        { label: "Settings" },
      ]}
    />
  );
}
