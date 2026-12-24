import { Avatar } from "@/components/ui/avatar";

const people = [
  { name: "Ada Lovelace", email: "ada@example.com" },
  { name: "Grace Hopper", email: "grace@example.com" },
];

export default function AvatarExample() {
  return (
    <ul className="flex flex-col gap-3 text-sm">
      {people.map(({ name, email }) => (
        <li key={email} className="flex items-center gap-3">
          <Avatar name={name} />
          <div>
            <p className="font-semibold">{name}</p>
            <p className="text-muted-foreground">{email}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
