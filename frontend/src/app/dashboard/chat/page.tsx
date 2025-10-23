"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { mockDatasets, mockEdnaSamples, mockSpecies } from "@/lib/data";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, User, Plus, Send } from "lucide-react";

type Message = { role: "user" | "assistant" | "system"; content: string };

export default function ChatPage() {
  const [selectedDatasetId, setSelectedDatasetId] = useState("");
  const [realDatasets, setRealDatasets] = useState<any[]>([]);
  const [selectedSpeciesId, setSelectedSpeciesId] = useState("");
  const [selectedEdnaId, setSelectedEdnaId] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "system",
      content:
        "👋 Hi, I’m Aqua — your copilot for marine insights. Pick a dataset, species, or eDNA sample on the left, or simply ask me a question.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const scrollRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch("/api/datasets")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.datasets)) {
          setRealDatasets(data.datasets);
        }
      });
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    const root = scrollRootRef.current;
    const viewport = root?.querySelector(
      "[data-radix-scroll-area-viewport]"
    ) as HTMLDivElement | null;
    if (viewport) {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
    }
  }, [messages, loading]);

  const canSend = useMemo(
    () => input.trim().length > 0 && !loading,
    [input, loading]
  );

  // New: fetch and cache dataset preview for context
  const [datasetPreview, setDatasetPreview] = useState<string>("");
  useEffect(() => {
    const ds = realDatasets.find((d) => String(d.id) === selectedDatasetId);
    if (ds && ds.filePath) {
      // Always send filePath with forward slashes for API compatibility
      const safePath = ds.filePath.replace(/\\/g, '/');
      fetch(`/api/dataset-preview?filePath=${encodeURIComponent(safePath)}`)
        .then((res) => res.ok ? res.json() : { csv: "" })
        .then((data) => setDatasetPreview(data.csv || ""));
    } else {
      setDatasetPreview("");
    }
  }, [selectedDatasetId, realDatasets]);

  function buildContextSystemMessage(): Message | null {
    const ds = realDatasets.find((d) => String(d.id) === selectedDatasetId);
    const sp = mockSpecies.find((s) => String(s.id) === selectedSpeciesId);
    const ed = mockEdnaSamples.find((e) => e.sampleId === selectedEdnaId);

    // Array to show to the user (without raw data)
    const displayParts: string[] = [];
    if (ds) displayParts.push(`Dataset: ${ds.title} (${ds.region}, ${ds.dateRange})`);
    if (sp) displayParts.push(`Species: ${sp.name} (${sp.scientificName})`);
    if (ed) displayParts.push(`eDNA Sample: ${ed.sampleId}, ${ed.location}, ${ed.collectionDate}`);

    // Only show displayParts to the user, never the __DATA__
    if (displayParts.length === 0) return null;

    return {
      role: "system",
      content: displayParts.length > 1
        ? `Context:\n${displayParts.join("\n")}`
        : `Context: ${displayParts[0]}`,
    };

    // if (parts.length === 0) return null;
    // return {
    //   role: "system",
    //   content: `Context: ${parts.join(" | ")}`,
    // };
  }

  async function handleSend() {
    const text = input.trim();
    if (!text) return;
    setInput("");
    const ctx = buildContextSystemMessage();
    const next = ctx
      ? [...messages, ctx, { role: "user" as const, content: text }]
      : [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      if (!res.ok) throw new Error("Chat request failed");
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply ?? "" },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Sorry, something went wrong." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) void handleSend();
    }
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] rounded-2xl border border-border/80 shadow-soft bg-background/50 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex w-80 flex-col border-r border-border/80 bg-background/50">
        <div className="p-5 border-b border-border/80">
          <h2 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            <Bot className="inline-block h-6 w-6 mr-2"/> Aqua Copilot
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Refine context for smarter answers
          </p>
        </div>
        <ScrollArea className="flex-1">
            <div className="p-5 space-y-6">
                <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Dataset
                    </label>
                    <Select
                    value={selectedDatasetId}
                    onValueChange={setSelectedDatasetId}
                    >
                    <SelectTrigger className="mt-1 w-full bg-background focus:ring-2 focus:ring-primary/40 shadow-sm">
                        <SelectValue placeholder="Select dataset" />
                    </SelectTrigger>
                    <SelectContent>
                        {realDatasets.map((d) => (
                          <SelectItem key={d.id} value={String(d.id)}>
                            {d.title}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Species
                    </label>
                    <Select
                    value={selectedSpeciesId}
                    onValueChange={setSelectedSpeciesId}
                    >
                    <SelectTrigger className="mt-1 w-full bg-background focus:ring-2 focus:ring-accent/40 shadow-sm">
                        <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                    <SelectContent>
                        {mockSpecies.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                            {s.name}
                        </SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                </div>
                <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    eDNA Sample
                    </label>
                    <Select value={selectedEdnaId} onValueChange={setSelectedEdnaId}>
                    <SelectTrigger className="mt-1 w-full bg-background focus:ring-2 focus:ring-accent/30 shadow-sm">
                        <SelectValue placeholder="Select eDNA" />
                    </SelectTrigger>
                    <SelectContent>
                        {mockEdnaSamples.map((e) => (
                        <SelectItem key={e.sampleId} value={e.sampleId}>
                            {e.sampleId}
                        </SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Quick Prompts
                    </p>
                    <div className="flex flex-col gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        className="text-left justify-start"
                        onClick={() => setInput("Summarize the selected dataset")}
                    >
                        Summarize dataset
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        className="text-left justify-start"
                        onClick={() =>
                        setInput("Which species are key in this region?")
                        }
                    >
                        Species by region
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        className="text-left justify-start"
                        onClick={() => setInput("Interpret this eDNA sample")}
                    >
                        Interpret eDNA
                    </Button>
                    </div>
                </div>
            </div>
        </ScrollArea>
      </aside>

      {/* Chat */}
      <main className="flex-1 flex flex-col relative bg-muted/20">
        <header className="flex items-center justify-between px-6 py-4 border-b border-border/80 bg-background/30 backdrop-blur-sm">
          <h1 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            Aqua Chat
          </h1>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setMessages(messages.slice(0, 1))}
          >
            <Plus className="mr-2 h-4 w-4" />
            New Chat
          </Button>
        </header>

        <ScrollArea
          id="chat-scroll"
          ref={scrollRootRef}
          className="flex-1 px-4 sm:px-6 py-6"
        >
          <div className="max-w-3xl mx-auto space-y-6 pb-28 md:pb-32">
            {messages.map((m, i) =>
              m.role !== "system" ? (
                <div
                  key={i}
                  className={`flex items-start gap-3 sm:gap-4 ${
                    m.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {m.role === "assistant" && (
                    <Avatar className="h-9 w-9 bg-gradient-to-br from-primary to-accent text-white shadow-soft">
                      <AvatarFallback><Bot size={20}/></AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`px-4 py-3 rounded-xl shadow-sm max-w-[85%] text-base whitespace-pre-wrap leading-relaxed border ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground border-transparent shadow-soft"
                        : "bg-background border-border"
                    }`}
                  >
                    {m.role === "assistant" ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          p: ({ children }) => (
                            <p className="mb-3 last:mb-0 whitespace-pre-wrap leading-relaxed">
                              {children}
                            </p>
                          ),
                          ul: ({ children }) => (
                            <ul className="list-disc pl-5 my-3 space-y-1.5">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="list-decimal pl-5 my-3 space-y-1.5">
                              {children}
                            </ol>
                          ),
                          li: ({ children }) => (
                            <li className="leading-relaxed">{children}</li>
                          ),
                          h1: ({ children }) => (
                            <h1 className="text-2xl font-semibold mt-5 mb-3">
                              {children}
                            </h1>
                          ),
                          h2: ({ children }) => (
                            <h2 className="text-xl font-semibold mt-4 mb-2">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="text-lg font-semibold mt-3 mb-2">
                              {children}
                            </h3>
                          ),
                          code: ({ children }) => (
                            <code className="rounded bg-muted px-1 py-0.5 font-mono text-sm">
                              {children}
                            </code>
                          ),
                          pre: ({ children }) => (
                            <pre className="rounded bg-muted p-3 overflow-auto my-4 text-sm font-mono">
                              {children}
                            </pre>
                          ),
                          table: ({ children }) => (
                            <div className="overflow-x-auto my-3 border rounded-md">
                              <table className="w-full text-left border-collapse">
                                {children}
                              </table>
                            </div>
                          ),
                          th: ({ children }) => (
                            <th className="border-b bg-muted/50 px-3 py-2 font-medium">
                              {children}
                            </th>
                          ),
                          td: ({ children }) => (
                            <td className="border-b px-3 py-2 align-top">
                              {children}
                            </td>
                          ),
                          a: ({ href, children }) => (
                            <a
                              href={href}
                              target="_blank"
                              rel="noreferrer"
                              className="underline text-primary hover:text-accent font-medium"
                            >
                              {children}
                            </a>
                          ),
                        }}
                      >
                        {m.content}
                      </ReactMarkdown>
                    ) : (
                      <span>{m.content}</span>
                    )}
                  </div>
                  {m.role === "user" && (
                     <Avatar className="h-9 w-9 bg-muted-foreground/20 border-border border shadow-sm">
                      <AvatarFallback><User size={20} className="text-muted-foreground"/></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ) : (
                <div
                  key={i}
                  className="text-center text-muted-foreground text-sm"
                >
                  {m.content}
                </div>
              )
            )}
            {loading && (
              <div className="flex items-start gap-3 sm:gap-4 justify-start">
                 <Avatar className="h-9 w-9 bg-gradient-to-br from-primary to-accent text-white animate-pulse shadow-soft">
                    <AvatarFallback><Bot size={20}/></AvatarFallback>
                </Avatar>
                <div className="px-4 py-3 rounded-xl shadow-sm bg-background border border-border">
                     <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 rounded-full bg-primary animate-bounce"></span>
                    </div>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </ScrollArea>

        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-background via-background/80 to-transparent">
          <div className="max-w-3xl mx-auto flex items-end gap-3 rounded-xl border bg-background shadow-soft-lg">
            <Textarea
              rows={1}
              placeholder="Ask Aqua anything... (Shift+Enter for new line)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={loading}
              className="flex-1 resize-none border-0 bg-transparent focus-visible:ring-0 text-base placeholder:text-muted-foreground py-3 pl-4 pr-2 max-h-48"
            />
            <Button
              onClick={handleSend}
              disabled={!canSend}
              size="icon"
              className="rounded-full m-2 flex-shrink-0 transition-transform duration-300 hover:scale-110"
            >
                <Send size={20} />
                <span className="sr-only">Send message</span>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
