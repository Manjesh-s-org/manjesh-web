import { dbExecute, dbQuery, withTransaction } from "./pool";
import { hashPassword } from "@/lib/auth/password";
import { RowDataPacket, ResultSetHeader } from "mysql2/promise";

async function seedAdminUser() {
  const email = process.env.ADMIN_SEED_EMAIL?.trim() || "admin@tommy.studio";
  const password = process.env.ADMIN_SEED_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error(
      "ADMIN_SEED_PASSWORD environment variable (min 8 chars) is required to seed the initial admin account."
    );
  }

  const existing = await dbQuery<RowDataPacket[]>(
    "SELECT id FROM admin_users WHERE email = ?",
    [email]
  );

  if (existing.length === 0) {
    const passwordHash = await hashPassword(password);
    await dbExecute(
      "INSERT INTO admin_users (email, name, password_hash, role, is_active) VALUES (?, ?, ?, 'super_admin', 1)",
      [email, "Tommy Jacobson", passwordHash]
    );
    console.log(`Seeded admin user: ${email}`);
  }
}

async function seedSiteSettings() {
  const existing = await dbQuery<RowDataPacket[]>(
    "SELECT id FROM site_settings LIMIT 1"
  );
  if (existing.length > 0) return;

  await dbExecute(
    `INSERT INTO site_settings (
      site_name, brand_mark, role_line_1, role_line_2, copyright_text,
      contact_email, contact_phone, footer_wordmark,
      color_canvas_dark, color_surface_charcoal, color_surface_light,
      color_accent_lime, color_border_muted,
      display_font, body_font,
      animations_enabled, animation_preset, marquee_speed_seconds, hero_reveal_duration_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      "TOMMY JACOBSON",
      "TJ",
      "FREELANCE CONSULTANT",
      "CREATIVE DIRECTOR",
      "2026 ©",
      "INFO@TOMMY.STUDIO",
      "0523999235",
      "TOMMY JACOBSON",
      "#0f0f0f",
      "#2e2e2e",
      "#dbdbd7",
      "#d4ff00",
      "#5c5c5c",
      "Antonio",
      "IBM Plex Sans",
      1,
      "standard",
      26,
      800,
    ]
  );
}

async function seedNavigationAndSocials() {
  const navRows = await dbQuery<RowDataPacket[]>(
    "SELECT id FROM navigation_items LIMIT 1"
  );
  if (navRows.length === 0) {
    const items: Array<[string, string, "header" | "footer" | "mobile_drawer", number]> = [
      ["PROJECTS", "/projects", "header", 1],
      ["ABOUT", "/about", "header", 2],
      ["BLOG", "/blog", "header", 3],
      ["CONTACT", "/contact", "header", 4],
      ["PROJECTS", "/projects", "footer", 1],
      ["ABOUT", "/about", "footer", 2],
      ["BLOG", "/blog", "footer", 3],
      ["CONTACT", "/contact", "footer", 4],
      ["HOME", "/", "mobile_drawer", 1],
      ["PROJECTS", "/projects", "mobile_drawer", 2],
      ["ABOUT", "/about", "mobile_drawer", 3],
      ["BLOG", "/blog", "mobile_drawer", 4],
      ["CONTACT", "/contact", "mobile_drawer", 5],
    ];
    for (const [label, href, location, sortOrder] of items) {
      await dbExecute(
        "INSERT INTO navigation_items (label, href, location, sort_order, is_published) VALUES (?, ?, ?, ?, 1)",
        [label, href, location, sortOrder]
      );
    }
  }

  const socialRows = await dbQuery<RowDataPacket[]>(
    "SELECT id FROM social_links LIMIT 1"
  );
  if (socialRows.length === 0) {
    const socials = [
      ["Instagram", "INSTAGRAM", "https://instagram.com", 1],
      ["Twitter", "TWITTER", "https://x.com", 2],
      ["TikTok", "TIKTOK", "https://tiktok.com", 3],
    ];
    for (const [platform, label, url, sortOrder] of socials) {
      await dbExecute(
        "INSERT INTO social_links (platform, label, url, sort_order, is_published) VALUES (?, ?, ?, ?, 1)",
        [platform, label, url, sortOrder]
      );
    }
  }
}

async function seedPagesAndSections() {
  const existing = await dbQuery<RowDataPacket[]>("SELECT id, slug FROM pages");
  if (existing.length > 0) {
    const pageIdMap = new Map<string, number>(
      existing.map((r) => [String(r.slug), Number(r.id)])
    );
    const projectsId = pageIdMap.get("/projects");
    if (projectsId) {
      await dbExecute(
        `INSERT IGNORE INTO page_sections (
          page_id, section_key, section_type, eyebrow, heading, subheading, body, sort_order, is_enabled
        ) VALUES (?, 'projects_hero', 'hero', NULL, ?, NULL, NULL, 1, 1)`,
        [projectsId, "SELECTED\nPROJECTS"]
      );
    }
    const blogId = pageIdMap.get("/blog");
    if (blogId) {
      await dbExecute(
        `INSERT IGNORE INTO page_sections (
          page_id, section_key, section_type, eyebrow, heading, subheading, body, sort_order, is_enabled
        ) VALUES (?, 'blog_hero', 'hero', NULL, ?, NULL, NULL, 1, 1)`,
        [blogId, "THOUGHTS FROM THE STUDIO"]
      );
    }
    return;
  }

  await withTransaction(async (conn) => {
    const pages: Array<[string, string, "dark" | "light" | "lime"]> = [
      ["/", "Home", "dark"],
      ["/projects", "Projects", "dark"],
      ["/about", "About", "light"],
      ["/blog", "Blog", "dark"],
      ["/contact", "Contact", "lime"],
    ];

    const pageIdMap = new Map<string, number>();
    for (const [slug, title, themeMode] of pages) {
      const [res] = await conn.execute<ResultSetHeader>(
        "INSERT INTO pages (slug, title, theme_mode, is_published) VALUES (?, ?, ?, 1)",
        [slug, title, themeMode]
      );
      pageIdMap.set(slug, res.insertId);
    }

    const homeId = pageIdMap.get("/")!;
    const homeSections = [
      {
        key: "hero",
        type: "hero",
        eyebrow: null,
        heading: "WE EVOLOVE\nBRANDS FORWARD",
        subheading: null,
        body: null,
        cta_label: "PROJECTS 2022-2025",
        cta_href: "/projects",
        media_url: "",
        secondary_media_url: null,
        sort_order: 1,
      },
      {
        key: "marquee",
        type: "marquee",
        eyebrow: null,
        heading: "PROUDLY WORKED WITH",
        subheading: null,
        body: null,
        cta_label: null,
        cta_href: null,
        media_url: null,
        secondary_media_url: null,
        meta_json: {
          display_mode: "text",
          show_heading: false,
          marquee_texts: [
            "Creative Thinker",
            "Strategic Problem Solver",
            "Creative Director",
            "Brand Strategist",
            "Social Media Management",
            "Digital Marketing Strategist",
            "Content Creator",
            "Visual Storyteller",
            "Brand Development",
            "Campaign Strategy",
          ],
        },
        sort_order: 2,
      },
      {
        key: "intro",
        type: "intro",
        eyebrow: "INTRO",
        heading: "TOMMY JACOBSON",
        subheading: "CREATIVE DIRECTOR | LUMON",
        body: "I help brands define how they look, speak, and show up. As a freelance consultant and creative director, I shape strategy, identity, and digital work that holds up over time.",
        cta_label: null,
        cta_href: null,
        media_url: "",
        secondary_media_url: null,
        sort_order: 3,
      },
      {
        key: "projects",
        type: "projects",
        eyebrow: null,
        heading: "SELECTED\nPROJECTS",
        subheading: null,
        body: null,
        cta_label: null,
        cta_href: "/projects",
        media_url: null,
        secondary_media_url: null,
        sort_order: 4,
      },
      {
        key: "services",
        type: "services",
        eyebrow: "SERVICES",
        heading: "END TO END SOLUTIONS",
        subheading: null,
        body: null,
        cta_label: null,
        cta_href: null,
        media_url: null,
        secondary_media_url: null,
        sort_order: 5,
      },
      {
        key: "process",
        type: "process",
        eyebrow: "PROCESS",
        heading: null,
        subheading: null,
        body: "The process is built to move from clarity to execution without unnecessary back and forth. Each stage keeps the work focused, intentional, and aligned with real outcomes.",
        cta_label: null,
        cta_href: null,
        media_url: null,
        secondary_media_url: null,
        sort_order: 6,
      },
      {
        key: "testimonials",
        type: "testimonials",
        eyebrow: "TESTIMONIALS",
        heading: "GOOD WORDS FROM MY CLIENTS",
        subheading: null,
        body: null,
        cta_label: null,
        cta_href: null,
        media_url: null,
        secondary_media_url: null,
        sort_order: 7,
      },
      {
        key: "contact_cta",
        type: "contact_cta",
        eyebrow: null,
        heading: "HAVE A PROJECT IN MIND?",
        subheading: null,
        body: "Feel free to reach out and inquire about appointment or ask a question. Fill out the form with a short description of your idea, including placement and approximate size.",
        cta_label: "BOOK A CALL",
        cta_href: "/contact",
        media_url: null,
        secondary_media_url: null,
        sort_order: 8,
      },
    ];

    for (const s of homeSections) {
      const meta = "meta_json" in s && s.meta_json ? JSON.stringify(s.meta_json) : null;
      await conn.execute(
        `INSERT INTO page_sections (
          page_id, section_key, section_type, eyebrow, heading, subheading, body,
          cta_label, cta_href, media_url, secondary_media_url, meta_json, sort_order, is_enabled
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          homeId,
          s.key,
          s.type,
          s.eyebrow,
          s.heading,
          s.subheading,
          s.body,
          s.cta_label,
          s.cta_href,
          s.media_url,
          s.secondary_media_url,
          meta,
          s.sort_order,
        ]
      );
    }

    const aboutId = pageIdMap.get("/about")!;
    const aboutSections = [
      {
        key: "about_hero",
        type: "about_hero",
        eyebrow: null,
        heading: "TOMMY\nJACOBSON",
        subheading: "SHAPING HOW BRANDS LOOK, SPEAK, AND EXIST",
        body: null,
        media_url: "",
        sort_order: 1,
      },
      {
        key: "about_intro",
        type: "about_intro",
        eyebrow: "INTRO",
        heading: null,
        subheading: null,
        body: "I partner with founders, teams, and growing companies to build cohesive visual systems, digital products, and brand narratives that stand out with clarity.",
        media_url: null,
        sort_order: 2,
      },
      {
        key: "about_story_01",
        type: "story",
        eyebrow: "THE STORY",
        heading: "BUILT FOR CLARITY AND SCALE",
        subheading: "01 AT THE BEGINING",
        body: "What started as hands-on experimentation with typography, editorial layouts, and digital craft evolved into a focused independent consultancy helping ambitious brands cut through noise.",
        media_url: null,
        sort_order: 3,
      },
      {
        key: "about_story_02",
        type: "story",
        eyebrow: "THE STORY",
        heading: "BUILT FOR CLARITY AND SCALE",
        subheading: "02 HOW IT EVOLVED",
        body: "Over two decades of creative direction across global markets taught me that restraint, sharp positioning, and systematic execution consistently outperform fleeting trends.",
        media_url: null,
        sort_order: 4,
      },
    ];

    for (const s of aboutSections) {
      await conn.execute(
        `INSERT INTO page_sections (
          page_id, section_key, section_type, eyebrow, heading, subheading, body,
          media_url, sort_order, is_enabled
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          aboutId,
          s.key,
          s.type,
          s.eyebrow,
          s.heading,
          s.subheading,
          s.body,
          s.media_url,
          s.sort_order,
        ]
      );
    }

    const contactId = pageIdMap.get("/contact")!;
    await conn.execute(
      `INSERT INTO page_sections (
        page_id, section_key, section_type, eyebrow, heading, body, cta_label, sort_order, is_enabled
      ) VALUES (?, 'contact_hero', 'contact_cta', NULL, 'HAVE A PROJECT IN MIND?', ?, 'BOOK A CALL', 1, 1)`,
      [
        contactId,
        "Feel free to reach out and inquire about appointment or ask a question. Fill out the form with a short description of your idea, including placement and approximate size.",
      ]
    );

    const projectsId = pageIdMap.get("/projects")!;
    await conn.execute(
      `INSERT INTO page_sections (
        page_id, section_key, section_type, eyebrow, heading, sort_order, is_enabled
      ) VALUES (?, 'projects_hero', 'hero', NULL, ?, 1, 1)`,
      [projectsId, "SELECTED\nPROJECTS"]
    );

    const blogId = pageIdMap.get("/blog")!;
    await conn.execute(
      `INSERT INTO page_sections (
        page_id, section_key, section_type, eyebrow, heading, sort_order, is_enabled
      ) VALUES (?, 'blog_hero', 'hero', NULL, ?, 1, 1)`,
      [blogId, "THOUGHTS FROM THE STUDIO"]
    );
  });
}

async function seedClientLogos() {
  const existing = await dbQuery<RowDataPacket[]>("SELECT id FROM client_logos LIMIT 1");
  if (existing.length > 0) return;

  const logos = [
    ["Goipsum", "", "Goipsum logo", 1],
    ["Amara", "", "Amara logo", 2],
    ["Liva", "", "Liva logo", 3],
    ["Kyan", "", "Kyan logo", 4],
    ["LGPSM", "", "LGPSM logo", 5],
    ["Logoipsum", "", "Logoipsum logo", 6],
  ];
  for (const [name, url, alt, order] of logos) {
    await dbExecute(
      "INSERT INTO client_logos (name, logo_url, alt_text, sort_order, is_published) VALUES (?, ?, ?, ?, 1)",
      [name, url, alt, order]
    );
  }
}

async function seedProjects() {
  const existing = await dbQuery<RowDataPacket[]>("SELECT id FROM projects LIMIT 1");
  if (existing.length > 0) return;

  await withTransaction(async (conn) => {
    const projectsData = [
      {
        title: "FRINGE SPORTS",
        slug: "fringe-sports",
        subtitle: "Designing for movement, personality, and a touch of chaos.",
        description:
          "A kinetic visual identity, 3D asset system, and digital product experience built for a modern athletic community.",
        year: "2024",
        thumbnail_url:
          "",
        deliverables: ["BOOKING FLOW", "MOBILE APP UI", "ADMIN DASHBOARD", "DESIGN TOKENS"],
        timeline_text: "2 MONTHS, AUG 23",
        external_cta_label: "DOWNLOAD THE APP",
        external_cta_url: "https://td-axis.framer.website/projects/fringe-sports",
        client_quote:
          "Working with Tommy transformed how our athletes and members experience Fringe Sports across every digital touchpoint.",
        client_quote_author: "DANA L / HEAD OF PRODUCT",
        categories: ["STRATEGY", "3D ASSETS", "BRAND GUIDELINES"],
        is_featured: 1,
        sort_order: 1,
      },
      {
        title: "DRINK CO",
        slug: "drink-co",
        subtitle: "Challenging fashion stereotypes and celebrating the unexpected.",
        description:
          "End-to-end digital storefront, interactive 3D packaging showcase, and no-code launch architecture.",
        year: "2025",
        thumbnail_url:
          "",
        deliverables: ["WEB DESIGN", "3D PACKAGING", "NO-CODE BUILD", "DESIGN SYSTEM"],
        timeline_text: "6 WEEKS, JAN 25",
        external_cta_label: "VIEW LIVE SITE",
        external_cta_url: "https://td-axis.framer.website/projects/drink-co",
        client_quote:
          "Bold, unapologetic, and effortless to scale as we launched new flavors globally.",
        client_quote_author: "MARA K / FOUNDER",
        categories: ["NO CODE DEVELOPMENT", "UX/UI", "3D ASSETS"],
        is_featured: 1,
        sort_order: 2,
      },
      {
        title: "SPREY ZEST",
        slug: "sprey-zest",
        subtitle: "Bold packaging and branding that brings excitement and personality.",
        description:
          "A vibrant identity system and product experience engineered to command shelf presence and social momentum.",
        year: "2025",
        thumbnail_url:
          "",
        deliverables: ["BRAND IDENTITY", "PACKAGING", "ART DIRECTION", "E-COMMERCE UI"],
        timeline_text: "3 MONTHS, MAR 25",
        external_cta_label: "EXPLORE CASE STUDY",
        external_cta_url: "https://td-axis.framer.website/projects/sprey-zest",
        client_quote:
          "Our retail sell-through doubled within sixty days of rolling out the new visual system.",
        client_quote_author: "JORDAN V / VP BRAND",
        categories: ["STRATEGY", "BRAND IDENTITY", "PRODUCT EXPERIENCE"],
        is_featured: 1,
        sort_order: 3,
      },
      {
        title: "FAUXXX",
        slug: "fauxxx",
        subtitle: "Designing for movement, personality, and a touch of chaos.",
        description:
          "High-contrast editorial direction, custom 3D motion assets, and comprehensive brand guidelines.",
        year: "2026",
        thumbnail_url:
          "",
        deliverables: ["BRAND GUIDELINES", "3D MOTION", "CAMPAIGN DIRECTION", "WEB UI"],
        timeline_text: "8 WEEKS, JAN 26",
        external_cta_label: "VIEW CAMPAIGN",
        external_cta_url: "https://td-axis.framer.website/projects/fauxxx",
        client_quote:
          "Every asset feels unmistakably ours—sharp, fearless, and built for culture.",
        client_quote_author: "SOPHIA R / CREATIVE LEAD",
        categories: ["STRATEGY", "3D ASSETS", "BRAND GUIDELINES"],
        is_featured: 1,
        sort_order: 4,
      },
      {
        title: "FORMULA VINTAGE",
        slug: "formula-vintage",
        subtitle: "Heritage motorsport storytelling translated into a modern digital archive.",
        description:
          "Visual identity, editorial curation, and responsive UX/UI for a collector motorsport platform.",
        year: "2025",
        thumbnail_url:
          "",
        deliverables: ["VISUAL IDENTITY", "UX/UI", "EDITORIAL ARCHIVE", "DESIGN TOKENS"],
        timeline_text: "10 WEEKS, OCT 25",
        external_cta_label: "VISIT ARCHIVE",
        external_cta_url: "https://td-axis.framer.website/projects/formula-vintage",
        client_quote:
          "A rare balance of archival respect and contemporary digital speed.",
        client_quote_author: "LUCAS M / DIRECTOR",
        categories: ["STRATEGY", "VISUAL IDENTITY", "UX/UI"],
        is_featured: 0,
        sort_order: 5,
      },
    ];

    const categoryCache = new Map<string, number>();

    for (const p of projectsData) {
      const [res] = await conn.execute<ResultSetHeader>(
        `INSERT INTO projects (
          title, slug, subtitle, description, year, thumbnail_url, hero_image_url,
          deliverables_json, timeline_text, external_cta_label, external_cta_url,
          client_quote, client_quote_author, is_featured, is_published, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        [
          p.title,
          p.slug,
          p.subtitle,
          p.description,
          p.year,
          p.thumbnail_url,
          p.thumbnail_url,
          JSON.stringify(p.deliverables),
          p.timeline_text,
          p.external_cta_label,
          p.external_cta_url,
          p.client_quote,
          p.client_quote_author,
          p.is_featured,
          p.sort_order,
        ]
      );
      const projectId = res.insertId;

      for (let i = 0; i < p.categories.length; i++) {
        const catName = p.categories[i];
        let catId = categoryCache.get(catName);
        if (!catId) {
          const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          await conn.execute(
            "INSERT IGNORE INTO project_categories (name, slug) VALUES (?, ?)",
            [catName, slug]
          );
          const [rows] = await conn.execute<RowDataPacket[]>(
            "SELECT id FROM project_categories WHERE name = ?",
            [catName]
          );
          catId = Number(rows[0].id);
          categoryCache.set(catName, catId);
        }
        await conn.execute(
          "INSERT INTO project_category_map (project_id, category_id, sort_order) VALUES (?, ?, ?)",
          [projectId, catId, i + 1]
        );
      }

      await conn.execute(
        `INSERT INTO project_media (project_id, media_url, section_title, section_body, sort_order)
         VALUES (?, ?, ?, ?, 1)`,
        [
          projectId,
          p.thumbnail_url,
          "DIRECTION & SYSTEM",
          "Built around bold typographic hierarchy, tactile photography, and modular components that scale effortlessly across web and product surfaces.",
        ]
      );
    }
  });
}

async function seedServices() {
  const existing = await dbQuery<RowDataPacket[]>("SELECT id FROM services LIMIT 1");
  if (existing.length > 0) return;

  const servicesData = [
    {
      seq: "01",
      title: "BRAND IDENTITY",
      price: "$3,000",
      image: "",
      desc: "Built to give brands a clear point of view and a system they can actually use. Focused on creating a distinct visual direction that holds up across every touchpoint and stays consistent as the brand grows.",
      features: [
        "VISUAL SYSTEMS",
        "LOGO DESIGN",
        "COLOR SYSTEMS",
        "BRAND GUIDELINES",
        "ART DIRECTION",
        "IDENTITY AUDITS",
      ],
    },
    {
      seq: "02",
      title: "DIGITAL DESIGN",
      price: "$1,500",
      image: "",
      desc: "Designed to translate brand direction into clear, usable digital experiences. The focus is on structure, clarity, and systems that make products easier to navigate and maintain over time at scale.",
      features: [
        "WEBSITE DESIGN",
        "LANDING PAGES",
        "PRODUCT UI",
        "DESIGN SYSTEMS",
        "PROTOTYPING",
        "PERFORMANCE OPTIMIZATION",
      ],
    },
    {
      seq: "03",
      title: "CREATIVE DIRECTION",
      price: "$3,500",
      image: "",
      desc: "Guided to keep the work consistent, focused, and aligned as it scales. Ensures that every output follows a clear direction and maintains a strong and cohesive visual presence.",
      features: [
        "CAMPAIGN DIRECTION",
        "VISUAL STORYTELLING",
        "BRAND CAMPAIGNS",
        "CONTENT DIRECTION",
        "SHOOT DIRECTION",
      ],
    },
    {
      seq: "04",
      title: "BRAND STRATEGY",
      price: "$4,600",
      image: "",
      desc: "Built to define what the brand stands for and how it positions itself clearly. Provides a foundation that guides decisions, messaging, and long-term direction.",
      features: [
        "BRAND ARCHITECTURE",
        "MESSAGING FRAMEWORKS",
        "AUDIENCE DEFINITION",
        "VALUE PROPOSITION",
      ],
    },
  ];

  await withTransaction(async (conn) => {
    for (let i = 0; i < servicesData.length; i++) {
      const s = servicesData[i];
      const [res] = await conn.execute<ResultSetHeader>(
        `INSERT INTO services (
          sequence_number, title, description, price_amount, price_label, image_url, sort_order, is_published
        ) VALUES (?, ?, ?, ?, 'STARTING FROM', ?, ?, 1)`,
        [s.seq, s.title, s.desc, s.price, s.image, i + 1]
      );
      for (let f = 0; f < s.features.length; f++) {
        await conn.execute(
          "INSERT INTO service_features (service_id, label, sort_order) VALUES (?, ?, ?)",
          [res.insertId, s.features[f], f + 1]
        );
      }
    }
  });
}

async function seedProcessSteps() {
  const existing = await dbQuery<RowDataPacket[]>("SELECT id FROM process_steps LIMIT 1");
  if (existing.length > 0) return;

  const steps = [
    [
      "01",
      "DISCOVERY",
      "We define the problem, audience, and opportunity before any creative direction begins.",
      1,
    ],
    [
      "02",
      "CONCEPT",
      "We define the problem, audience, and opportunity before any creative direction begins.",
      2,
    ],
    [
      "03",
      "EXECUTION",
      "We produce assets with precision and consistency across every channel and growth.",
      3,
    ],
    ["04", "LAUNCH", "We deliver, refine, and optimize for long-term impact.", 4],
  ];
  for (const [num, title, desc, order] of steps) {
    await dbExecute(
      "INSERT INTO process_steps (step_number, title, description, sort_order, is_published) VALUES (?, ?, ?, ?, 1)",
      [num, title, desc, order]
    );
  }
}

async function seedTestimonials() {
  const existing = await dbQuery<RowDataPacket[]>("SELECT id FROM testimonials LIMIT 1");
  if (existing.length > 0) return;

  const items = [
    [
      "THE WORK NEVER FEELS OVERWORKED",
      "Tommy brings a rare mix of taste, clarity, and calm to the process. Decisions feel considered, the work never feels overworked, and collaboration is straightforward and focused.",
      "NOAH MARCH",
      "CO FOUNDER & CEO AT NU HOPE",
      1,
    ],
    [
      "CLEAR DECISIONS, STRONG OUTCOMES",
      "Tommy has a sharp sense for what matters and what doesn’t. The work feels intentional from the start, with decisions made confidently and without overexplaining. It’s rare to work with someone who knows how to simplify without losing character.",
      "ELENA BROOKS",
      "FOUNDER AT STUDIO VALE",
      2,
    ],
    [
      "TASTE YOU CAN RELY ON",
      "Tommy brings clarity to complex problems. The work never feels busy or forced, and the restraint is what gives it strength. There’s a clear point of view, but also the discipline to stop before it becomes too much.",
      "MARCUS LEE",
      "CREATIVE DIRECTOR AT NORTHLINE",
      3,
    ],
  ];
  for (const [headline, quote, clientName, designation, order] of items) {
    await dbExecute(
      `INSERT INTO testimonials (headline, quote, client_name, designation, avatar_url, sort_order, is_published)
       VALUES (?, ?, ?, ?, NULL, ?, 1)`,
      [headline, quote, clientName, designation, order]
    );
  }
}

async function seedBlogPosts() {
  const existing = await dbQuery<RowDataPacket[]>("SELECT id FROM blog_posts LIMIT 1");
  if (existing.length > 0) return;

  const posts = [
    {
      title: "THE ANATOMY OF A STRONG BRAND LAUNCH",
      slug: "the-anatomy-of-a-strong-brand-launch",
      excerpt:
        "How positioning, visual discipline, and launch sequencing work together to create lasting momentum.",
      content:
        "A strong brand launch is rarely about volume—it is about alignment. When positioning, typography, product UI, and campaign storytelling reinforce the same core truth, audiences remember you.\n\n- Start with a sharp point of view before designing assets.\n- Build modular design tokens so launch pages stay cohesive.\n- Sequence your rollout across owned channels before paid amplification.",
      cover:
        "",
      tags: ["BRANDING", "SOCIAL MEDIA", "TECH"],
      date: "2026-01-15",
      order: 1,
    },
    {
      title: "THE POWER OF PRODUCT DESIGN THAT GETS OUT OF THE WAY",
      slug: "the-power-of-product-design-that-gets-out-of-the-way",
      excerpt:
        "Why clarity, hierarchy, and restraint outperform ornamental interfaces over time.",
      content:
        "Great product design feels inevitable. By stripping away decorative friction and establishing unmistakable typographic hierarchy, users move directly toward their goal.\n\n- Prioritize legibility and contrast.\n- Let motion clarify state transitions rather than distract.",
      cover:
        "",
      tags: ["UX/UI", "PRODUCT", "SYSTEMS"],
      date: "2026-01-04",
      order: 2,
    },
    {
      title: "DON'T JUST POST. CAMPAIGN.",
      slug: "don-t-just-post-campaign",
      excerpt:
        "Turning scattered social output into cohesive creative direction that compounds brand equity.",
      content:
        "Posting daily without an overarching creative thesis dilutes your brand. Treat every drop as a focused campaign with a clear visual hook and measurable intent.",
      cover:
        "",
      tags: ["CREATIVE DIRECTION", "CAMPAIGNS"],
      date: "2025-12-12",
      order: 3,
    },
    {
      title: "WHY YOUR BRAND ISN'T JUST A LOGO",
      slug: "why-your-brand-isn-t-just-a-logo",
      excerpt:
        "A logo is a signature; a brand is the complete system of behavior, voice, and craft.",
      content:
        "Logos alone cannot carry a business. True brand equity lives in how your product feels, how your copy speaks, and how consistently your visual language shows up.",
      cover:
        "",
      tags: ["BRANDING", "STRATEGY"],
      date: "2025-11-20",
      order: 4,
    },
  ];

  for (const p of posts) {
    await dbExecute(
      `INSERT INTO blog_posts (
        title, slug, excerpt, content_markdown, cover_image_url,
        author_name, author_role, tags_json, published_at, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, 'TOMMY JACOBSON', 'CREATIVE DIRECTOR', ?, ?, 1, ?)`,
      [
        p.title,
        p.slug,
        p.excerpt,
        p.content,
        p.cover,
        JSON.stringify(p.tags),
        p.date,
        p.order,
      ]
    );
  }
}

async function seedFaqsAndStats() {
  const faqRows = await dbQuery<RowDataPacket[]>("SELECT id FROM faqs LIMIT 1");
  if (faqRows.length === 0) {
    const faqs = [
      [
        "HOW LONG DO PROJECTS USUALLY TAKE?",
        "Most brand identity and website engagements take between 4 and 8 weeks depending on scope, deliverables, and feedback cadence.",
        1,
      ],
      [
        "WHAT’S INCLUDED IN THE PROCESS?",
        "Every engagement includes discovery, strategic positioning, visual direction, production-ready design systems, and launch support.",
        2,
      ],
      [
        "DO YOU HANDLE BRANDING AND WEBSITES?",
        "Yes. Combining brand identity and digital design ensures your positioning translates seamlessly into the final web experience.",
        3,
      ],
      [
        "WHAT HAPPENS AFTER THE LAUNCH?",
        "You receive full guidelines, reusable components, and optional ongoing creative direction retainer support as your team scales.",
        4,
      ],
      [
        "WHO WILL I BE WORKING WITH?",
        "You work directly with me—Tommy Jacobson—from initial discovery through final delivery, with trusted specialist collaborators when needed.",
        5,
      ],
    ];
    for (const [q, a, order] of faqs) {
      await dbExecute(
        "INSERT INTO faqs (question, answer, sort_order, is_published) VALUES (?, ?, ?, 1)",
        [q, a, order]
      );
    }
  }

  const statRows = await dbQuery<RowDataPacket[]>("SELECT id FROM about_stats LIMIT 1");
  if (statRows.length === 0) {
    const stats = [
      ["350+", "COMPLETED PROJECTS", 1],
      ["20+", "YEARS IN THE GAME", 2],
      ["290+", "HAPPY CLIENTS", 3],
      ["25+", "COUNTRIES SERVED", 4],
    ];
    for (const [val, label, order] of stats) {
      await dbExecute(
        "INSERT INTO about_stats (metric_value, metric_label, sort_order, is_published) VALUES (?, ?, ?, 1)",
        [val, label, order]
      );
    }
  }
}

async function seedMediaAndSeo() {
  // Images are kept in the local codebase (public/media/) until uploaded via Admin -> Cloudinary.
  const seoRows = await dbQuery<RowDataPacket[]>("SELECT id FROM seo_metadata LIMIT 1");
  if (seoRows.length === 0) {
    const seoEntries = [
      [
        "/",
        "Tommy Jacobson — Freelance Consultant & Creative Director",
        "Shaping strategy, brand identity, and digital experiences that hold up over time.",
      ],
      [
        "/projects",
        "Selected Projects — Tommy Jacobson",
        "Explore selected brand identity, digital design, and creative direction case studies.",
      ],
      [
        "/about",
        "About — Tommy Jacobson",
        "20+ years shaping how brands look, speak, and exist across global markets.",
      ],
      [
        "/blog",
        "Thoughts From The Studio — Tommy Jacobson",
        "Essays on brand launches, product design, creative direction, and strategy.",
      ],
      [
        "/contact",
        "Contact — Tommy Jacobson",
        "Have a project in mind? Book a call or inquire about brand and digital engagements.",
      ],
    ];
    for (const [route, title, desc] of seoEntries) {
      await dbExecute(
        "INSERT INTO seo_metadata (route_path, meta_title, meta_description) VALUES (?, ?, ?)",
        [route, title, desc]
      );
    }
  }
}

export async function runSeed(): Promise<void> {
  await seedAdminUser();
  await seedSiteSettings();
  await seedNavigationAndSocials();
  await seedPagesAndSections();
  await seedClientLogos();
  await seedProjects();
  await seedServices();
  await seedProcessSteps();
  await seedTestimonials();
  await seedBlogPosts();
  await seedFaqsAndStats();
  await seedMediaAndSeo();
}

if (require.main === module) {
  runSeed()
    .then(() => {
      console.log("Database seed completed successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
