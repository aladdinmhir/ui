import { Avatar } from "@/components/ui/avatar";
import { Sidebar, SidebarGroup, SidebarLink } from "@/components/ui/sidebar";

export default function SidebarExample() {
  return (
    <div className="flex h-96 w-2xl max-w-full overflow-hidden rounded-xl border border-border bg-muted">
      <Sidebar
        aria-label="Main"
        header={<span className="font-bold">Lakehouse</span>}
        footer={
          <div className="flex items-center gap-2.5">
            <Avatar name="Mara Lind" className="size-9 shrink-0" />
            <span className="font-medium">Mara Lind</span>
          </div>
        }
      >
        <SidebarGroup>
          <SidebarLink href="#home" current icon={<Icon d="m3 8 6-5 6 5v6.25H3zM7 14v-3.5h4V14" />}>Home</SidebarLink>
          <SidebarLink href="#inbox" badge={3} icon={<Icon d="M2.75 10h3.5l1 1.75h3.5l1-1.75h3.5M4.5 3.75h9L15.25 10v4.25H2.75V10z" />}>Inbox</SidebarLink>
        </SidebarGroup>
        <SidebarGroup label="Work">
          <SidebarLink href="#bookings" icon={<Icon d="M3 4.25h12v10.5H3zM3 7.5h12M6.25 2.5V5M11.75 2.5V5" />}>Bookings</SidebarLink>
          <SidebarLink href="#guests" icon={<Icon d="M9 8.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5ZM3.75 15a5.25 5.25 0 0 1 10.5 0" />}>Guests</SidebarLink>
        </SidebarGroup>
      </Sidebar>
      <div className="min-w-0 flex-1 p-6">
        <div className="h-full rounded-lg border border-dashed border-input/60" />
      </div>
    </div>
  );
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
