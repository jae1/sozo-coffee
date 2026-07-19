"use client";

import type { DrinkSize, ManagedMenuItem, Temperature } from "@/types/coffee";
import { FormEvent, useEffect, useState } from "react";

export function MenuManagement({ defaultOpen = false, allowRemove = false }: { defaultOpen?: boolean; allowRemove?: boolean }) {
  const [items, setItems] = useState<ManagedMenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [open, setOpen] = useState(defaultOpen);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSizes, setEditSizes] = useState<DrinkSize[]>([]);
  const [editDefaultSize, setEditDefaultSize] = useState<DrinkSize>("medium");
  const [editTemperatures, setEditTemperatures] = useState<Temperature[]>([]);
  const [editDefaultTemperature, setEditDefaultTemperature] = useState<Temperature>("hot");

  function toggleEditor(item: ManagedMenuItem) {
    if (editingId === item.id) {
      setEditingId(null);
      return;
    }
    setEditSizes(item.availableSizes);
    setEditDefaultSize(item.defaultSize);
    setEditTemperatures(item.availableTemperatures);
    setEditDefaultTemperature(item.defaultTemperature);
    setEditingId(item.id);
  }

  function cancelEditing() {
    setEditingId(null);
  }

  function toggleSize(value: DrinkSize, checked: boolean) {
    const next = checked ? [...new Set([...editSizes, value])] : editSizes.filter((size) => size !== value);
    if (next.length === 0) return;
    setEditSizes(next);
    if (!next.includes(editDefaultSize)) setEditDefaultSize(next[0]);
  }

  function toggleTemperature(value: Temperature, checked: boolean) {
    const next = checked ? [...new Set([...editTemperatures, value])] : editTemperatures.filter((temperature) => temperature !== value);
    if (next.length === 0) return;
    setEditTemperatures(next);
    if (!next.includes(editDefaultTemperature)) setEditDefaultTemperature(next[0]);
  }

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

  async function removeItem(item: ManagedMenuItem) {
    setPendingId(item.id);
    setMessage("");
    const response = await fetch("/api/staff/menu", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id }),
    });
    const payload = await response.json().catch(() => null);
    setPendingId(null);
    if (!response.ok) {
      setIsError(true);
      setMessage(payload?.error?.message ?? "Could not remove this drink.");
      return;
    }
    setConfirmRemoveId(null);
    setIsError(false);
    setItems((current) => current.filter((candidate) => candidate.id !== item.id));
    setMessage(`${item.displayName} was removed from the menu.`);
  }

  async function saveItem(event: FormEvent<HTMLFormElement>, item: ManagedMenuItem) {
    event.preventDefault();
    setPendingId(item.id);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const availableSizes = formData.getAll("availableSizes") as DrinkSize[];
    const availableTemperatures = formData.getAll("availableTemperatures") as Temperature[];
    const response = await fetch("/api/staff/menu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        displayName: formData.get("displayName"),
        usesDairyMilk: formData.get("usesDairyMilk") === "on",
        availableSizes,
        defaultSize: formData.get("defaultSize"),
        availableTemperatures,
        defaultTemperature: formData.get("defaultTemperature"),
      }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      setPendingId(null);
      setIsError(true);
      setMessage(payload?.error?.message ?? "Could not save this drink.");
      return;
    }
    let updatedItem = payload as ManagedMenuItem;
    const artwork = formData.get("artwork");
    if (artwork instanceof File && artwork.size > 0) {
      const artworkData = new FormData();
      artworkData.set("artwork", artwork);
      const artworkResponse = await fetch(`/api/admin/menu/${encodeURIComponent(item.id)}/artwork`, { method: "POST", body: artworkData });
      const artworkPayload = await artworkResponse.json().catch(() => null);
      if (!artworkResponse.ok) {
        setPendingId(null);
        setIsError(true);
        setMessage(artworkPayload?.error?.message ?? "The configuration saved, but the image could not be uploaded.");
        setItems((current) => current.map((candidate) => candidate.id === item.id ? updatedItem : candidate));
        return;
      }
      updatedItem = { ...updatedItem, imagePath: artworkPayload.imagePath };
    }
    setPendingId(null);
    setEditingId(null);
    setIsError(false);
    setItems((current) => current.map((candidate) => candidate.id === item.id ? updatedItem : candidate));
    setMessage(`${updatedItem.displayName} was updated.`);
  }

  return (
    <section className="panel menu-management" aria-labelledby="menu-management-title">
      <div className="menu-management__header">
        <div>
          <h2 id="menu-management-title">Menu management</h2>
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
          <div className="menu-management__entry" key={item.id}>
          <article className="menu-management__item" data-menu-id={item.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" src={item.imagePath ?? "/americano.png"} />
            <div>
              <h3>{item.displayName}</h3>
              <p>{item.availableSizes.map((size) => size[0].toUpperCase()).join(" · ")} · {item.availableTemperatures.map((value) => value === "hot" ? "Hot" : "Iced").join(" + ")}</p>
            </div>
            <div className="menu-management__actions">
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
              {allowRemove ? confirmRemoveId === item.id ? (
                <span className="menu-remove-confirm">
                  <button onClick={() => setConfirmRemoveId(null)} type="button">Cancel</button>
                  <button className="is-danger" disabled={pendingId === item.id} onClick={() => void removeItem(item)} type="button">{pendingId === item.id ? "Removing…" : "Remove"}</button>
                </span>
              ) : (
                <><button className="menu-edit" onClick={() => toggleEditor(item)} type="button">{editingId === item.id ? "Close" : "Edit"}</button><button className="menu-remove" onClick={() => setConfirmRemoveId(item.id)} type="button">Remove</button></>
              ) : null}
            </div>
          </article>
          {allowRemove && editingId === item.id ? (
            <form className="menu-item-editor" onSubmit={(event) => void saveItem(event, item)}>
              <div className="menu-item-editor__top">
                <label><span>Drink name</span><input className="field" defaultValue={item.displayName} maxLength={40} name="displayName" required /></label>
                <label><span>Menu picture</span><input accept="image/jpeg,image/png,image/webp" className="menu-artwork-input" name="artwork" type="file" /><small>JPG, PNG, or WebP · up to 5 MB</small></label>
              </div>
              <div className="menu-item-editor__options">
                <fieldset>
                  <legend>Available sizes</legend>
                  <div className="menu-option-pills">
                    {(["small", "medium", "large"] as const).map((value) => {
                      const locked = editSizes.length === 1 && editSizes.includes(value);
                      return <label key={value}>{locked ? <input name="availableSizes" type="hidden" value={value} /> : null}<input aria-disabled={locked} checked={editSizes.includes(value)} disabled={locked} name="availableSizes" onChange={(event) => toggleSize(value, event.target.checked)} type="checkbox" value={value} /><span>{value}</span></label>;
                    })}
                  </div>
                  <label className="menu-default-select"><span>Default size</span><select className="field" name="defaultSize" onChange={(event) => setEditDefaultSize(event.target.value as DrinkSize)} value={editDefaultSize}>{editSizes.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                </fieldset>
                <fieldset>
                  <legend>Temperatures</legend>
                  <div className="menu-option-pills">
                    {(["hot", "iced"] as const).map((value) => {
                      const locked = editTemperatures.length === 1 && editTemperatures.includes(value);
                      return <label key={value}>{locked ? <input name="availableTemperatures" type="hidden" value={value} /> : null}<input aria-disabled={locked} checked={editTemperatures.includes(value)} disabled={locked} name="availableTemperatures" onChange={(event) => toggleTemperature(value, event.target.checked)} type="checkbox" value={value} /><span>{value}</span></label>;
                    })}
                  </div>
                  <label className="menu-default-select"><span>Default temperature</span><select className="field" name="defaultTemperature" onChange={(event) => setEditDefaultTemperature(event.target.value as Temperature)} value={editDefaultTemperature}>{editTemperatures.map((value) => <option key={value} value={value}>{value === "hot" ? "Hot" : "Iced"}</option>)}</select></label>
                </fieldset>
              </div>
              <label className="menu-editor-dairy"><input defaultChecked={item.usesDairyMilk} name="usesDairyMilk" type="checkbox" /><span>Uses dairy milk by default</span></label>
              <div className="menu-item-editor__footer"><button className="secondary-action" onClick={cancelEditing} type="button">Cancel</button><button className="primary-action" disabled={pendingId === item.id} type="submit">{pendingId === item.id ? "Saving…" : "Save drink"}</button></div>
            </form>
          ) : null}
          </div>
        ))}
      </div>
      </> : null}
    </section>
  );
}
