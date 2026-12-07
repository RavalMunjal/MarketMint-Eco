"use client";

import { useActionState, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { updateProfileAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ActionResult } from "@/types";

interface ProfileFormProps {
  initialName: string;
  email: string;
  role: string;
}

const initialState: ActionResult<{ name: string }> = {
  success: false,
  message: "",
};

export function ProfileForm({ initialName, email, role }: ProfileFormProps) {
  const { update } = useSession();
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState
  );
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (state.success && state.data?.name) {
      update({ name: state.data.name });
    }
  }, [state, update]);

  return (
    <form
      action={formAction}
      className="rounded-xl border border-[#E2E5DF] bg-white p-6 space-y-5"
    >
      <h2 className="text-lg font-bold text-[#183C32]">Account Information</h2>

      {state.message && (
        <div
          role={state.success ? "status" : "alert"}
          className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
            state.success
              ? "border-[#b9cbb7] bg-[#DCE5DB] text-[#183C32]"
              : "border-[#f3c6c2] bg-[#fdeceb] text-[#B42318]"
          }`}
        >
          {state.success ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{state.message}</span>
        </div>
      )}

      <Input
        id="profile-name"
        name="name"
        type="text"
        label="Full Name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={state.fieldErrors?.name?.[0]}
      />

      <Input
        id="profile-email"
        type="email"
        label="Email Address (Read-only)"
        value={email}
        disabled
        className="bg-[#F6F4EE] text-[#6b7570]"
      />

      <div className="flex items-center justify-between rounded-lg border border-[#E2E5DF] bg-[#F6F4EE] px-4 py-3 text-sm">
        <span className="font-medium text-[#525e58]">Account Role</span>
        <span className="font-semibold text-[#183C32]">{role}</span>
      </div>

      <Button type="submit" variant="primary" disabled={isPending}>
        {isPending ? "Saving..." : "Update Name"}
      </Button>
    </form>
  );
}
