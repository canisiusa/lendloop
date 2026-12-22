"use client";

import { useState } from "react";
import { api } from "@lendloop/backend/api";
import { Button, List, PageTitle } from "@/shared/components/ui";
import { useList } from "@/shared/hooks/useList";
import { EmptyListings } from "../components/EmptyListings";
import { ListingCard } from "../components/ListingCard";
import { ToolDialog } from "../components/ToolDialog";

export function MyListings() {
  const { items, more } = useList(api.modules.tools.controller.mine, {});
  const [adding, setAdding] = useState(false);
  const add = () => setAdding(true);
  return (
    <>
      <PageTitle
        hint="Tools you lend to your neighbors. You approve every request."
        action={!!items?.length && <Button variant="accent" onClick={add}>List a tool</Button>}
      >
        My listings
      </PageTitle>
      <List items={items} empty={<EmptyListings onAdd={add} />} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(tool) => <ListingCard key={tool._id} tool={tool} />}
      </List>
      {more}
      {adding && <ToolDialog onClose={() => setAdding(false)} />}
    </>
  );
}
