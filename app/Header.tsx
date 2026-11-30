import { auth } from "@/auth";
import { SettingsIcon, SignInIcon, SwordsIcon, UserIcon, UserPlusIcon } from "./icons";
import { SignOutButton } from "./SignOutButton";

export async function Header() {
  const session = await auth();

  return (
    <header className="site-header">
      <a className="mark" href="/">
        <img className="mark-crest" src="/mark.svg" width={40} height={40} alt="" />
        <span>
          <span className="mark-kicker">Original characters</span>
          <span className="mark-name">Battle Forge</span>
        </span>
      </a>
      <nav className="account-nav" aria-label="Account">
        {session?.user ? (
          <>
            <a className="account-link account-link-icon" href="/matchups">
              <SwordsIcon />
              Matchups
            </a>
            <a className="account-link account-link-icon" href="/characters">
              <UserIcon />
              Characters
            </a>
            <a className="account-link account-link-icon" href="/settings">
              <SettingsIcon />
              Settings
            </a>
            <SignOutButton />
          </>
        ) : (
          <>
            <a className="account-link account-link-icon" href="/signin">
              <SignInIcon />
              Sign in
            </a>
            <a className="account-link account-primary account-link-icon" href="/register">
              <UserPlusIcon />
              Create account
            </a>
          </>
        )}
      </nav>
    </header>
  );
}
