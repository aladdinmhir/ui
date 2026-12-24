// The picture at the top of the README. To take it again, run the preview, open /hero.html and
// /hero.html#dark in a window of 1280 × 640, and save them as .github/hero-light.png and hero-dark.png.
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { LoginForm } from "@/components/login-form";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CodeInput } from "@/components/ui/code-input";
import { PieChart } from "@/components/ui/pie-chart";
import { Progress } from "@/components/ui/progress";
import { RadioGroup } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import registry from "../registry.json";
import "./preview.css";

const theme = registry.items.find((item) => item.name === "theme")!.cssVars!;
const dark = location.hash === "#dark";
const vars = { ...theme.light, ...(dark ? theme.dark : {}) };
for (const [name, value] of Object.entries(vars)) document.documentElement.style.setProperty(`--${name}`, value);
document.documentElement.classList.toggle("dark", dark);

/** Feet on y = 0, centered on x = 0. */
const faces = [
  { color: "#3d7bff", eyes: -11, d: "M-9-3v-7.5a9 9 0 0 1 18 0V-3a3 3 0 0 1-3 3H-6a3 3 0 0 1-3-3Z" },
  { color: "#ff5d5d", eyes: -9.5, d: "M-8.5-11.5a4.5 4.5 0 0 1 4.5-4.5h8a4.5 4.5 0 0 1 4.5 4.5v7A4.5 4.5 0 0 1 4 0h-8a4.5 4.5 0 0 1-4.5-4.5Z" },
  { color: "#1fc77e", eyes: -16, d: "M-7-16a7 7 0 0 1 14 0v9A7 7 0 0 1-7-7Z" },
  { color: "#ff7ac8", eyes: -7, d: "M-2.6-17a3 3 0 0 1 5.2 0L9.4-4.5A3 3 0 0 1 6.8 0H-6.8a3 3 0 0 1-2.6-4.5Z" },
  { color: "#a578ff", eyes: -10, d: "M-8.2-13.4a3.7 3.7 0 1 1 5.6-4.2 9 9 0 0 1 5.2 0 3.7 3.7 0 1 1 5.6 4.2A9 9 0 1 1-8.2-13.4Z" },
];

function Face({ who, look, className }: { who: number; look: [number, number]; className: string }) {
  const { color, eyes, d } = faces[who];
  return (
    <svg viewBox="-12 -24 24 24" className={`absolute -top-14 size-14.5 overflow-visible ${className}`}>
      <path d={d} fill={color} />
      {[-3, 3].map((x) => (
        <g key={x}>
          <circle cx={x} cy={eyes} r="2.7" fill="#fff" />
          <circle cx={x + look[0]} cy={eyes + look[1]} r="1.5" fill="#0e0e0e" />
        </g>
      ))}
    </svg>
  );
}

const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`relative flex grow flex-col justify-center rounded-2xl bg-card p-5 text-card-foreground ${dark ? "border border-border" : ""} ${className}`}>{children}</div>
);

function Hero() {
  return (
    <main
      className="relative flex h-[640px] w-[1280px] justify-center gap-4 overflow-hidden pt-[60px] font-sans"
      style={{ background: dark ? "#0e0e0e" : "#ffcf3f" }}
    >
      <div className="relative flex w-[290px] h-[565px] shrink-0 flex-col gap-4">
        <Face who={0} className="left-8" look={[0.9, 0.3]} />
        <Card>
          <CodeInput label="Code from your email" defaultValue="4815" />
        </Card>
        <Card>
          <RadioGroup
            label="Delivery"
            defaultValue="standard"
            options={[
              { value: "standard", label: "Standard", description: "In three working days" },
              { value: "fast", label: "Fast", description: "Tomorrow before noon" },
            ]}
          />
        </Card>
        <Card className="gap-4">
          <Switch label="Show my name" defaultChecked />
          <Switch label="Let people message me" />
        </Card>
        <Card>
          <Progress label="Uploading 3 photos" value={64} />
        </Card>
      </div>

      <div className="relative w-[366px] h-[565px] shrink-0">
        <Face who={2} className="left-10" look={[0.6, 0.9]} />
        <Face who={3} className="left-26" look={[-0.9, 0.3]} />
        <LoginForm
          className={`relative h-full ${dark ? "" : "border-transparent"}`}
          lastUsed="google"
          signupHref="#"
          resetHref="#"
          onSubmit={async () => {}}
          onProvider={async () => {}}
        />
      </div>

      <div className="relative flex w-[556px] h-[565px] shrink-0 flex-col gap-4">
        <Face who={1} className="right-26" look={[0.9, 0.2]} />
        <Face who={4} className="right-9" look={[-0.9, 0.3]} />
        <Card>
          <PieChart
            label="visitors this month"
            data={[
              { name: "Search", value: 5240 },
              { name: "Direct", value: 3120 },
              { name: "Social", value: 2250 },
              { name: "Email", value: 1120 },
              { name: "Ads", value: 750 },
            ]}
          />
        </Card>
        <Card>
          <Slider
            label="Price per night"
            defaultValue={[80, 220]}
            max={300}
            step={10}
            format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
          />
        </Card>
        <Card>
          <div className="flex items-center gap-3 text-sm">
            <Avatar name="Ada Lovelace" />
            <div className="flex-1">
              <p className="font-semibold">Ada Lovelace</p>
              <p className="text-muted-foreground">ada@example.com</p>
            </div>
            <Badge color="green">Paid</Badge>
            <Badge variant="outline" color="green">
              Live now
            </Badge>
          </div>
        </Card>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Hero />);
