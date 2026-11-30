import type { KeyboardEvent, ReactNode } from "react";

export type TabItem<T extends string> = {
  id: T;
  label: string;
  icon: ReactNode;
  /** Small counter shown next to the label (hidden when 0 / undefined) */
  badge?: number;
};

type TabsProps<T extends string> = {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  /** Used to link tabs and panels for screen readers */
  idPrefix: string;
};

export const tabId = (prefix: string, id: string) => `${prefix}-tab-${id}`;
export const panelId = (prefix: string, id: string) => `${prefix}-panel-${id}`;

export default function Tabs<T extends string>({ items, value, onChange, idPrefix }: TabsProps<T>) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = items.findIndex((i) => i.id === value);
    const next =
      e.key === "ArrowRight"
        ? (index + 1) % items.length
        : e.key === "ArrowLeft"
          ? (index - 1 + items.length) % items.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? items.length - 1
              : null;
    if (next === null) return;
    e.preventDefault();
    onChange(items[next].id);
    document.getElementById(tabId(idPrefix, items[next].id))?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Dashboard sections"
      onKeyDown={onKeyDown}
      className="flex gap-1 overflow-x-auto border-b border-border"
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            id={tabId(idPrefix, item.id)}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls={panelId(idPrefix, item.id)}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={`relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-semibold transition-colors ${
              active ? "text-primary" : "text-muted hover:text-foreground"
            }`}
          >
            {item.icon}
            {item.label}
            {!!item.badge && (
              <span
                className={`min-w-5 rounded-full px-1.5 text-center text-[0.7rem] font-bold leading-5 ${
                  active ? "bg-primary text-primary-foreground" : "bg-surface-secondary text-muted"
                }`}
              >
                {item.badge}
              </span>
            )}
            {/* active indicator */}
            <span
              aria-hidden="true"
              className={`absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary transition-opacity ${
                active ? "opacity-100" : "opacity-0"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
