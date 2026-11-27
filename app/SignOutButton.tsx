"use client";

import { signOut } from "next-auth/react";
import { SignOutIcon } from "./icons";

export function SignOutButton() {
  return (
    <button
      type="button"
      className="account-link account-button account-link-icon"
      onClick={() => void signOut({ callbackUrl: "/" })}
    >
      <SignOutIcon />
      Sign out
    </button>
  );
}
