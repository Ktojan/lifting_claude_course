"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Interactive UI only (no data fetching): shadcn's Popover/Calendar need an
// onSelect handler, which a server component cannot pass. Collapsed by default.
export function DatePicker({ value }: { value: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const selected = parseISO(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" />}>
        {format(selected, "do MMM yyyy")}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="center">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={(day) => {
            // Deselecting yields undefined: keep the current date.
            if (!day) return;
            setOpen(false);
            router.push(`/dashboard?date=${format(day, "yyyy-MM-dd")}`);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
