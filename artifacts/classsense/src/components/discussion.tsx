import { useState, useEffect } from "react";
import { MessageSquare, Send, HelpCircle, BookOpen, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";

export const DISCUSSION_PROMPT_KEY = "classsense-discussion-prompt";
export const DISCUSSION_POSTS_KEY  = "classsense-discussion-posts";

export interface DiscussionPost {
  id: string;
  author: string;
  role: "student" | "teacher";
  content: string;
  timestamp: number;
  isQuestion: boolean;
}

export interface DiscussionPrompt {
  content: string;
  author: string;
  timestamp: number;
}

function loadPrompt(): DiscussionPrompt | null {
  try { return JSON.parse(localStorage.getItem(DISCUSSION_PROMPT_KEY) ?? "null"); } catch { return null; }
}
function loadPosts(): DiscussionPost[] {
  try { return JSON.parse(localStorage.getItem(DISCUSSION_POSTS_KEY) ?? "[]"); } catch { return []; }
}
function persistPrompt(p: DiscussionPrompt) {
  localStorage.setItem(DISCUSSION_PROMPT_KEY, JSON.stringify(p));
  window.dispatchEvent(new StorageEvent("storage", { key: DISCUSSION_PROMPT_KEY }));
}
function persistPosts(posts: DiscussionPost[]) {
  localStorage.setItem(DISCUSSION_POSTS_KEY, JSON.stringify(posts));
  window.dispatchEvent(new StorageEvent("storage", { key: DISCUSSION_POSTS_KEY }));
}
function appendPost(post: DiscussionPost) {
  persistPosts([...loadPosts(), post].slice(-200));
}

// ── Component ────────────────────────────────────────────────────────────────
export function Discussion({ mode }: { mode: "student" | "teacher" }) {
  const { user } = useAuth();
  const authorName = user?.name ?? (mode === "teacher" ? "Teacher" : "Student");
  const authorRole = (user?.role ?? mode) as "student" | "teacher";

  const [prompt, setPrompt]   = useState<DiscussionPrompt | null>(loadPrompt);
  const [posts, setPosts]     = useState<DiscussionPost[]>(loadPosts);
  const [promptDraft, setPromptDraft] = useState("");
  const [replyText, setReplyText]     = useState("");
  const [questionText, setQuestionText] = useState("");
  const [showReply, setShowReply]       = useState(false);
  const [showQuestion, setShowQuestion] = useState(false);
  const [showAll, setShowAll]           = useState(false);

  // Live sync
  useEffect(() => {
    const sync = () => { setPrompt(loadPrompt()); setPosts(loadPosts()); };
    window.addEventListener("storage", sync);
    const t = setInterval(sync, 2000);
    return () => { window.removeEventListener("storage", sync); clearInterval(t); };
  }, []);

  const submitPost = (content: string, isQuestion: boolean) => {
    if (!content.trim()) return;
    appendPost({
      id: Math.random().toString(36).slice(2),
      author: authorName,
      role: authorRole,
      content: content.trim(),
      timestamp: Date.now(),
      isQuestion,
    });
    setPosts(loadPosts());
    if (isQuestion) { setQuestionText(""); setShowQuestion(false); }
    else            { setReplyText("");   setShowReply(false);    }
  };

  const submitPrompt = () => {
    if (!promptDraft.trim()) return;
    const p: DiscussionPrompt = { content: promptDraft.trim(), author: authorName, timestamp: Date.now() };
    persistPrompt(p); setPrompt(p); setPromptDraft("");
  };

  const clearAll = () => {
    localStorage.removeItem(DISCUSSION_PROMPT_KEY);
    localStorage.removeItem(DISCUSSION_POSTS_KEY);
    setPrompt(null); setPosts([]);
  };

  const questions = posts.filter(p => p.isQuestion);
  const replies   = posts.filter(p => !p.isQuestion);
  const displayedReplies = showAll ? [...posts].reverse() : [...posts].reverse().slice(0, 5);

  return (
    <Card className="border-violet-500/20 bg-card/60 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageSquare className="h-5 w-5 text-violet-500" />
            Class Discussion
            {posts.length > 0 && <Badge variant="secondary" className="text-xs">{posts.length}</Badge>}
            {questions.length > 0 && (
              <Badge className="text-xs bg-amber-500/15 text-amber-400 border-amber-500/30">
                ❓ {questions.length}
              </Badge>
            )}
          </CardTitle>
          {mode === "teacher" && (
            <Button variant="ghost" size="sm" onClick={clearAll}
              className="h-7 text-xs text-muted-foreground gap-1 hover:text-destructive">
              <Trash2 className="h-3 w-3" />Clear
            </Button>
          )}
        </div>
        <CardDescription>
          {mode === "teacher"
            ? "Post a prompt for students. Questions are highlighted separately."
            : "Reply to your teacher's prompt or flag your own question."
          }
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">

        {/* ── Teacher: post prompt ──────────────────────────────── */}
        {mode === "teacher" && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">New Prompt</p>
            <Textarea
              placeholder={`e.g. "What questions do you have about today's topic?" or "Explain photosynthesis in your own words."`}
              value={promptDraft}
              onChange={e => setPromptDraft(e.target.value)}
              className="min-h-[72px] text-sm resize-none"
              onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submitPrompt(); }}
            />
            <div className="flex justify-end">
              <Button size="sm" onClick={submitPrompt} disabled={!promptDraft.trim()} className="gap-1.5">
                <Send className="h-3.5 w-3.5" />Post Prompt
              </Button>
            </div>
          </div>
        )}

        {/* ── Current prompt display ────────────────────────────── */}
        {prompt ? (
          <div className="bg-violet-500/5 border border-violet-500/25 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="h-4 w-4 text-violet-400 shrink-0" />
              <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">Teacher's Prompt</span>
              <span className="text-xs text-muted-foreground ml-auto">{new Date(prompt.timestamp).toLocaleTimeString()}</span>
            </div>
            <p className="text-sm leading-relaxed font-medium">{prompt.content}</p>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border/50 py-5 text-center text-sm text-muted-foreground">
            {mode === "teacher"
              ? "Post a prompt above to start the class discussion."
              : "Waiting for your teacher to post a discussion prompt…"
            }
          </div>
        )}

        {/* ── Teacher: student questions highlighted ─────────────── */}
        {mode === "teacher" && questions.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5" />Student Questions ({questions.length})
            </p>
            {questions.map(q => (
              <div key={q.id} className="bg-amber-500/8 border border-amber-500/25 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-amber-400">❓ {q.author}</span>
                  <span className="text-xs text-muted-foreground ml-auto">{new Date(q.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm leading-snug">{q.content}</p>
              </div>
            ))}
          </div>
        )}

        {/* ── All posts feed ────────────────────────────────────── */}
        {posts.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {mode === "teacher" ? `All Replies (${replies.length})` : `Discussion (${posts.length})`}
            </p>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {displayedReplies.map(post => (
                <div key={post.id} className={cn(
                  "rounded-xl border p-3 animate-in slide-in-from-bottom-1",
                  post.isQuestion
                    ? "bg-amber-500/5 border-amber-500/20"
                    : post.role === "teacher"
                      ? "bg-indigo-500/5 border-indigo-500/20"
                      : "bg-muted/20 border-border/40"
                )}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={cn("text-xs font-semibold",
                      post.role === "teacher" ? "text-indigo-400" : "text-foreground")}>
                      {post.role === "teacher" ? "👨‍🏫 " : ""}{post.author}
                    </span>
                    {post.isQuestion && (
                      <Badge className="text-[10px] px-1.5 py-0 bg-amber-500/15 text-amber-400 border-amber-500/30">
                        Question
                      </Badge>
                    )}
                    {post.role === "teacher" && !post.isQuestion && (
                      <Badge className="text-[10px] px-1.5 py-0 bg-indigo-500/15 text-indigo-400 border-indigo-500/30">
                        Teacher
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground ml-auto">
                      {new Date(post.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm leading-snug">{post.content}</p>
                </div>
              ))}
            </div>
            {posts.length > 5 && (
              <Button variant="ghost" size="sm" onClick={() => setShowAll(v => !v)}
                className="w-full gap-1.5 text-xs text-muted-foreground h-7">
                {showAll ? <><ChevronUp className="h-3 w-3" />Show Less</> : <><ChevronDown className="h-3 w-3" />Show All {posts.length} Posts</>}
              </Button>
            )}
          </div>
        )}

        {/* ── Student: reply + question inputs ────────────────── */}
        {mode === "student" && (
          <div className="flex flex-col gap-2 pt-1 border-t border-border/30">
            {/* Reply */}
            {!showQuestion && (
              showReply ? (
                <div className="space-y-2 animate-in slide-in-from-bottom-2">
                  <Textarea placeholder="Share your thoughts or answer the prompt…" value={replyText}
                    onChange={e => setReplyText(e.target.value)} className="min-h-[72px] text-sm resize-none" autoFocus
                    onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submitPost(replyText, false); }}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => submitPost(replyText, false)} disabled={!replyText.trim()} className="gap-1.5">
                      <Send className="h-3.5 w-3.5" />Post Reply
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowReply(false)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setShowReply(true)} className="gap-1.5 self-start">
                  <MessageSquare className="h-3.5 w-3.5" />Reply to Discussion
                </Button>
              )
            )}

            {/* Ask a question */}
            {!showReply && (
              showQuestion ? (
                <div className="space-y-2 animate-in slide-in-from-bottom-2">
                  <Textarea placeholder="What's your question? Be specific so your teacher can help you…"
                    value={questionText} onChange={e => setQuestionText(e.target.value)}
                    className="min-h-[72px] text-sm resize-none border-amber-500/40 focus-visible:ring-amber-500/40" autoFocus
                    onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submitPost(questionText, true); }}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => submitPost(questionText, true)} disabled={!questionText.trim()}
                      className="gap-1.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold">
                      <HelpCircle className="h-3.5 w-3.5" />Post Question
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowQuestion(false)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setShowQuestion(true)}
                  className="gap-1.5 self-start border-amber-500/30 hover:bg-amber-500/8 text-amber-400">
                  <HelpCircle className="h-3.5 w-3.5" />I Have a Question ❓
                </Button>
              )
            )}
          </div>
        )}

        {/* ── Teacher: reply to class ───────────────────────────── */}
        {mode === "teacher" && (
          <div className="pt-1 border-t border-border/30">
            {showReply ? (
              <div className="space-y-2 animate-in slide-in-from-bottom-2">
                <Textarea placeholder="Reply to the class…" value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  className="min-h-[64px] text-sm resize-none" autoFocus
                  onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submitPost(replyText, false); }}
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => submitPost(replyText, false)} disabled={!replyText.trim()} className="gap-1.5">
                    <Send className="h-3.5 w-3.5" />Reply
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowReply(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setShowReply(true)} className="gap-1.5">
                <MessageSquare className="h-3.5 w-3.5" />Reply to Class
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
