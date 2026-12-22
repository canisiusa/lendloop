// Hover never changes the color of a button, only its shade or its border.
const variants = {
  primary: "bg-forest text-white hover:brightness-95",
  accent: "bg-ember text-white hover:brightness-95",
  outline: "border border-line bg-white text-ink hover:border-forest",
  // For actions that cannot be undone.
  danger: "border border-danger/40 bg-danger-soft text-danger hover:border-danger",
};

const sizes = {
  // Compact with a mouse, 44px high on touch screens so they stay easy to tap.
  md: "min-h-8 rounded-full px-3.5 text-sm pointer-coarse:min-h-11",
  // For table rows.
  sm: "h-7 rounded-md px-2.5 text-xs whitespace-nowrap pointer-coarse:h-11",
};

type Style = { variant?: keyof typeof variants; size?: keyof typeof sizes };

// For links and summaries that should look like a button.
export const buttonClass = ({ variant = "primary", size = "md" }: Style = {}) =>
  `inline-flex items-center justify-center font-semibold transition disabled:opacity-50 ${variants[variant]} ${sizes[size]}`;

export function Button({ variant, size, className = "", ...props }: Style & React.ComponentProps<"button">) {
  return <button className={`${buttonClass({ variant, size })} ${className}`} {...props} />;
}
