import { Award, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Exact open-book spread preview reusing the website's
 * .book-paper-left, .book-paper-right, and edge stack CSS utilities.
 */
export const JourneyChapterPreview = ({
  chapter,
  chapterIndex = 0,
  totalChapters = 1,
  onPrev,
  onNext,
}) => {
  if (!chapter) return null;
  const canPrev = chapterIndex > 0;
  const canNext = chapterIndex < totalChapters - 1;

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden shadow-lg border border-border">
      {/* Left Page */}
      <div className="book-paper-left p-5 sm:p-7 flex flex-col justify-between min-h-[300px] sm:min-h-[360px] relative border-b md:border-b-0 md:border-r border-border">
        <div className="book-edge-stack-left hidden sm:block absolute inset-y-2 left-0 w-1.5 opacity-75 pointer-events-none" />

        <div className="pl-1 sm:pl-2">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-text-muted pb-2.5 mb-4 border-b border-border">
            <span className="text-accent-blue font-semibold">Chapter {chapter.roman}</span>
            <span>{chapter.location || 'India'}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-text-secondary mb-2.5">
            <Calendar size={12} className="text-accent-blue" />
            <span>{chapter.period || 'Period'}</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-editorial-headline font-normal text-text leading-[1.15] mb-2">
            {chapter.title || 'Chapter Title'}
          </h3>

          <div className="text-[11px] font-mono uppercase tracking-wider text-accent-blue font-semibold mb-3.5">
            {chapter.organization || 'Organization'}
          </div>

          <p className="text-xs sm:text-sm text-text-secondary font-sans leading-relaxed">
            {chapter.narrative || 'Write the narrative for this chapter...'}
          </p>
        </div>

        <div className="pl-1 sm:pl-2 pt-3 mt-4 border-t border-border flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.15em] text-text-muted">
          {canPrev ? (
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1 text-text-secondary hover:text-accent-blue transition-colors"
            >
              <ChevronLeft size={13} />
              <span>Prev</span>
            </button>
          ) : (
            <span>Prologue</span>
          )}
          <span className="tabular-nums">p. {chapter.leftPageNum || '01'}</span>
        </div>
      </div>

      {/* Right Page */}
      <div className="book-paper-right p-5 sm:p-7 flex flex-col justify-between min-h-[300px] sm:min-h-[360px] relative">
        <div className="book-edge-stack-right hidden sm:block absolute inset-y-2 right-0 w-1.5 opacity-75 pointer-events-none" />

        <div className="pr-1 sm:pr-2 space-y-4">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-text-muted pb-2.5 border-b border-border">
            <span>Field Notes</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-bg-tertiary border border-border text-text font-semibold">
              <Award size={10} className="text-accent-blue" />
              <span>{chapter.badge || 'Milestone'}</span>
            </span>
          </div>

          <div className="space-y-3">
            {(chapter.takeaways || []).map((note, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <span className="text-[11px] font-mono text-accent-blue font-semibold mt-0.5 shrink-0">
                  0{idx + 1}
                </span>
                <p className="text-xs sm:text-sm text-text font-sans leading-relaxed">{note}</p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-border">
            <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted mb-2">
              Core Focus
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(chapter.stack || []).map((tech) => (
                <span
                  key={tech}
                  className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-bg-tertiary border border-border text-text-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pr-1 sm:pr-2 pt-3 mt-4 border-t border-border flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.15em] text-text-muted">
          <span className="tabular-nums">p. {chapter.rightPageNum || '02'}</span>
          {canNext ? (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1 text-text-secondary hover:text-accent-blue transition-colors"
            >
              <span>Next</span>
              <ChevronRight size={13} />
            </button>
          ) : (
            <span className="text-accent-blue font-semibold">End of Vol. 01</span>
          )}
        </div>
      </div>
    </div>
  );
};
