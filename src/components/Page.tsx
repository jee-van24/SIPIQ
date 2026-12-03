import { ViewTransition, type ReactNode } from "react";

/** Inner-page shell: a soft colorway wash, a wiped-in display headline and the shared page transition. */
export function Page({
  eyebrow,
  title,
  intro,
  width = "max-w-5xl",
  center = false,
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  width?: string;
  center?: boolean;
  children?: ReactNode;
}) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="page-wash">
        <div className={`mx-auto ${width} px-6 pt-16 pb-24 md:pt-24 ${center ? "text-center" : ""}`}>
          {eyebrow && <p className="rise text-sm font-semibold tracking-[0.2em] text-accent uppercase">{eyebrow}</p>}
          <h1 className="wipe mt-3 font-display text-5xl font-bold tracking-tight text-balance md:text-7xl">{title}</h1>
          {intro && (
            <p className={`rise mt-5 max-w-xl text-lg text-muted ${center ? "mx-auto" : ""}`} style={{ "--i": 1 } as React.CSSProperties}>
              {intro}
            </p>
          )}
          {children}
        </div>
      </div>
    </ViewTransition>
  );
}

/** Wraps pages that keep their own layout (home, product) so they join the same page transition. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
