import { Button } from "@/shared/components/ui";
import { ToolIcon } from "@/shared/components/ToolIcon";

export function EmptyListings({ onAdd }: { onAdd: () => void }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white text-center">
      <div className="pegboard flex justify-center gap-6 py-10 sm:gap-14">
        {["Garden", "Power tools", "Kitchen"].map((category) => (
          <ToolIcon key={category} category={category} out className="size-20 sm:size-28" />
        ))}
      </div>
      <div className="px-6 py-10">
        <h2 className="font-display text-2xl">Nothing of yours on the board yet</h2>
        <p className="mx-auto mt-2 mb-6 max-w-md text-muted">
          List a tool you rarely use. Neighbors send a request, and you decide who borrows it.
        </p>
        <Button variant="accent" onClick={onAdd}>List your first tool</Button>
      </div>
    </section>
  );
}
