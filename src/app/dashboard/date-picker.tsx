"use client";

import { useRouter } from "next/navigation";

export function DatePicker({ value }: { value: string }) {
  const router = useRouter();

  return (
    <label className="flex items-center gap-2 text-sm font-medium">
      Date
      <input
        type="date"
        value={value}
        onChange={(e) => {
          // Cleared input yields "" — ignore it and keep the current date.
          if (e.target.value) {
            router.push(`/dashboard?date=${e.target.value}`);
          }
        }}
        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
      />
    </label>
  );
}
