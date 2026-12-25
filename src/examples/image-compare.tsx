import { ImageCompare } from "@/components/ui/image-compare";

export default function ImageCompareExample() {
  return (
    <ImageCompare
      label="Photo before and after editing"
      before={<Photo className="contrast-75 grayscale" />}
      after={<Photo />}
      className="max-w-lg"
    />
  );
}

/** Use two `<img>` of the same size here. */
function Photo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" className={className}>
      <path fill="#8ecbe8" d="M0 0h600v400H0z" />
      <circle cx="430" cy="120" r="44" fill="#ffe08a" />
      <path fill="#7ba7b8" d="m0 270 120-110 90 70 110-120 140 130 60-50 80 60v150H0z" />
      <path fill="#3f8f5b" d="M0 300q150-70 300-20t300-30v150H0z" />
      <path fill="#2a6b45" d="M0 350q180-60 330-10t270-20v80H0z" />
    </svg>
  );
}
