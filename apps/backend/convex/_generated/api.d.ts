/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as http from "../http.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_errors from "../lib/errors.js";
import type * as lib_hmac from "../lib/hmac.js";
import type * as lib_log from "../lib/log.js";
import type * as lib_pagination from "../lib/pagination.js";
import type * as modules_loans_controller from "../modules/loans/controller.js";
import type * as modules_loans_service from "../modules/loans/service.js";
import type * as modules_n8n_notifications from "../modules/n8n/notifications.js";
import type * as modules_n8n_reminders from "../modules/n8n/reminders.js";
import type * as modules_tools_controller from "../modules/tools/controller.js";
import type * as modules_tools_internal from "../modules/tools/internal.js";
import type * as modules_tools_service from "../modules/tools/service.js";
import type * as modules_users_controller from "../modules/users/controller.js";
import type * as modules_users_internal from "../modules/users/internal.js";
import type * as modules_users_service from "../modules/users/service.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  http: typeof http;
  "lib/auth": typeof lib_auth;
  "lib/errors": typeof lib_errors;
  "lib/hmac": typeof lib_hmac;
  "lib/log": typeof lib_log;
  "lib/pagination": typeof lib_pagination;
  "modules/loans/controller": typeof modules_loans_controller;
  "modules/loans/service": typeof modules_loans_service;
  "modules/n8n/notifications": typeof modules_n8n_notifications;
  "modules/n8n/reminders": typeof modules_n8n_reminders;
  "modules/tools/controller": typeof modules_tools_controller;
  "modules/tools/internal": typeof modules_tools_internal;
  "modules/tools/service": typeof modules_tools_service;
  "modules/users/controller": typeof modules_users_controller;
  "modules/users/internal": typeof modules_users_internal;
  "modules/users/service": typeof modules_users_service;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
