/**
 * Content and rules for the "How can I help you?" helper.
 *
 * Everything a visitor reads lives in this file, so wording can change without touching the
 * components. All answers restate what the rest of the site already says (see lib/content.ts and
 * the cost, trial and process pages). Do not add statistics or promises here that the site
 * does not already make.
 */

export const HELPER_VERSION = "v1";
export const STORAGE_KEY = `divine:helper:${HELPER_VERSION}`;
export const ACTIVE_KEY = `divine:helper:active:${HELPER_VERSION}`;
export const OPEN_EVENT = "divine:open-helper";

/** Timing rules, in milliseconds. */
export const RULES = {
  /** Time the tab must be visible and in use before the helper may appear. */
  activeMs: 30_000,
  /** The visitor should have been still (no click, key or scroll) for this long... */
  calmMs: 2_000,
  /** ...but we stop waiting for a calm moment after this much extra time. */
  maxWaitMs: 15_000,
};

/** Pages where the helper never appears on its own. */
const EXCLUDED = ["/contact", "/legal"];

export function isExcluded(pathname: string) {
  return EXCLUDED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export type GateInput = {
  activeMs: number; // visible, in-use time so far
  sinceInputMs: number; // time since the last click, key press or scroll
  pathname: string;
  typing: boolean; // focus is inside a form field
  hidden: boolean; // tab is in the background
  alreadyHandled: boolean; // shown, dismissed or finished before
};

/** The single rule for "may the helper appear right now?" Pure, so it is easy to test. */
export function canOffer(g: GateInput) {
  if (g.alreadyHandled || g.hidden || g.typing || isExcluded(g.pathname)) return false;
  if (g.activeMs < RULES.activeMs) return false;
  const waited = g.activeMs - RULES.activeMs;
  return g.sinceInputMs >= RULES.calmMs || waited >= RULES.maxWaitMs;
}

/* ---------------- content ---------------- */

export type Link = { label: string; href: string };

export type Basic = { id: string; label: string; answer: string; links: Link[] };

export type Option = { id: string; label: string; headline: string; body: string; links: Link[] };
export type Think = { id: string; chip: string; question: string; options: Option[] };

const mod = (slug: string, label: string): Link => ({ label, href: `/products/erpnext/modules/${slug}` });

export const basics: Basic[] = [
  {
    id: "what",
    label: "What is ERPNext?",
    answer:
      "ERPNext is the business software we set up for you. It brings accounts, selling, buying, stock, manufacturing, people and customers into one system, so everyone works from the same numbers. It is open source, so there is no licence fee.",
    links: [
      { label: "About ERPNext", href: "/products/erpnext" },
      { label: "See every module", href: "/products/erpnext/modules" },
    ],
  },
  {
    id: "fit",
    label: "Is it right for my business?",
    answer:
      "We set up ERPNext for small and growing manufacturing and trading businesses that run on diaries and scattered sheets. If another system would suit you better, we will tell you honestly.",
    links: [
      { label: "One-minute guide", href: "/resources/find-modules" },
      { label: "Spreadsheet or ERP?", href: "/resources/guides/spreadsheet-or-erp" },
    ],
  },
  {
    id: "cost",
    label: "What does it cost?",
    answer:
      "The software has no licence fee. You pay for two things: hosting, and our work to set it up and support you. Before anything starts, we write down what will be done and what it costs, so there are no surprises.",
    links: [{ label: "How the cost works", href: "/products/erpnext/cost" }],
  },
  {
    id: "time",
    label: "How long does it take?",
    answer:
      "It depends on how many parts of your business are included and how ready your data is. After a first conversation we agree a plan together, and we will not promise a date we cannot keep.",
    links: [{ label: "How we work, phase by phase", href: "/process" }],
  },
  {
    id: "trial",
    label: "Can I try it first?",
    answer:
      "Yes. You can try ERPNext free for 14 days. If you like it, or you want help making sense of it, just ask us. We will set it up properly for your business. The trial itself runs on ERPNext’s own cloud service.",
    links: [{ label: "Start the free 14-day trial", href: "/products/erpnext/trial" }],
  },
];

export const thinks: Think[] = [
  {
    id: "late-pay",
    chip: "Who is paying late?",
    question: "Which customer is paying you late today, and how long would it take to find out?",
    options: [
      {
        id: "diary",
        label: "I’d check a diary or notebook",
        headline: "One list, always current.",
        body: "In ERPNext every invoice sits next to the payments made against it. One receivable report shows who owes you and how overdue it is, with no digging.",
        links: [mod("accounting", "Accounting module")],
      },
      {
        id: "excel",
        label: "I’d search through Excel files",
        headline: "No more hunting through files.",
        body: "Invoices and payments live in one system, so the overdue list is built from the latest entries rather than from whichever file happens to be newest.",
        links: [mod("accounting", "Accounting module")],
      },
      {
        id: "ask",
        label: "I’d ask someone",
        headline: "You should not have to ask.",
        body: "Anyone you allow can open the receivable report themselves. The answer comes from the entries, not from someone’s memory.",
        links: [mod("accounting", "Accounting module")],
      },
    ],
  },
  {
    id: "key-person",
    chip: "If your key person is away",
    question: "What happens to your business when your key person is away?",
    options: [
      {
        id: "stops",
        label: "Things slow down or stop",
        headline: "Move it out of one head.",
        body: "Orders, customers and their history are kept in the system, so someone else can pick up where the person left off. Roles decide who can see and change what.",
        links: [mod("selling", "Selling module")],
      },
      {
        id: "calls",
        label: "We call them, even on holiday",
        headline: "Let them switch off.",
        body: "When the details are written in one place, the person covering can find them without a phone call.",
        links: [mod("selling", "Selling module")],
      },
      {
        id: "covered",
        label: "Someone else can cover",
        headline: "Make covering easier still.",
        body: "Even when someone can cover, handing over is quicker when orders, prices and customer history are in the system and not in a notebook.",
        links: [mod("selling", "Selling module"), mod("crm", "CRM module")],
      },
    ],
  },
  {
    id: "profit",
    chip: "What really makes money?",
    question: "Which product do you sell but are not sure you make money on?",
    options: [
      {
        id: "feel",
        label: "I go by feel",
        headline: "Put real costs behind it.",
        body: "ERPNext records what you pay for each item. If you make the item, a bill of materials lists what goes into it, so the cost comes from your own records.",
        links: [mod("manufacturing", "Manufacturing module"), mod("stock", "Stock module")],
      },
      {
        id: "sheet",
        label: "I work it out in Excel sometimes",
        headline: "Make it routine.",
        body: "When buying, stock and selling are in one system, the cost behind each item is already there. You do not rebuild it in a sheet each time.",
        links: [mod("buying", "Buying module"), mod("stock", "Stock module")],
      },
      {
        id: "trade",
        label: "We only trade, we do not make",
        headline: "Start from what you paid.",
        body: "The Stock module values what you hold using what you paid for it, so you can compare that with what you sell it for.",
        links: [mod("stock", "Stock module"), mod("selling", "Selling module")],
      },
    ],
  },
  {
    id: "stock-asks",
    chip: "“How much do we have?”",
    question: "How often does someone ask, “How much of this do we have?”",
    options: [
      {
        id: "often",
        label: "Many times a day",
        headline: "Let people look it up.",
        body: "Stock balances update as goods are received and issued, so anyone you allow can check a balance themselves.",
        links: [mod("stock", "Stock module")],
      },
      {
        id: "weekly",
        label: "A few times a week",
        headline: "Know before it runs out.",
        body: "You set a reorder level for each item. ERPNext flags the items that fall below it, so you can raise a purchase request in time.",
        links: [mod("stock", "Stock module"), mod("buying", "Buying module")],
      },
      {
        id: "rare",
        label: "Hardly ever",
        headline: "Then keep it that way.",
        body: "As you add items and warehouses, ERPNext keeps one balance per item and place, so a growing business does not lose track.",
        links: [mod("stock", "Stock module")],
      },
    ],
  },
  {
    id: "in-head",
    chip: "What lives in one head?",
    question: "What lives only in one person’s head today?",
    options: [
      {
        id: "prices",
        label: "Prices and discounts",
        headline: "Write it down once.",
        body: "Price lists and discount rules live in Selling, so the right price comes up when an order is made. It no longer depends on who takes the call.",
        links: [mod("selling", "Selling module")],
      },
      {
        id: "making",
        label: "How we make things",
        headline: "Turn it into a recipe.",
        body: "A bill of materials records what goes into an item and in what quantity, so production does not depend on one person remembering.",
        links: [mod("manufacturing", "Manufacturing module")],
      },
      {
        id: "customers",
        label: "What each customer needs",
        headline: "Keep the history.",
        body: "Customer records hold their orders and contacts, so anyone serving them can see what happened before.",
        links: [mod("selling", "Selling module"), mod("crm", "CRM module")],
      },
    ],
  },
];

/** The pre-filled message for WhatsApp and the contact form. Only known ids are accepted. */
export function messageFor(topicId?: string | null, optionId?: string | null): string | null {
  const basic = basics.find((b) => b.id === topicId);
  if (basic) {
    return `Hello Divine ERP Solutions, I was on your website and had a question about: ${basic.label} I would like to talk about it.`;
  }
  const think = thinks.find((t) => t.id === topicId);
  if (think) {
    const option = think.options.find((o) => o.id === optionId);
    if (option) {
      return `Hello Divine ERP Solutions, I was on your website. The question was: “${think.question}” My answer: ${option.label}. I would like to talk about it.`;
    }
  }
  return null;
}
