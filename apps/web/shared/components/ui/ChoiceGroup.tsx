// Pick one option among a few visible ones. Real radio buttons, so arrow keys work.
export function ChoiceGroup<T extends string>({ label, options, input, error, className, children }: {
  label: string;
  options: T[];
  input: React.ComponentProps<"input">; // name, ref and handlers shared by every radio button
  error?: string;
  className: string;
  children?: (option: T) => React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold">{label}</legend>
      <div className={`grid gap-2 ${className}`}>
        {options.map((option) => (
          <label
            key={option}
            className="relative flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-line p-2 text-center text-sm font-medium hover:border-forest has-checked:border-forest has-checked:bg-sage has-checked:font-semibold has-checked:text-forest has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest"
          >
            <input type="radio" {...input} value={option}
              className="absolute inset-0 cursor-pointer opacity-0" />
            {children?.(option)}
            {option}
          </label>
        ))}
      </div>
      {error && <p role="alert" className="mt-1 text-sm text-danger">{error}</p>}
    </fieldset>
  );
}
