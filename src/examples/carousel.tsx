import { Carousel } from "@/components/ui/carousel";

const trips = [
  { place: "Lofoten", time: "6 days", sky: "from-sky-200 to-slate-100" },
  { place: "Madeira", time: "5 days", sky: "from-emerald-200 to-lime-50" },
  { place: "Puglia", time: "7 days", sky: "from-amber-200 to-orange-50" },
  { place: "Madrid", time: "3 days", sky: "from-rose-200 to-orange-50" },
  { place: "Azores", time: "8 days", sky: "from-teal-200 to-sky-50" },
];

export default function CarouselExample() {
  return (
    <Carousel label="Trips" slideClassName="w-52 max-w-[80%]" className="w-xl max-w-full">
      {trips.map(({ place, time, sky }) => (
        <a
          key={place}
          href="#carousel"
          className={`flex h-60 flex-col justify-end rounded-xl bg-linear-to-b p-4 text-black no-underline focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset forced-colors:border ${sky}`}
        >
          <span className="text-lg font-bold">{place}</span>
          <span className="text-sm">{time}</span>
        </a>
      ))}
    </Carousel>
  );
}
