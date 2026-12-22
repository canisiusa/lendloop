import { api } from "@lendloop/backend/api";
import { useAction } from "@/shared/hooks/useAction";
import type { Loan } from "../types";

export function useIncomingActions(loan: Loan) {
  const decide = useAction(api.modules.loans.controller.decide);
  const markReturned = useAction(api.modules.loans.controller.markReturned);
  const loanId = loan._id;
  return {
    approve: () => decide.run({ loanId, approve: true }),
    decline: () => decide.run({ loanId, approve: false }),
    markReturned: () => markReturned.run({ loanId }),
    busy: decide.busy || markReturned.busy,
    alert: decide.alert || markReturned.alert,
  };
}
