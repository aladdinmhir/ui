"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QRCode, saveQRCode } from "@/components/ui/qr-code";

export default function QRCodeExample() {
  const code = useRef<SVGSVGElement>(null);
  const [link, setLink] = useState("https://example.com/menu");

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
      <QRCode ref={code} value={link} label={`QR code for ${link}`} className="w-56 border border-border">
        <svg viewBox="0 0 24 24">
          <rect width="24" height="24" rx="7" fill="#0a7d33" />
          <path
            d="M8 6v3.5a2 2 0 0 0 4 0V6m-2 0v12m5.5 0V6c1.5 1 2 3 2 5s-.5 2.5-2 2.5"
            fill="none"
            stroke="#fff"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </QRCode>
      <div className="flex w-64 max-w-full flex-col items-start gap-4">
        <Input
          label="Link"
          description="Change it, then scan the code."
          value={link}
          onChange={(event) => setLink(event.target.value)}
        />
        <Button variant="outline" onClick={() => code.current && saveQRCode(code.current, "menu.png")}>
          Save as a picture
        </Button>
      </div>
    </div>
  );
}
