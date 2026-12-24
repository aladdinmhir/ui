import { Accordion, AccordionItem } from "@/components/ui/accordion";

export default function AccordionExample() {
  return (
    <Accordion defaultValue={["arrival"]}>
      <AccordionItem value="arrival" title="When will it arrive?">
        Within three working days. We send you a link to follow it.
      </AccordionItem>
      <AccordionItem value="returns" title="Can I send it back?">
        Yes, for 30 days. We pay for the label.
      </AccordionItem>
      <AccordionItem value="gifts" title="Do you wrap gifts?">
        We do. Tick the box at the checkout, and add a card if you like.
      </AccordionItem>
    </Accordion>
  );
}
