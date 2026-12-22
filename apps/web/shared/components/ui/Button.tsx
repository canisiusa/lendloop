const variants = {
  primary: "bg-forest text-white hover:bg-ink",
  accent: "bg-ember text-white hover:bg-ink",
  outline: "border border-line bg-white text-ink hover:border-forest",
  // For actions that cannot be undone.
  danger: "border border-danger/40 bg-danger-soft text-danger hover:border-danger hover:bg-danger hover:text-white",
};

const sizes = {
  // Both sizes stay 44px high on phones, so they are easy to tap.
  md: "min-h-11 rounded-full px-4 text-sm lg:min-h-9",
  // For table rows.
  sm: "h-11 rounded-md px-2.5 text-xs whitespace-nowrap lg:h-7",
};

type Style = { variant?: keyof typeof variants; size?: keyof typeof sizes };

// For links and summaries that should look like a button.
export const buttonClass = ({ variant = "primary", size = "md" }: Style = {}) =>
  `inline-flex items-center justify-center font-semibold transition-colors disabled:opacity-50 ${variants[variant]} ${sizes[size]}`;

export function Button({ variant, size, className = "", ...props }: Style & React.ComponentProps<"button">) {
  return <button className={`${buttonClass({ variant, size })} ${className}`} {...props} />;
}
