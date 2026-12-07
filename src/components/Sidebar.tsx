import { useEffect, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import type { DocType, SearchResult, SessionMeta } from '../types/course';

interface SidebarProps {
  sessions: SessionMeta[];
  activeSlug: string;
  completedSlugs: Set<string>;
  onSelectSession: (slug: string, doc?: DocType) => void;
  onToggleComplete: (slug: string) => void;
}

export function Sidebar({
  sessions,
  activeSlug,
  completedSlugs,
  onSelectSession,
  onToggleComplete,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results ?? []);
        }
      } catch {
        // Ignore aborted fetch
      } finally {
        setIsSearching(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Group sessions by Part I–V
  const parts = sessions.reduce<Array<{ partNumber: string; partTitle: string; items: SessionMeta[] }>>(
    (acc, session) => {
      const existing = acc.find((p) => p.partNumber === session.partNumber);
      if (existing) {
        existing.items.push(session);
      } else {
        acc.push({
          partNumber: session.partNumber,
          partTitle: session.partTitle,
          items: [session],
        });
      }
      return acc;
    },
    []
  );

  const completedCount = completedSlugs.size;
  const pct = sessions.length > 0 ? Math.round((completedCount / sessions.length) * 100) : 0;

  return (
    <aside className="w-full lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col lg:h-[calc(100vh-4rem)] lg:sticky lg:top-16">
      <div className="p-4 border-b border-slate-200 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span className="font-semibold text-slate-700">Course Progress</span>
          <span>
            {completedCount} / {sessions.length} completed · {pct}%
          </span>
        </div>
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-sky-600 transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all 16 lessons..."
            aria-label="Search course lessons and workshops"
            className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:bg-white transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        {query.trim().length >= 2 ? (
          <div className="space-y-2">
            <div className="px-2 text-xs text-slate-500 tabular-nums">
              {isSearching
                ? 'Searching curriculum...'
                : `${searchResults.length} match${searchResults.length === 1 ? '' : 'es'} for "${query.trim()}"`}
            </div>
            {!isSearching && searchResults.length === 0 && (
              <p className="px-2 py-4 text-sm text-slate-500">
                No matching topics found. Try terms like "AVL", "siftDown", "Kosaraju", or "Dijkstra".
              </p>
            )}
            {searchResults.map((hit) => (
              <button
                key={`${hit.slug}-${hit.doc}`}
                type="button"
                onClick={() => {
                  onSelectSession(hit.slug, hit.doc);
                  setQuery('');
                }}
                className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50/50 transition-colors"
              >
                <div className="text-xs text-slate-500 mb-0.5">
                  Session {String(hit.id).padStart(2, '0')} · {hit.doc === 'lesson' ? 'Lesson' : 'Workshop'}
                </div>
                <div className="text-sm font-semibold text-slate-900">{hit.title}</div>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">{hit.snippet}</p>
              </button>
            ))}
          </div>
        ) : (
          parts.map((part) => (
            <div key={part.partNumber} className="space-y-1.5">
              <div className="px-2 pt-1 text-xs font-semibold text-slate-500">
                {part.partNumber} · {part.partTitle}
              </div>
              <ul className="space-y-0.5">
                {part.items.map((session) => {
                  const isActive = session.slug === activeSlug;
                  const isDone = completedSlugs.has(session.slug);
                  return (
                    <li key={session.slug} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(session.slug)}
                        aria-label={`Mark Session ${session.id} ${isDone ? 'incomplete' : 'complete'}`}
                        className={`w-6 h-6 shrink-0 rounded-md border flex items-center justify-center transition-colors ${
                          isDone
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectSession(session.slug)}
                        className={`flex-1 text-left px-2.5 py-2 rounded-lg text-sm transition-colors flex items-baseline gap-2 min-w-0 ${
                          isActive
                            ? 'bg-sky-50 text-sky-900 font-semibold'
                            : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                        }`}
                      >
                        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                          {String(session.id).padStart(2, '0')}
                        </span>
                        <span className="truncate">{session.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
