"use client";

import { signOut } from "next-auth/react";
import { type ChangeEvent, type FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckIcon,
  DownloadIcon,
  LoadIcon,
  LockIcon,
  MailIcon,
  SaveIcon,
  TrashIcon,
  UserIcon,
} from "../icons";

type Account = {
  email: string;
  name: string | null;
};

export function SettingsForm({ account }: { account: Account }) {
  const router = useRouter();
  const importInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(account.name ?? "");
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileBusy, setProfileBusy] = useState(false);

  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordBusy, setPasswordBusy] = useState(false);

  const [dataMessage, setDataMessage] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [dataBusy, setDataBusy] = useState<"export" | "import" | null>(null);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function onSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileError(null);
    setProfileMessage(null);
    setProfileBusy(true);

    try {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await response.json()) as { error?: string; name?: string };
      if (!response.ok) {
        setProfileError(data.error ?? "Could not save profile.");
        return;
      }
      setName(data.name ?? name);
      setProfileMessage("Saved");
      router.refresh();
    } catch {
      setProfileError("Could not save profile.");
    } finally {
      setProfileBusy(false);
    }
  }

  async function onChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    setPasswordBusy(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const currentPassword = String(formData.get("currentPassword") ?? "");
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      setPasswordBusy(false);
      return;
    }

    try {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setPasswordError(data.error ?? "Could not change password.");
        return;
      }
      form.reset();
      setPasswordMessage("Updated");
    } catch {
      setPasswordError("Could not change password.");
    } finally {
      setPasswordBusy(false);
    }
  }

  async function onExportData() {
    setDataError(null);
    setDataMessage(null);
    setDataBusy("export");
    try {
      const response = await fetch("/api/data/export");
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setDataError(data?.error ?? "Could not export data.");
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `battle-forge-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setDataMessage("Exported characters, matchups, and stories.");
    } catch {
      setDataError("Could not export data.");
    } finally {
      setDataBusy(null);
    }
  }

  async function onImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setDataError(null);
    setDataMessage(null);
    setDataBusy("import");
    try {
      const text = await file.text();
      let body: unknown;
      try {
        body = JSON.parse(text) as unknown;
      } catch {
        setDataError("That file is not valid JSON.");
        return;
      }

      const response = await fetch("/api/data/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as {
        error?: string;
        imported?: { characters: number; matchups: number; stories: number };
      };
      if (!response.ok) {
        setDataError(data.error ?? "Could not import data.");
        return;
      }
      const imported = data.imported ?? { characters: 0, matchups: 0, stories: 0 };
      setDataMessage(
        `Imported ${imported.characters} characters, ${imported.matchups} matchups, ${imported.stories} stories.`,
      );
      router.refresh();
    } catch {
      setDataError("Could not import data.");
    } finally {
      setDataBusy(null);
    }
  }

  async function onDeleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDeleteError(null);
    setDeleteBusy(true);

    const form = event.currentTarget;
    const password = String(new FormData(form).get("password") ?? "");

    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setDeleteError(data.error ?? "Could not delete account.");
        return;
      }
      await signOut({ callbackUrl: "/" });
    } catch {
      setDeleteError("Could not delete account.");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <main className="settings">
      <header className="settings-hero">
        <p className="settings-kicker">
          <a href="/">← Battle Forge</a>
        </p>
        <h1>{name.trim() || "Settings"}</h1>
        <p className="settings-email">
          <MailIcon />
          <span>{account.email}</span>
        </p>
      </header>

      <div className="settings-sheet">
        <form className="settings-block" onSubmit={(event) => void onSaveProfile(event)}>
          <p className="settings-block-label">
            <UserIcon />
            Name
          </p>
          <label className="settings-field">
            <span className="visually-hidden">Name</span>
            <input
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <div className="settings-foot">
            <button type="submit" className="copy-kit copy-kit-icon" disabled={profileBusy}>
              <CheckIcon />
              {profileBusy ? "Saving…" : "Save name"}
            </button>
            {profileError ? <p className="settings-note settings-note-error">{profileError}</p> : null}
            {profileMessage ? <p className="settings-note">{profileMessage}</p> : null}
          </div>
        </form>

        <form className="settings-block" onSubmit={(event) => void onChangePassword(event)}>
          <p className="settings-block-label">
            <LockIcon />
            Password
          </p>
          <label className="settings-field">
            <span>Current password</span>
            <input name="currentPassword" type="password" autoComplete="current-password" required />
          </label>
          <label className="settings-field">
            <span>New password</span>
            <input name="newPassword" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          <label className="settings-field">
            <span>Confirm new password</span>
            <input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          <div className="settings-foot">
            <button type="submit" className="copy-kit copy-kit-icon" disabled={passwordBusy}>
              <LockIcon />
              {passwordBusy ? "Updating…" : "Update password"}
            </button>
            {passwordError ? <p className="settings-note settings-note-error">{passwordError}</p> : null}
            {passwordMessage ? <p className="settings-note">{passwordMessage}</p> : null}
          </div>
        </form>

        <div className="settings-block">
          <p className="settings-block-label">
            <SaveIcon />
            Library backup
          </p>
          <p className="settings-help">
            Export or import saved characters, matchups, and stories. Your email, name, and password are never
            included.
          </p>
          <div className="settings-foot settings-foot-row">
            <button
              type="button"
              className="copy-kit copy-kit-icon"
              disabled={dataBusy !== null}
              onClick={() => void onExportData()}
            >
              <DownloadIcon />
              {dataBusy === "export" ? "Exporting…" : "Export JSON"}
            </button>
            <button
              type="button"
              className="copy-kit copy-kit-icon"
              disabled={dataBusy !== null}
              onClick={() => importInputRef.current?.click()}
            >
              <LoadIcon />
              {dataBusy === "import" ? "Importing…" : "Import JSON"}
            </button>
            <input
              ref={importInputRef}
              className="visually-hidden"
              type="file"
              accept="application/json,.json"
              onChange={(event) => void onImportFile(event)}
            />
          </div>
          {dataError ? <p className="settings-note settings-note-error">{dataError}</p> : null}
          {dataMessage ? <p className="settings-note">{dataMessage}</p> : null}
        </div>
      </div>

      <footer className="settings-footer">
        {!confirmDelete ? (
          <button type="button" className="settings-delete-trigger" onClick={() => setConfirmDelete(true)}>
            <TrashIcon />
            Delete account
          </button>
        ) : (
          <form className="settings-delete-form" onSubmit={(event) => void onDeleteAccount(event)}>
            <p>Enter your password to permanently delete this account and every saved character.</p>
            <label className="settings-field">
              <span>Password</span>
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
            <div className="settings-foot">
              <button type="submit" className="settings-delete settings-delete-icon" disabled={deleteBusy}>
                <TrashIcon />
                {deleteBusy ? "Deleting…" : "Delete forever"}
              </button>
              <button
                type="button"
                className="settings-cancel"
                onClick={() => {
                  setConfirmDelete(false);
                  setDeleteError(null);
                }}
              >
                Cancel
              </button>
            </div>
            {deleteError ? <p className="settings-note settings-note-error">{deleteError}</p> : null}
          </form>
        )}
      </footer>
    </main>
  );
}
