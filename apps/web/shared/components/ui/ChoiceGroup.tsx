// Pick one option among a few visible ones. Real radio buttons, so arrow keys work.
export function ChoiceGroup<T extends string>({ label, name, options, defaultValue, className, children }: {
  label: string;
  name: string;
  options: T[];
  defaultValue?: T;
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
            <input type="radio" name={name} value={option} defaultChecked={option === defaultValue} required
              className="absolute inset-0 cursor-pointer opacity-0" />
            {children?.(option)}
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
