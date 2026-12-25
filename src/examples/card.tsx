import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function CardExample() {
  return (
    <Card
      href="#card"
      title="Garden house"
      description="Two rooms with a view of the lake, for up to four people."
      action={<Badge variant="outline" color="green">Free</Badge>}
      media={<Picture />}
      footer={
        <>
          <Avatar name="Mara Lind" className="size-6 text-[0.625rem]" />
          Mara Lind
        </>
      }
      className="w-80 max-w-full"
    />
  );
}

/** Use an `<img>` here. */
const Picture = () => (
  <svg viewBox="0 0 320 144">
    <path fill="#cfe6f2" d="M0 0h320v144H0z" />
    <circle cx="258" cy="38" r="14" fill="#ffe08a" />
    <path fill="#9cc7a9" d="M0 84q70-42 150-14t170-22v96H0z" />
    <path fill="#fffaf0" d="M120 70h56v40h-56z" />
    <path fill="#a9523d" d="m111 72 37-27 37 27z" />
    <path fill="#4a3a32" d="M142 86h12v24h-12z" />
    <path fill="#86b9d1" d="M126 80h10v10h-10zM160 80h10v10h-10z" />
    <path fill="#5f9c76" d="M0 108q90-20 180-3t140-9v48H0z" />
  </svg>
);
