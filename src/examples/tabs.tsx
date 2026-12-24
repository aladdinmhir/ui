import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TabsExample() {
  return (
    <Tabs defaultValue="profile">
      <TabsList aria-label="Account settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">Your name, photo and email address.</TabsContent>
      <TabsContent value="billing">Your plan, invoices and payment method.</TabsContent>
      <TabsContent value="team">The people who can open this workspace.</TabsContent>
    </Tabs>
  );
}
