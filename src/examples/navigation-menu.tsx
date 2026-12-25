import { NavigationMenu } from "@/components/ui/navigation-menu";

export default function NavigationMenuExample() {
  return (
    <NavigationMenu
      aria-label="Main"
      items={[
        {
          label: "Product",
          links: [
            { label: "Invoices", description: "Write one in a minute, and see who paid.", href: "#invoices" },
            { label: "Calendar", description: "All bookings of your team in one place.", href: "#calendar" },
            { label: "Reports", description: "What came in, what went out, and why.", href: "#reports" },
            { label: "Apps", description: "Works with the tools you have already.", href: "#apps" },
          ],
        },
        {
          label: "Help",
          links: [
            { label: "Guides", description: "Short answers, step by step.", href: "#guides" },
            { label: "Contact", description: "Write to us. We answer today.", href: "#contact" },
          ],
        },
        { label: "Prices", href: "#prices", current: true },
      ]}
    />
  );
}
