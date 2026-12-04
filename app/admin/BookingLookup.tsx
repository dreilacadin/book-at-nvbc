"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { payByLabel } from "@/components/BookingPolicy";
import { ShareLinkBox } from "@/components/ShareBooking";
import {
  awaitingPayment,
  bookingPhase,
  minutesUntilStart,
  phaseLabel,
  REFUND_HOURS,
  refundOnCancel,
  RELEASE_MINUTES,
  startedUnverified,
  type Phase,
} from "@/lib/booking-policy";
import { formatClock, formatDateLong, formatDuration, formatHour, formatRange } from "@/lib/format";
import { voucherKindLabel } from "@/lib/voucher";
import { readImageText } from "@/lib/ocr-client";
import { readReceipt } from "@/lib/receipt-read";
import {
  bookingStatusLabel,
  formatPeso,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  paymentLabel,
  paymentStatusLabel,
  rateTypeLabel,
  type PaymentMethod,
  type PaymentStatus,
} from "@/lib/pricing";
import { sportEmoji, sportLabel } from "@/lib/sports";
import { nowAtFacility } from "@/lib/time";
import BookingHistory from "./BookingHistory";
import BookingMessages from "./BookingMessages";
import EditBooking from "./EditBooking";
import ProofViewer from "./ProofViewer";
import QrScanner from "./QrScanner";
import { useCanManage } from "./role";
import { api, type AdminBooking, type Court, type PaymentReuse } from "./shared";
import { alertDialog, confirmDialog, copyDialog } from "@/components/Dialogs";

/** Refund wording for cancelling this booking now (online payments: 12-hour rule). */
export function refundNote(b: AdminBooking): string {
  const r = refundOnCancel({ ...b, start_hour: b.start_hour }, nowAtFacility());
  if (r === "refundable") return `\n\nPaid by ${paymentLabel(b.payment_method)} and cancelled ${REFUND_HOURS}+ hours before the start: eligible for a refund of ${formatPeso(b.amount)}.`;
  if (r === "non-refundable") return `\n\nPaid by ${paymentLabel(b.payment_method)}, less than ${REFUND_HOURS} hours before the start: non-refundable under the booking policy.`;
  if (b.payment_status === "paid") return `\n\nThis booking is PAID (${formatPeso(b.amount)}, ${paymentLabel(b.payment_method)}).`;
  return "";
}

/** "10:32 AM" in Manila time, from an ISO timestamp. */
export function clockFromIso(iso: string): string {
  const d = new Date(iso);
  const t = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  const [h, m] = t.split(":").map(Number);
  return formatClock(h + m / 60);
}

/**
 * What to show for a booking right now: its progress (in progress / completed) if it has one,
 * otherwise its status — with "released" for bookings released automatically.
 */
export type DisplayStatus = "pending" | "reserved" | "confirmed" | "in_progress" | "completed" | "cancelled" | "released";
export function displayStatus(b: AdminBooking): DisplayStatus {
  if (b.status === "cancelled") return b.cancelled_by === "system" ? "released" : "cancelled";
  return bookingPhase(b, nowAtFacility()) ?? b.status;
}
export const displayLabel = (d: DisplayStatus) =>
  d === "in_progress" || d === "completed" ? phaseLabel(d) : d === "released" ? "Released" : bookingStatusLabel(d);

/** When an unpaid active booking is released, in words. */
export function releaseNote(b: AdminBooking): string | null {
  if ((b.status !== "pending" && b.status !== "reserved") || !awaitingPayment(b.payment_status) || b.amount <= 0) return null;
  if (b.pay_after) return "Kept — the coach pays after the session";
  if (b.phase || !b.auto_release) return null; // marked in progress/completed, or restored: kept
  if (b.pay_by) return `Released at ${clockFromIso(b.pay_by)} if not paid online`;
  return `Released at ${payByLabel(b.date, b.start_hour)} if unpaid`;
}

/** "Tue, Sep 29" in Manila time, from an ISO timestamp. */
const dayFromIso = (iso: string) =>
  new Date(iso).toLocaleDateString("en-PH", { timeZone: "Asia/Manila", weekday: "short", month: "short", day: "numeric" });

/** The online payment proof (reference and/or screenshot) to check, if any. */
export const hasOnlineProof = (b: AdminBooking) => b.payment_method !== "cash" && (b.payment_ref !== "" || b.has_proof);

/** What staff should see on the screenshot, one line each, for the checklist. */
function paymentChecks(b: AdminBooking): { id: string; label: ReactNode }[] {
  const said = b.paid_amount_reported;
  const due = b.group_size > 1 ? b.group_total : b.amount; // one payment for a whole group
  const checks: { id: string; label: ReactNode }[] = [
    {
      id: "amount",
      label: (
        <>
          The amount is <strong>{formatPeso(due)}</strong>
          {said !== null && (
            Math.abs(said - due) < 0.01
              ? <span className="muted"> (the player entered {formatPeso(said)})</span>
              : <span className="amount-off"> — the player entered {formatPeso(said)}</span>
          )}
        </>
      ),
    },
  ];
  if (b.pay_to) checks.push({ id: "to", label: <>It was sent to <strong>{b.pay_to}</strong></> });
  if (b.payment_sent_at)
    checks.push({
      id: "when",
      label: (
        <>
          It&apos;s dated <strong>{dayFromIso(b.payment_sent_at)}</strong>, at or a little before{" "}
          <strong>{clockFromIso(b.payment_sent_at)}</strong>
          <span className="muted"> (sent to us then; booked {dayFromIso(b.created_at) === dayFromIso(b.payment_sent_at) ? "" : `${dayFromIso(b.created_at)} `}at {clockFromIso(b.created_at)})</span>
        </>
      ),
    });
  if (b.payment_ref)
    checks.push({ id: "ref", label: <>Its reference number is <strong className="mono">{b.payment_ref}</strong></> });
  return checks;
}

/** Other bookings that used the same reference number or screenshot: one line, the list on tap. */
function ReuseWarning({ b }: { b: AdminBooking }) {
  const others = b.payment_reuse;
  if (others.length === 0) return null;
  const what = (o: PaymentReuse) => (o.same_ref && o.same_proof ? "same reference and screenshot" : o.same_proof ? "same screenshot" : "same reference");
  const active = others.filter((o) => o.status !== "cancelled");
  // One transfer covering several bookings by the same person is fine if the amount covers them all.
  const samePerson = others.every((o) => o.name.trim().toLowerCase() === b.name.trim().toLowerCase());
  const total = b.amount + active.reduce((n, o) => n + o.amount, 0);
  return (
    <details className="pay-reuse heads-up-item">
      <summary>
        ⚠ <strong>{others.some((o) => o.same_proof) ? "This payment was also sent" : "This reference number was also used"} for {others.length} other booking{others.length > 1 ? "s" : ""}</strong>
        {samePerson && active.length > 0 ? " · same name" : " · different name — check carefully"}
      </summary>
      <ul>
        {others.map((o) => (
          <li key={o.code}>
            <span className="mono">{o.code}</span> · {o.name} · {formatDateLong(o.date)} {formatHour(o.start_hour)} ·{" "}
            {formatPeso(o.amount)} · {o.status === "cancelled" ? "cancelled" : bookingStatusLabel(o.status).toLowerCase()} — <em>{what(o)}</em>
          </li>
        ))}
      </ul>
      {samePerson && active.length > 0 ? (
        <span>Same name — this may be one payment for several bookings. If so, the amount on it should be <strong>{formatPeso(total)}</strong> in total.</span>
      ) : (
        <span>{samePerson ? "Same name, but on a cancelled booking" : "A different name"} — check carefully; it may be a reused screenshot or reference.</span>
      )}
    </details>
  );
}

/** Every check to tick before confirming: the payment's details, and other bookings with the same proof. */
function allChecks(b: AdminBooking): { id: string; label: ReactNode }[] {
  const checks = paymentChecks(b);
  if (b.payment_reuse.length)
    checks.push({
      id: "reuse",
      label: <>I looked at the <strong>{b.payment_reuse.length} other booking{b.payment_reuse.length > 1 ? "s" : ""}</strong> with this reference or screenshot (below)</>,
    });
  return checks;
}

/** An online payment waiting for staff to check it. */
const verifyingOnline = (b: AdminBooking) => b.status !== "cancelled" && b.payment_status === "for_verification" && hasOnlineProof(b);

/** The payment the checks are ticked for: when any of this changes, earlier ticks don't count. */
const checksSig = (b: AdminBooking) =>
  [b.group_size > 1 ? b.group_total : b.amount, b.payment_method, b.payment_ref, b.has_proof ? "shot" : "", b.payment_sent_at ?? ""].join("|");

/** The checks staff ticked on this payment (saved), or none if the payment has changed since. */
const savedChecks = (b: AdminBooking) => new Set(b.pay_checks_sig === checksSig(b) ? b.pay_checks : []);

/** Every check on a payment waiting to be verified is ticked: ready to confirm (shown in the day list too). */
export function paymentReady(b: AdminBooking): boolean {
  if (!verifyingOnline(b)) return false;
  const saved = savedChecks(b);
  return allChecks(b).every((c) => saved.has(c.id));
}

/** What the screenshot reader found for a check: it matches (ticked for staff) or it seems different. */
type AutoNote = { ok: boolean; text: string };

/**
 * Online payment waiting to be verified: the screenshot beside a checklist of what it should show.
 * Amounts and dates on a screenshot can't be read automatically, so staff tick them off; reuse of
 * the same reference number or screenshot is found automatically and must be ticked too.
 */
function PaymentCheck({
  b, ticked, onTick, auto, reading,
}: {
  b: AdminBooking;
  ticked: Set<string>;
  onTick: (id: string) => void;
  auto: Record<string, AutoNote>; // from reading the screenshot
  reading: boolean;
}) {
  const proof = `/api/admin/bookings/proof?id=${b.group_root}`;
  return (
    <div className="pay-check">
      {b.has_proof ? (
        <ProofViewer src={proof} alt={`${b.name}'s payment screenshot`} className="pay-shot">
          {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-protected image */}
          <img src={proof} alt={`${b.name}'s payment screenshot`} />
          <span>🔍 Open full size</span>
        </ProofViewer>
      ) : (
        <div className="pay-shot none">
          No screenshot — reference number only. Look it up in the {paymentLabel(b.payment_method)} app&apos;s history.
        </div>
      )}
      <div className="pay-checklist">
        <strong>Check the payment</strong>
        {reading && <span className="hint">🔎 Reading the screenshot…</span>}
        {allChecks(b).map((c) => (
          <label key={c.id} className="check-row">
            <input type="checkbox" checked={ticked.has(c.id)} onChange={() => onTick(c.id)} />
            <span>
              {c.label}
              {auto[c.id] && <span className={auto[c.id].ok ? "auto-ok" : "amount-off"}> — {auto[c.id].text}</span>}
            </span>
          </label>
        ))}
        {b.pay_checks_by && b.pay_checks_sig === checksSig(b) && b.pay_checks.length > 0 && (
          <span className="hint">Ticked by {b.pay_checks_by}{b.pay_checks_at ? `, ${clockFromIso(b.pay_checks_at)}` : ""}</span>
        )}
        {b.payment_reuse.length ? (
          <ReuseWarning b={b} />
        ) : (
          <div className="auto-check good">
            ✓ {b.payment_ref && b.has_proof ? "Reference and screenshot" : b.payment_ref ? "Reference" : "Screenshot"} not used on any other booking
          </div>
        )}
      </div>
    </div>
  );
}

const shortDay = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-PH", { month: "short", day: "numeric", timeZone: "UTC" });

/** "2 no-shows and 1 unpaid booking" */
export function flagSummary(flags: AdminBooking["player_flags"]): string {
  const ns = flags.filter((f) => f.kind === "no_show").length;
  const up = flags.length - ns;
  return [ns ? `${ns} no-show${ns > 1 ? "s" : ""}` : "", up ? `${up} unpaid booking${up > 1 ? "s" : ""}` : ""].filter(Boolean).join(" and ");
}

/** A cancelled booking's refund: due → refunded (with a reference) or no refund (with a note). */
/** The booking code in the card's header: a tap copies it (to paste in a chat or a search). */
function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="copy-code" title="Copy booking code" onClick={async () => {
      try {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch {
        void copyDialog("Copy the booking code:", code);
      }
    }}>
      {code} <span aria-hidden="true">{copied ? "✓" : "⧉"}</span>
      <span className="sr-only">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function RefundBox({ b, busy, run }: { b: AdminBooking; busy: boolean; run: (body: Record<string, unknown>) => void }) {
  const [ref, setRef] = useState("");
  const [declining, setDeclining] = useState(false);
  const [note, setNote] = useState("");
  const amount = formatPeso(b.refund_group_total || b.refund_amount || b.amount);
  const group = b.group_size > 1 || b.refund_group_total > (b.refund_amount ?? 0) ? " (whole group)" : "";
  if (b.refund_status === "refunded")
    return (
      <div className="refund-box done">
        ✓ <strong>Refunded {amount}</strong>{group} by {b.refund_by ?? "staff"}{b.refund_at ? `, ${dayFromIso(b.refund_at)}` : ""}
        {b.refund_ref && <> · ref <span className="mono">{b.refund_ref}</span></>}
      </div>
    );
  if (b.refund_status === "none")
    return (
      <div className="refund-box">
        No refund — {b.refund_note} <span className="muted">({b.refund_by ?? "staff"})</span>{" "}
        <button type="button" className="link-btn" disabled={busy} onClick={() => run({ action: "refund", id: b.id, refund: "due" })}>Mark refund due</button>
      </div>
    );
  if (b.refund_status !== "due") {
    if (b.amount <= 0 || !["paid", "for_verification"].includes(b.payment_status)) return null;
    return (
      <div className="card-actions">
        <button type="button" className="btn small secondary" disabled={busy} onClick={() => run({ action: "refund", id: b.id, refund: "due" })}>
          💸 Mark refund due
        </button>
      </div>
    );
  }
  return (
    <form className="refund-box due" onSubmit={(e) => {
      e.preventDefault();
      run({ action: "refund", id: b.id, refund: "refunded", reference: ref });
    }}>
      <strong>💸 Refund due: {amount}</strong>{group}
      <span className="hint">Send it back by {paymentLabel(b.payment_method)}, then record it — the customer is told.</span>
      {!declining ? (
        <div className="refund-row">
          <input aria-label="Refund reference number" placeholder="Reference no. (optional)" maxLength={60} value={ref} onChange={(e) => setRef(e.target.value)} />
          <button className="btn small" disabled={busy}>✓ Mark refunded</button>
          <button type="button" className="btn small secondary" onClick={() => setDeclining(true)}>No refund…</button>
        </div>
      ) : (
        <div className="refund-row">
          <input aria-label="Why no refund" placeholder="Why no refund? e.g. Cancelled less than 12 hours before" maxLength={300} value={note}
            onChange={(e) => setNote(e.target.value)} />
          <button type="button" className="btn small secondary danger-text" disabled={busy || note.trim().length < 3}
            onClick={() => run({ action: "refund", id: b.id, refund: "none", note })}>Save</button>
          <button type="button" className="btn small secondary" onClick={() => setDeclining(false)}>Back</button>
        </div>
      )}
    </form>
  );
}

type SplitPart = { method: PaymentMethod; amount: string; reference: string };

/** Staff: a payment in parts (e.g. ₱350 cash + ₱100 GCash). The parts must add up to what's due. */
function SplitPayment({ due, first, busy, onCancel, onConfirm }: {
  due: number; first: PaymentMethod; busy: boolean; onCancel: () => void;
  onConfirm: (splits: { method: PaymentMethod; amount: number; reference: string }[]) => void;
}) {
  const other: PaymentMethod = first === "cash" ? "gcash" : "cash";
  const [parts, setParts] = useState<SplitPart[]>([
    { method: "cash", amount: "", reference: "" },
    { method: first === "cash" ? other : first, amount: "", reference: "" },
  ]);
  const amounts = parts.map((p) => Number(p.amount));
  const total = Math.round(amounts.reduce((n, a) => n + (Number.isFinite(a) ? a : 0), 0) * 100) / 100;
  const left = Math.round((due - total) * 100) / 100;
  const ok = parts.every((p, i) => p.amount.trim() !== "" && amounts[i] > 0) && Math.abs(left) < 0.01;
  const update = (i: number, patch: Partial<SplitPart>) => setParts(parts.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  return (
    <div className="split-box">
      <strong>Split payment · {formatPeso(due)} due</strong>
      {parts.map((p, i) => (
        <div key={i} className="split-row">
          <select aria-label={`Part ${i + 1} paid by`} value={p.method} onChange={(e) => update(i, { method: e.target.value as PaymentMethod })}>
            {PAYMENT_METHODS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
          <input aria-label={`Part ${i + 1} amount`} inputMode="decimal" placeholder={i === parts.length - 1 && left > 0 ? String(left) : "₱"}
            value={p.amount} onChange={(e) => update(i, { amount: e.target.value.replace(/[^\d.]/g, "") })}
            onFocus={() => { if (!p.amount && i === parts.length - 1 && left > 0) update(i, { amount: String(left) }); }} />
          {p.method !== "cash" ? (
            <input aria-label={`Part ${i + 1} reference`} placeholder="Reference (optional)" maxLength={60}
              value={p.reference} onChange={(e) => update(i, { reference: e.target.value })} />
          ) : <span />}
          {parts.length > 2 && (
            <button type="button" className="link-btn" onClick={() => setParts(parts.filter((_, j) => j !== i))} aria-label={`Remove part ${i + 1}`}>✕</button>
          )}
        </div>
      ))}
      <div className={`split-left${Math.abs(left) < 0.01 ? " done" : ""}`}>
        {Math.abs(left) < 0.01 ? `✓ Adds up to ${formatPeso(due)}` : left > 0 ? `${formatPeso(left)} still to cover` : `${formatPeso(-left)} too much`}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn" disabled={busy || !ok}
          onClick={() => onConfirm(parts.map((p) => ({ method: p.method, amount: Number(p.amount), reference: p.reference })))}>
          ✓ Confirm split payment
        </button>
        {parts.length < 4 && (
          <button type="button" className="btn secondary" onClick={() => setParts([...parts, { method: "gcash", amount: "", reference: "" }])}>+ Add part</button>
        )}
        <button type="button" className="btn secondary" onClick={onCancel}>Back</button>
      </div>
    </div>
  );
}

/** "Cash ₱350 + GCash ₱100" */
export const splitText = (splits: NonNullable<AdminBooking["payment_splits"]>) =>
  splits.map((p) => `${paymentLabel(p.method)} ${formatPeso(p.amount)}`).join(" + ");

/** Common reasons, to fill the note with one tap (staff can edit it). */
const REJECT_REASONS = [
  "The amount on the screenshot doesn't match the booking.",
  "We haven't received this payment in our account.",
  "The reference number doesn't match our records.",
  "The screenshot is unclear or incomplete.",
  "This screenshot was already used for another booking.",
];

/** Staff reject an online payment, with a note that's sent to the customer. */
function RejectPayment({ b, busy, onReject, onCancel }: { b: AdminBooking; busy: boolean; onReject: (note: string) => void; onCancel: () => void }) {
  const [note, setNote] = useState("");
  const soon = minutesUntilStart(b.date, b.start_hour, nowAtFacility()) <= RELEASE_MINUTES + 1;
  const reach = [b.alert_devices > 0 ? "push notification" : "", b.customer_email ? "email" : ""].filter(Boolean).join(" and ");
  return (
    <form className="reject-box" onSubmit={async (e) => {
      e.preventDefault();
      if (soon && !(await confirmDialog(`This booking starts within ${RELEASE_MINUTES} minutes, so rejecting the payment releases the slot right away. Reject anyway?`))) return;
      onReject(note.trim());
    }}>
      <strong>Reject this payment</strong>
      <p className="hint" style={{ margin: 0 }}>
        The booking stays held, and the customer gets 15 minutes to send a correct payment or screenshot (or it&apos;s released).
        They see your note on their booking page{reach ? ` and by ${reach}` : " — they haven't turned on notifications, so you may want to call them"}.
      </p>
      <div className="reason-chips">
        {REJECT_REASONS.map((r) => (
          <button key={r} type="button" className={`chip${note === r ? " on" : ""}`} onClick={() => setNote(r)}>{r}</button>
        ))}
      </div>
      <textarea aria-label="Note for the customer" required minLength={3} maxLength={300} value={note}
        placeholder="Note for the customer, e.g. The screenshot shows ₱300, but the booking is ₱400."
        onChange={(e) => setNote(e.target.value)} />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn danger" disabled={busy || note.trim().length < 3}>✕ Reject and tell the customer</button>
        <button type="button" className="btn secondary" onClick={onCancel}>Back</button>
      </div>
    </form>
  );
}

/**
 * One booking with staff actions: confirm payment, edit, cancel. Used by the booking scanner in
 * /admin and by staff mode on the public booking grid.
 */
export function AdminBookingCard({
  b,
  onChanged,
  onOpenDate,
  onAuthError,
}: {
  b: AdminBooking;
  onChanged: () => void; // reload after a change
  onOpenDate?: (date: string) => void;
  onAuthError: (e: unknown) => void;
}) {
  const [method, setMethod] = useState<PaymentMethod>(b.payment_method);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [courts, setCourts] = useState<Court[] | null>(null); // loaded when editing
  const [editing, setEditing] = useState(false);
  const [ticked, setTicked] = useState<Set<string>>(() => savedChecks(b)); // payment checklist (saved)
  const [auto, setAuto] = useState<Record<string, AutoNote>>({});
  const [reading, setReading] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [splitting, setSplitting] = useState(false); // recording a payment in parts
  const [sharing, setSharing] = useState(false); // the booking's view-only link
  const manage = useCanManage();
  const shown = displayStatus(b);
  const verifying = verifyingOnline(b);
  // Ticks are saved (shortly after the last change), so the day list shows "ready" and other staff see them.
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveChecks = useCallback((next: Set<string>) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      api("/api/admin/bookings", { action: "pay-checks", id: b.id, checks: [...next], sig: checksSig(b) })
        .then(onChanged)
        .catch(onAuthError);
    }, 600);
  }, [b, onChanged, onAuthError]);
  const tick = (id: string) =>
    setTicked((t) => {
      const n = new Set(t);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      saveChecks(n);
      return n;
    });
  // Reads the screenshot on this device: an amount or reference that matches is ticked (staff can
  // untick it); a different one is pointed out. OCR can misread, so nothing is ever unticked or rejected.
  const readFor = useRef("");
  const open = useRef(true); // the card is still showing (a reload mustn't stop a read in progress)
  useEffect(() => {
    open.current = true;
    return () => { open.current = false; };
  }, []);
  useEffect(() => {
    if (!verifying || !b.has_proof || readFor.current === checksSig(b)) return;
    readFor.current = checksSig(b);
    const due = b.group_size > 1 ? b.group_total : b.amount;
    setReading(true);
    (async () => {
      try {
        const res = await fetch(`/api/admin/bookings/proof?id=${b.group_root}`);
        if (!res.ok) return;
        const r = readReceipt(await readImageText(await res.blob()));
        if (!open.current) return;
        const notes: Record<string, AutoNote> = {};
        const add: string[] = [];
        if (r.amount !== null) {
          const ok = Math.abs(r.amount - due) < 0.01;
          notes.amount = { ok, text: ok ? `✓ the screenshot says ${formatPeso(r.amount)}` : `the screenshot seems to say ${formatPeso(r.amount)} — check it` };
          if (ok) add.push("amount");
        }
        const norm = (x: string) => x.toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (r.reference && b.payment_ref) {
          const ok = norm(r.reference) === norm(b.payment_ref);
          notes.ref = { ok, text: ok ? "✓ matches the screenshot" : `the screenshot seems to say ${r.reference} — check it` };
          if (ok) add.push("ref");
        }
        setAuto(notes);
        // Already saved for this payment: staff have seen it, so what they unticked stays unticked.
        if (add.length && b.pay_checks_sig !== checksSig(b))
          setTicked((t) => {
            if (add.every((id) => t.has(id))) return t;
            const n = new Set([...t, ...add]);
            saveChecks(n);
            return n;
          });
      } catch {
        /* couldn't read it: staff check by eye, as before */
      } finally {
        if (open.current) setReading(false);
      }
    })();
  }, [verifying, b, saveChecks]);
  const confirmPayment = async () => {
    if (verifying) {
      const warn = checksLeft
        ? [`${checksLeft} check${checksLeft > 1 ? "s aren't" : " isn't"} ticked yet.`, b.payment_reuse.length ? "This reference number or screenshot was also sent for another booking." : ""].filter(Boolean)
        : [];
      if (warn.length && !(await confirmDialog(`${warn.join("\n")}\n\nConfirm ${b.name}'s payment of ${formatPeso(b.amount)} anyway?`))) return;
    }
    run({ action: "payment", id: b.id, status: "paid", method });
  };
  const phase = bookingPhase(b, nowAtFacility());
  // The money: the court fee, the voucher, what's left to pay, and whether the payment checks out.
  const due = b.group_size > 1 ? b.group_total : b.amount; // one payment for a whole group
  const voucherOff = b.group_size > 1 ? b.group_voucher_discount : b.voucher_discount;
  const fee = Math.round((due + voucherOff) * 100) / 100;
  const checksLeft = verifying ? allChecks(b).filter((c) => !ticked.has(c.id)).length : 0;
  const ready = verifying && checksLeft === 0;
  const unpaid = b.payment_status === "unpaid" || b.payment_status === "rejected";

  async function run(body: Record<string, unknown>) {
    setBusy(true);
    setError("");
    try {
      const r = await api<{ coaching?: string | null }>("/api/admin/bookings", body);
      // Restored, but its coaching session couldn't come back (the coach is busy or inactive now).
      if (r && typeof r.coaching === "string") void alertDialog(`Booking restored. ${r.coaching}`);
      onChanged();
    } catch (e) {
      onAuthError(e);
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusy(false);
    }
  }

  async function startEdit() {
    try {
      if (!courts) setCourts((await api<{ courts: Court[] }>("/api/admin/courts")).courts);
      setEditing(true);
    } catch (e) {
      onAuthError(e);
      setError(e instanceof Error ? e.message : "Could not load courts");
    }
  }

  const released = shown === "released";
  const release = releaseNote(b);
  const played = phase ? `\n\nThis booking is marked ${phaseLabel(phase).toLowerCase()} — it has already been played.` : "";
  const cancel = async () => (await confirmDialog(`Cancel ${b.name}'s booking (${b.code})?${refundNote(b)}${played}`, { confirmLabel: "Yes, cancel", cancelLabel: "Keep", danger: true })) && run({ action: "cancel", id: b.id });
  const setPhase = (p: Phase | null) => run({ action: "phase", id: b.id, phase: p });
  const restore = async (p: Phase | null) =>
    (await confirmDialog(
      `Restore ${b.name}'s booking (${b.code}) as ${p ? phaseLabel(p) : "upcoming"}? It takes its time slot back and won't be released for non-payment again.`
    )) && run({ action: "restore", id: b.id, phase: p });
  const remove = async () =>
    (await confirmDialog(`Permanently delete ${b.name}'s cancelled booking (${b.code})? This can't be undone.`, { confirmLabel: "Delete", danger: true })) && run({ action: "delete", id: b.id });
  const remind = async () => {
    try {
      await api("/api/admin/members", { action: "remind", id: b.expired_member_id });
      onChanged();
    } catch (e) {
      onAuthError(e);
      setError(e instanceof Error ? e.message : "Update failed");
    }
  };

  if (editing && courts)
    return (
      <div className={`lookup-result booking-${b.status}`}>
        <EditBooking booking={b} courts={courts} onAuthError={onAuthError} onClose={() => setEditing(false)}
          onSaved={() => { setEditing(false); onChanged(); }} />
      </div>
    );

  return (
    <div className={`lookup-result booking-${shown}`}>
      <div className="lookup-status">
        <span className="lookup-icon" aria-hidden="true">
          {shown === "confirmed" || shown === "completed" ? "✓" : shown === "in_progress" ? "▶" : shown === "pending" ? "…" : shown === "reserved" ? "R" : "×"}
        </span>
        <div>
          <strong>
            {shown === "in_progress" ? `In progress${b.phase ? " (marked by staff)" : ""}`
              : shown === "completed" ? `Completed${b.phase ? " (marked by staff)" : ""}`
              : shown === "confirmed" ? "Confirmed"
              : shown === "pending" ? (b.payment_status === "for_verification" ? `Pending — payment ${b.rejected_at ? "sent again" : "sent"}, please verify`
                : b.payment_status === "rejected" ? "Pending — payment rejected, waiting for the customer"
                : "Pending — waiting for payment")
              : shown === "reserved" ? "Reserved — coach paying cash at the desk"
              : released ? "Released (not paid in time)"
              : `Cancelled${b.cancelled_by ? ` by ${b.cancelled_by}` : ""}`}
          </strong>
          <div>
            <CopyCode code={b.code} /> · {sportEmoji(b.sport)} {b.court_name} · {formatDateLong(b.date)} · {formatRange(b.start_hour, b.end_hour)}
          </div>
        </div>
        {onOpenDate && (
          <button type="button" className="btn small secondary" style={{ marginLeft: "auto" }} onClick={() => onOpenDate(b.date)}>
            Open that day
          </button>
        )}
      </div>

      {b.group_size > 1 && (
        <div className="group-note">
          👥 <strong>Group booking {b.group_code}</strong> · {b.group_size} courts: {b.group_courts} · total{" "}
          <strong>{formatPeso(b.group_total)}</strong>. One payment covers them all; confirming or rejecting it applies to every court.
        </div>
      )}
      {b.sport !== b.court_sport && (
        <p className="hint" style={{ margin: "6px 0 0" }}>
          Booked for <strong>{sportEmoji(b.sport)} {sportLabel(b.sport)}</strong> on a {sportLabel(b.court_sport).toLowerCase()} court.
        </p>
      )}
      <dl className="member-details">
        <div><dt>Name</dt><dd><strong>{b.name}</strong></dd></div>
        <div><dt>Contact</dt><dd>{b.contact}</dd></div>
        {b.status !== "cancelled" && (
          <div>
            <dt>Updates</dt>
            <dd>
              {b.alert_devices || b.customer_email
                ? [b.alert_devices ? `🔔 ${b.alert_devices} device${b.alert_devices > 1 ? "s" : ""}` : "", b.customer_email ? `✉ ${b.customer_email}` : ""].filter(Boolean).join(" · ")
                : <span className="muted">Not turned on</span>}
            </dd>
          </div>
        )}
        {b.notes && <div><dt>Notes</dt><dd>{b.notes}</dd></div>}
      </dl>

      <section className={`pay-summary${ready ? " ready" : ""}`} aria-label="Payment">
        <div className="pay-summary-head">
          <strong>Payment</strong>
          <span className={`pay-tag ${unpaid && due <= 0 ? "paid" : b.payment_status}`}>
            {unpaid && due <= 0 && b.voucher_code ? "Covered by voucher" : paymentStatusLabel(b.payment_status)}
          </span>
        </div>
        <div className="pay-line">
          <span>
            Court fee{" "}
            <small>
              {rateTypeLabel(b.rate_type)}{b.member_code ? ` (${b.member_code})` : ""} · {formatPeso(b.hourly_rate)}/hr × {formatDuration(b.end_hour - b.start_hour)}
              {b.group_size > 1 ? ` · ${b.group_size} courts` : ""}
            </small>
          </span>
          <span>{formatPeso(fee)}</span>
        </div>
        {b.voucher_code && b.voucher_info && (
          <div className="pay-line voucher">
            <span>
              🎟 <a href={`/admin?voucher=${b.voucher_info.id}`}>{b.voucher_info.title || voucherKindLabel(b.voucher_info.kind)} · <span className="mono">{b.voucher_code}</span></a>
              {unpaid && b.status !== "cancelled" && (
                <>
                  {" "}
                  <button type="button" className="link-btn" disabled={busy} onClick={async () =>
                    (await confirmDialog(`Remove voucher ${b.voucher_code} from ${b.group_code}? The booking goes back to its full price and the voucher gets its value back.`, { confirmLabel: "Remove", danger: true })) &&
                    run({ action: "remove-voucher", id: b.id })}>Remove</button>
                </>
              )}
            </span>
            <span>−{formatPeso(voucherOff)}</span>
          </div>
        )}
        <div className="pay-line total"><span>To pay</span><span>{formatPeso(due)}</span></div>
        <div className="pay-sent">
          {b.payment_status === "paid" ? (
            <>✓ Received · {b.payment_splits ? splitText(b.payment_splits) : paymentLabel(b.payment_method)}{b.payment_ref && <> · ref <span className="mono">{b.payment_ref}</span></>}</>
          ) : b.payment_status === "waived" ? (
            "No charge"
          ) : b.payment_status === "refunded" ? (
            "Refunded"
          ) : b.payment_status === "for_verification" && b.coach_paid_desk_at ? (
            <>💵 <strong>{b.coach_name ?? b.name} says they paid cash at the desk</strong> ({dayFromIso(b.coach_paid_desk_at)}, {clockFromIso(b.coach_paid_desk_at)}). Check the cash came in, then confirm; if it didn&apos;t, set Payment back to Unpaid (More).</>
          ) : b.payment_status === "for_verification" ? (
            <>
              Sent by <strong>{paymentLabel(b.payment_method)}</strong>
              {b.payment_ref && <> · ref <span className="mono">{b.payment_ref}</span></>}
              {b.has_proof && <> · <ProofViewer src={`/api/admin/bookings/proof?id=${b.group_root}`} alt={`${b.name}'s payment screenshot`} className="link-btn">📷 Screenshot</ProofViewer></>}
              {b.paid_amount_reported !== null && (
                <> · they entered <strong className={Math.abs(b.paid_amount_reported - due) < 0.01 ? "" : "amount-off"}>{formatPeso(b.paid_amount_reported)}</strong></>
              )}
            </>
          ) : due <= 0 ? (
            "Nothing to pay — the voucher covers it"
          ) : (
            <>Nothing sent yet · {paymentLabel(b.payment_method)}{release ? <> · <strong>{release}</strong></> : ""}</>
          )}
          {b.proof_deleted && !b.has_proof && <span className="muted"> · 📷 screenshot checked (not kept)</span>}
        </div>
        {b.rejected_at && b.status !== "cancelled" && (b.payment_status === "rejected" || b.payment_status === "for_verification") && (
          <div className="rejected-note">
            <strong>✕ {b.payment_status === "rejected" ? "Payment rejected" : "Rejected earlier"}</strong> by {b.rejected_by ?? "staff"},{" "}
            {clockFromIso(b.rejected_at)}: “{b.rejected_note}”
          </div>
        )}
        {verifying && <PaymentCheck b={b} ticked={ticked} onTick={tick} auto={auto} reading={reading} />}
        {verifying && (
          <div className={`pay-verdict ${ready ? "good" : ""}`}>
            {ready ? "✓ Everything checks out — ready to confirm." : `Tick each check above before confirming (${checksLeft} left).`}
          </div>
        )}

        {b.status !== "cancelled" && b.status !== "confirmed" && (
          <div className="confirm-pay">
            <button className={`btn${ready ? " go" : ""}`} disabled={busy} onClick={confirmPayment}>
              ✓ Payment received — confirm ({formatPeso(due)})
            </button>
            <label htmlFor={`bl-method-${b.id}`} className="sr-only">Paid by</label>
            <select id={`bl-method-${b.id}`} aria-label="Paid by" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} style={{ width: "auto" }}>
              {PAYMENT_METHODS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
            {!splitting && <button type="button" className="btn secondary" disabled={busy} onClick={() => setSplitting(true)}>Split…</button>}
            {verifying && !rejecting && (
              <button type="button" className="btn secondary danger-text" disabled={busy} onClick={() => setRejecting(true)}>✕ Reject…</button>
            )}
          </div>
        )}
        {splitting && b.status !== "cancelled" && b.status !== "confirmed" && (
          <SplitPayment due={due} first={method} busy={busy} onCancel={() => setSplitting(false)}
            onConfirm={(splits) => run({ action: "payment", id: b.id, status: "paid", splits })} />
        )}
        {verifying && rejecting && (
          <RejectPayment b={b} busy={busy} onCancel={() => setRejecting(false)}
            onReject={(note) => run({ action: "payment", id: b.id, status: "rejected", note })} />
        )}
        {b.status !== "cancelled" && unpaid && (
          <div className="pay-extras">
            {due > 0 && <PayReminder b={b} onSent={onChanged} onAuthError={onAuthError} />}
            <StaffVoucher b={b} onChanged={onChanged} onAuthError={onAuthError} />
          </div>
        )}
      </section>

      {/* Heads-up: one line each; details on tap. */}
      {(startedUnverified(b, nowAtFacility()) || (!verifying && b.payment_reuse.length > 0) || (b.player_flags.length > 0 && !b.pay_after) || b.expired_member_id) && (
        <div className="heads-up">
          {startedUnverified(b, nowAtFacility()) && <div className="heads-up-item">⚠ <strong>Started, but the payment isn&apos;t verified yet.</strong></div>}
          {!verifying && <ReuseWarning b={b} />}
          {/* Not on a coach's pay-after booking: paying after the session is the agreed rule there. */}
          {b.player_flags.length > 0 && !b.pay_after && (
            <details className="heads-up-item">
              <summary>⚠ <strong>{flagSummary(b.player_flags)}</strong> in the last 90 days (same phone/email) — consider asking them to pay before they play</summary>
              <p>{b.player_flags.slice(0, 12).map((f) => `${shortDay(f.date)} (${f.kind === "no_show" ? "no-show" : "not paid in time"})`).join(", ")}{b.player_flags.length > 12 ? ", …" : ""}</p>
            </details>
          )}
          {b.expired_member_id && (
            <div className="heads-up-item">
              ⚠ <strong>{b.expired_member_name}&apos;s membership expired</strong> — remind them to renew or forfeit.{" "}
              {b.expired_member_reminded ? <span className="muted">Reminded.</span> : <button type="button" className="link-btn" onClick={remind}>Mark reminded</button>}
            </div>
          )}
        </div>
      )}
      {(b.coach_id || b.coach_code_shared) && (
        <div className={b.coach_code_misuse ? "rejected-note" : "group-note"}>
          🧑‍🏫 Booked with {b.coach_id ? <>coach <strong>{b.coach_name}</strong>&apos;s own code</> : <>the <strong>shared coach code</strong></>}
          {b.coach_code_misuse && <> — <strong>flagged: code used by someone else</strong></>}.{" "}
          <button type="button" className="link-btn" disabled={busy} onClick={async () => {
            if (b.coach_code_misuse || (await confirmDialog(`Flag this booking: the coach code was used by someone who isn't ${b.coach_name ?? "a coach"}? It's counted on the coach in the Coaches tab. Consider charging the regular rate at the desk${b.coach_id ? " and giving the coach a new code" : ""}.`, { confirmLabel: "Flag" })))
              run({ action: "coach-misuse", id: b.id, on: !b.coach_code_misuse });
          }}>{b.coach_code_misuse ? "Remove flag" : "Flag misuse"}</button>
        </div>
      )}
      {b.coaching_status && (
        <div className="group-note">
          🎓 Coaching requested with <strong>{b.coaching_coach}</strong> —{" "}
          {{ requested: "waiting for the coach", accepted: "accepted", declined: "declined by the coach", cancelled: "cancelled" }[b.coaching_status]}
          {b.coaching_note && <> · “{b.coaching_note}”</>}
          {b.coaching_status === "cancelled" && b.status !== "cancelled" && (
            <>
              {" "}
              <button type="button" className="link-btn" disabled={busy}
                onClick={async () => (await confirmDialog(`Put ${b.coaching_coach}'s coaching session back on this booking? ${b.coaching_coach} will be told.`, { confirmLabel: "Restore" })) && run({ action: "restore-coaching", id: b.id })}>
                Put coaching back
              </button>
            </>
          )}
        </div>
      )}
      {b.no_show && <div className="rejected-note">✕ <strong>No-show</strong> — marked by {b.no_show_by ?? "staff"}.</div>}
      {b.status === "cancelled" && <RefundBox b={b} busy={busy} run={run} />}
      {b.restored_by && b.status !== "cancelled" && (
        <p className="hint" style={{ margin: "8px 0 0" }}>Restored by {b.restored_by} after an automatic release — it won&apos;t be released again.</p>
      )}
      {error && <div className="error" style={{ marginTop: 10 }}>{error}</div>}

      {b.status !== "cancelled" && (
        <div className="card-actions">
          <button className="btn small secondary" disabled={busy} onClick={startEdit}>✎ Edit</button>
          <button type="button" className="btn small secondary" aria-expanded={sharing} onClick={() => setSharing((x) => !x)}>🔗 Share</button>
          <button className="btn small secondary danger-text" disabled={busy} onClick={cancel}>Cancel booking</button>
          <details className="more-actions">
            <summary className="btn small secondary">More ▾</summary>
            <div className="more-actions-body">
              <div className="segmented phase-switch" role="radiogroup" aria-label="Progress">
                <button type="button" role="radio" aria-checked={!b.phase} disabled={busy} onClick={() => setPhase(null)}
                  title="Paid bookings are In progress during their time and Completed after">
                  Automatic{!b.phase && phase ? ` · ${phaseLabel(phase)}` : ""}
                </button>
                <button type="button" role="radio" aria-checked={b.phase === "in_progress"} disabled={busy} onClick={() => setPhase("in_progress")}>
                  ▶ In progress
                </button>
                <button type="button" role="radio" aria-checked={b.phase === "completed"} disabled={busy} onClick={() => setPhase("completed")}>
                  ✓ Completed
                </button>
              </div>
              <label className="pay-status-pick">
                Payment status
                <select aria-label="Payment status" className={`pay-status ${b.payment_status}`} value={b.payment_status} disabled={busy}
                  onChange={(e) => run({ action: "payment", id: b.id, status: e.target.value as PaymentStatus })}>
                  {PAYMENT_STATUSES.filter((st) => st.id !== "rejected" || b.payment_status === "rejected").map((st) => (
                    <option key={st.id} value={st.id} disabled={st.id === "rejected"}>{st.label}</option>
                  ))}
                </select>
              </label>
              {minutesUntilStart(b.date, b.start_hour, nowAtFacility()) <= 0 && (
                <button className="btn small secondary" disabled={busy} onClick={async () => {
                  if (b.no_show || (await confirmDialog(`Mark ${b.name} as a no-show? Staff will see it when they book again.`, { confirmLabel: "Mark" })))
                    run({ action: "noshow", id: b.id, on: !b.no_show });
                }}>
                  {b.no_show ? "Undo no-show" : "🚫 Mark no-show"}
                </button>
              )}
            </div>
          </details>
        </div>
      )}

      {released && (
        <div className="card-actions">
          <span style={{ fontSize: 14, fontWeight: 600 }}>Undo release:</span>
          <button className="btn small" disabled={busy} onClick={() => restore(null)}>↺ Restore</button>
          <button className="btn small secondary" disabled={busy} onClick={() => restore("in_progress")}>↺ Restore as In progress</button>
          <button className="btn small secondary" disabled={busy} onClick={() => restore("completed")}>↺ Restore as Completed</button>
        </div>
      )}
      {b.status === "cancelled" && manage && (
        <div className="card-actions">
          <button className="btn small secondary danger-text" disabled={busy} onClick={remove}>Delete permanently</button>
        </div>
      )}
      {sharing && b.status !== "cancelled" && (
        <div className="staff-share">
          <p className="hint" style={{ margin: "0 0 8px" }}>
            View-only link for the customer or their group: date, time, court and status, with no contact details or price. Nobody can change the booking with it.
          </p>
          <ShareLinkBox code={b.group_code}
            summary={`${sportLabel(b.sport)} at NVBC: ${formatDateLong(b.date)}, ${formatRange(b.start_hour, b.end_hour)}, ${b.group_size > 1 ? b.group_courts : b.court_name}`} />
        </div>
      )}
      <BookingMessages b={b} onAuthError={onAuthError} />
      <BookingHistory bookingId={b.id} onAuthError={onAuthError}
        version={[b.status, b.payment_status, b.phase, b.date, b.start_hour, b.end_hour, b.court_id, b.name, b.amount, b.payment_ref, b.rejected_at].join("|")} />
    </div>
  );
}

/**
 * Staff: the voucher on a booking (with Remove), or — before it's paid — apply one (typed or
 * scanned). The voucher is taken off all the booking's courts.
 */
function StaffVoucher({ b, onChanged, onAuthError }: { b: AdminBooking; onChanged: () => void; onAuthError: (e: unknown) => void }) {
  const [code, setCode] = useState("");
  const [open, setOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const unpaid = b.payment_status === "unpaid" || b.payment_status === "rejected";

  async function run(body: Record<string, unknown>, ok: (r: { discount?: number; amount: number; code?: string }) => string) {
    setBusy(true);
    setNote(null);
    try {
      const r = await api<{ discount?: number; amount: number; code?: string }>("/api/admin/bookings", { id: b.id, ...body });
      setNote({ ok: true, text: ok(r) });
      setCode("");
      setOpen(false);
      onChanged();
    } catch (e) {
      onAuthError(e);
      setNote({ ok: false, text: e instanceof Error ? e.message : "Couldn't update the voucher." });
    } finally {
      setBusy(false);
    }
  }
  const apply = (raw: string) =>
    run({ action: "voucher", code: raw }, (r) =>
      `Voucher ${r.code} applied: −${formatPeso(r.discount ?? 0)}. ${r.amount > 0 ? `Now ${formatPeso(r.amount)} to pay.` : "Nothing left to pay — confirmed."}`);

  if (b.voucher_code) return null; // shown in the payment box, with Remove
  if (!unpaid) return note ? <div className={note.ok ? "success" : "error"} style={{ marginTop: 10 }}>{note.text}</div> : null;
  return (
    <div className="staff-voucher">
      {!open ? (
        <button type="button" className="btn small secondary" onClick={() => setOpen(true)}>🎟 Apply voucher</button>
      ) : (
        <form className="voucher-entry" onSubmit={(e) => { e.preventDefault(); apply(code); }}>
          <input aria-label="Voucher code" placeholder="VCH-XXXX-XXXX" autoFocus value={code} onChange={(e) => setCode(e.target.value)}
            autoCapitalize="characters" autoComplete="off" spellCheck={false} />
          <button className="btn small" disabled={busy || !code.trim()}>{busy ? "Applying…" : "Apply"}</button>
          <button type="button" className="btn small secondary" onClick={() => setScanning(true)}>📷 Scan</button>
          <button type="button" className="btn small secondary" onClick={() => { setOpen(false); setNote(null); }}>Cancel</button>
        </form>
      )}
      {scanning && <QrScanner onClose={() => setScanning(false)} onCode={(text) => { setScanning(false); apply(text); }} />}
      {note && <div className={note.ok ? "success" : "error"}>{note.text}</div>}
    </div>
  );
}

/**
 * Staff: push a "please pay" reminder now — to the customer's devices with updates on for this
 * booking, and for a coach's own booking, to the coach's devices (also when they pay after the
 * session). With no device to push to, it's emailed (the booking's email, or the coach's).
 */
function PayReminder({ b, onSent, onAuthError }: { b: AdminBooking; onSent: () => void; onAuthError: (e: unknown) => void }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const devices = b.alert_devices + (b.coach_id ? b.coach_devices : 0);
  const who = b.coach_id ? `${b.coach_name ?? "The coach"}` : "The customer";
  const email = b.coach_id ? "their coach account email" : b.customer_email; // used when no device gets the push
  async function send() {
    const due = formatPeso(b.group_size > 1 ? b.group_total : b.amount);
    if (!(await confirmDialog(`Send ${b.coach_id ? b.coach_name ?? "the coach" : b.name} ${devices ? "a push notification" : "an email"} to pay ${due} for ${b.group_code}?`, { confirmLabel: "Send" }))) return;
    setBusy(true);
    setNote(null);
    try {
      const r = await api<{ devices: number; emailed: string | null }>("/api/admin/bookings", { action: "pay-reminder", id: b.id });
      setNote({
        ok: true,
        text: r.emailed
          ? `${devices ? "No device could be reached, so the reminder was emailed" : "Reminder emailed"} to ${r.emailed}.`
          : `Reminder sent to ${r.devices} device${r.devices === 1 ? "" : "s"}.`,
      });
      onSent();
    } catch (e) {
      onAuthError(e);
      setNote({ ok: false, text: e instanceof Error ? e.message : "Couldn't send the reminder." });
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="pay-reminder">
      <button type="button" className="btn small secondary" disabled={busy || (devices === 0 && !email)} onClick={send}>
        {busy ? "Sending…" : "🔔 Send payment reminder"}
      </button>
      <span className="hint">
        {devices > 0
          ? `Push to ${devices} device${devices === 1 ? "" : "s"}${email ? " (email if none can be reached)" : ""}.`
          : email
          ? `${who} hasn't turned on notifications${b.coach_id ? "" : " for this booking"} — it will be emailed to ${email}.`
          : `${who} hasn't turned on notifications or given an email — call or message them instead.`}
        {b.pay_nudged_at && ` Last sent ${dayFromIso(b.pay_nudged_at)}, ${clockFromIso(b.pay_nudged_at)}${b.pay_nudged_by ? ` by ${b.pay_nudged_by}` : ""}.`}
      </span>
      {note && <div className={note.ok ? "success" : "error"}>{note.text}</div>}
    </div>
  );
}

/** Staff: scan a player's booking QR (or type the code) to check it and confirm payment. */
export default function BookingLookup({
  onChanged,
  onOpenDate,
  onAuthError,
}: {
  onChanged: () => void; // reload the day's list
  onOpenDate: (date: string) => void;
  onAuthError: (e: unknown) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [b, setB] = useState<AdminBooking | null>(null);
  const [error, setError] = useState("");
  const [camera, setCamera] = useState(false);

  const lookup = useCallback(
    async (raw: string) => {
      if (!raw.trim()) return;
      setError("");
      try {
        setB(await api<AdminBooking>(`/api/admin/bookings?code=${encodeURIComponent(raw.trim())}`));
      } catch (e) {
        onAuthError(e);
        setB(null);
        setError(e instanceof Error ? e.message : "Lookup failed");
      }
      setCode("");
      input.current?.focus();
    },
    [onAuthError]
  );

  const fromCamera = useCallback((text: string) => {
    setCamera(false);
    lookup(text);
  }, [lookup]);

  return (
    <div className="card">
      <form onSubmit={(e) => { e.preventDefault(); lookup(code); }} className="lookup-bar">
        <input ref={input} type="text" autoComplete="off" spellCheck={false} aria-label="Booking code"
          placeholder="Scan booking QR or type code (NV-XXXXXX)" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn">Check</button>
        <button type="button" className="btn secondary" onClick={() => setCamera(true)}>📷 Camera</button>
      </form>
      {error && <div className="error" style={{ marginTop: 12 }}>{error}</div>}
      {b && (
        <AdminBookingCard key={b.id + b.status + b.payment_status} b={b} onOpenDate={onOpenDate} onAuthError={onAuthError}
          onChanged={() => { onChanged(); lookup(b.code); }} />
      )}
      {camera && <QrScanner onCode={fromCamera} onClose={() => setCamera(false)} />}
    </div>
  );
}
