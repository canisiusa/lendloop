// Filter button that stays pressed while selected.
export function Chip({ selected, ...props }: { selected: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      aria-pressed={selected}
      className="min-h-8 rounded-full border border-line bg-white px-3.5 text-sm pointer-coarse:min-h-11 font-semibold hover:border-forest aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-white"
      {...props}
    />
  );
}
