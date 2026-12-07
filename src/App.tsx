import { useCallback, useEffect, useState } from 'react';
import type {
  AppView,
  DocType,
  GraphAlgorithm,
  SessionDocument,
  SessionMeta,
  TreeLabMode,
} from './types/course';
import { Sidebar } from './components/Sidebar';
import { CourseReader } from './components/CourseReader';
import { TreeSandbox } from './components/TreeSandbox';
import { GraphStepper } from './components/GraphStepper';
import { SyllabusOverview } from './components/SyllabusOverview';

const PROGRESS_STORAGE_KEY = 'algorithms_course_completed_v1';

function loadCompletedSlugs(): Set<string> {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((s) => typeof s === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('reader');
  const [sessions, setSessions] = useState<SessionMeta[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>('session-01-tree-fundamentals');
  const [activeDoc, setActiveDoc] = useState<DocType>('lesson');
  const [documentData, setDocumentData] = useState<SessionDocument | null>(null);
  const [loadingDoc, setLoadingDoc] = useState<boolean>(true);
  const [docError, setDocError] = useState<string | null>(null);

  const [completedSlugs, setCompletedSlugs] = useState<Set<string>>(() => loadCompletedSlugs());
  const [treeLabMode, setTreeLabMode] = useState<TreeLabMode>('avl');
  const [graphLabAlgo, setGraphLabAlgo] = useState<GraphAlgorithm>('dijkstra');

  useEffect(() => {
    let active = true;
    fetch('/api/sessions')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const list: SessionMeta[] = data.sessions ?? [];
        setSessions(list);
        if (list.length > 0 && !list.some((s) => s.slug === activeSlug)) {
          setActiveSlug(list[0].slug);
        }
      })
      .catch(() => {
        if (active) setDocError('Could not load course session index from server.');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeSlug) return;
    let active = true;
    setLoadingDoc(true);
    setDocError(null);

    fetch(`/api/sessions/${encodeURIComponent(activeSlug)}/${activeDoc}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load session content.');
        return res.json();
      })
      .then((data: SessionDocument) => {
        if (!active) return;
        setDocumentData(data);
        setLoadingDoc(false);
      })
      .catch((err: Error) => {
        if (!active) return;
        setDocError(err.message);
        setLoadingDoc(false);
      });

    return () => {
      active = false;
    };
  }, [activeSlug, activeDoc]);

  const handleToggleComplete = useCallback((slug: string) => {
    setCompletedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleSelectSession = useCallback((slug: string, doc?: DocType) => {
    setActiveSlug(slug);
    if (doc) setActiveDoc(doc);
    setView('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenLab = useCallback((targetView: 'tree-lab' | 'graph-lab', mode: string) => {
    if (targetView === 'tree-lab') {
      setTreeLabMode(mode as TreeLabMode);
    } else {
      setGraphLabAlgo(mode as GraphAlgorithm);
    }
    setView(targetView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: Exactly 3 zones (Brand Wordmark — 4 Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-5 sm:px-8 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => setView('reader')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors"
        >
          Introduction to Algorithms
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {(
            [
              { id: 'reader', label: 'Course Reader' },
              { id: 'tree-lab', label: 'Tree Sandbox' },
              { id: 'graph-lab', label: 'Graph Stepper' },
              { id: 'syllabus', label: 'Syllabus' },
            ] as const
          ).map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-slate-900 font-semibold border-sky-600'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setView(view === 'reader' || view === 'syllabus' ? 'tree-lab' : 'reader')}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {view === 'reader' || view === 'syllabus' ? 'Open Lab' : 'Course Reader'}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Bar (visible < md) */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto">
        {(
          [
            { id: 'reader', label: 'Reader' },
            { id: 'tree-lab', label: 'Tree Lab' },
            { id: 'graph-lab', label: 'Graph Lab' },
            { id: 'syllabus', label: 'Syllabus' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setView(item.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
              view === item.id ? 'bg-sky-50 text-sky-900' : 'text-slate-600'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {view === 'reader' && (
          <div className="flex-1 flex flex-col lg:flex-row">
            <Sidebar
              sessions={sessions}
              activeSlug={activeSlug}
              completedSlugs={completedSlugs}
              onSelectSession={handleSelectSession}
              onToggleComplete={handleToggleComplete}
            />
            <CourseReader
              sessions={sessions}
              activeDoc={activeDoc}
              documentData={documentData}
              loading={loadingDoc}
              error={docError}
              isCompleted={completedSlugs.has(activeSlug)}
              onChangeDoc={setActiveDoc}
              onSelectSession={handleSelectSession}
              onToggleComplete={handleToggleComplete}
              onOpenLab={handleOpenLab}
            />
          </div>
        )}

        {view === 'tree-lab' && <TreeSandbox initialMode={treeLabMode} />}

        {view === 'graph-lab' && <GraphStepper initialAlgorithm={graphLabAlgo} />}

        {view === 'syllabus' && (
          <SyllabusOverview
            sessions={sessions}
            completedSlugs={completedSlugs}
            onSelectSession={handleSelectSession}
            onToggleComplete={handleToggleComplete}
            onOpenLab={handleOpenLab}
          />
        )}
      </div>
    </div>
  );
}
