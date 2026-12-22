import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ToolIcon } from "@/shared/components/ToolIcon";
import { Button, ChoiceGroup, Field, Input, ModalFooter, Textarea } from "@/shared/components/ui";
import type { useSaveTool } from "../hooks/useSaveTool";
import { categories, conditions, toolSchema, type ToolValues } from "../schema";

export function ToolForm({ initial, submitLabel, action, onSubmit }: {
  initial?: ToolValues;
  submitLabel: string;
  action: Pick<ReturnType<typeof useSaveTool>, "busy" | "alert" | "fieldError">;
  onSubmit: (values: ToolValues) => void;
}) {
  const { busy, alert, fieldError } = action;
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(toolSchema),
    defaultValues: initial ?? { name: "", condition: "Good", description: "" },
  });
  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit((values) => onSubmit(values))}>
      <Field label="Name" error={errors.name?.message ?? fieldError("name")}>
        <Input {...register("name")} aria-required aria-invalid={!!errors.name} />
      </Field>
      <ChoiceGroup label="Category" options={categories} input={register("category")} error={errors.category?.message}
        className="grid-cols-3 sm:grid-cols-5">
        {(value) => <ToolIcon category={value} className="size-9" />}
      </ChoiceGroup>
      <ChoiceGroup label="Condition" options={conditions} input={register("condition")} error={errors.condition?.message}
        className="grid-cols-3" />
      <Field label="Short description" error={errors.description?.message ?? fieldError("description")}>
        <Textarea rows={2} {...register("description")} aria-invalid={!!errors.description} />
      </Field>
      <ModalFooter>
        {alert}
        <div className="flex justify-end"><Button disabled={busy}>{submitLabel}</Button></div>
      </ModalFooter>
    </form>
  );
}
