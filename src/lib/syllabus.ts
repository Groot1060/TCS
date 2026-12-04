export interface TopicSeed {
  slug: string;
  name: string;
  priority: "High" | "Medium" | "Low";
}

export interface SubjectSeed {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  defaultQuestions: number;
  defaultMinutes: number;
  topics: TopicSeed[];
}

export const SYLLABUS: SubjectSeed[] = [
  {
    slug: "numerical-ability",
    name: "Numerical Ability",
    shortName: "Numerical",
    description:
      "Core arithmetic, number foundations, percentage family, time-based math, algebra, geometry, and data interpretation.",
    defaultQuestions: 20,
    defaultMinutes: 25,
    topics: [
      { slug: "number-system", name: "Number System", priority: "High" },
      { slug: "percentages", name: "Percentages", priority: "High" },
      { slug: "profit-and-loss", name: "Profit and Loss", priority: "High" },
      { slug: "simple-interest", name: "Simple Interest", priority: "Medium" },
      { slug: "compound-interest", name: "Compound Interest", priority: "High" },
      { slug: "ratio-and-proportion", name: "Ratio and Proportion", priority: "High" },
      { slug: "averages", name: "Averages", priority: "High" },
      { slug: "mixtures-and-allegations", name: "Mixtures and Allegations", priority: "Medium" },
      { slug: "time-and-work", name: "Time and Work", priority: "High" },
      { slug: "pipes-and-cisterns", name: "Pipes and Cisterns", priority: "Medium" },
      { slug: "time-speed-and-distance", name: "Time, Speed and Distance", priority: "High" },
      { slug: "trains", name: "Trains", priority: "Medium" },
      { slug: "boats-and-streams", name: "Boats and Streams", priority: "Medium" },
      { slug: "ages", name: "Ages", priority: "Medium" },
      { slug: "hcf-and-lcm", name: "HCF and LCM", priority: "High" },
      { slug: "divisibility", name: "Divisibility", priority: "High" },
      { slug: "probability", name: "Probability", priority: "Medium" },
      { slug: "permutations-and-combinations", name: "Permutations and Combinations", priority: "Medium" },
      { slug: "geometry", name: "Geometry", priority: "Medium" },
      { slug: "algebra", name: "Algebra", priority: "Medium" },
      { slug: "data-interpretation", name: "Data Interpretation", priority: "High" },
    ],
  },
  {
    slug: "verbal-ability",
    name: "Verbal Ability",
    shortName: "Verbal",
    description:
      "Grammar mastery, sentence completion, reading comprehension, passage recall, vocabulary, and workplace communication.",
    defaultQuestions: 20,
    defaultMinutes: 26,
    topics: [
      { slug: "reading-comprehension", name: "Reading Comprehension", priority: "High" },
      { slug: "synonyms", name: "Synonyms", priority: "Medium" },
      { slug: "antonyms", name: "Antonyms", priority: "Medium" },
      { slug: "vocabulary", name: "Vocabulary", priority: "High" },
      { slug: "sentence-correction", name: "Sentence Correction", priority: "High" },
      { slug: "error-spotting", name: "Error Spotting", priority: "High" },
      { slug: "fill-in-the-blanks", name: "Fill in the Blanks", priority: "High" },
      { slug: "articles", name: "Articles", priority: "Medium" },
      { slug: "prepositions", name: "Prepositions", priority: "High" },
      { slug: "tenses", name: "Tenses", priority: "High" },
      { slug: "subject-verb-agreement", name: "Subject-Verb Agreement", priority: "High" },
      { slug: "active-and-passive-voice", name: "Active and Passive Voice", priority: "Medium" },
      { slug: "direct-and-indirect-speech", name: "Direct and Indirect Speech", priority: "Medium" },
      { slug: "para-jumbles", name: "Para Jumbles", priority: "Medium" },
      { slug: "sentence-completion", name: "Sentence Completion", priority: "High" },
      { slug: "paragraph-completion", name: "Paragraph Completion", priority: "Medium" },
      { slug: "grammar", name: "Grammar", priority: "High" },
      { slug: "word-usage", name: "Word Usage", priority: "Medium" },
    ],
  },
  {
    slug: "reasoning-ability",
    name: "Reasoning Ability",
    shortName: "Reasoning",
    description:
      "Pattern recognition, series, coding-decoding, blood relations, directions, seating arrangements, syllogisms, and logic.",
    defaultQuestions: 20,
    defaultMinutes: 25,
    topics: [
      { slug: "number-series", name: "Number Series", priority: "High" },
      { slug: "alphabet-series", name: "Alphabet Series", priority: "High" },
      { slug: "coding-decoding", name: "Coding-Decoding", priority: "High" },
      { slug: "blood-relations", name: "Blood Relations", priority: "High" },
      { slug: "direction-sense", name: "Direction Sense", priority: "High" },
      { slug: "seating-arrangements", name: "Seating Arrangements", priority: "High" },
      { slug: "puzzles", name: "Puzzles", priority: "Medium" },
      { slug: "syllogisms", name: "Syllogisms", priority: "High" },
      { slug: "analogy", name: "Analogy", priority: "Medium" },
      { slug: "classification", name: "Classification", priority: "Medium" },
      { slug: "data-sufficiency", name: "Data Sufficiency", priority: "High" },
      { slug: "statement-and-conclusion", name: "Statement and Conclusion", priority: "Medium" },
      { slug: "statement-and-assumption", name: "Statement and Assumption", priority: "Medium" },
      { slug: "logical-deductions", name: "Logical Deductions", priority: "Medium" },
      { slug: "ranking-and-ordering", name: "Ranking and Ordering", priority: "Medium" },
      { slug: "clocks", name: "Clocks", priority: "Medium" },
      { slug: "calendars", name: "Calendars", priority: "Medium" },
      { slug: "missing-numbers", name: "Missing Numbers", priority: "High" },
      { slug: "venn-diagrams", name: "Venn Diagrams", priority: "Medium" },
      { slug: "mathematical-reasoning", name: "Mathematical Reasoning", priority: "Medium" },
    ],
  },
  {
    slug: "advanced-quant-logical",
    name: "Advanced Quantitative and Logical Reasoning",
    shortName: "Advanced Quant & Logic",
    description:
      "Multi-step Digital & Prime level quantitative aptitude, combinatorics, complex arrangements, and data sufficiency.",
    defaultQuestions: 20,
    defaultMinutes: 25,
    topics: [
      { slug: "adv-probability", name: "Advanced Probability", priority: "High" },
      { slug: "adv-permutations-combinations", name: "Permutations and Combinations", priority: "High" },
      { slug: "adv-data-interpretation", name: "Advanced Data Interpretation", priority: "High" },
      { slug: "complex-algebra", name: "Complex Algebra", priority: "Medium" },
      { slug: "adv-geometry", name: "Geometry", priority: "High" },
      { slug: "number-theory", name: "Number Theory", priority: "High" },
      { slug: "adv-time-and-work", name: "Advanced Time and Work", priority: "Medium" },
      { slug: "adv-speed-and-distance", name: "Advanced Speed and Distance", priority: "High" },
      { slug: "logical-puzzles", name: "Logical Puzzles", priority: "High" },
      { slug: "complex-arrangements", name: "Complex Arrangements", priority: "High" },
      { slug: "adv-data-sufficiency", name: "Data Sufficiency", priority: "High" },
      { slug: "adv-mathematical-reasoning", name: "Advanced Mathematical Reasoning", priority: "Medium" },
    ],
  },
  {
    slug: "programming-and-coding",
    name: "Programming and Coding",
    shortName: "Programming",
    description:
      "Programming fundamentals, control flow, arrays, strings, sorting, searching, OOP, complexity analysis, and data structures.",
    defaultQuestions: 20,
    defaultMinutes: 30,
    topics: [
      { slug: "programming-fundamentals", name: "Programming Fundamentals", priority: "High" },
      { slug: "variables-and-data-types", name: "Variables and Data Types", priority: "High" },
      { slug: "operators", name: "Operators", priority: "Medium" },
      { slug: "conditional-statements", name: "Conditional Statements", priority: "High" },
      { slug: "loops", name: "Loops", priority: "High" },
      { slug: "functions", name: "Functions", priority: "Medium" },
      { slug: "recursion", name: "Recursion", priority: "High" },
      { slug: "arrays", name: "Arrays", priority: "High" },
      { slug: "strings", name: "Strings", priority: "High" },
      { slug: "two-dimensional-arrays", name: "Two-Dimensional Arrays", priority: "Medium" },
      { slug: "sorting-algorithms", name: "Sorting Algorithms", priority: "High" },
      { slug: "searching-algorithms", name: "Searching Algorithms", priority: "High" },
      { slug: "number-based-problems", name: "Number-Based Problems", priority: "High" },
      { slug: "pattern-programming", name: "Pattern Programming", priority: "Low" },
      { slug: "basic-math-programming", name: "Basic Mathematics in Programming", priority: "Medium" },
      { slug: "oop", name: "Object-Oriented Programming", priority: "High" },
      { slug: "time-complexity", name: "Time Complexity", priority: "High" },
      { slug: "space-complexity", name: "Space Complexity", priority: "Medium" },
      { slug: "basic-data-structures", name: "Basic Data Structures", priority: "High" },
      { slug: "problem-solving", name: "Problem Solving", priority: "High" },
    ],
  },
];
