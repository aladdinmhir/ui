import { Resizable } from "@/components/ui/resizable";

export default function ResizableExample() {
  return (
    <Resizable
      label="Width of the file list"
      defaultSize={35}
      min={25}
      max={65}
      className="h-64 w-xl max-w-full rounded-xl border border-border bg-card text-sm"
    >
      <ul className="flex flex-col gap-1 p-4">
        <li className="font-semibold">Letter.md</li>
        <li className="text-muted-foreground">Ideas.md</li>
        <li className="text-muted-foreground">Trip.md</li>
      </ul>
      <div className="flex flex-col gap-2 p-4">
        <h4 className="font-bold">Letter</h4>
        <p className="text-pretty text-muted-foreground">
          Dear Mara, thank you for the photos of the garden. The roses look even better than last year.
        </p>
      </div>
    </Resizable>
  );
}
