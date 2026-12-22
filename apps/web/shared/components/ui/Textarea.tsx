import { control } from "./control";

export function Textarea(props: React.ComponentProps<"textarea">) {
  return <textarea className={control} {...props} />;
}
