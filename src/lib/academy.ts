export const ACADEMY = {
  name: "MAJHI INSTITUTION OF HUMANITIES & LETTERS",
  shortName: "Majhi Institution",
  monogram: "MI",
  tagline: "A Sovereign House for Arts & Humanities",
  established: "Est. 2026",
  location: "Kotulpur, Kamrul, Hooghly, West Bengal",
  contactPhone: "9735890032",
  mentor: {
    name: "Asim Majhi",
    qualification: "M.A., Arts Group",
    scope: "Secondary & Higher Secondary",
  },
  session: "2026-27",
  hours: "Mon–Sat · 8:00 AM – 4:00 PM",
} as const;

export const CLASS_LEVELS = [
  "Class V",
  "Class VI",
  "Class VII",
  "Class VIII",
  "Class IX",
  "Class X",
  "Class XI",
  "Class XII",
] as const;

export const ARTS_TRACKS = [
  {
    name: "Bengali",
    summary: "Literature, composition, poetry and the living grammar of the language.",
  },
  {
    name: "History",
    summary: "From Bengal's medieval polities to the twentieth century, read as evidence.",
  },
  {
    name: "Geography",
    summary: "Physical, human and economic geography with field and map literacy.",
  },
  {
    name: "Political Science",
    summary: "Political theory, Indian polity, and the practice of governance.",
  },
  {
    name: "Philosophy",
    summary: "Logic, ethics, metaphysics and the discipline of rigorous argument.",
  },
  {
    name: "Humanities Elective",
    summary: "Interdisciplinary seminars for the Higher Secondary humanities track.",
  },
] as const;

export const PAYMENT_MODES = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Card",
] as const;

export const PAYMENT_STATUSES = ["Paid", "Partial", "Pending"] as const;

export const STUDENT_STATUSES = ["Active", "Inactive"] as const;
