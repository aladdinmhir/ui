import { Button } from "@/components/ui/button";
import { CheckboxGroup } from "@/components/ui/checkbox";
import { Drawer, DrawerClose, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { Slider } from "@/components/ui/slider";

export default function DrawerExample() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Filters</DrawerTrigger>
      <DrawerContent
        title="Filters"
        description="The rooms behind it stay where they are."
        footer={
          <>
            <DrawerClose render={<Button variant="secondary" />}>Cancel</DrawerClose>
            <DrawerClose render={<Button />}>Show 24 rooms</DrawerClose>
          </>
        }
      >
        <div className="flex flex-col gap-8">
          <Slider
            label="Price per night"
            defaultValue={[60, 180]}
            max={300}
            step={10}
            format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
          />
          <CheckboxGroup
            label="It has to have"
            defaultValue={["wifi"]}
            options={[
              { value: "wifi", label: "Wi-Fi" },
              { value: "breakfast", label: "Breakfast" },
              { value: "parking", label: "A place to park" },
              { value: "pets", label: "Room for a dog" },
            ]}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
