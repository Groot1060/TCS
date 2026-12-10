import { GeneratedQuestion, buildOptions, Difficulty } from "./types";

export function generateReasoningQuestions(): GeneratedQuestion[] {
  const qs: GeneratedQuestion[] = [];
  let idx = 2000;

  const pushQ = (
    subjectSlug: string,
    topicSlug: string,
    question_text: string,
    correct: string,
    distractors: string[],
    difficulty: Difficulty,
    explanation: string,
    shortcut: string
  ) => {
    const opts = buildOptions(correct, distractors, idx++);
    qs.push({
      subjectSlug,
      topicSlug,
      question_text,
      ...opts,
      difficulty,
      source_type: "Original TCS NQT-Style",
      explanation,
      shortcut,
    });
  };

  // 1. Number Series (20 unique)
  for (let i = 0; i < 20; i++) {
    const start = 3 + i * 2;
    const d1 = 4 + (i % 5);
    const seq = [start, start + d1, start + 3 * d1, start + 6 * d1, start + 10 * d1];
    const next = start + 15 * d1;
    pushQ(
      "reasoning-ability",
      "number-series",
      `Find the next number in the series: ${seq.join(", ")}, ?`,
      `${next}`,
      [`${next + d1}`, `${next - d1}`, `${next + 2}`],
      i < 8 ? "Easy" : "Medium",
      `Differences are +${d1}, +${2 * d1}, +${3 * d1}, +${4 * d1}. Next difference is +${5 * d1}, giving ${seq[4]} + ${5 * d1} = ${next}.`,
      `Check first and second differences.`
    );
  }

  // 2. Alphabet Series (15 unique)
  for (let i = 0; i < 15; i++) {
    const step = 2 + (i % 4);
    const startCode = 65 + (i % 6);
    const letters = [0, 1, 2, 3].map((k) => String.fromCharCode(startCode + k * step));
    const nextChar = String.fromCharCode(startCode + 4 * step);
    const d1 = String.fromCharCode(startCode + 4 * step + 1);
    const d2 = String.fromCharCode(startCode + 4 * step - 1);
    const d3 = String.fromCharCode(startCode + 4 * step + 2);
    pushQ(
      "reasoning-ability",
      "alphabet-series",
      `Find the next letter in the series: ${letters.join(", ")}, ?`,
      nextChar,
      [d1, d2, d3],
      i < 7 ? "Easy" : "Medium",
      `Each letter advances by +${step} positions in the alphabet. Advancing ${letters[3]} by ${step} gives ${nextChar}.`,
      `Convert letters to positions (A=1..Z=26) using EJOTY.`
    );
  }

  // 3. Coding-Decoding (15 unique)
  const codeWords = ["SYSTEM", "CODING", "MATRIX", "BINARY", "PYTHON", "SERVER", "MODULE", "OUTPUT", "SYNTAX", "BRANCH", "FILTER", "RENDER", "SCRIPT", "MEMORY", "THREAD"];
  codeWords.forEach((w, i) => {
    const shift = (i % 3) + 1;
    const encoded = w
      .split("")
      .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65))
      .join("");
    const wrong1 = w
      .split("")
      .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift + 1) % 26) + 65))
      .join("");
    const wrong2 = encoded.slice(0, -1) + "Z";
    const wrong3 = w.split("").reverse().join("");
    pushQ(
      "reasoning-ability",
      "coding-decoding",
      `If in a certain code language, each letter is shifted forward by ${shift} position(s), how is "${w}" coded?`,
      encoded,
      [wrong1, wrong2, wrong3].filter((x) => x !== encoded),
      i < 6 ? "Easy" : "Medium",
      `Shift each letter of ${w} forward by +${shift}: ${w[0]} -> ${encoded[0]}, etc., yielding ${encoded}.`,
      `Check first and last letter shifts first to eliminate options quickly.`
    );
  });

  // 4. Direction Sense (15 unique)
  for (let i = 0; i < 15; i++) {
    const a = 3 * (i + 1);
    const b = 4 * (i + 1);
    const hyp = 5 * (i + 1);
    pushQ(
      "reasoning-ability",
      "direction-sense",
      `Ravi walks ${a} km North, then turns right and walks ${b} km. How far is he from his starting point?`,
      `${hyp} km`,
      [`${a + b} km`, `${hyp + 2} km`, `${Math.abs(b - a)} km`],
      i < 7 ? "Easy" : "Medium",
      `North and East are perpendicular. Shortest distance = √(${a}² + ${b}²) = √(${a * a + b * b}) = ${hyp} km.`,
      `Recognize 3-4-5 Pythagorean triplets.`
    );
  }

  // 5. Clocks (12 unique)
  const clockTimes: [number, number][] = [
    [3, 0], [4, 20], [5, 10], [6, 30], [7, 20], [8, 40],
    [9, 15], [10, 10], [2, 30], [1, 20], [11, 10], [12, 30],
  ];
  clockTimes.forEach(([h, m], i) => {
    const raw = Math.abs(30 * h - 5.5 * m);
    const angle = Math.min(raw, 360 - raw);
    pushQ(
      "reasoning-ability",
      "clocks",
      `What is the smaller angle between the hour hand and the minute hand of a clock at ${h}:${m.toString().padStart(2, "0")}?`,
      `${angle}°`,
      [`${angle + 15}°`, `${Math.abs(angle - 10)}°`, `${360 - angle}°`].filter((x) => x !== `${angle}°`),
      i < 5 ? "Easy" : "Medium",
      `Angle = |30H - 5.5M| = |30(${h}) - 5.5(${m})| = ${raw}°. Smaller angle = ${angle}°.`,
      `Use θ = |30H - 5.5M| and take min(θ, 360 - θ).`
    );
  });

  // 6. Calendars (12 unique)
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  for (let i = 0; i < 12; i++) {
    const startIdx = i % 7;
    const offset = 15 + i * 3;
    const endIdx = (startIdx + offset) % 7;
    pushQ(
      "reasoning-ability",
      "calendars",
      `If today is ${days[startIdx]}, what day of the week will it be after ${offset} days?`,
      days[endIdx],
      [days[(endIdx + 1) % 7], days[(endIdx + 2) % 7], days[(endIdx + 6) % 7]],
      i < 6 ? "Easy" : "Medium",
      `Odd days = ${offset} mod 7 = ${offset % 7}. Counting ${offset % 7} days forward from ${days[startIdx]} gives ${days[endIdx]}.`,
      `Divide days by 7 and add only the remainder.`
    );
  }

  // 7. Ranking and Ordering (12 unique)
  for (let i = 0; i < 12; i++) {
    const fromTop = 8 + i;
    const fromBottom = 14 + i;
    const total = fromTop + fromBottom - 1;
    pushQ(
      "reasoning-ability",
      "ranking-and-ordering",
      `In a row of students, Priya is ${fromTop}th from the left and ${fromBottom}th from the right. How many students are there in the row?`,
      `${total}`,
      [`${total + 1}`, `${total - 1}`, `${total + 2}`],
      i < 6 ? "Easy" : "Medium",
      `Total = Left rank + Right rank - 1 = ${fromTop} + ${fromBottom} - 1 = ${total}.`,
      `Total = L + R - 1.`
    );
  }

  // 8. Missing Numbers (12 unique)
  for (let i = 0; i < 12; i++) {
    const n = 2 + i;
    const ans = n * n + n;
    pushQ(
      "reasoning-ability",
      "missing-numbers",
      `Find the missing number in the pattern: (2 → 6), (3 → 12), (4 → 20), (${n} → ?)`,
      `${ans}`,
      [`${n * n}`, `${ans + 2}`, `${ans - 2}`],
      i < 5 ? "Easy" : "Medium",
      `Pattern is n² + n: 2²+2=6, 3²+3=12, 4²+4=20. For n=${n}: ${n}² + ${n} = ${ans}.`,
      `Look for n² ± n or n×(n+1).`
    );
  }

  // 9. Mathematical Reasoning (12 unique)
  for (let i = 0; i < 12; i++) {
    const a = 8 + i;
    const b = 4 + (i % 5);
    const c = 2;
    const ans = a * b + c / c;
    pushQ(
      "reasoning-ability",
      "mathematical-reasoning",
      `If '+' means '×', '-' means '÷', '×' means '+', and '÷' means '-', what is the value of: ${a} + ${b} × ${c} - ${c}?`,
      `${ans}`,
      [`${ans + 4}`, `${a + b * c - c}`, `${ans - 2}`],
      i < 6 ? "Easy" : "Medium",
      `Substituting symbols: ${a} × ${b} + ${c} ÷ ${c}. By BODMAS: ${a * b} + 1 = ${ans}.`,
      `Replace operators first, then strictly apply BODMAS.`
    );
  }

  // 10. Distinct Logical Reasoning & Advanced Reasoning Questions (30+ unique, zero [Case N]!)
  const logicQuestions: [string, string, string, string, string[], Difficulty, string, string][] = [
    ["reasoning-ability", "blood-relations", "Pointing to a photograph, Amit said, 'He is the son of the only daughter of my father.' How is Amit related to the boy in the photograph?", "Maternal Uncle", ["Brother", "Father", "Cousin"], "Medium", "Only daughter of Amit's father is Amit's sister. Her son is Amit's nephew, so Amit is his maternal uncle.", "Break the statement from 'my' backwards."],
    ["reasoning-ability", "blood-relations", "A is the brother of B. C is the mother of A. D is the father of C. How is B related to D?", "Grandchild", ["Son", "Daughter", "Nephew"], "Medium", "C is B's mother and D is C's father, so B is D's grandchild (gender of B is unspecified).", "Watch out for unspecified gender!"],
    ["reasoning-ability", "blood-relations", "If 'P + Q' means P is the father of Q, 'P - Q' means P is the sister of Q, and 'P * Q' means P is the mother of Q, what does 'A + B - C' mean?", "A is the father of C", ["A is the uncle of C", "A is the brother of C", "A is the grandfather of C"], "Hard", "A is father of B, and B is sister of C, so A is also the father of C.", "Draw a quick family tree."],
    ["reasoning-ability", "syllogisms", "Statements: All laptops are devices. Some devices are tablets. Conclusions: I. Some laptops are tablets. II. All tablets are devices.", "Neither conclusion I nor II follows", ["Only I follows", "Only II follows", "Both I and II follow"], "Medium", "No direct link is guaranteed between laptops and tablets, and 'some devices are tablets' does not imply 'all tablets are devices'.", "Draw minimal Venn diagrams without assuming overlaps."],
    ["reasoning-ability", "syllogisms", "Statements: All servers are nodes. All nodes are machines. Conclusions: I. All servers are machines. II. Some machines are servers.", "Both I and II follow", ["Only I follows", "Only II follows", "Neither follows"], "Easy", "Servers ⊂ Nodes ⊂ Machines, so all servers are machines and hence some machines are servers.", "If All A are B and All B are C, then All A are C and Some C are A."],
    ["reasoning-ability", "syllogisms", "Statements: No bug is a feature. Some features are urgent. Conclusions: I. Some urgent things are not bugs. II. All urgent things are features.", "Only conclusion I follows", ["Only II follows", "Both I and II follow", "Neither follows"], "Hard", "The urgent things that are features cannot be bugs, so I follows; II is not guaranteed.", "Check 'Some + No' -> 'Some not'."],
    ["reasoning-ability", "seating-arrangements", "Five friends A, B, C, D, E sit in a row facing North. A sits to the immediate left of B. C sits at the extreme right. D sits between A and E. Who sits in the middle?", "A", ["B", "D", "E"], "Medium", "Order from left to right: E, D, A, B, C. A is 3rd (middle).", "Fix extreme ends first (C at right)."],
    ["reasoning-ability", "seating-arrangements", "Six colleagues P, Q, R, S, T, U sit in a circle facing the center. P is opposite S. Q is to the immediate left of P. R is to the immediate right of S. Who sits opposite Q?", "R", ["T", "U", "P"], "Hard", "Moving clockwise: P, T/U, R, S, T/U, Q. Since Q is 1 step CCW from P and R is 1 step CCW from S (who is opposite P), R is opposite Q.", "Use symmetry across opposite pairs."],
    ["reasoning-ability", "puzzles", "Four boxes P, Q, R, S have different weights. P is heavier than Q but lighter than R. S is lighter than Q. Which box is the heaviest?", "R", ["P", "Q", "S"], "Easy", "Order: R > P > Q > S. Thus R is heaviest.", "Write inequalities as a chain."],
    ["reasoning-ability", "puzzles", "Five tasks T1–T5 must be run sequentially. T3 runs before T1. T5 runs immediately after T2. T4 is last. T1 is before T2. Which task runs first?", "T3", ["T1", "T2", "T5"], "Medium", "Order: T3 -> T1 -> T2 -> T5 -> T4. T3 runs first.", "Chain pairwise constraints."],
    ["reasoning-ability", "analogy", "Compiler : Code :: Editor : ?", "Text", ["Hardware", "Network", "Battery"], "Easy", "A compiler processes code; an editor processes text.", "Identify the tool-to-object relationship."],
    ["reasoning-ability", "analogy", "Thermometer : Temperature :: Barometer : ?", "Atmospheric Pressure", ["Humidity", "Wind Speed", "Rainfall"], "Easy", "A thermometer measures temperature; a barometer measures atmospheric pressure.", "Match measuring instrument to quantity."],
    ["reasoning-ability", "classification", "Find the odd one out: Python, Java, C++, Linux", "Linux", ["Python", "Java", "C++"], "Easy", "Python, Java, and C++ are programming languages; Linux is an operating system.", "Group three items by a shared category."],
    ["reasoning-ability", "classification", "Find the odd one out: 121, 144, 169, 195", "195", ["121", "144", "169"], "Easy", "121 (11²), 144 (12²), and 169 (13²) are perfect squares; 195 is not.", "Check squares/cubes/primes."],
    ["reasoning-ability", "data-sufficiency", "Question: What is the age of Rohan? Statement I: Rohan is 5 years older than Aman. Statement II: Aman is 20 years old.", "Both statements I and II together are sufficient", ["Statement I alone is sufficient", "Statement II alone is sufficient", "Neither statement is sufficient"], "Easy", "Statement II gives Aman = 20, Statement I gives Rohan = 20 + 5 = 25.", "Check each statement independently before combining."],
    ["reasoning-ability", "data-sufficiency", "Question: Who is tallest among A, B, C? Statement I: A is taller than B. Statement II: C is shorter than B.", "Both statements I and II together are sufficient", ["Statement I alone is sufficient", "Statement II alone is sufficient", "Neither is sufficient"], "Easy", "Combining I (A > B) and II (B > C) gives A > B > C, so A is tallest.", "Combine inequalities."],
    ["reasoning-ability", "statement-and-conclusion", "Statement: Regular automated testing catches 80% of regression bugs before release. Conclusion: Automated testing improves software reliability.", "Conclusion follows", ["Conclusion does not follow", "Only partially true", "Cannot be determined"], "Easy", "Catching 80% of regression bugs before release directly supports improved reliability.", "Stick strictly to the given statement."],
    ["reasoning-ability", "statement-and-assumption", "Statement: 'Use stairs to stay healthy' — a notice in an office building. Assumption: People reading the notice can understand its health benefit.", "Assumption is implicit", ["Assumption is not implicit", "Contradicts statement", "Irrelevant"], "Medium", "Notices are placed assuming readers can comprehend and act on them.", "Ask: would the statement make sense without this assumption?"],
    ["reasoning-ability", "logical-deductions", "If all engineers know logic, and Priya is an engineer, which of the following must be true?", "Priya knows logic", ["All who know logic are engineers", "Priya only knows logic", "Some engineers do not know logic"], "Easy", "Universal affirmative ('All A are B') plus 'X is A' implies 'X is B'.", "Apply Modus Ponens."],
    ["reasoning-ability", "logical-deductions", "Statement: 'If the server crashes, the alert fires.' Which statement is logically equivalent?", "If the alert did not fire, the server did not crash.", ["If the alert fires, the server crashed.", "If the server does not crash, the alert does not fire.", "The alert fires only when there is no crash."], "Hard", "Contrapositive of (P -> Q) is (~Q -> ~P).", "If P then Q <=> If not Q then not P."],
    ["reasoning-ability", "venn-diagrams", "In a class of 60 students, 35 like Java, 30 like Python, and 10 like both. How many like neither?", "5", ["10", "15", "0"], "Medium", "n(J ∪ P) = 35 + 30 - 10 = 55. Neither = 60 - 55 = 5.", "Total = A + B - Both + Neither."],
    ["reasoning-ability", "venn-diagrams", "In a survey of 100 developers, 70 use Git and 50 use Docker. Every developer uses at least one of the two. How many use both?", "20", ["30", "10", "50"], "Easy", "Both = 70 + 50 - 100 = 20.", "Both = A + B - Total (when Neither = 0)."],
    ["advanced-quant-logical", "logical-puzzles", "Eight people A–H sit around a circular table facing the center. A is opposite E, and B is second to the right of A. Who is second to the left of E if B sits between C and D?", "Cannot be uniquely determined without C/D positions", ["C", "D", "F"], "Hard", "While A is opposite E, B's neighbors C and D don't determine who is 2nd to E's left without additional constraints.", "In DS/logic puzzles, verify uniqueness before committing."],
    ["advanced-quant-logical", "logical-puzzles", "A cube of side 4 cm is painted red on all 6 faces and cut into 64 unit cubes of side 1 cm. How many unit cubes have exactly 2 faces painted?", "24", ["8", "12", "16"], "Medium", "For an n×n×n cube (n=4), 2-face painted cubes = 12(n - 2) = 12(4 - 2) = 24.", "2 faces = 12(n - 2)."],
    ["advanced-quant-logical", "logical-puzzles", "A cube of side 5 cm is painted blue on all faces and cut into 125 unit cubes. How many unit cubes have NO face painted?", "27", ["64", "8", "36"], "Medium", "0-face painted cubes = (n - 2)³ = (5 - 2)³ = 27.", "0 faces = (n - 2)³."],
    ["advanced-quant-logical", "complex-arrangements", "Six candidates P, Q, R, S, T, U have interviews on Monday to Saturday. P is before Q, R is on Wednesday, and T is immediately after R. On which day is T's interview?", "Thursday", ["Tuesday", "Friday", "Monday"], "Medium", "R is Wednesday, and T is immediately after R, so T is on Thursday.", "Anchor fixed days immediately."],
    ["advanced-quant-logical", "complex-arrangements", "Seven floors 1–7 house A–G. C lives on floor 4. A lives immediately above C. G lives on the top floor. Which floor does A live on?", "5", ["3", "6", "2"], "Easy", "C = 4, and A is immediately above C, so A = 5.", "Place fixed anchors first."],
    ["advanced-quant-logical", "adv-data-sufficiency", "Is x > 0? Statement I: x² = 16. Statement II: x³ = 64.", "Statement II alone is sufficient, while Statement I alone is not", ["Statement I alone is sufficient", "Both together are required", "Neither is sufficient"], "Hard", "From I, x = ±4 (not unique). From II, x = 4 > 0 (unique).", "Even powers hide signs; odd powers preserve signs."],
    ["advanced-quant-logical", "adv-data-sufficiency", "What is the value of integer n? Statement I: n is a prime number between 10 and 15. Statement II: n is an odd number.", "Neither statement I nor II together is sufficient", ["Statement I alone is sufficient", "Statement II alone is sufficient", "Both together are sufficient"], "Hard", "Primes between 10 and 15 are 11 and 13; both are odd, so n cannot be uniquely determined.", "Check if multiple values satisfy both statements."],
    ["advanced-quant-logical", "adv-mathematical-reasoning", "In a tournament of 8 teams where every team plays every other team once, how many total matches are played?", "28", ["56", "16", "64"], "Medium", "Number of matches = C(8, 2) = (8 × 7) / 2 = 28.", "Round-robin matches = n(n-1)/2."],
    ["advanced-quant-logical", "adv-mathematical-reasoning", "In how many ways can 5 distinct keys be arranged on a circular key ring?", "12", ["24", "120", "60"], "Hard", "For a key ring (where flipping is identical), circular permutations = (n - 1)! / 2 = 24 / 2 = 12.", "Necklace/keyring = (n-1)!/2."],
  ];

  logicQuestions.forEach(([subj, topic, q, a, d, diff, exp, sc]) => {
    pushQ(subj, topic, q, a, d, diff, exp, sc);
  });

  return qs;
}
