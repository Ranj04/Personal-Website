"use client";

// Marks the intro as already played for this browser tab. Runs inline, as the
// HTML is parsed, so a repeat load never flashes the overlay before React
// hydrates (see the Next.js guide "How to prevent flash before hydration").
// SECURITY: a fixed string literal. Never interpolate values into it.
const MARK_SEEN = `try{var i=document.getElementById("intro");if(sessionStorage.getItem("intro-seen")){i.setAttribute("data-seen","")}else{sessionStorage.setItem("intro-seen","1")}}catch(e){}`;

/**
 * Opening sequence, shown once per tab session: the nav's prompt types itself
 * on a blank screen while a hairline loads across the nav's bottom edge, then
 * the page unrolls from under that line and the bar dissolves into the real
 * nav (same text, same position, so nothing jumps).
 *
 * Entirely CSS-driven (.intro-* in globals.css), so it finishes on its own
 * without JS and is skipped under prefers-reduced-motion. It never intercepts
 * input and is hidden from assistive tech; the page underneath renders and
 * animates as usual, so first paint and LCP are not held back.
 */
export function Intro() {
  return (
    <>
      <div
        id="intro"
        className="intro"
        aria-hidden="true"
        // The inline script may add data-seen before hydration; keep it.
        suppressHydrationWarning
      >
        <div className="intro-curtain" />
        <div className="intro-bar">
          {/* Mirrors the SiteNav row so the prompt lands exactly on the real one. */}
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6 sm:px-8">
            <span className="flex items-center font-mono text-sm tracking-tight text-foreground">
              ~/<span className="intro-type">ranjiv-jithendran</span>
              <span className="hero-cursor" />
            </span>
            <span className="intro-count font-mono text-xs tabular-nums text-muted-foreground" />
          </div>
        </div>
        <span className="intro-line" />
      </div>
      <script
        // Executed by the browser from the server HTML only; inert on the client
        // so React doesn't warn about (or re-run) a script it renders.
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: MARK_SEEN }}
      />
    </>
  );
}
