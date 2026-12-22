import { useState } from "react";
import { api } from "@lendloop/backend/api";
import { category } from "@lendloop/backend/schema";
import { useList } from "@/shared/hooks/useList";

const categories = category.members.map(({ value }) => value);

export function useToolBoard() {
  const [filter, setFilter] = useState<(typeof categories)[number]>();
  return { ...useList(api.modules.tools.controller.list, { category: filter }), filter, setFilter, categories };
}
