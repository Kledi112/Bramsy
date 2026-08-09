import { cn } from "@/lib/utils";

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

type UserAvatarProps = {
  name: string;
  avatarUrl?: string | null;
  className?: string;
  textClassName?: string;
};

export function UserAvatar({
  name,
  avatarUrl,
  className,
  textClassName,
}: UserAvatarProps) {
  const initials = initialsFromName(name);

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={cn(
          "shrink-0 rounded-full object-cover bg-primary/15",
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-primary/15 font-bold text-primary",
        className,
        textClassName,
      )}
      aria-label={name}
    >
      {initials}
    </div>
  );
}
