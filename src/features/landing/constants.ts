export const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
  { label: "FAQ", href: "#faq" },
];

export const hero = {
  eyebrow: "Official WhatsApp Business API partner",
  headline: "Never miss a WhatsApp customer again.",
  subtitle:
    "Zentrik replies instantly, books orders, and handles up to 90% of your conversations — automatically. Your team steps in only when it matters.",
  subtext:
    "Turn WhatsApp into a sales channel that runs 24/7. No missed messages. No slow replies. No chaos.",
  primaryCta: { label: "Get Started", href: "/register" },
  secondaryCta: { label: "Watch 90s demo", href: "#" },
  trustBadges: [
    "Setup in 4 minutes",
    "30-day money-back",
    "Cancel anytime",
  ],
};

export const heroChatScript = [
  { side: "in" as const, text: "Hi! Are you open today?", who: "Tafadzwa M.", delay: 600 },
  { side: "out" as const, text: "Hi Tafadzwa 👋 Yes, we're open until 6pm. Anything I can help you find?", auto: true, delay: 1100 },
  { side: "in" as const, text: "Looking for the linen shirt in size M.", delay: 1400 },
  { side: "out" as const, text: "We have it in cream and slate. Want me to hold one at the front?", auto: true, delay: 1300 },
  { side: "in" as const, text: "Cream, please. I'll come by at 4.", delay: 1100 },
  { side: "out" as const, text: "Done. Reserved under your name until 5:30pm. See you soon.", auto: true, delay: 1200 },
];

export const logoStrip = {
  subtitle: "Trusted by 4,200+ businesses across 38 countries",
  logos: [
    "Heritage Boutique",
    "Kona Coffee",
    "Northside Dental",
    "Bloom Florists",
    "Atlas Auto",
    "Soko Market",
  ],
};

export const stats = [
  { to: 0.4, decimals: 1, suffix: "s", label: "Avg. response time" },
  { to: 92, decimals: 0, suffix: "%", label: "Conversations auto-resolved" },
  { to: 3.1, decimals: 1, suffix: "×", label: "Increase in sales conversion" },
  { to: 24, decimals: 0, suffix: "/7", label: "Always-on coverage" },
];

export const positioning = {
  headline: "You don't need more staff. You need faster replies.",
  body: "Customers message. If you don't reply fast — they leave. Zentrik makes sure that never happens.",
};

export const features = {
  kicker: "The platform",
  title: "Run WhatsApp like a real sales channel.",
  lede: "Not just replies — actual revenue. Six tools built for businesses that close deals in the chat.",
  cards: [
    {
      icon: "Bot",
      kicker: "AI Agent",
      title: "Replies instantly. Sounds human.",
      body: "Answers questions, recommends products, and closes conversations — without you lifting a finger.",
    },
    {
      icon: "Inbox",
      kicker: "Shared inbox",
      title: "No more phone juggling.",
      body: "Your whole team works from one inbox. Assign, reply, take over anytime. No sharing a phone.",
    },
    {
      icon: "Clock",
      kicker: "Smart schedules",
      title: "Never 'closed' again.",
      body: "Auto-reply after hours, weekends, and holidays. Your business stays open even when you sleep.",
    },
    {
      icon: "Tag",
      kicker: "Sell in chat",
      title: "Turn conversations into orders.",
      body: "Send products, confirm availability, and collect payments — inside WhatsApp. No website needed.",
    },
    {
      icon: "BarChart3",
      kicker: "Analytics",
      title: "Know what's making you money.",
      body: "Track response times, conversions, and lost opportunities. Exportable, no spreadsheets required.",
    },
    {
      icon: "ShieldCheck",
      kicker: "Compliance",
      title: "Official. Verified. Safe.",
      body: "Built on the WhatsApp Business Platform. Green check, opt-in management, and audit logs out of the box.",
    },
  ],
};

export const howItWorks = {
  kicker: "How it works",
  title: "Live before lunch. No tech skills needed.",
  lede: "Most businesses send their first automated reply in under 15 minutes.",
  cta: { label: "See pricing", href: "#pricing" },
  steps: [
    {
      n: "01",
      title: "Connect your number.",
      body: "Plug in your existing WhatsApp Business number, or get a new one. Verification takes minutes, not days.",
    },
    {
      n: "02",
      title: "Train your agent.",
      body: "Paste your FAQs, hours, products, and tone. Upload PDFs if you have them. The agent learns from a few examples.",
    },
    {
      n: "03",
      title: "Set the rules.",
      body: "Decide what the agent handles, what gets escalated, and when a human takes over. No code required.",
    },
    {
      n: "04",
      title: "Go live, watch it work.",
      body: "Most customers get a reply before they can switch apps. You see every conversation, take over any time.",
    },
  ],
};

export const useCases = {
  kicker: "Built for",
  title: "Whatever you sell, customers ask on WhatsApp.",
  lede: "Pre-built templates and prompts for the businesses we see most. Edit anything; nothing is locked.",
  industries: [
    {
      industry: "Retail & boutiques",
      headline: "Hold stock, send photos, close sales in chat.",
      examples: ["Size & color checks", "Reserve at counter", "Restock alerts"],
    },
    {
      industry: "Restaurants & cafes",
      headline: "Take reservations and orders without picking up.",
      examples: ["Bookings & confirmations", "Menu lookup", "Pickup time tracking"],
    },
    {
      industry: "Clinics & wellness",
      headline: "Book, remind, reschedule. Quietly.",
      examples: ["Appointment booking", "Pre-visit forms", "Follow-up reminders"],
    },
    {
      industry: "Home services",
      headline: "Quote, schedule, route. From one number.",
      examples: ["Instant quotes", "Tech dispatch", "Job status updates"],
    },
  ],
};

export const integrations = [
  { name: "Shopify", tag: "E-commerce" },
  { name: "Stripe", tag: "Payments" },
  { name: "Calendly", tag: "Scheduling" },
  { name: "HubSpot", tag: "CRM" },
  { name: "Google Sheets", tag: "Data" },
  { name: "Zapier", tag: "Automation" },
  { name: "Notion", tag: "Knowledge" },
  { name: "Slack", tag: "Team" },
];

export const testimonials = [
  {
    quote:
      "We answered 1,400 messages in a weekend without lifting a phone. The agent caught 9 in 10. The 1 that needed me, I got pinged for.",
    author: "Rumbi C.",
    role: "Owner, Heritage Boutique",
    metric: "92% auto-handled",
    featured: false,
  },
  {
    quote:
      "Booking volume doubled the month we switched. Customers don't realize they're talking to an agent until I tell them.",
    author: "Marcus O.",
    role: "Manager, Northside Dental",
    metric: "2× more bookings",
    featured: true,
  },
  {
    quote:
      "Our reply time went from 4 hours to 30 seconds. That alone changed how customers see us. We feel bigger than we are.",
    author: "Anya P.",
    role: "Founder, Bloom Florists",
    metric: "480× faster replies",
    featured: false,
  },
];

export const pricing = {
  kicker: "Pricing",
  title: "Start small. Scale when you're ready.",
  lede: "No hidden fees. No contracts. Cancel anytime. All prices in USD.",
  plans: [
    {
      name: "Starter",
      price: 19,
      tagline: "For solo owners with a steady inbox.",
      features: [
        "1 WhatsApp number",
        "1,000 auto-replies / month",
        "2 team members",
        "Templates library",
        "Email support",
      ],
      cta: "Get Started",
      variant: "outline" as const,
      featured: false,
    },
    {
      name: "Pro",
      price: 49,
      tagline: "For growing shops and busy inboxes.",
      features: [
        "3 numbers",
        "Unlimited auto-replies",
        "5 team members",
        "AI agent + custom training",
        "Catalog & payment links",
        "All integrations",
        "Priority support",
      ],
      cta: "Get Started",
      variant: "primary" as const,
      featured: true,
    },
    {
      name: "Business",
      price: 129,
      tagline: "For teams running serious volume.",
      features: [
        "Unlimited numbers",
        "Unlimited everything",
        "Unlimited seats",
        "Multi-language agents",
        "Advanced analytics + exports",
        "SSO & audit log",
        "Dedicated success manager",
      ],
      cta: "Talk to sales",
      variant: "dark" as const,
      featured: false,
    },
  ],
  footnote:
    "All plans include the official WhatsApp Business API. Conversation fees from Meta passed through at cost.",
};

export const faqs = [
  {
    q: "Do I need a new WhatsApp number?",
    a: "No. You can connect your existing WhatsApp Business number. If you're on personal WhatsApp, we'll guide you through the migration in under 10 minutes.",
  },
  {
    q: "Will my customers know they're talking to AI?",
    a: "No. The agent is trained on your tone and replies naturally. Most customers don't notice — and you can add a disclosure if you prefer.",
  },
  {
    q: "What languages does it support?",
    a: "Out of the box: English, Spanish, French, Portuguese, Shona, Swahili, Arabic, and 30+ more. The agent detects the customer's language and responds in kind.",
  },
  {
    q: "Is this WhatsApp-approved?",
    a: "Yes. Zentrik is a verified WhatsApp Business Solution Provider. Your account gets the green check, and you stay compliant with Meta's policies.",
  },
  {
    q: "Can a human take over a conversation?",
    a: "Any time. The agent hands off based on rules you set: keywords, sentiment, or a manual flag. Take-overs are seamless; the customer doesn't see a switch.",
  },
  {
    q: "What happens if I cancel?",
    a: "Your number stays yours. We export your conversation history, contacts, and templates in standard formats. No lock-in, no penalty.",
  },
  {
    q: "How fast does the agent reply?",
    a: "Most replies go out in under half a second. The median Zentrik account is answering customers within 11 minutes of setup.",
  },
];

export const finalCta = {
  headline: "Stop missing messages. Start closing more sales.",
  subtitle: "Set up in 4 minutes. Your first automated reply goes out before you finish your coffee.",
  primaryCta: { label: "Get Started", href: "/register" },
  secondaryCta: { label: "Talk to sales", href: "#" },
  footnote: "Monthly billing · Cancel anytime · 30-day money-back guarantee",
};

export const footer = {
  columns: [
    {
      title: "Product",
      items: ["Features", "Pricing", "Integrations", "Changelog", "Roadmap"],
    },
    {
      title: "Solutions",
      items: ["Retail", "Restaurants", "Clinics", "Services", "Agencies"],
    },
    {
      title: "Resources",
      items: ["Docs", "API reference", "Templates", "Guides", "Status"],
    },
    {
      title: "Company",
      items: ["About", "Customers", "Careers", "Press", "Contact"],
    },
  ],
  tagline:
    "The WhatsApp inbox that runs itself. For small businesses that already have enough to do.",
};
