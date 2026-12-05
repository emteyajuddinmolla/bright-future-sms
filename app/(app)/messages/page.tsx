"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCheck,
  Inbox,
  Mail,
  MailOpen,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  SearchX,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import type { Conversation } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  SectionHeading,
} from "@/components/ui/primitives";
import { SearchInput, Textarea } from "@/components/ui/form";

export default function MessagesPage() {
  const { data, user, sendMessage, markConversationRead, showToast } = useDemo();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [mobileThread, setMobileThread] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);

  const conversations = useMemo(() => {
    if (!data) return [] as Conversation[];
    const query = search.toLowerCase().trim();
    return data.conversations
      .filter(
        (conversation) =>
          !query ||
          conversation.contactName.toLowerCase().includes(query) ||
          conversation.subject.toLowerCase().includes(query) ||
          conversation.messages.some((message) => message.text.toLowerCase().includes(query)),
      )
      .sort((a, b) => b.unread - a.unread);
  }, [data, search]);

  useEffect(() => {
    if (!activeId && conversations.length) setActiveId(conversations[0].id);
  }, [activeId, conversations]);

  const active = data?.conversations.find((conversation) => conversation.id === activeId) ?? null;

  useEffect(() => {
    if (active && active.unread > 0) markConversationRead(active.id);
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [active?.id, active?.messages.length, active?.unread, markConversationRead]);

  if (!data || !user) return null;

  const unreadTotal = data.conversations.reduce((sum, conversation) => sum + conversation.unread, 0);

  function openConversation(id: string) {
    setActiveId(id);
    setDraft("");
    setMobileThread(true);
  }

  function submit(event?: React.FormEvent) {
    event?.preventDefault();
    if (!active || !draft.trim()) return;
    sendMessage(active.id, draft);
    setDraft("");
  }

  const quickReplies = ["Thank you, I'll take a look.", "Could we arrange a quick call?", "That works for us — thank you!"];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="School inbox"
        title="Messages"
        description="A single, calm place for conversations between school, staff and families."
        actions={
          <>
            <Badge tone={unreadTotal ? "warning" : "success"} className="h-9 px-3">
              <Mail size={13} /> {unreadTotal ? `${unreadTotal} unread` : "All caught up"}
            </Badge>
            {unreadTotal > 0 && (
              <Button
                variant="secondary"
                leftIcon={<MailOpen size={15} />}
                onClick={() => {
                  data.conversations.forEach((conversation) => markConversationRead(conversation.id));
                  showToast("All conversations marked as read.");
                }}
              >
                Mark all read
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
        {/* Conversation list */}
        <Card className={cn("flex h-[calc(100vh-230px)] min-h-[480px] flex-col overflow-hidden", mobileThread && "hidden lg:flex")}>
          <div className="border-b border-slate-100 p-3">
            <SearchInput value={search} onChange={setSearch} placeholder="Search conversations…" className="w-full" />
          </div>
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-2">
            <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-slate-400">{conversations.length} conversations</p>
            <span className="flex items-center gap-1 text-[9px] font-medium text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live demo inbox</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <SearchX size={22} className="text-slate-300" />
                <p className="mt-2 text-[11px] font-bold text-slate-600">No conversations found</p>
                <p className="mt-0.5 text-[9px] text-slate-400">Try a different name or subject.</p>
              </div>
            ) : (
              conversations.map((conversation) => {
                const last = conversation.messages[conversation.messages.length - 1];
                const isActive = conversation.id === activeId;
                return (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => openConversation(conversation.id)}
                    className={cn(
                      "flex w-full items-start gap-2.5 border-l-2 px-3.5 py-3 text-left transition",
                      isActive ? "border-sky-500 bg-sky-50/60" : "border-transparent hover:bg-slate-50",
                    )}
                  >
                    <Avatar name={conversation.contactName} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[11px] font-bold text-slate-700">{conversation.contactName}</p>
                        <span className="shrink-0 text-[8px] text-slate-400">{last?.timestamp.split(",")[0] ?? ""}</span>
                      </div>
                      <p className="truncate text-[9px] font-medium text-slate-500">{conversation.subject}</p>
                      <p className="mt-0.5 truncate text-[9px] text-slate-400">{last?.text}</p>
                    </div>
                    {conversation.unread > 0 && (
                      <span className="mt-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-500 px-1 text-[8px] font-bold text-white">{conversation.unread}</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
          <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5">
            <p className="flex items-center gap-1.5 text-[8.5px] leading-relaxed text-slate-400"><ShieldCheck size={10} className="text-emerald-500" /> Messages are private between school and family.</p>
          </div>
        </Card>

        {/* Thread */}
        <Card className={cn("flex h-[calc(100vh-230px)] min-h-[480px] flex-col overflow-hidden", !mobileThread && "hidden lg:flex")}>
          {!active ? (
            <EmptyState icon={Inbox} title="Select a conversation" description="Choose a message from the list to read the full thread." />
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                <button type="button" onClick={() => setMobileThread(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 lg:hidden" aria-label="Back to conversations">
                  <ArrowLeft size={16} />
                </button>
                <Avatar name={active.contactName} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-bold text-slate-800">{active.contactName}</p>
                  <p className="truncate text-[9px] text-slate-400">{active.contactRole} · {active.contactEmail}</p>
                </div>
                <Badge tone="success" dot className="hidden sm:flex">Online</Badge>
                <button
                  type="button"
                  onClick={() => showToast("Conversation options are limited in this demo.")}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100"
                  aria-label="More options"
                >
                  <MoreHorizontal size={16} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/50 px-4 py-2">
                <div>
                  <p className="text-[10px] font-bold text-slate-600">{active.subject}</p>
                  <p className="text-[8.5px] text-slate-400">{active.messages.length} messages</p>
                </div>
                <Badge tone="neutral"><MessageSquare size={9} /> Private thread</Badge>
              </div>

              <div ref={threadRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                <div className="flex items-center gap-2 py-1">
                  <span className="h-px flex-1 bg-slate-100" />
                  <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-slate-300">Conversation history</p>
                  <span className="h-px flex-1 bg-slate-100" />
                </div>
                {active.messages.map((message) => {
                  const mine = message.senderId === user.role || message.senderName === user.name;
                  return (
                    <div key={message.id} className={cn("flex gap-2", mine ? "flex-row-reverse" : "flex-row")}>
                      {!mine && <Avatar name={message.senderName} size="xs" className="mt-4" />}
                      <div className={cn("max-w-[82%] sm:max-w-[70%]", mine && "text-right")}>
                        <p className={cn("mb-1 text-[8px] font-semibold text-slate-400", mine && "text-right")}>
                          {mine ? "You" : message.senderName} · {message.timestamp}
                        </p>
                        <div className={cn(
                          "rounded-2xl px-3.5 py-2.5 text-left text-[11px] leading-relaxed shadow-sm",
                          mine ? "rounded-tr-sm bg-ink text-white" : "rounded-tl-sm border border-slate-100 bg-white text-slate-600",
                        )}>
                          {message.text}
                        </div>
                        {mine && (
                          <p className="mt-1 flex items-center justify-end gap-1 text-[8px] text-slate-400">
                            <CheckCheck size={9} className="text-sky-500" /> Delivered
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-3 py-2 text-[8.5px] text-slate-400">
                  <Sparkles size={11} className="text-sky-500" /> This thread is a demo. No real messages leave the browser.
                </div>
              </div>

              <form onSubmit={submit} className="border-t border-slate-100 bg-white p-3">
                <div className="flex flex-wrap gap-1.5 pb-2">
                  {quickReplies.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => setDraft(reply)}
                      className="rounded-full border border-slate-200 px-2 py-1 text-[8.5px] font-medium text-slate-500 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
                <div className="flex items-end gap-2">
                  <div className="relative flex-1">
                    <Textarea
                      rows={2}
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          submit();
                        }
                      }}
                      placeholder={`Write a message to ${active.contactName.split(" ")[0]}…`}
                      className="min-h-[62px] resize-none pr-16 text-[11px]"
                    />
                    <div className="absolute bottom-2 right-2 flex items-center gap-1">
                      <button type="button" onClick={() => showToast("Attachments are disabled in the demo.")} className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100" aria-label="Attach a file"><Paperclip size={13} /></button>
                      <button type="button" onClick={() => setDraft((current) => `${current}${current ? " " : ""}🙂`)} className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100" aria-label="Add an emoji"><Smile size={13} /></button>
                    </div>
                  </div>
                  <Button type="submit" disabled={!draft.trim()} leftIcon={<Send size={14} />} className="h-[62px] px-4">
                    Send
                  </Button>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <p className="text-[8px] text-slate-300">Enter to send · Shift + Enter for a new line</p>
                  <p className="text-[8px] text-slate-300">Demo — replies are saved locally</p>
                </div>
              </form>
            </>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <SectionHeading title="Inbox at a glance" description="Across all conversations" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-sky-50 p-3 text-center"><p className="font-display text-lg font-extrabold text-sky-700">{data.conversations.length}</p><p className="text-[8.5px] text-sky-700/60">Threads</p></div>
            <div className="rounded-xl bg-amber-50 p-3 text-center"><p className="font-display text-lg font-extrabold text-amber-700">{unreadTotal}</p><p className="text-[8.5px] text-amber-700/60">Unread</p></div>
            <div className="rounded-xl bg-emerald-50 p-3 text-center"><p className="font-display text-lg font-extrabold text-emerald-700">{data.conversations.reduce((sum, conversation) => sum + conversation.messages.length, 0)}</p><p className="text-[8.5px] text-emerald-700/60">Messages</p></div>
          </div>
        </Card>
        <Card className="p-5 lg:col-span-2">
          <SectionHeading title="Contacts" description="People and offices on the school messaging network" />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {data.conversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => openConversation(conversation.id)}
                className="flex items-center gap-2.5 rounded-xl border border-slate-100 px-3 py-2 text-left transition hover:border-sky-200 hover:bg-sky-50/40"
              >
                <Avatar name={conversation.contactName} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10.5px] font-semibold text-slate-700">{conversation.contactName}</p>
                  <p className="truncate text-[8.5px] text-slate-400">{conversation.contactRole}</p>
                </div>
                {conversation.unread > 0 && <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />}
              </button>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2 text-[8.5px] text-slate-400">
            <ShieldCheck size={10} className="text-emerald-500" /> Only staff and guardians can start new conversations. Students can reply to school notices.
          </p>
        </Card>
      </div>
    </div>
  );
}
