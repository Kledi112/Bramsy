import { useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Camera, Loader2 } from "lucide-react";
import { UserAccountMenu } from "@/components/dashboard/UserAccountMenu";
import { UserAvatar } from "@/components/dashboard/UserAvatar";
import {
  changePassword,
  removeAvatar,
  uploadAvatar,
  type AuthUser,
} from "@/lib/auth";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "brand", label: "Brand" },
  { id: "notifications", label: "Notifications" },
  { id: "integrations", label: "Integrations" },
  { id: "billing", label: "Billing" },
] as const;

type TabId = (typeof TABS)[number]["id"];

type SettingsSearch = {
  tab?: TabId;
};

function isTabId(value: unknown): value is TabId {
  return TABS.some((tab) => tab.id === value);
}

export const Route = createFileRoute("/dashboard/settings")({
  validateSearch: (search: Record<string, unknown>): SettingsSearch => ({
    tab: isTabId(search.tab) ? search.tab : undefined,
  }),
  component: SettingsPage,
});

const panel = "rounded-2xl border border-black/10 bg-white";

const PASSWORD_ALLOWED = /^[A-Za-z0-9!@#$%^&*()_+\-=[\]{}:,.?]*$/;
const PASSWORD_SQL_META = /['";\\]|--|\/\*|\*\//;

/** Live keystroke check — not deferred until the field is complete. */
function passwordKeyError(value: string): string | null {
  if (!value) return null;
  if (PASSWORD_SQL_META.test(value) || !PASSWORD_ALLOWED.test(value)) {
    return "Password contains invalid characters.";
  }
  if (value.length < 8 || value.length > 12) {
    return "Password must be 8–12 characters.";
  }
  return null;
}

function confirmPasswordKeyError(confirm: string, next: string): string | null {
  if (!confirm) return null;
  if (confirm !== next) return "New passwords do not match.";
  return null;
}

function SettingsPage() {
  const { user: routeUser } = Route.useRouteContext() as { user: AuthUser };
  const { tab: tabFromSearch } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [user, setUser] = useState<AuthUser>(routeUser);
  const tab: TabId = tabFromSearch ?? "profile";
  const setTab = (next: TabId) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        tab: next === "profile" ? undefined : next,
      }),
      replace: true,
    });
  };
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(routeUser.fullName);
  const [email, setEmail] = useState(routeUser.email);
  const [role, setRole] = useState("Brand manager");
  const [twoFactor, setTwoFactor] = useState(true);
  const [emailDigests, setEmailDigests] = useState(true);
  const [matchAlerts, setMatchAlerts] = useState(true);
  const [requestAlerts, setRequestAlerts] = useState(true);
  const [campaignUpdates, setCampaignUpdates] = useState(false);
  const [brandName, setBrandName] = useState("Aura Botanics");
  const [website, setWebsite] = useState("https://aurabotanics.example");
  const [category, setCategory] = useState("Clean beauty");
  const [markets, setMarkets] = useState("EU · UK");
  const [about, setAbout] = useState(
    "Plant-based skincare for everyday recovery rituals.",
  );
  const [saved, setSaved] = useState(false);

  const [changeOpen, setChangeOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const handleSave = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  const handleAvatarPick = async (file: File | undefined) => {
    if (!file) return;
    setAvatarError(null);
    setAvatarBusy(true);
    try {
      const next = await uploadAvatar(file);
      setUser(next);
    } catch (err) {
      setAvatarError(
        err instanceof Error ? err.message : "Could not upload image.",
      );
    } finally {
      setAvatarBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAvatarRemove = async () => {
    setAvatarError(null);
    setAvatarBusy(true);
    try {
      const next = await removeAvatar();
      setUser(next);
    } catch (err) {
      setAvatarError(
        err instanceof Error ? err.message : "Could not remove image.",
      );
    } finally {
      setAvatarBusy(false);
    }
  };

  const newPasswordError = passwordKeyError(newPassword);
  const confirmPasswordError = confirmPasswordKeyError(
    confirmPassword,
    newPassword,
  );
  const passwordFormReady =
    !newPasswordError &&
    !confirmPasswordError &&
    currentPassword.length > 0 &&
    newPassword.length > 0 &&
    confirmPassword.length > 0 &&
    currentPassword !== newPassword;

  const handlePasswordChange = async () => {
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!passwordFormReady) {
      if (currentPassword === newPassword && newPassword.length > 0) {
        setPasswordError(
          "New password must be different from your current password.",
        );
      }
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Password updated.");
      setChangeOpen(false);
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : "Could not change password.",
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="relative flex w-full flex-col gap-4 sm:pr-4 lg:h-full lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-5">
      <header className="flex shrink-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Settings
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Manage your brand profile, team, and preferences.
          </p>
        </div>
        <UserAccountMenu
          name={user.fullName}
          avatarUrl={user.avatarUrl}
          avatarClassName="h-9 w-9 text-sm"
        />
      </header>

      <nav
        className="scrollbar-hide flex min-h-10 shrink-0 items-end gap-x-5 overflow-x-auto border-b border-black/10"
        aria-label="Settings sections"
      >
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "-mb-px shrink-0 border-b-2 pb-2.5 text-sm whitespace-nowrap transition-colors",
                active
                  ? "border-foreground font-semibold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {tab === "profile" ? (
        <div className="flex flex-col gap-3">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <section className={cn(panel, "p-5 sm:p-6")}>
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Account
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Update how you appear across Bramsy.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <div className="relative">
                  <UserAvatar
                    name={fullName || user.fullName}
                    avatarUrl={user.avatarUrl}
                    className="h-16 w-16 text-base"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={avatarBusy}
                    className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-foreground shadow-sm transition hover:bg-black/5 disabled:opacity-60"
                    aria-label="Upload profile picture"
                  >
                    {avatarBusy ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Camera size={14} strokeWidth={1.75} />
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) =>
                      void handleAvatarPick(event.target.files?.[0])
                    }
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {fullName || user.fullName}
                  </p>
                  <p className="text-xs text-muted-foreground">{email}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={avatarBusy}
                      className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium text-foreground transition hover:bg-black/5 disabled:opacity-60"
                    >
                      {user.avatarUrl ? "Change photo" : "Add photo"}
                    </button>
                    {user.avatarUrl ? (
                      <button
                        type="button"
                        onClick={() => void handleAvatarRemove()}
                        disabled={avatarBusy}
                        className="rounded-full px-3 py-1 text-xs font-medium text-muted-foreground transition hover:bg-black/5 disabled:opacity-60"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    JPEG, PNG, or WebP · max 1 MB
                  </p>
                  {avatarError ? (
                    <p className="mt-1 text-xs text-red-600">{avatarError}</p>
                  ) : null}
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <Field
                  id="full-name"
                  label="Full name"
                  value={fullName}
                  onChange={setFullName}
                />
                <Field
                  id="email"
                  label="Email"
                  type="email"
                  value={email}
                  onChange={setEmail}
                />
                <Field
                  id="role"
                  label="Role"
                  value={role}
                  onChange={setRole}
                />
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#111827] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 sm:w-auto"
                >
                  Save changes
                </button>
                {saved ? (
                  <span className="text-sm text-primary">Saved</span>
                ) : null}
              </div>
            </section>

            <section className={cn(panel, "p-5 sm:p-6")}>
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Security
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Protect access to your workspace.
              </p>

              <ul className="mt-5 divide-y divide-black/10">
                <li className="py-3.5 first:pt-0">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        Password
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Use 8–12 characters
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setChangeOpen((open) => !open);
                        setPasswordError(null);
                        setPasswordSuccess(null);
                      }}
                      className="rounded-full border border-black/10 px-3.5 py-1.5 text-sm font-medium text-foreground transition hover:bg-black/5"
                    >
                      {changeOpen ? "Cancel" : "Change"}
                    </button>
                  </div>

                  {passwordSuccess && !changeOpen ? (
                    <p className="mt-2 text-xs text-primary">{passwordSuccess}</p>
                  ) : null}

                  {changeOpen ? (
                    <div className="mt-4 grid gap-3">
                      <Field
                        id="current-password"
                        label="Current password"
                        type="password"
                        value={currentPassword}
                        onChange={(value) => {
                          setCurrentPassword(value);
                          setPasswordError(null);
                        }}
                        maxLength={12}
                        autoComplete="current-password"
                      />
                      <Field
                        id="new-password"
                        label="New password"
                        type="password"
                        value={newPassword}
                        onChange={(value) => {
                          setNewPassword(value);
                          setPasswordError(null);
                        }}
                        error={newPasswordError}
                        maxLength={12}
                        autoComplete="new-password"
                      />
                      <Field
                        id="confirm-password"
                        label="Confirm new password"
                        type="password"
                        value={confirmPassword}
                        onChange={(value) => {
                          setConfirmPassword(value);
                          setPasswordError(null);
                        }}
                        error={confirmPasswordError}
                        maxLength={12}
                        autoComplete="new-password"
                      />
                      {passwordError ? (
                        <p className="text-xs text-red-600">{passwordError}</p>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => void handlePasswordChange()}
                        disabled={passwordSaving || !passwordFormReady}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111827] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60 sm:w-fit"
                      >
                        {passwordSaving ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : null}
                        {passwordSaving ? "Updating…" : "Update password"}
                      </button>
                    </div>
                  ) : null}
                </li>
                <li className="flex items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Two-factor authentication
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Add a second step when signing in
                    </p>
                  </div>
                  <Toggle
                    checked={twoFactor}
                    onChange={setTwoFactor}
                    label="Two-factor authentication"
                  />
                </li>
                <li className="flex items-center justify-between gap-3 py-3.5 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Active sessions
                    </p>
                    <p className="text-xs text-muted-foreground">
                      1 device signed in
                    </p>
                  </div>
                  <span className="text-sm font-medium tabular-nums text-muted-foreground">
                    1
                  </span>
                </li>
              </ul>
            </section>
          </div>

          <section className={cn(panel, "p-5 sm:p-6")}>
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Preferences
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose what you hear about from Bramsy.
            </p>

            <ul className="mt-5 divide-y divide-black/10">
              <PreferenceRow
                title="Email digests"
                description="Weekly summary of matches and campaign activity"
                checked={emailDigests}
                onChange={setEmailDigests}
              />
              <PreferenceRow
                title="Partner match alerts"
                description="Notify me when a strong complementary brand appears"
                checked={matchAlerts}
                onChange={setMatchAlerts}
              />
            </ul>
          </section>
        </div>
      ) : null}

      {tab === "brand" ? (
        <section className={cn(panel, "p-5 sm:p-6")}>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Brand profile
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Details partners see when matching with you.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field
              id="brand-name"
              label="Brand name"
              value={brandName}
              onChange={setBrandName}
            />
            <Field
              id="website"
              label="Website"
              value={website}
              onChange={setWebsite}
            />
            <Field
              id="category"
              label="Category"
              value={category}
              onChange={setCategory}
            />
            <Field
              id="markets"
              label="Primary markets"
              value={markets}
              onChange={setMarkets}
            />
          </div>
          <div className="mt-4">
            <label
              htmlFor="brand-bio"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              About
            </label>
            <textarea
              id="brand-bio"
              rows={4}
              value={about}
              onChange={(event) => setAbout(event.target.value)}
              className="w-full resize-none rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[#111827] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 sm:w-auto"
          >
            Save brand profile
          </button>
        </section>
      ) : null}

      {tab === "notifications" ? (
        <section className={cn(panel, "p-5 sm:p-6")}>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Notifications
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Control alerts for partnerships and campaigns.
          </p>
          <ul className="mt-5 divide-y divide-black/10">
            <PreferenceRow
              title="Incoming partnership requests"
              description="Alert when another brand wants to collaborate"
              checked={requestAlerts}
              onChange={setRequestAlerts}
            />
            <PreferenceRow
              title="Partner match alerts"
              description="Strong complementary brand opportunities"
              checked={matchAlerts}
              onChange={setMatchAlerts}
            />
            <PreferenceRow
              title="Campaign updates"
              description="Milestones, asset deadlines, and launch reminders"
              checked={campaignUpdates}
              onChange={setCampaignUpdates}
            />
            <PreferenceRow
              title="Email digests"
              description="Weekly summary instead of real-time noise"
              checked={emailDigests}
              onChange={setEmailDigests}
            />
          </ul>
        </section>
      ) : null}

      {tab === "integrations" ? (
        <section className={cn(panel, "p-5 sm:p-6")}>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Integrations
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Connect commerce tools to unlock verified performance metrics.
          </p>
          <ul className="mt-5 divide-y divide-black/10">
            {[
              {
                name: "Shopify",
                detail: "Orders & revenue sync enabled",
                connected: true,
              },
              {
                name: "Klaviyo",
                detail: "Email & audience activation",
                connected: false,
              },
              {
                name: "Meta Ads",
                detail: "Paid partnership attribution",
                connected: false,
              },
            ].map((item) => (
              <li
                key={item.name}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {item.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                </div>
                <button
                  type="button"
                  className={cn(
                    "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition",
                    item.connected
                      ? "border border-black/10 text-foreground hover:bg-black/5"
                      : "bg-[#111827] text-white hover:opacity-90",
                  )}
                >
                  {item.connected ? "Manage" : "Connect"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === "billing" ? (
        <section className={cn(panel, "p-5 sm:p-6")}>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Billing
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your current plan and payment details.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { label: "Plan", value: "Growth" },
              { label: "Billing cycle", value: "Monthly" },
              { label: "Next invoice", value: "Sep 1, 2026" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-black/10 bg-[#f7f8fa] px-4 py-3"
              >
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              className="inline-flex w-full items-center justify-center rounded-full bg-[#111827] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 sm:w-auto"
            >
              Manage subscription
            </button>
            <button
              type="button"
              className="inline-flex w-full items-center justify-center rounded-full border border-black/10 px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-black/5 sm:w-auto"
            >
              View invoices
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  error,
  maxLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  error?: string | null;
  maxLength?: number;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-foreground"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-10 w-full rounded-xl border bg-white px-3 text-sm text-foreground outline-none transition focus:ring-2",
          error
            ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
            : "border-black/10 focus:border-primary focus:ring-primary/20",
        )}
      />
      {error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

function PreferenceRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <li className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </li>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors",
        checked ? "bg-primary" : "bg-black/15",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}
