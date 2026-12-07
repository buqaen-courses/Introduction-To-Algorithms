import { Check } from 'lucide-react';
import type { DocType, SessionMeta } from '../types/course';

interface SyllabusOverviewProps {
  sessions: SessionMeta[];
  completedSlugs: Set<string>;
  onSelectSession: (slug: string, doc: DocType) => void;
  onToggleComplete: (slug: string) => void;
  onOpenLab: (view: 'tree-lab' | 'graph-lab', mode: string) => void;
}

export function SyllabusOverview({
  sessions,
  completedSlugs,
  onSelectSession,
  onToggleComplete,
  onOpenLab,
}: SyllabusOverviewProps) {
  const parts = sessions.reduce<
    Array<{ partNumber: string; partTitle: string; items: SessionMeta[] }>
  >((acc, s) => {
    const existing = acc.find((p) => p.partNumber === s.partNumber);
    if (existing) existing.items.push(s);
    else acc.push({ partNumber: s.partNumber, partTitle: s.partTitle, items: [s] });
    return acc;
  }, []);

  const done = completedSlugs.size;

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 space-y-10">
      <header className="space-y-3 border-b border-slate-200 pb-8">
        <div className="text-xs text-slate-500 tabular-nums">
          BS Computer Science · 16 Sessions · 5 Parts · {done} of {sessions.length} Completed
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Introduction to Algorithms — Trees &amp; Graphs
        </h1>
        <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
          An intuition-first university course progressing from rooted trees and self-balancing search
          structures through binary heaps, graph traversals, minimum spanning trees, and shortest-path
          algorithms. Every session includes visual SVG diagrams, dry-run tables, Big-O intuition,
          and a guided practice workshop.
        </p>
      </header>

      <div className="space-y-10">
        {parts.map((part) => (
          <section key={part.partNumber} className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {part.partNumber}: {part.partTitle}
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {part.items.filter((i) => completedSlugs.has(i.slug)).length} / {part.items.length}{' '}
                completed
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {part.items.map((session) => {
                const isDone = completedSlugs.has(session.slug);
                return (
                  <div
                    key={session.slug}
                    className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(session.slug)}
                        aria-label={`Toggle completion for Session ${session.id}`}
                        className={`mt-0.5 w-6 h-6 shrink-0 rounded-md border flex items-center justify-center transition-colors ${
                          isDone
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900">
                          <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                            {String(session.id).padStart(2, '0')}.
                          </span>
                          {session.title}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {session.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pl-9 sm:pl-0">
                      <button
                        type="button"
                        onClick={() => onSelectSession(session.slug, 'lesson')}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Lesson
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectSession(session.slug, 'practice')}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Practice
                      </button>
                      {session.labTarget && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenLab(session.labTarget!.view, session.labTarget!.mode)
                          }
                          className="px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap"
                        >
                          Lab
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
