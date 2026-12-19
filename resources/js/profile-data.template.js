/**
 * ============================================================================
 * PERSONAL INTERACTIVE BENTO PORTFOLIO — PROFILE DATA TEMPLATE
 * ============================================================================
 * Single source of truth for your entire portfolio website.
 * Edit text, roles, projects, certifications, or skills here, save, and refresh
 * index.html in your browser — no build step required!
 */

window.PROFILE_DATA = {
  theme: {
    palette: "{{PALETTE}}",      // "blueprint" | "studio" | "charcoal" | "swiss"
    defaultMode: "{{DEFAULT_MODE}}" // "dark" | "light"
  },

  profile: {
    name: "{{FULL_NAME}}",
    initials: "{{INITIALS}}",
    brandSub: "Portfolio",
    roleTitle: "Your Role Title",
    company: "Your Current Organization",
    location: "City, Country",
    coordinates: "City · Country",
    statusBadge: "Core Specialty · Key Focus",
    headline: "Full LinkedIn Headline",
    heroPitch:
      "Concise 1–2 sentence value proposition summarizing your career impact and core expertise.",
    avatar: "assets/headshot.jpg",
    avatarFallback: "assets/avatar-placeholder.svg",
    linkedinUrl: "https://www.linkedin.com/in/your-handle/",
    websiteUrl: null,
    heroBadges: ["Top Credential 1", "Top Credential 2", "Key Domain"],
    aboutTitle: "About Me",
    aboutParagraphs: [
      "Paragraph 1 describing your professional background and impact.",
      "Paragraph 2 highlighting your philosophy, methods, and future focus."
    ],
    pillarsTitle: "Core Practice Areas",
    languages: ["English"]
  },

  contact: {
    email: "hello@example.com",
    showEmail: true,           // Set false to hide email address (LinkedIn-only privacy)
    enableComposer: true,      // Set false to hide the quick mailto: composer
    subtitle: "Open to thoughtful conversations, collaborations, and advisory inquiries.",
    topics: [
      { label: "Advisory & Consulting", subject: "Advisory Inquiry" },
      { label: "Speaking & Events", subject: "Speaking Opportunity" },
      { label: "General Networking", subject: "Hello — Connecting via your portfolio" }
    ]
  },

  stats: [
    { value: "10+", label: "Years Experience", sub: "Industry track record" },
    { value: "12", label: "Key Projects", sub: "Delivered end-to-end" },
    { value: "5", label: "Certifications", sub: "Verified credentials" },
    { value: "3", label: "Global Markets", sub: "Cross-regional delivery" }
  ],

  corePillars: [
    {
      code: "01",
      title: "Pillar One",
      description: "Describe your first core area of technical or leadership mastery."
    },
    {
      code: "02",
      title: "Pillar Two",
      description: "Describe your second core capability."
    },
    {
      code: "03",
      title: "Pillar Three",
      description: "Describe your third core capability."
    },
    {
      code: "04",
      title: "Pillar Four",
      description: "Describe your fourth core capability."
    }
  ],

  skillGroups: [
    {
      id: "core-domain",
      name: "Core Domain",
      skills: ["Skill A", "Skill B", "Skill C"]
    },
    {
      id: "tools-tech",
      name: "Tools & Technology",
      skills: ["Tool 1", "Tool 2"]
    },
    {
      id: "leadership",
      name: "Leadership & Delivery",
      skills: ["Strategy", "Team Leadership"]
    }
  ],

  experience: [
    {
      id: "role-1",
      role: "Senior Role Title",
      company: "Current Organization",
      employmentType: "Full-time",
      period: "Jan 2021 – Present",
      duration: "5+ yrs",
      location: "City, Country",
      summary: "Concise 1-sentence summary shown when the role card is collapsed.",
      highlights: [
        "Key achievement or responsibility #1.",
        "Key achievement or responsibility #2."
      ],
      skills: ["Skill A", "Tool 1", "Strategy"]
    }
  ],

  projectsMeta: {
    kicker: "03 // SELECTED PORTFOLIO",
    heading: "Featured Projects",
    subtitle: "Filter projects by category or region, and click any card to inspect full scope and skills."
  },

  projects: [
    {
      id: "sample-project-1",
      name: "Flagship Project Name",
      city: "City, Country",
      group: "Category or Region",   // Drives dynamic filter pills automatically
      sector: "Project Sector",
      roleId: "role-1",              // Matches experience[].id
      company: "Current Organization",
      code: "PRJ-01",
      scope: "1–2 sentence overview of your contribution, scale, and outcome.",
      image: null,                   // Set to "assets/projects/<file>.jpg" when available
      imageCredit: "Blueprint Card · Drop assets/projects/sample-project-1.jpg to add photo",
      skills: ["Skill A", "Tool 1"]
    }
  ],

  // Optional Spotlight / Thought Leadership section. Set to `null` to hide cleanly.
  spotlightSection: {
    navLabel: "Spotlight",
    kicker: "04 // THOUGHT LEADERSHIP",
    heading: "Speaking, Writing & Innovation",
    intro: "Selected talks, articles, and emerging-technology initiatives.",
    cards: [
      {
        badge: "Conference Talk",
        title: "Sample Keynote or Initiative",
        meta: "Event Name · Year",
        description: "Summary of the talk, publication, or technical prototype.",
        tags: ["Skill A", "Strategy"],
        metric: "Featured"
      }
    ]
  },

  certifications: [
    {
      id: "cert-1",
      name: "Sample Professional Certification",
      issuer: "Issuing Organization",
      date: "2025",
      credentialId: "CERT-001",
      category: "Core Domain",       // Drives dynamic certification filter pills
      notes: "Short note explaining what this credential validates.",
      url: null,                     // Optional live verify URL (Credly, edX, etc.)
      skills: ["Skill A"]
    }
  ],

  education: [
    {
      school: "University Name",
      degree: "Degree & Major",
      period: "2014 – 2018",
      highlight: "Honors / GPA",
      details: "Relevant coursework or focus areas."
    }
  ],

  awards: [
    {
      title: "Sample Industry Award",
      issuer: "Awarding Body",
      date: "2024"
    }
  ]
};
