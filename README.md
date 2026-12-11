# Sumit Vijay Dhande — Developer Portfolio

Personal portfolio website for **Sumit Vijay Dhande**, Full-Stack Developer based in Amravati, India. Built with React 19, Vite, Tailwind CSS, Framer Motion, GSAP, and Lenis.

**Repository:** [github.com/Smith-Dhande/Portfolio](https://github.com/Smith-Dhande/Portfolio)

---

## Highlights

- **Intro Reveal (`IntroOverlay`)** — Opening typography reveal on `/` that automatically respects `prefers-reduced-motion: reduce`.
- **Interactive Hero & 2D Mascot (`HeroSection`, `InteractiveCharacter`)** — Custom 2D mascot with smooth cursor-tracking eyes/head tilt, autonomous blinking, and idle motion, alongside a live IST clock.
- **Pull-Cord Theme Switch (`PullCordSwitch`, `ThemeContext`)** — Dark and Light modes persisted in `localStorage` with a circular View Transitions API reveal (falling back cleanly when unsupported or reduced-motion is enabled).
- **Selected Work & Case Studies (`ProjectsSection`, `ProjectDetail`)** — Horizontal project showcase cards with live previews, repository links, and dedicated `/project/:id` routes.
- **Capabilities & Stack (`SkillsSection`)** — Interactive stack and capability breakdown across frontend, backend, tools, and workflows.
- **Scroll-Driven 3D Journey Book (`ExperienceSection`, `JourneyBook`)** — Sticky scroll-driven hardcover book on desktop (`>= 768px`), single-page scroll reader on mobile (`< 768px`), and tap-controlled fallback for reduced motion.
- **Worked for Businesses (`ClientsSection`)** — Dual counter-scrolling marquee strips highlighting client collaborations.
- **About & Direct Collaboration (`AboutSection`, `ContactSection`)** — Engineering philosophy section and validated contact form.
- **Smooth Scrolling (`SmoothScroll`)** — Lenis smooth scrolling integrated with GSAP `ScrollTrigger`.

---

## Tech Stack

- **Framework & Routing:** React 19, React Router DOM 7
- **Build Tooling:** Vite 8, ESLint 10 (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)
- **Styling:** Tailwind CSS 3, PostCSS, Autoprefixer
- **Motion & 3D:** Framer Motion 12, GSAP 3, Lenis, Three.js
- **Icons:** Lucide React

---

## Project Structure

```text
Portfolio/
└── client/
    ├── public/                 # Static assets
    ├── src/
    │   ├── assets/             # Mascot layers & media assets
    │   ├── components/         # UI & motion building blocks
    │   │   ├── character/      # Interactive 2D mascot
    │   │   ├── experience/     # 3D & mobile JourneyBook reader
    │   │   ├── footer/         # Site footer
    │   │   ├── hero-mascot/    # Hero mascot wrapper
    │   │   ├── hero-video/     # Scrub video component
    │   │   ├── intro/          # Opening reveal overlay
    │   │   ├── navigation/     # Responsive navbar
    │   │   ├── projects/       # Project cards
    │   │   ├── smooth-scroll/  # Lenis + ScrollTrigger provider
    │   │   └── theme-switch/   # Pull-cord dark/light toggle
    │   ├── context/            # ThemeContext & useTheme
    │   ├── data/               # Projects, skills, experience & client data
    │   ├── pages/              # Home & ProjectDetail routes
    │   └── sections/           # Page sections (Hero, Projects, Skills, Experience, Clients, About, Contact)
    ├── eslint.config.js
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (or 20+ recommended)
- npm

### Installation & Local Development

```bash
cd client
npm install
npm run dev
```

The dev server starts at `http://localhost:5173/`.

### Available Scripts (`client/`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server with HMR |
| `npm run lint` | Run ESLint across all `.js` and `.jsx` files |
| `npm run build` | Create a production bundle in `client/dist/` |
| `npm run preview` | Preview the production build locally |

---

## Contact

- **Email:** [smithdhande@gmail.com](mailto:smithdhande@gmail.com)
- **Location:** Amravati, Maharashtra, India
