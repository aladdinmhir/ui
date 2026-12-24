import { Button } from "@/components/ui/button";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";

const tools = [
  { name: "Bold", shortcut: "Mod B", icon: "M5 3h3.75a2.5 2.5 0 0 1 0 5H5zm0 5h4.5a2.5 2.5 0 0 1 0 5H5z" },
  { name: "Italic", shortcut: "Mod I", icon: "M7 3h5M4 13h5M9.5 3l-3 10" },
  { name: "Underline", shortcut: "Mod U", icon: "M4.5 3v4.5a3.5 3.5 0 0 0 7 0V3M4 13.5h8" },
];

export default function TooltipExample() {
  return (
    <TooltipProvider>
      <div role="group" aria-label="Text style" className="flex gap-1">
        {tools.map(({ name, shortcut, icon }) => (
          <Tooltip key={name} content={name} shortcut={shortcut}>
            <Button size="icon" variant="ghost" aria-label={name}>
              <svg aria-hidden viewBox="0 0 16 16" fill="none">
                <path d={icon} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Button>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
