/**
 * ============================================================================
 * PORTFOLIO CONTENT — EDIT THIS FILE TO CUSTOMIZE YOUR SITE
 * ============================================================================
 * All text, links, skills, and projects are stored here.
 * Replace each bracketed placeholder (e.g. "[YOUR NAME]") with your own details.
 *
 * Tips:
 * - Set `identity.portrait` to a local image path (or `null` to show the
 *   default geometric graphic in the hero).
 * - Leave `image` as `null` to display a labeled geometric placeholder.
 *   To use your own screenshot, place the file in an `assets/` folder next to
 *   `index.html` and set `image: "./assets/project-01.png"`.
 * - Leave `liveUrl`, `sourceUrl`, or a social `url` as `""` (empty string) if
 *   you don't have a link yet — the site will render a non-clickable placeholder
 *   instead of a broken link.
 * - Replace `contact.email` with your real address (e.g. "you@example.com") to
 *   automatically enable the clickable `mailto:` link.
 */

window.PORTFOLIO_CONTENT = {
  meta: {
    pageTitle: "Chaitanya Sonawane — Full Stack Software Developer Portfolio",
    pageDescription:
      "Portfolio of Chaitanya Sonawane, Full Stack Software Developer, featuring selected work in Full Stack Java Development.",
    year: "[YEAR]",
  },

  identity: {
    name: "Chaitanya Sonawane",
    role: "Full Stack Software Developer",
    specialties: "Full Stack Java Developer",
    shortBio:
      "[SHORT BIO] — Replace this with a concise introduction describing who you are, what you focus on, and the kind of work you make.",
    availability: "Fresher — Open to All Opportunities",
    portrait: "./assets/portrait-pixel.png",
    portraitAlt: "Pixelated portrait of Chaitanya Sonawane",
    heroLabel: "PORTFOLIO",
    primaryCta: "Explore selected work",
    secondaryCta: "Get in touch",
  },

  work: {
    heading: "Selected Work",
    intro:
      "A curated index of placeholder projects. Replace the entries in content.js with your own work, local screenshots, and verified links.",
    projects: [
      {
        id: "project-01",
        index: "01",
        title: "[PROJECT 01 TITLE]",
        yearOrType: "[YEAR / CATEGORY]",
        summary:
          "[SHORT PROJECT SUMMARY] — Briefly describe the problem, what you built or designed, and the scope of the project.",
        role: "[YOUR ROLE ON PROJECT]",
        tools: ["[TOOL 01]", "[TOOL 02]", "[TOOL 03]"],
        image: null,
        imageAlt: "Placeholder visual for [PROJECT 01 TITLE]",
        placeholderVariant: "blue-grid",
        placeholderLabel: "SCREENSHOT PLACEHOLDER — 01",
        liveUrl: "",
        sourceUrl: "",
      },
      {
        id: "project-02",
        index: "02",
        title: "[PROJECT 02 TITLE]",
        yearOrType: "[YEAR / CATEGORY]",
        summary:
          "[SHORT PROJECT SUMMARY] — Briefly describe the problem, what you built or designed, and the scope of the project.",
        role: "[YOUR ROLE ON PROJECT]",
        tools: ["[TOOL 01]", "[TOOL 02]", "[TOOL 03]"],
        image: null,
        imageAlt: "Placeholder visual for [PROJECT 02 TITLE]",
        placeholderVariant: "dark-bars",
        placeholderLabel: "SCREENSHOT PLACEHOLDER — 02",
        liveUrl: "",
        sourceUrl: "",
      },
      {
        id: "project-03",
        index: "03",
        title: "[PROJECT 03 TITLE]",
        yearOrType: "[YEAR / CATEGORY]",
        summary:
          "[SHORT PROJECT SUMMARY] — Briefly describe the problem, what you built or designed, and the scope of the project.",
        role: "[YOUR ROLE ON PROJECT]",
        tools: ["[TOOL 01]", "[TOOL 02]", "[TOOL 03]"],
        image: null,
        imageAlt: "Placeholder visual for [PROJECT 03 TITLE]",
        placeholderVariant: "blue-pixels",
        placeholderLabel: "SCREENSHOT PLACEHOLDER — 03",
        liveUrl: "",
        sourceUrl: "",
      },
      {
        id: "project-04",
        index: "04",
        title: "[PROJECT 04 TITLE]",
        yearOrType: "[YEAR / CATEGORY]",
        summary:
          "[SHORT PROJECT SUMMARY] — Briefly describe the problem, what you built or designed, and the scope of the project.",
        role: "[YOUR ROLE ON PROJECT]",
        tools: ["[TOOL 01]", "[TOOL 02]", "[TOOL 03]"],
        image: null,
        imageAlt: "Placeholder visual for [PROJECT 04 TITLE]",
        placeholderVariant: "orange-steps",
        placeholderLabel: "SCREENSHOT PLACEHOLDER — 04",
        liveUrl: "",
        sourceUrl: "",
      },
    ],
  },

  about: {
    heading: "About",
    statement:
      "[SHORT STATEMENT ABOUT YOUR WORK, FOCUS, OR DISCIPLINE — EDIT IN CONTENT.JS]",
    statementCaption: "Full Stack Software Developer / Full Stack Java Developer",
    bioHeading: "Background",
    bioParagraphs: [
      "I bring focus and discipline to my work, staying organized, following through on commitments, and giving each project my best effort. I’m committed to learning, improving, and delivering thoughtful, reliable results.",
    ],
    interestsHeading: "Interests",
    interests: [
      "[INTEREST 01 — E.G. TYPOGRAPHY & GRIDS]",
      "[INTEREST 02 — E.G. INTERFACE SYSTEMS]",
      "[INTEREST 03 — E.G. ACCESSIBLE FRONTEND]",
      "[INTEREST 04 — E.G. CREATIVE CODING]",
    ],
    approachHeading: "Approach",
    approach: [
      {
        step: "01",
        title: "[PRINCIPLE 01]",
        detail: "[Brief note on how you start or research a project.]",
      },
      {
        step: "02",
        title: "[PRINCIPLE 02]",
        detail: "[Brief note on how you structure, design, or build.]",
      },
      {
        step: "03",
        title: "[PRINCIPLE 03]",
        detail: "[Brief note on how you test, refine, or ship work.]",
      },
    ],
  },

  skills: {
    heading: "Skills",
    intro:
      "Grouped placeholders for [YOUR SKILLS]. Rename categories and add or remove items in content.js.",
    categories: [
      {
        code: "A",
        title: "[CATEGORY 01]",
        items: ["[SKILL 01]", "[SKILL 02]", "[SKILL 03]", "[SKILL 04]"],
      },
      {
        code: "B",
        title: "[CATEGORY 02]",
        items: ["[SKILL 05]", "[SKILL 06]", "[SKILL 07]", "[SKILL 08]"],
      },
      {
        code: "C",
        title: "[CATEGORY 03]",
        items: ["[SKILL 09]", "[SKILL 10]", "[SKILL 11]", "[SKILL 12]"],
      },
      {
        code: "D",
        title: "[CATEGORY 04]",
        items: ["[SKILL 13]", "[SKILL 14]", "[SKILL 15]", "[SKILL 16]"],
      },
    ],
  },

  contact: {
    heading: "Contact",
    prompt:
      "[CONTACT CALL TO ACTION — E.G. AVAILABLE FOR COLLABORATIONS, ROLES, OR PROJECT INQUIRIES.]",
    email: "[YOUR EMAIL]",
    linksHeading: "Portfolio links",
    links: [
      {
        label: "GitHub",
        handle: "[GITHUB PROFILE]",
        url: "",
      },
      {
        label: "LinkedIn",
        handle: "[LINKEDIN PROFILE]",
        url: "",
      },
      {
        label: "Other Link",
        handle: "[WEBSITE / PORTFOLIO / SOCIAL]",
        url: "",
      },
    ],
  },

  footer: {
    storageNote: "Saved projects are stored locally in your browser.",
    backToTop: "Back to top",
  },
};
