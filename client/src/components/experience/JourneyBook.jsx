import { useState } from 'react';
import { motion, useTransform, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Award, MapPin, Calendar } from 'lucide-react';

/**
 * Curated chronological story chapters mapped from experienceData.
 * Each spread dedicates both Left & Right pages to ONE milestone at a time.
 */
const STORY_CHAPTERS = [
  {
    id: 'foundation',
    roman: 'I',
    title: 'B.E. Information Technology',
    organization: 'Prof. Ram Meghe College of Engineering & Management, Badnera',
    period: '2023 – 2027',
    location: 'Amravati, MH',
    badge: 'CGPA 7.75 / 10',
    narrative:
      'Building a strong foundation in algorithms, computer networks, and database architecture while shipping independent web and desktop tools alongside university coursework.',
    takeaways: [
      'Maintained an aggregate CGPA of 7.75 / 10 across core computer science, DBMS, and software engineering.',
      'Designed commercial client portals and developer utilities parallel to undergraduate semesters.',
    ],
    stack: ['Data Structures', 'Computer Networks', 'DBMS', 'Java', 'Python'],
    leftPageNum: '01',
    rightPageNum: '02',
  },
  {
    id: 'credentials',
    roman: 'II',
    title: 'Verified Technical Credentials',
    organization: 'Cisco, EduNet (AICTE) & Academies',
    period: '2024 – 2026',
    location: 'India',
    badge: 'Certified',
    narrative:
      'Sharpening backend craft and defensive awareness across enterprise Java architectures, network security basics, and applied artificial intelligence.',
    takeaways: [
      'Completed Introduction to Cybersecurity & Networking Basics with Cisco Networking Academy.',
      'Certified in Advanced Java (JSP, Servlets, MySQL) and EduNet / AICTE AI fundamentals.',
    ],
    stack: ['Cybersecurity', 'Networking', 'Advanced Java', 'Applied AI'],
    leftPageNum: '03',
    rightPageNum: '04',
  },
  {
    id: 'hackathon',
    roman: 'III',
    title: "Rackathon 2K26 — 'Yoo Trainee'",
    organization: 'Competitive Engineering Sprint',
    period: '2026',
    location: 'Maharashtra',
    badge: 'Hackathon',
    narrative:
      'Stepping into intense multi-hour competition to architect, build, and pitch a live working product from zero to functional jury demonstration.',
    takeaways: [
      'Turned an early concept into a complete live-pitched software demo under strict hackathon hours.',
      'Owned rapid React interface flows, backend Express routing, and technical storytelling.',
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'Rapid Prototyping'],
    leftPageNum: '05',
    rightPageNum: '06',
  },
  {
    id: 'clickinnovate',
    roman: 'IV',
    title: 'Web Developer Intern (MERN)',
    organization: 'ClickInnovate Pvt. Ltd.',
    period: 'May 2026 – Present',
    location: 'Remote / Hybrid',
    badge: 'Intern of the Month',
    narrative:
      'Translating craft into production velocity — shipping full-stack client features, JWT-secured REST contracts, and responsive interfaces inside live Git workflows.',
    takeaways: [
      'Engineered end-to-end client web applications, REST CRUD APIs, and Postman-validated contracts.',
      "Awarded 'Intern of the Month' for delivery speed, code clarity, and proactive problem solving.",
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Git'],
    leftPageNum: '07',
    rightPageNum: '08',
  },
];

// Scroll progress anchors [0..1] for each chapter + closed cover inside sticky track
const CHAPTER_SCROLL_TARGETS = [0.02, 0.24, 0.46, 0.68, 0.90];

const COVER_RANGE = [0.06, 0.22];
const LEAF_RANGES = [
  [0.27, 0.43], // Leaf 1: Ch I Right -> Ch II Left
  [0.49, 0.65], // Leaf 2: Ch II Right -> Ch III Left
  [0.71, 0.87], // Leaf 3: Ch III Right -> Ch IV Left
];

/**
 * Shared minimal Left Page content showing one milestone's chapter context.
 */
const BookLeftPageContent = ({ chapter, onPrev, canPrev }) => (
  <div className="book-paper-left w-full h-full p-6 sm:p-8 lg:p-10 flex flex-col justify-between border border-border rounded-l-md relative select-none">
    {/* Outer left paper thickness bevel */}
    <div className="book-edge-stack-left hidden sm:block absolute inset-y-2 left-0 w-1.5 opacity-75 pointer-events-none" />

    <div className="pl-1 sm:pl-2">
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-text-muted pb-3 mb-5 border-b border-border">
        <span className="text-accent-blue font-semibold">Chapter {chapter.roman}</span>
        <span>{chapter.location}</span>
      </div>

      <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-text-secondary mb-3">
        <Calendar size={12} className="text-accent-blue" />
        <span>{chapter.period}</span>
      </div>

      <h3 className="text-2xl sm:text-[1.75rem] lg:text-[2rem] font-editorial-headline font-normal text-text leading-[1.15] mb-2">
        {chapter.title}
      </h3>

      <div className="text-xs font-mono uppercase tracking-wider text-accent-blue font-semibold mb-4">
        {chapter.organization}
      </div>

      <p className="text-xs sm:text-sm text-text-secondary font-sans leading-relaxed">
        {chapter.narrative}
      </p>
    </div>

    <div className="pl-1 sm:pl-2 pt-4 border-t border-border flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.15em] text-text-muted">
      {canPrev ? (
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-1 text-text-secondary hover:text-accent-blue transition-colors"
          aria-label="Turn to previous page"
        >
          <ChevronLeft size={13} />
          <span>Prev Page</span>
        </button>
      ) : (
        <span>Prologue</span>
      )}
      <span className="tabular-nums">p. {chapter.leftPageNum}</span>
    </div>
  </div>
);

/**
 * Shared minimal Right Page content showing the same milestone's key highlights & stack.
 */
const BookRightPageContent = ({ chapter, onNext, canNext }) => (
  <div className="book-paper-right w-full h-full p-6 sm:p-8 lg:p-10 flex flex-col justify-between border border-border rounded-r-md relative select-none">
    {/* Outer right paper thickness bevel */}
    <div className="book-edge-stack-right hidden sm:block absolute inset-y-2 right-0 w-1.5 opacity-75 pointer-events-none" />

    <div className="pr-1 sm:pr-2 space-y-5">
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-text-muted pb-3 border-b border-border">
        <span>Field Notes</span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-bg-tertiary border border-border text-text font-semibold">
          <Award size={10} className="text-accent-blue" />
          <span>{chapter.badge}</span>
        </span>
      </div>

      <div className="space-y-4">
        {chapter.takeaways.map((note, idx) => (
          <div key={note} className="flex items-start gap-3">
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
          {chapter.stack.map((tech) => (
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

    <div className="pr-1 sm:pr-2 pt-4 border-t border-border flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.15em] text-text-muted">
      <span className="tabular-nums">p. {chapter.rightPageNum}</span>
      {canNext ? (
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1 text-text-secondary hover:text-accent-blue transition-colors"
          aria-label="Turn to next page"
        >
          <span>Turn Page</span>
          <ChevronRight size={13} />
        </button>
      ) : (
        <span className="text-accent-blue font-semibold">End of Vol. 01</span>
      )}
    </div>
  </div>
);

/**
 * Embossed closed linen/obsidian Hardcover Front Plate.
 */
const BookCoverFront = ({ onOpen, actionLabel = 'Scroll or Click to Open' }) => (
  <button
    type="button"
    onClick={onOpen}
    className="book-cloth-cover w-full h-full p-7 sm:p-10 rounded-r-xl rounded-l-sm border border-border flex flex-col justify-between text-left relative overflow-hidden group cursor-pointer shadow-[16px_22px_42px_rgba(0,0,0,0.28)] dark:shadow-[20px_28px_52px_rgba(0,0,0,0.72)]"
    aria-label="Open My Journey book"
  >
    {/* Subtle vertical binding crease along left spine hinge */}
    <div
      aria-hidden="true"
      className="absolute inset-y-0 left-3.5 w-[1px] bg-text/15 pointer-events-none"
    />
    <div
      aria-hidden="true"
      className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/20 via-black/5 to-transparent pointer-events-none"
    />

    <div className="pl-3 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-text-secondary">
      <span>Vol. 01 &middot; Chronicle</span>
      <span className="text-accent-blue font-semibold">2023 &ndash; Present</span>
    </div>

    <div className="pl-3 my-auto space-y-3">
      <div className="w-8 h-[2px] bg-accent-blue" />
      <h3 className="text-4xl sm:text-5xl font-editorial-headline font-normal text-text tracking-tight leading-[0.95]">
        My <span className="italic text-accent-blue">Journey.</span>
      </h3>
      <p className="text-xs font-mono uppercase tracking-[0.16em] text-text-secondary pt-1">
        Sumit Vijay Dhande
      </p>
    </div>

    <div className="pl-3 flex items-center justify-between gap-3 pt-4 border-t border-text/15 text-[10px] font-mono uppercase tracking-[0.18em] text-text-secondary">
      <span className="shrink-0">4 Milestones</span>
      <span className="inline-flex items-center gap-1 text-accent-blue font-semibold group-hover:translate-x-0.5 transition-transform">
        <span>{actionLabel}</span>
        <ChevronRight size={12} />
      </span>
    </div>
  </button>
);

/**
 * Single double-sided 3D hinged leaf rotating around center spine (left edge of right page).
 */
const HingedBookLeaf = ({
  progress,
  range,
  frontFace,
  backFace,
  rightZ,
  leftZ,
  flippedZBias = 0,
}) => {
  const mid = (range[0] + range[1]) / 2;
  const rotateY = useTransform(progress, range, [0, -180]);
  const [isPastMidpoint, setIsPastMidpoint] = useState(() => progress.get() >= mid);

  // Subtle dynamic shadow darkening across the leaf as it passes 90deg perpendicular to viewer
  const curlSheenOpacity = useTransform(
    progress,
    [range[0], mid, range[1]],
    [0, 0.24, 0]
  );

  useMotionValueEvent(progress, 'change', (latest) => {
    const past = latest >= mid;
    setIsPastMidpoint((prev) => (prev === past ? prev : past));
  });

  return (
    <motion.div
      style={{
        rotateY,
        transformOrigin: 'left center',
        transformStyle: 'preserve-3d',
        zIndex: isPastMidpoint ? leftZ + flippedZBias : rightZ,
      }}
      className="absolute top-0 bottom-0 left-1/2 w-1/2 will-change-transform"
    >
      {/* Front Face (visible on Right stack when rotateY > -90deg) */}
      <div
        aria-hidden={isPastMidpoint}
        className={`book-backface-hidden absolute inset-0 ${
          isPastMidpoint ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
        style={{ transform: 'rotateY(0deg)' }}
      >
        {frontFace}
        <motion.div
          aria-hidden="true"
          style={{ opacity: curlSheenOpacity }}
          className="absolute inset-0 bg-gradient-to-l from-black/50 via-black/15 to-transparent pointer-events-none rounded-r-md"
        />
      </div>

      {/* Back Face (visible on Left stack when rotateY < -90deg) */}
      <div
        aria-hidden={!isPastMidpoint}
        className={`book-backface-hidden absolute inset-0 ${
          isPastMidpoint ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{ transform: 'rotateY(180deg)' }}
      >
        {backFace}
        <motion.div
          aria-hidden="true"
          style={{ opacity: curlSheenOpacity }}
          className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/10 to-transparent pointer-events-none rounded-l-md"
        />
      </div>
    </motion.div>
  );
};

const getDesktopChapterIndex = (p) => {
  if (p >= 0.79) return 4;
  if (p >= 0.57) return 3;
  if (p >= 0.35) return 2;
  if (p >= 0.14) return 1;
  return 0;
};

/**
 * Desktop Sticky Scroll-Driven 3D Hardcover Book.
 */
export const DesktopScrollBook = ({ scrollYProgress, entranceProgress, onJumpToTarget }) => {
  const [activeIndex, setActiveIndex] = useState(() =>
    getDesktopChapterIndex(scrollYProgress.get())
  ); // 0 = Cover, 1..4 = Chapters I..IV

  // Smoothly brings the title + closed book into spotlight from a clean blank frame as section scrolls in
  const effectiveEntrance = entranceProgress || scrollYProgress;
  const stageOpacity = useTransform(effectiveEntrance, [0, 0.65], [0, 1]);
  const bookScale = useTransform(effectiveEntrance, [0, 0.85], [0.9, 1]);
  const bookY = useTransform(effectiveEntrance, [0, 0.85], [44, 0]);

  // Center the closed book (which occupies the right half 50%..100%) by shifting -25%,
  // smoothly gliding to 0% as the Cover swings -180deg across the spine!
  const bookCenterShiftX = useTransform(scrollYProgress, COVER_RANGE, ['-25%', '0%']);

  // Track active spread index cleanly for bottom navigation pill
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const idx = getDesktopChapterIndex(p);
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  });

  const ch1 = STORY_CHAPTERS[0];
  const ch2 = STORY_CHAPTERS[1];
  const ch3 = STORY_CHAPTERS[2];
  const ch4 = STORY_CHAPTERS[3];

  return (
    <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between pt-24 pb-6 px-6 md:px-10 max-w-6xl mx-auto">
      {/* Spotlight Header Row */}
      <motion.div
        style={{ opacity: stageOpacity }}
        className="flex items-end justify-between gap-4 border-b border-border pb-4"
      >
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono tracking-[0.18em] uppercase text-accent-blue mb-1.5">
            <span>03 // Timeline &amp; Trajectory</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-editorial-headline font-normal text-text leading-none">
            My <span className="italic text-accent-blue">journey</span>, page by page.
          </h2>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.15em] text-text-muted">
          <span>{activeIndex === 0 ? 'Cover' : `Chapter ${STORY_CHAPTERS[activeIndex - 1].roman}`}</span>
          <span className="text-border">&middot;</span>
          <span className="text-text font-semibold">Scroll to Turn</span>
        </div>
      </motion.div>

      {/* Centered 3D Open/Closed Book Stage */}
      <motion.div
        style={{ opacity: stageOpacity, scale: bookScale, y: bookY }}
        className="flex-1 flex items-center justify-center py-4 min-h-0"
      >
        <div className="book-perspective w-full max-w-[920px] h-[min(450px,58vh)] relative">
          <motion.div
            style={{ x: bookCenterShiftX }}
            className="book-preserve-3d w-full h-full relative"
          >
            {/* Stationary Right Back Cover Board & Chapter IV Right Page */}
            <div className="book-cloth-cover absolute top-0 bottom-0 left-1/2 w-1/2 rounded-r-xl border border-border p-1.5 pl-0 shadow-[0_18px_40px_rgba(0,0,0,0.18)] dark:shadow-[0_22px_52px_rgba(0,0,0,0.65)]">
              <div className="w-full h-full">
                <BookRightPageContent
                  chapter={ch4}
                  canNext={false}
                  onNext={() => { }}
                />
              </div>
            </div>

            {/* Center Vertical Spine Crease & Bookmark Ribbon */}
            {activeIndex > 0 && (
              <>
                <div
                  aria-hidden="true"
                  className="absolute top-1 bottom-1 left-1/2 -translate-x-1/2 w-3 bg-gradient-to-r from-black/20 via-black/5 to-black/20 dark:from-black/70 dark:via-black/25 dark:to-black/70 pointer-events-none z-50"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-2.5 h-7 bg-accent-blue rounded-b-sm shadow-md z-50 pointer-events-none"
                />
              </>
            )}

            {/* Leaf 3: Ch III Right (Front) / Ch IV Left (Back) */}
            <HingedBookLeaf
              progress={scrollYProgress}
              range={LEAF_RANGES[2]}
              rightZ={17}
              leftZ={23}
              frontFace={
                <div className="w-full h-full py-1.5 pr-1.5 pl-0">
                  <BookRightPageContent
                    chapter={ch3}
                    canNext={true}
                    onNext={() => onJumpToTarget(CHAPTER_SCROLL_TARGETS[4])}
                  />
                </div>
              }
              backFace={
                <div className="w-full h-full py-1.5 pl-1.5 pr-0">
                  <BookLeftPageContent
                    chapter={ch4}
                    canPrev={true}
                    onPrev={() => onJumpToTarget(CHAPTER_SCROLL_TARGETS[3])}
                  />
                </div>
              }
            />

            {/* Leaf 2: Ch II Right (Front) / Ch III Left (Back) */}
            <HingedBookLeaf
              progress={scrollYProgress}
              range={LEAF_RANGES[1]}
              rightZ={18}
              leftZ={22}
              frontFace={
                <div className="w-full h-full py-1.5 pr-1.5 pl-0">
                  <BookRightPageContent
                    chapter={ch2}
                    canNext={true}
                    onNext={() => onJumpToTarget(CHAPTER_SCROLL_TARGETS[3])}
                  />
                </div>
              }
              backFace={
                <div className="w-full h-full py-1.5 pl-1.5 pr-0">
                  <BookLeftPageContent
                    chapter={ch3}
                    canPrev={true}
                    onPrev={() => onJumpToTarget(CHAPTER_SCROLL_TARGETS[2])}
                  />
                </div>
              }
            />

            {/* Leaf 1: Ch I Right (Front) / Ch II Left (Back) */}
            <HingedBookLeaf
              progress={scrollYProgress}
              range={LEAF_RANGES[0]}
              rightZ={19}
              leftZ={21}
              frontFace={
                <div className="w-full h-full py-1.5 pr-1.5 pl-0">
                  <BookRightPageContent
                    chapter={ch1}
                    canNext={true}
                    onNext={() => onJumpToTarget(CHAPTER_SCROLL_TARGETS[2])}
                  />
                </div>
              }
              backFace={
                <div className="w-full h-full py-1.5 pl-1.5 pr-0">
                  <BookLeftPageContent
                    chapter={ch2}
                    canPrev={true}
                    onPrev={() => onJumpToTarget(CHAPTER_SCROLL_TARGETS[1])}
                  />
                </div>
              }
            />

            {/* Leaf 0 (Hardcover): Cover Front / Inner Hardcover Lining + Ch I Left Page */}
            <HingedBookLeaf
              progress={scrollYProgress}
              range={COVER_RANGE}
              rightZ={20}
              leftZ={20}
              frontFace={
                <BookCoverFront onOpen={() => onJumpToTarget(CHAPTER_SCROLL_TARGETS[1])} />
              }
              backFace={
                <div className="book-cloth-cover w-full h-full rounded-l-xl border border-border p-1.5 pr-0 shadow-[0_18px_40px_rgba(0,0,0,0.18)] dark:shadow-[0_22px_52px_rgba(0,0,0,0.65)]">
                  <BookLeftPageContent
                    chapter={ch1}
                    canPrev={true}
                    onPrev={() => onJumpToTarget(CHAPTER_SCROLL_TARGETS[0])}
                  />
                </div>
              }
            />
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom Minimal Chapter Scrub Controls */}
      <motion.div style={{ opacity: stageOpacity }} className="flex items-center justify-center gap-2 pt-2">
        <div
          role="navigation"
          aria-label="Jump to journey chapter"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-bg-secondary border border-border"
        >
          {['Cover', 'Ch I', 'Ch II', 'Ch III', 'Ch IV'].map((label, idx) => {
            const isCurrent = activeIndex === idx;
            return (
              <button
                key={label}
                type="button"
                onClick={() => onJumpToTarget(CHAPTER_SCROLL_TARGETS[idx])}
                className={`px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider transition-colors ${isCurrent
                  ? 'bg-accent-blue text-white font-semibold'
                  : 'text-text-secondary hover:text-text'
                  }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

const MOBILE_SCROLL_TARGETS = [0.04, 0.24, 0.46, 0.68, 0.9];

const BookChapterBodyCard = ({ chapter }) => (
  <div className="book-cloth-cover rounded-2xl border border-border p-1.5 w-full">
    <div className="book-paper-right rounded-xl border border-border p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted pb-2.5 border-b border-border">
        <span className="text-accent-blue font-semibold">
          Chapter {chapter.roman}
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-bg-tertiary border border-border text-text font-semibold">
          <Award size={10} className="text-accent-blue" />
          <span>{chapter.badge}</span>
        </span>
      </div>

      <div>
        <div className="flex items-center gap-2 text-[11px] font-mono text-text-secondary mb-1.5">
          <Calendar size={12} className="text-accent-blue" />
          <span>{chapter.period}</span>
          <span>&middot;</span>
          <MapPin size={12} />
          <span>{chapter.location}</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-editorial-headline text-text leading-tight mb-1">
          {chapter.title}
        </h3>
        <div className="text-[11px] font-mono uppercase tracking-wider text-accent-blue font-semibold mb-2.5">
          {chapter.organization}
        </div>
        <p className="text-xs text-text-secondary leading-relaxed font-sans">
          {chapter.narrative}
        </p>
      </div>

      <div className="space-y-2 pt-2.5 border-t border-border">
        {chapter.takeaways.map((note, idx) => (
          <div key={note} className="flex items-start gap-2">
            <span className="text-[10px] font-mono text-accent-blue font-semibold mt-0.5">
              0{idx + 1}
            </span>
            <p className="text-xs text-text leading-relaxed font-sans">{note}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 pt-1">
        {chapter.stack.map((tech) => (
          <span
            key={tech}
            className="text-[10px] font-mono px-2 py-0.5 rounded bg-bg-tertiary border border-border text-text-secondary"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  </div>
);

/**
 * Shared mobile/reduced-motion single-page book card + footer controls.
 */
const BookSinglePageStage = ({ step, dir, onPrev, onNext, onSelectStep, actionLabel }) => {
  const currentChapter = step > 0 ? STORY_CHAPTERS[step - 1] : null;

  return (
    <div className="space-y-4 w-full max-w-md mx-auto">
      <div className="book-perspective w-full">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div
              key="cover"
              initial={{ opacity: 0, rotateY: dir > 0 ? -18 : 18 }}
              animate={{ opacity: 1, rotateY: 0 }}
              exit={{ opacity: 0, rotateY: dir > 0 ? -36 : 24 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="h-[340px] sm:h-[390px] w-full"
            >
              <BookCoverFront actionLabel={actionLabel} onOpen={() => onSelectStep(1)} />
            </motion.div>
          ) : (
            <motion.div
              key={currentChapter.id}
              initial={{ opacity: 0, rotateY: dir > 0 ? 32 : -32 }}
              animate={{ opacity: 1, rotateY: 0 }}
              exit={{ opacity: 0, rotateY: dir > 0 ? -32 : 32 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left center' }}
            >
              <BookChapterBodyCard chapter={currentChapter} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2 w-full">
        <button
          type="button"
          disabled={step === 0}
          onClick={onPrev}
          className="px-3.5 py-1.5 rounded-full bg-bg-secondary border border-border text-[11px] font-mono uppercase tracking-wider text-text disabled:opacity-40 inline-flex items-center gap-1"
        >
          <ChevronLeft size={13} />
          <span>Prev</span>
        </button>

        <div className="flex items-center gap-1.5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectStep(idx)}
              aria-label={idx === 0 ? 'Cover' : `Chapter ${idx}`}
              className={`h-2 rounded-full transition-all ${step === idx ? 'w-6 bg-accent-blue' : 'w-2 bg-border'
                }`}
            />
          ))}
        </div>

        <button
          type="button"
          disabled={step === 4}
          onClick={onNext}
          className="px-3.5 py-1.5 rounded-full bg-bg-secondary border border-border text-[11px] font-mono uppercase tracking-wider text-text disabled:opacity-40 inline-flex items-center gap-1"
        >
          <span>Next</span>
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
};

const getMobileStep = (p) => {
  if (p >= 0.78) return 4;
  if (p >= 0.56) return 3;
  if (p >= 0.34) return 2;
  if (p >= 0.14) return 1;
  return 0;
};

/**
 * Mobile Sticky Scroll-Driven Book (< md): flips one page at a time as the user scrolls down.
 */
export const MobileScrollBook = ({ scrollYProgress, onJumpToTarget }) => {
  const [state, setState] = useState(() => ({
    step: getMobileStep(scrollYProgress.get()),
    dir: 1,
  }));

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const nextStep = getMobileStep(p);
    setState((prev) =>
      prev.step === nextStep ? prev : { step: nextStep, dir: nextStep >= prev.step ? 1 : -1 }
    );
  });

  const activeLabel =
    state.step === 0 ? 'Cover' : `Chapter ${STORY_CHAPTERS[state.step - 1].roman}`;

  return (
    <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between pt-[84px] pb-4 px-4 max-w-md mx-auto">
      <div className="border-b border-border pb-3">
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono tracking-[0.16em] uppercase text-accent-blue mb-1">
          <span>03 // Timeline &amp; Trajectory</span>
          <span className="text-text-muted">{activeLabel} &middot; Scroll</span>
        </div>
        <h2 className="text-2xl font-editorial-headline font-normal text-text leading-tight">
          My <span className="italic text-accent-blue">journey</span>, page by page.
        </h2>
      </div>

      <div className="flex-1 flex items-center justify-center py-2 min-h-0">
        <BookSinglePageStage
          step={state.step}
          dir={state.dir}
          actionLabel="Scroll to Turn"
          onPrev={() => onJumpToTarget(MOBILE_SCROLL_TARGETS[Math.max(0, state.step - 1)])}
          onNext={() => onJumpToTarget(MOBILE_SCROLL_TARGETS[Math.min(4, state.step + 1)])}
          onSelectStep={(idx) => onJumpToTarget(MOBILE_SCROLL_TARGETS[idx])}
        />
      </div>
    </div>
  );
};

/**
 * Reduced-Motion Static Tap Book Reader fallback.
 */
export const InteractiveBookReader = () => {
  const [state, setState] = useState({ step: 0, dir: 1 });

  return (
    <BookSinglePageStage
      step={state.step}
      dir={state.dir}
      actionLabel="Tap to Open"
      onPrev={() => setState((prev) => ({ step: Math.max(0, prev.step - 1), dir: -1 }))}
      onNext={() => setState((prev) => ({ step: Math.min(4, prev.step + 1), dir: 1 }))}
      onSelectStep={(idx) =>
        setState((prev) => ({ step: idx, dir: idx >= prev.step ? 1 : -1 }))
      }
    />
  );
};
