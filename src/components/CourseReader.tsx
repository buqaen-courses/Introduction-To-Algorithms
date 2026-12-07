import { ArrowLeft, ArrowRight, CheckCircle2, Circle, FlaskConical } from 'lucide-react';
import type { DocType, SessionDocument, SessionMeta } from '../types/course';
import { MarkdownRenderer } from './MarkdownRenderer';

interface CourseReaderProps {
  sessions: SessionMeta[];
  activeDoc: DocType;
  documentData: SessionDocument | null;
  loading: boolean;
  error: string | null;
  isCompleted: boolean;
  onChangeDoc: (doc: DocType) => void;
  onSelectSession: (slug: string, doc?: DocType) => void;
  onToggleComplete: (slug: string) => void;
  onOpenLab: (view: 'tree-lab' | 'graph-lab', mode: string) => void;
}

export function CourseReader({
  sessions,
  activeDoc,
  documentData,
  loading,
  error,
  isCompleted,
  onChangeDoc,
  onSelectSession,
  onToggleComplete,
  onOpenLab,
}: CourseReaderProps) {
  const currentIdx = documentData
    ? sessions.findIndex((s) => s.slug === documentData.slug)
    : -1;
  const prevSession = currentIdx > 0 ? sessions[currentIdx - 1] : null;
  const nextSession =
    currentIdx >= 0 && currentIdx < sessions.length - 1 ? sessions[currentIdx + 1] : null;

  return (
    <main className="flex-1 min-w-0 bg-[#F8FAFC]">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-12 py-8">
        {/* Session toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
          <div className="space-y-1">
            {documentData && (
              <div className="text-xs text-slate-500 tabular-nums">
                {documentData.partNumber} · {documentData.partTitle} · Session{' '}
                {String(documentData.id).padStart(2, '0')} of 16
              </div>
            )}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => onChangeDoc('lesson')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeDoc === 'lesson'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Concept Lesson
              </button>
              <button
                type="button"
                onClick={() => onChangeDoc('practice')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeDoc === 'practice'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Workshop Practice
              </button>
            </div>
          </div>

          {documentData && (
            <div className="flex items-center gap-2.5 flex-wrap">
              {documentData.labTarget && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenLab(documentData.labTarget!.view, documentData.labTarget!.mode)
                  }
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  {documentData.labTarget.label}
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleComplete(documentData.slug)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  isCompleted
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {isCompleted ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Completed
                  </>
                ) : (
                  <>
                    <Circle className="w-3.5 h-3.5 text-slate-400" />
                    Mark Complete
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Document Body */}
        {loading ? (
          <div className="py-16 space-y-4">
            <div className="h-8 w-2/3 bg-slate-200/70 rounded animate-pulse" />
            <div className="h-4 w-full bg-slate-200/50 rounded animate-pulse" />
            <div className="h-4 w-5/6 bg-slate-200/50 rounded animate-pulse" />
            <div className="h-48 w-full bg-slate-200/40 rounded-xl animate-pulse mt-6" />
          </div>
        ) : error ? (
          <div className="p-6 bg-white border border-red-200 rounded-xl text-sm text-red-700">
            {error}
          </div>
        ) : documentData ? (
          <article>
            <MarkdownRenderer
              markdown={documentData.markdown}
              docKey={`${documentData.slug}-${documentData.doc}`}
            />

            {/* Bottom Session Pager */}
            <nav
              aria-label="Session navigation"
              className="mt-14 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
            >
              {prevSession ? (
                <button
                  type="button"
                  onClick={() => onSelectSession(prevSession.slug, 'lesson')}
                  className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-sky-300 transition-colors text-left"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">Previous Session</div>
                    <div className="text-sm font-semibold text-slate-900">
                      {String(prevSession.id).padStart(2, '0')}. {prevSession.title}
                    </div>
                  </div>
                </button>
              ) : (
                <div />
              )}

              {nextSession && (
                <button
                  type="button"
                  onClick={() => onSelectSession(nextSession.slug, 'lesson')}
                  className="flex items-center justify-end gap-3 px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-sky-300 transition-colors text-right"
                >
                  <div>
                    <div className="text-xs text-slate-500">Next Session</div>
                    <div className="text-sm font-semibold text-slate-900">
                      {String(nextSession.id).padStart(2, '0')}. {nextSession.title}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              )}
            </nav>
          </article>
        ) : null}
      </div>
    </main>
  );
}
