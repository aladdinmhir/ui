import { StrictMode, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Form } from "@base-ui/react/form";
import { Button, buttonClassName } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ButtonExample from "@/examples/button";
import DialogExample from "@/examples/dialog";
import InputExample from "@/examples/input";
import SelectExample from "@/examples/select";
import TabsExample from "@/examples/tabs";
import registry from "../registry.json";
import "./preview.css";

const theme = registry.items.find((item) => item.name === "theme")?.cssVars;
const rule = (selector: string, vars: Record<string, string> = {}) =>
  `${selector}{${Object.entries(vars)
    .map(([name, value]) => `--${name}:${value}`)
    .join(";")}}`;
const style = document.createElement("style");
style.textContent = rule(":root", theme?.light) + rule(".dark", theme?.dark);
document.head.append(style);

// The ones below that show more than their example. Everything else shows up by itself at the end.
const byHand = ["button", "input", "tabs", "dialog", "select"];
const examples = Object.entries(
  import.meta.glob<{ default: ComponentType }>("../src/examples/*.tsx", { eager: true }),
)
  .map(([path, { default: Example }]) => ({ name: path.split("/").at(-1)!.replace(".tsx", ""), Example }))
  .filter(({ name }) => !byHand.includes(name));

const blocks = Object.entries(
  import.meta.glob<{ default: ComponentType }>("../src/blocks/examples/*.tsx", { eager: true }),
).map(([path, { default: Example }]) => ({ name: path.split("/").at(-1)!.replace(".tsx", ""), Example }));

const isChart = (name: string) =>
  registry.items.some((item) => item.name === name && item.categories?.includes("charts"));
const titleOf = (name: string) => registry.items.find((item) => item.name === name)?.title ?? name;
const describe = (name: string) => registry.items.find((item) => item.name === name)?.description;

function Section({ name, title, example, children }: { name: string; title: string; example: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={name} className="grid gap-6 border-t border-border py-12 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-12">
      <div className="flex flex-col gap-2">
        <h2 id={name} className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="text-sm text-muted-foreground">{describe(name)}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-8">
        <State title="Example">{example}</State>
        {children}
      </div>
    </section>
  );
}

function State({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm text-muted-foreground">{title}</h3>
      {children}
    </div>
  );
}

const PlusIcon = () => (
  <svg aria-hidden viewBox="0 0 16 16" fill="none">
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

const countries = ["Argentina", "Belgium", "Canada", "Denmark", "Egypt", "France", "Germany", "Hungary", "India", "Japan", "Kenya", "Lebanon", "Mexico", "Norway", "Portugal", "Spain", "Tunisia", "Uruguay"].map((label) => ({ value: label.toLowerCase(), label }));

function App() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <main className="mx-auto max-w-5xl px-5 pb-24 font-sans sm:px-8">
      <header className="flex items-center justify-between gap-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Component preview</h1>
        <Button variant="secondary" aria-pressed={dark} onClick={() => setDark(!dark)}>
          Dark mode
        </Button>
      </header>

      <Section name="button" title="Button" example={<ButtonExample />}>
        <State title="Looks">
          <div className="flex flex-wrap gap-2">
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
          </div>
        </State>
        <State title="Sizes">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" aria-label="Add item"><PlusIcon /></Button>
            <Button variant="outline"><PlusIcon />Add item</Button>
          </div>
        </State>
        <State title="Loading, disabled and link">
          <div className="flex flex-wrap gap-2">
            <Button loading>Saving</Button>
            <Button disabled>Disabled</Button>
            <a href="#button" className={buttonClassName({ variant: "outline" })}>A link</a>
          </div>
        </State>
      </Section>

      <Section name="input" title="Input" example={<div className="max-w-sm"><InputExample /></div>}>
        <State title="Error, disabled and no visible label">
          <div className="grid gap-6 sm:grid-cols-2">
            <Input label="Username" defaultValue="ada lovelace" error="Remove the space from your username." />
            <Input label="Workspace ID" defaultValue="atlas-42" description="Set when the workspace was made." disabled />
            <Input aria-label="Search projects" type="search" placeholder="Search projects" />
          </div>
        </State>
        <State title="Required fields inside Base UI's Form">
          <Form className="flex max-w-sm flex-col items-start gap-4">
            <Input label="Full name" name="fullName" required />
            <Select label="Team" name="team" required options={[{ value: "design", label: "Design" }, { value: "sales", label: "Sales" }]} />
            <Button type="submit" variant="secondary">Submit</Button>
          </Form>
        </State>
      </Section>

      <Section name="tabs" title="Tabs" example={<TabsExample />}>
        <State title="Vertical, with a disabled tab">
          <Tabs defaultValue="general" orientation="vertical">
            <TabsList aria-label="Project settings">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="domains">Domains</TabsTrigger>
              <TabsTrigger value="audit" disabled>Audit log</TabsTrigger>
            </TabsList>
            <TabsContent value="general">The project name and region.</TabsContent>
            <TabsContent value="domains">Addresses that point to this project.</TabsContent>
            <TabsContent value="audit">Who changed what, and when.</TabsContent>
          </Tabs>
        </State>
      </Section>

      <Section name="dialog" title="Dialog" example={<div><DialogExample /></div>}>
        <State title="Confirmation and long content">
          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger render={<Button variant="destructive" />}>Delete project</DialogTrigger>
              <DialogContent
                title="Delete Atlas?"
                description="This removes the project and its 12 files. You cannot undo it."
                footer={
                  <>
                    <DialogClose render={<Button variant="secondary" />}>Keep project</DialogClose>
                    <DialogClose render={<Button variant="destructive" />}>Delete project</DialogClose>
                  </>
                }
              />
            </Dialog>
            <Dialog>
              <DialogTrigger render={<Button variant="outline" />}>Read the terms</DialogTrigger>
              <DialogContent
                title="Terms of use"
                footer={<DialogClose render={<Button />}>Done</DialogClose>}
              >
                <div className="flex flex-col gap-4">
                  {Array.from({ length: 16 }, (_, index) => (
                    <p key={index}>
                      {index + 1}. You keep the rights to everything you make here, and you can export it at any time.
                    </p>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </State>
      </Section>

      <Section name="select" title="Select" example={<div className="max-w-sm"><SelectExample /></div>}>
        <State title="Long list, error, disabled and no visible label">
          <div className="grid gap-6 sm:grid-cols-2">
            <Select label="Country" options={countries} defaultValue="tunisia" />
            <Select label="Plan" options={[{ value: "free", label: "Free" }, { value: "pro", label: "Pro" }]} error="Choose a plan to continue." />
            <Select label="Region" options={[{ value: "eu", label: "Europe" }]} defaultValue="eu" disabled />
            <Select aria-label="Sort by" options={[{ value: "new", label: "Newest first" }, { value: "old", label: "Oldest first" }]} defaultValue="new" />
          </div>
        </State>
      </Section>

      {examples.map(({ name, Example }) => (
        <Section key={name} name={name} title={titleOf(name)} example={<div className={isChart(name) ? "" : "max-w-sm"}><Example /></div>}>
          {null}
        </Section>
      ))}

      {blocks.map(({ name, Example }) => (
        <Section key={name} name={name} title={titleOf(name)} example={<Example />}>
          {null}
        </Section>
      ))}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
