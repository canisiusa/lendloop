import { control } from "./control";

export function Input(props: React.ComponentProps<"input">) {
  return <input className={control} {...props} />;
}
