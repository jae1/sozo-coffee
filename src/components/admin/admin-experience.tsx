"use client";

import { SizeManagement } from "@/components/admin/size-management";
import { SiteHeader } from "@/components/layout/site-header";
import { MenuManagement } from "@/components/menu/menu-management";
import { AppTabs } from "@/components/navigation/app-tabs";
import type { MemberSession } from "@/lib/auth/member-session";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type ManagedMember = {
  accountId: string;
  username: string;
  displayName: string;
  role: "customer" | "barista" | "admin";
};

type AdminView = "overview" | "menu" | "people";

const views: Array<{ id: AdminView; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "menu", label: "Menu" },
  { id: "people", label: "People" },
];

function toAdminView(value: string | null): AdminView {
  return value === "menu" || value === "people" ? value : "overview";
}

function AdminIcon({ name }: { name: AdminView }) {
  if (name === "menu") {
    return (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <path d="M7 4h10l-1 16H8L7 4Zm-2 4h14M9 4V2h6v2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      </svg>
    );
  }
  if (name === "people") {
    return (
      <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
        <path d="M16 19c0-2.2-1.8-4-4-4s-4 1.8-4 4m4-7a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm5-1.5a3 3 0 0 1 2.5 3V17M7 10.5a3 3 0 0 0-2.5 3V17" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path d="M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

export function AdminExperience({ session }: { session: MemberSession }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [members, setMembers] = useState<ManagedMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [pendingAccountId, setPendingAccountId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const activeView = toAdminView(searchParams.get("view"));

  useEffect(() => {
    let active = true;
    void fetch("/api/admin/members", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : [])
      .then((payload) => {
        if (!active) return;
        setMembers(payload);
        setMembersLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setMembersLoading(false);
        setMessageIsError(true);
        setMessage("Could not load members. Refresh to try again.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateRole(accountId: string, role: ManagedMember["role"]) {
    setPendingAccountId(accountId);
    setMessage("");
    const response = await fetch("/api/admin/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountId, role }),
    });
    setPendingAccountId(null);
    if (!response.ok) {
      setMessageIsError(true);
      setMessage("Could not update this role. Try again.");
      return;
    }
    setMessageIsError(false);
    setMessage("Role updated successfully.");
    setMembers((current) => current.map((member) => member.accountId === accountId ? { ...member, role } : member));
  }

  const admins = members.filter((member) => member.role === "admin").length;
  const staff = members.filter((member) => member.role === "admin" || member.role === "barista").length;
  const activeViewDetails = views.find((view) => view.id === activeView) ?? views[0];

  function showView(view: AdminView) {
    setMessage("");
    router.push(view === "overview" ? "/admin" : `/admin?view=${view}`, { scroll: false });
  }

  return (
    <div className="app-shell">
      <SiteHeader />
      <AppTabs session={session} />
      <main className="admin-dashboard" id="main-content" tabIndex={-1}>
        <aside className="admin-dashboard__sidebar" aria-label="Admin dashboard sections">
          <div className="admin-dashboard__brand">
            <span>SC</span>
            <div>
              <strong>Sozo Admin</strong>
            </div>
          </div>
          <nav className="admin-dashboard__nav">
            {views.map((view) => (
              <button
                aria-current={activeView === view.id ? "page" : undefined}
                className={activeView === view.id ? "is-active" : ""}
                key={view.id}
                onClick={() => showView(view.id)}
                type="button"
              >
                <span className="admin-dashboard__nav-icon"><AdminIcon name={view.id} /></span>
                <span><strong>{view.label}</strong></span>
              </button>
            ))}
          </nav>
          <div className="admin-dashboard__identity">
            <span>{session.displayName.slice(0, 1).toUpperCase()}</span>
            <div><strong>{session.displayName}</strong><small>Administrator</small></div>
          </div>
        </aside>

        <section className="admin-dashboard__main">
          <header className="admin-dashboard__header">
            <h1>{activeViewDetails.label}</h1>
          </header>

          {message ? (
            <p aria-live="polite" className={messageIsError ? "admin-dashboard__message is-error" : "admin-dashboard__message"} role={messageIsError ? "alert" : "status"}>{message}</p>
          ) : null}

          {activeView === "overview" ? (
            <div className="admin-dashboard__overview tab-view-transition">
              <section className="admin-metrics" aria-label="Account overview">
                <article><span>Members</span><strong>{membersLoading ? "—" : members.length}</strong></article>
                <article><span>Staff</span><strong>{membersLoading ? "—" : staff}</strong></article>
                <article><span>Admins</span><strong>{membersLoading ? "—" : admins}</strong></article>
              </section>

              <section className="panel admin-quick-actions" aria-labelledby="admin-quick-actions-title">
                <div className="admin-quick-actions__header">
                  <h2 id="admin-quick-actions-title">Manage</h2>
                </div>
                <div className="admin-quick-actions__grid">
                  <button onClick={() => showView("menu")} type="button">
                    <span><AdminIcon name="menu" /></span>
                    <strong>Menu and sizes</strong>
                    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" /></svg>
                  </button>
                  <button onClick={() => showView("people")} type="button">
                    <span><AdminIcon name="people" /></span>
                    <strong>People and access</strong>
                    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" /></svg>
                  </button>
                </div>
              </section>
            </div>
          ) : null}

          {activeView === "menu" ? (
            <div className="admin-dashboard__menu-grid tab-view-transition">
              <MenuManagement allowRemove defaultOpen />
              <SizeManagement />
            </div>
          ) : null}

          {activeView === "people" ? (
            <section className="panel admin-card tab-view-transition">
              <div className="admin-card__header">
                <h2>Members and roles</h2>
                <span>{membersLoading ? "Loading…" : `${members.length} total`}</span>
              </div>
              <div className="admin-member-list" aria-busy={membersLoading}>
                {membersLoading ? <p className="admin-member-list__empty">Loading members…</p> : null}
                {!membersLoading && members.length === 0 ? <p className="admin-member-list__empty">No members found.</p> : null}
                {members.map((member) => (
                  <div className="admin-member-row" key={member.accountId}>
                    <div className="admin-member-row__identity">
                      <span>{member.displayName.slice(0, 1).toUpperCase()}</span>
                      <div><p>{member.displayName}</p><small>{member.accountId === session.accountId ? "You · your own role is locked" : member.username}</small></div>
                    </div>
                    {member.accountId === session.accountId ? (
                      <div className="admin-role-locked" aria-label="Your current role"><span>{member.role}</span></div>
                    ) : (
                      <div className="admin-role-group" role="group" aria-label={`Role for ${member.displayName}`}>
                        {(["customer", "barista", "admin"] as const).map((role) => (
                          <button
                            aria-pressed={member.role === role}
                            className={member.role === role ? "is-active" : ""}
                            disabled={pendingAccountId === member.accountId}
                            key={role}
                            onClick={() => void updateRole(member.accountId, role)}
                            type="button"
                          >
                            {role === "customer" ? "Customer" : role === "barista" ? "Barista" : "Admin"}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </section>
      </main>
    </div>
  );
}
