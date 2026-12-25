import { Rating, Stars } from "@/components/ui/rating";

export default function RatingExample() {
  return (
    <div className="flex flex-col gap-8">
      <Rating
        label="How was your stay?"
        name="stars"
        words={["Bad", "Not great", "Okay", "Good", "Wonderful"]}
      />
      <Stars value={4.3} votes={128} />
    </div>
  );
}
