"use client";

import type { ManagedMenuItem } from "@/types/coffee";
import { FormEvent, useEffect, useState } from "react";

export function MenuManagement() {
  const [items, setItems] = useState<ManagedMenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [open, setOpen] = useState(false);

  async function refresh() {
    const response = await fetch("/api/staff/menu", { cache: "no-store" });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      setIsError(true);
      setMessage(payload?.error?.message ?? "Could not load the menu.");
      setLoading(false);
      return;
    }
    setItems(payload.items);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    void fetch("/api/staff/menu", { cache: "no-store" })
      .then(async (response) => ({ response, payload: await response.json().catch(() => null) }))
      .then(({ response, payload }) => {
        if (!active) return;
        if (!response.ok) {
          setIsError(true);
          setMessage(payload?.error?.message ?? "Could not load the menu.");
        } else {
          setItems(payload.items);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdding(true);
    setMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const response = await fetch("/api/staff/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: formData.get("displayName"),
        usesDairyMilk: formData.get("usesDairyMilk") === "on",
      }),
    });
    const payload = await response.json().catch(() => null);
    setAdding(false);
    if (!response.ok) {
      setIsError(true);
      setMessage(payload?.error?.message ?? "Could not add this drink.");
      return;
    }
    form.reset();
    setIsError(false);
    setMessage(`${payload.displayName} was added to the menu.`);
    await refresh();
  }

  async function changeAvailability(item: ManagedMenuItem) {
    setPendingId(item.id);
    setMessage("");
    const response = await fetch("/api/staff/menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, isActive: !item.isActive }),
    });
    const payload = await response.json().catch(() => null);
    setPendingId(null);
    if (!response.ok) {
      setIsError(true);
      setMessage(payload?.error?.message ?? "Could not update this drink.");
      await refresh();
      return;
    }
    setIsError(false);
    setMessage(`${payload.displayName} is now ${payload.isActive ? "available" : "unavailable"}.`);
    await refresh();
  }

  return (
    <section className="panel menu-management" aria-labelledby="menu-management-title">
      <div className="menu-management__header">
        <div>
          <p className="eyebrow">Today&apos;s selection</p>
          <h2 id="menu-management-title">Menu management</h2>
          <p>Add drinks or hide anything you cannot make today.</p>
        </div>
        <div className="menu-management__summary">
          <span>{items.filter((item) => item.isActive).length} available</span>
          <button aria-expanded={open} className="secondary-action" onClick={() => setOpen((current) => !current)} type="button">
            {open ? "Close" : "Manage menu"}
          </button>
        </div>
      </div>

      {open ? <><form className="menu-add-form" onSubmit={addItem}>
        <label>
          <span>Drink name</span>
          <input className="field" maxLength={40} name="displayName" placeholder="e.g. Cappuccino" required />
        </label>
        <label className="menu-dairy-toggle">
          <input name="usesDairyMilk" type="checkbox" />
          <span>Uses dairy milk</span>
        </label>
        <button className="primary-action" disabled={adding} type="submit">
          {adding ? "Adding…" : "Add drink"}
        </button>
      </form>

      {message ? (
        <p aria-live="polite" className={isError ? "menu-message is-error" : "menu-message"}>
          {message}
        </p>
      ) : null}

      <div className="menu-management__list" aria-busy={loading}>
        {loading ? <p className="menu-management__empty">Loading menu…</p> : null}
        {!loading && items.length === 0 ? <p className="menu-management__empty">No drinks have been added.</p> : null}
        {items.map((item) => (
          <article className="menu-management__item" key={item.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" src={item.imagePath ?? "/americano.png"} />
            <div>
              <h3>{item.displayName}</h3>
              <p>{item.usesDairyMilk ? "Contains dairy milk" : "No dairy milk by default"}</p>
            </div>
            <button
              aria-label={`${item.isActive ? "Make" : "Restore"} ${item.displayName} ${item.isActive ? "unavailable" : "to the menu"}`}
              aria-pressed={item.isActive}
              className={item.isActive ? "menu-availability is-active" : "menu-availability"}
              disabled={pendingId === item.id}
              onClick={() => void changeAvailability(item)}
              type="button"
            >
              {pendingId === item.id ? "Saving…" : item.isActive ? "Available" : "Unavailable"}
            </button>
          </article>
        ))}
      </div>
      </> : null}
    </section>
  );
}
