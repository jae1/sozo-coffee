"use client";

import type { SizeChoice } from "@/types/coffee";
import { FormEvent, useEffect, useState } from "react";

export function SizeManagement() {
  const [sizes, setSizes] = useState<SizeChoice[]>([]);
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/admin/sizes", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : { sizes: [] })
      .then((payload) => setSizes(payload.sizes));
  }, []);

  async function save(event: FormEvent<HTMLFormElement>, size: SizeChoice) {
    event.preventDefault();
    setPendingId(size.id);
    setMessage("");
    const displayName = String(new FormData(event.currentTarget).get("displayName") ?? "");
    const response = await fetch("/api/admin/sizes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: size.id, displayName }),
    });
    const payload = await response.json().catch(() => null);
    setPendingId(null);
    if (!response.ok) {
      setMessage(payload?.error?.message ?? "Could not update this size name.");
      return;
    }
    setSizes((current) => current.map((item) => item.id === payload.id ? payload : item));
    setMessage(`${payload.displayName} was saved.`);
  }

  return (
    <section aria-labelledby="size-management-title" className="panel size-management">
      <div>
        <h2 id="size-management-title">Drink size names</h2>
      </div>
      <div className="size-management__list">
        {sizes.map((size) => (
          <form key={`${size.id}-${size.displayName}`} onSubmit={(event) => void save(event, size)}>
            <label>
              <span>{size.id}</span>
              <input aria-label={`${size.id} size name`} className="field" defaultValue={size.displayName} maxLength={20} name="displayName" required />
            </label>
            <button className="secondary-action" disabled={pendingId === size.id} type="submit">
              {pendingId === size.id ? "Saving…" : "Save"}
            </button>
          </form>
        ))}
      </div>
      {message ? <p aria-live="polite" className="menu-message">{message}</p> : null}
    </section>
  );
}
