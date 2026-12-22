"use client";

import { useQuery } from "convex/react";
import { api } from "@lendloop/backend/api";

// undefined while loading, null when the profile does not exist yet.
export const useMe = () => useQuery(api.modules.users.controller.me)?.data;
