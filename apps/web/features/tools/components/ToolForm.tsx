import { category, condition } from "@lendloop/backend/schema";
import { Button, ChoiceGroup, Field, Input, ModalFooter, Textarea } from "@/shared/components/ui";
import type { useSaveTool } from "../hooks/useSaveTool";
import type { ToolValues } from "../types";
import { ToolIcon } from "@/shared/components/ToolIcon";

const categories = category.members.map(({ value }) => value);
const conditions = condition.members.map(({ value }) => value);

export function ToolForm({ initial, submitLabel, action, onSubmit }: {
  initial?: ToolValues;
  submitLabel: string;
  action: Pick<ReturnType<typeof useSaveTool>, "busy" | "alert" | "fieldError">;
  onSubmit: (values: ToolValues) => void;
}) {
  const { busy, alert, fieldError } = action;
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)) as ToolValues);
      }}
    >
      <Field label="Name" error={fieldError("name")}>
        <Input name="name" required maxLength={80} defaultValue={initial?.name} />
      </Field>
      <ChoiceGroup label="Category" name="category" options={categories} defaultValue={initial?.category}
        className="grid-cols-3 sm:grid-cols-5">
        {(value) => <ToolIcon category={value} className="size-9" />}
      </ChoiceGroup>
      <ChoiceGroup label="Condition" name="condition" options={conditions} defaultValue={initial?.condition ?? "Good"}
        className="grid-cols-3" />
      <Field label="Short description" error={fieldError("description")}>
        <Textarea rows={2} name="description" maxLength={500} defaultValue={initial?.description} />
      </Field>
      <ModalFooter>
        {alert}
        <Button className="w-full" disabled={busy}>{submitLabel}</Button>
      </ModalFooter>
    </form>
  );
}
