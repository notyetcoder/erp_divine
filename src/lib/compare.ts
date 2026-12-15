/**
 * "See the difference": four everyday questions, answered the way a business runs on diaries and
 * sheets today, and then in one system. The sample numbers match the dashboard sample on the
 * home page, and are labelled as illustrative wherever they are shown.
 */

export type PlaceKind = "diary" | "sheet" | "chat" | "call";

export type Question = {
  id: string;
  chip: string;
  question: string;
  /** Where the answer lives today. */
  places: { kind: PlaceKind; label: string }[];
  /** What someone then has to do by hand. */
  chore: string;
  /** The same answer in one system. */
  answer: { title: string; rows: { left: string; right: string; flag?: boolean }[]; footnote: string };
};

export const questions: Question[] = [
  {
    id: "owed",
    chip: "Who owes us money?",
    question: "Who owes us money today?",
    places: [
      { kind: "diary", label: "The credit diary" },
      { kind: "sheet", label: "Invoices_final_v3.xlsx" },
      { kind: "call", label: "A call to the accountant" },
    ],
    chore: "Someone adds it up by hand and hopes the three agree.",
    answer: {
      title: "Receivable, by customer",
      rows: [
        { left: "Sample customer A", right: "₹1.6 L · 12 days late", flag: true },
        { left: "Sample customer B", right: "₹1.4 L · due Friday" },
        { left: "Sample customer C", right: "₹1.2 L · due next week" },
      ],
      footnote: "Total ₹4.2 L. Built from the invoices and payments themselves.",
    },
  },
  {
    id: "stock",
    chip: "How much stock do we have?",
    question: "How much stock do we have?",
    places: [
      { kind: "sheet", label: "Stock_sheet.xlsx, last updated last week" },
      { kind: "call", label: "Asking the store person" },
      { kind: "chat", label: "The shop-floor WhatsApp group" },
    ],
    chore: "The answer is whatever someone last remembered to write down.",
    answer: {
      title: "Stock balance",
      rows: [
        { left: "Cotton fabric", right: "120 m · reorder at 200", flag: true },
        { left: "Zipper 6 inch", right: "1,150 · healthy" },
        { left: "Poly bags", right: "800 · reorder at 1,500", flag: true },
      ],
      footnote: "Balances move when goods are received and issued, and low items are flagged.",
    },
  },
  {
    id: "dispatch",
    chip: "What is ready to dispatch?",
    question: "What is ready to dispatch?",
    places: [
      { kind: "diary", label: "The order register" },
      { kind: "diary", label: "The production notebook" },
      { kind: "chat", label: "A message to the supervisor" },
    ],
    chore: "You piece it together from three places before you can promise a date.",
    answer: {
      title: "Orders and where they are",
      rows: [
        { left: "SO-0041", right: "Ready to dispatch" },
        { left: "SO-0042", right: "In production · 85% done" },
        { left: "SO-0040", right: "Submitted · waiting to start", flag: true },
      ],
      footnote: "Every order carries its own status, so the answer is already on the screen.",
    },
  },
  {
    id: "made",
    chip: "What did we make this week?",
    question: "What did we make this week?",
    places: [
      { kind: "sheet", label: "Daily production slips" },
      { kind: "diary", label: "Operator notes" },
      { kind: "sheet", label: "The month-end tally sheet" },
    ],
    chore: "It is counted at month end, when it is too late to act on.",
    answer: {
      title: "Work orders in progress",
      rows: [
        { left: "Style A, stitching", right: "60% complete" },
        { left: "Style B, finishing", right: "85% complete" },
        { left: "Style C, cutting", right: "30% complete", flag: true },
      ],
      footnote: "Progress is recorded as the work happens, not at the end of the month.",
    },
  },
];

export const AUTO_FLIP_MS = 3400;
