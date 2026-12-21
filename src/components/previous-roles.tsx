import { previousRoles } from "@/data/roles";

/** Compact "previously" list under the About copy. Data: src/data/roles.ts. */
export function PreviousRoles() {
  if (previousRoles.length === 0) return null;

  return (
    <div className="mt-12 border-t border-border/60 pt-6">
      <h3 className="font-mono text-xs font-normal lowercase tracking-[0.08em] text-muted-foreground">
        previously
      </h3>
      <ul className="mt-4 space-y-2 font-mono text-sm">
        {previousRoles.map((role) => (
          <li
            key={`${role.company}-${role.title}`}
            className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
          >
            <span>
              <span className="lowercase">{role.title}</span>
              <span className="text-muted-foreground"> @ </span>
              {role.url ? (
                <a
                  href={role.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lowercase underline-offset-4 transition-colors hover:text-brand hover:underline"
                >
                  {role.company}
                </a>
              ) : (
                <span className="lowercase">{role.company}</span>
              )}
            </span>
            <span className="shrink-0 text-xs lowercase text-muted-foreground">
              {role.period}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
