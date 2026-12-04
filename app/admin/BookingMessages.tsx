"use client";

import { useCallback, useEffect, useState } from "react";
import ChatThread, { type ChatMessage } from "@/components/ChatThread";
import { normalizeMobile } from "@/lib/stringing";
import { api, type AdminBooking } from "./shared";

/** Staff: the booking's messages with the customer, on the booking card. Refreshes while open. */
export default function BookingMessages({ b, onAuthError }: { b: AdminBooking; onAuthError: (e: unknown) => void }) {
  const [open, setOpen] = useState(b.message_count > 0);
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setMessages((await api<{ messages: ChatMessage[] }>(`/api/admin/messages?booking=${b.group_root}`)).messages);
      setError("");
    } catch (e) {
      onAuthError(e);
      setError(e instanceof Error ? e.message : "Couldn't load messages.");
    }
  }, [b.group_root, onAuthError]);
  useEffect(() => {
    if (!open) return;
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), 20_000);
    return () => clearInterval(t);
  }, [open, load]);

  // Contact is a mobile number: staff can also text a message they sent, with a link back to the booking.
  const mobile = normalizeMobile(b.contact);
  const sms = mobile
    ? { to: mobile, text: (body: string) => `${body}\n\n— NV Badminton Center\nYour booking ${b.group_code}: ${window.location.origin}/my-booking#${b.group_code}` }
    : null;
  const reach = [b.alert_devices > 0 ? "notification" : "", b.customer_email ? "email" : ""].filter(Boolean).join(" and ");
  return (
    <details className="bk-messages" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary>
        💬 Messages{b.message_count ? ` (${b.message_count})` : ""}
        {b.unread_messages > 0 && !messages && <span className="chip warn" style={{ marginLeft: 8 }}>{b.unread_messages} new</span>}
      </summary>
      {error && <div className="error">{error}</div>}
      {messages && (
        <ChatThread
          messages={messages}
          side="staff"
          sms={sms}
          placeholder={`Message ${b.name}…`}
          empty={
            <>
              No messages yet. Write to {b.name} here — they see it on their booking page
              {reach ? ` and get a ${reach}` : " (they haven't turned on updates, so they'll only see it when they open their booking)"}.
            </>
          }
          onSend={async (body) => {
            try {
              setMessages((await api<{ messages: ChatMessage[] }>("/api/admin/messages", { booking: b.group_root, body })).messages);
              return null;
            } catch (e) {
              onAuthError(e);
              return e instanceof Error ? e.message : "Couldn't send.";
            }
          }}
        />
      )}
    </details>
  );
}
