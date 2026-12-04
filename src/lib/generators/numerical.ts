import { GeneratedQuestion, buildOptions, Difficulty } from "./types";

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

function nCr(n: number, r: number): number {
  if (r > n || r < 0) return 0;
  let res = 1;
  for (let i = 0; i < r; i++) {
    res = (res * (n - i)) / (i + 1);
  }
  return Math.round(res);
}

export function generateNumericalAndAdvQuantQuestions(): GeneratedQuestion[] {
  const qs: GeneratedQuestion[] = [];
  let idx = 0;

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

  // 1. Number System (15 questions)
  const bases = [2, 3, 7, 8, 9, 12, 13, 17, 18, 23, 27, 28, 32, 37, 43];
  const powers = [41, 53, 67, 79, 85, 94, 103, 117, 129, 142, 155, 163, 178, 191, 205];
  for (let i = 0; i < 15; i++) {
    const b = bases[i];
    const p = powers[i];
    const lastDigit = b % 10;
    const rem = p % 4 === 0 ? 4 : p % 4;
    const ans = Math.pow(lastDigit, rem) % 10;
    const d = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== ans).slice(0, 3);
    pushQ(
      "numerical-ability",
      "number-system",
      `What is the unit digit of ${b}^${p}?`,
      `${ans}`,
      d.map(String),
      i < 5 ? "Easy" : i < 10 ? "Medium" : "Hard",
      `The unit digit of ${b}^${p} depends on ${lastDigit}^${p}. Since the cyclicity of ${lastDigit} is at most 4, divide ${p} by 4 to get remainder ${p % 4 === 0 ? 4 : p % 4}. Thus ${lastDigit}^${rem} ends in ${ans}.`,
      `Divide power by 4; if remainder is 0, take power as 4.`
    );
  }

  // 2. Percentages (15 questions)
  const pctPairs = [
    [10, 20], [20, 10], [25, 20], [15, 10], [30, 20],
    [12, 25], [20, 20], [40, 25], [10, 30], [50, 20],
    [16, 25], [35, 20], [25, 10], [15, 20], [8, 25],
  ];
  pctPairs.forEach(([a, b], i) => {
    const net = a - b - (a * b) / 100;
    const ansStr = net >= 0 ? `${net}% increase` : `${Math.abs(net)}% decrease`;
    const candidates = [
      `${a - b}% ${a - b >= 0 ? "increase" : "decrease"}`,
      `${Math.abs(net) + 2}% ${net >= 0 ? "decrease" : "increase"}`,
      `${Math.abs(net) + 5}% decrease`,
      `No change`,
    ].filter((x) => x !== ansStr);
    pushQ(
      "numerical-ability",
      "percentages",
      `The price of a laptop is first increased by ${a}% and then decreased by ${b}%. What is the net percentage change in its price?`,
      ansStr,
      candidates.slice(0, 3),
      i < 5 ? "Easy" : i < 11 ? "Medium" : "Hard",
      `Using successive percentage formula: net = +${a} - ${b} + (${a} × -${b})/100 = ${net}%. Since the sign is ${net >= 0 ? "positive" : "negative"}, it is a ${ansStr}.`,
      `Successive change = x + y + (xy)/100.`
    );
  });

  // 3. Profit and Loss (15 questions)
  for (let i = 0; i < 15; i++) {
    const cp = 400 + i * 120;
    const profitPct = 10 + (i % 5) * 5;
    const sp = Math.round(cp * (1 + profitPct / 100));
    pushQ(
      "numerical-ability",
      "profit-and-loss",
      `A shopkeeper buys an article for ₹${cp} and sells it at a profit of ${profitPct}%. What is the selling price of the article?`,
      `₹${sp}`,
      [`₹${sp + 25}`, `₹${sp - 30}`, `₹${cp + profitPct}`],
      i < 6 ? "Easy" : "Medium",
      `SP = CP × (100 + Profit%) / 100 = ${cp} × ${100 + profitPct} / 100 = ₹${sp}.`,
      `Multiply CP by ${(1 + profitPct / 100).toFixed(2)} directly.`
    );
  }

  // 4. Simple Interest (12 questions)
  for (let i = 0; i < 12; i++) {
    const p = 2000 + i * 500;
    const r = 4 + (i % 6) * 2;
    const t = 2 + (i % 4);
    const si = (p * r * t) / 100;
    pushQ(
      "numerical-ability",
      "simple-interest",
      `Find the simple interest on ₹${p} at ${r}% per annum for ${t} years.`,
      `₹${si}`,
      [`₹${si + 120}`, `₹${si - 80}`, `₹${si + 240}`],
      i < 6 ? "Easy" : "Medium",
      `SI = (P × R × T) / 100 = (${p} × ${r} × ${t}) / 100 = ₹${si}.`,
      `Compute R × T = ${r * t}% of ${p}.`
    );
  }

  // 5. Compound Interest (12 questions)
  for (let i = 0; i < 12; i++) {
    const p = 1000 * (i + 2);
    const r = 10 + (i % 3) * 5;
    const ci = Math.round(p * Math.pow(1 + r / 100, 2) - p);
    pushQ(
      "numerical-ability",
      "compound-interest",
      `What is the compound interest on ₹${p} at ${r}% per annum for 2 years compounded annually?`,
      `₹${ci}`,
      [`₹${ci + 100}`, `₹${ci - 50}`, `₹${Math.round((p * r * 2) / 100)}`],
      i < 4 ? "Easy" : i < 9 ? "Medium" : "Hard",
      `Effective 2-year CI rate = ${r} + ${r} + (${r}×${r})/100 = ${2 * r + (r * r) / 100}%. Thus CI = ₹${ci}.`,
      `Use 2-year CI effective rate = 2R + R²/100.`
    );
  }

  // 6. Ratio and Proportion (12 questions)
  for (let i = 0; i < 12; i++) {
    const a = 2 + (i % 4);
    const b = 3 + (i % 5);
    const part = 150 + i * 40;
    const total = (a + b) * part;
    const shareA = a * part;
    pushQ(
      "numerical-ability",
      "ratio-and-proportion",
      `A sum of ₹${total} is divided between Aman and Bhavna in the ratio ${a}:${b}. What is Aman's share?`,
      `₹${shareA}`,
      [`₹${b * part}`, `₹${shareA + part}`, `₹${Math.max(100, shareA - 100)}`],
      i < 6 ? "Easy" : "Medium",
      `Total parts = ${a} + ${b} = ${a + b}. Each part = ${total} / ${a + b} = ₹${part}. Aman's share = ${a} × ${part} = ₹${shareA}.`,
      `Divide total by sum of ratio terms first.`
    );
  }

  // 7. Averages (12 questions)
  for (let i = 0; i < 12; i++) {
    const count = 5 + (i % 5);
    const oldAvg = 20 + i * 2;
    const newVal = oldAvg + count + 1;
    const newAvg = (count * oldAvg + newVal) / (count + 1);
    pushQ(
      "numerical-ability",
      "averages",
      `The average age of ${count} students in a batch is ${oldAvg} years. When a new student of age ${newVal} years joins, what is the new average age?`,
      `${newAvg} years`,
      [`${newAvg + 1} years`, `${newAvg - 0.5} years`, `${oldAvg + 2} years`],
      i < 6 ? "Easy" : "Medium",
      `Total sum = ${count} × ${oldAvg} + ${newVal} = ${count * oldAvg + newVal}. New average = ${count * oldAvg + newVal} / ${count + 1} = ${newAvg} years.`,
      `Extra age = ${newVal - oldAvg}, distributed equally among ${count + 1} people adds +1.`
    );
  }

  // 8. Mixtures and Allegations (12 questions)
  for (let i = 0; i < 12; i++) {
    const p1 = 20 + i * 2;
    const p2 = 40 + i * 2;
    const mean = (p1 + p2) / 2 + (i % 2 === 0 ? 2 : -2);
    const num1 = p2 - mean;
    const num2 = mean - p1;
    const g = gcd(num1, num2);
    const ans = `${num1 / g}:${num2 / g}`;
    pushQ(
      "numerical-ability",
      "mixtures-and-allegations",
      `In what ratio must rice at ₹${p1}/kg be mixed with rice at ₹${p2}/kg so that the mixture is worth ₹${mean}/kg?`,
      ans,
      [`${num2 / g}:${num1 / g}`, `${num1 / g + 1}:${num2 / g}`, `1:2`],
      i < 5 ? "Easy" : "Medium",
      `By rule of alligation: (Cheaper) : (Dearer) = (${p2} - ${mean}) : (${mean} - ${p1}) = ${num1}:${num2} = ${ans}.`,
      `Alligation cross: (Dearer - Mean) : (Mean - Cheaper).`
    );
  }

  // 9. Time and Work (12 questions)
  const workPairs = [
    [10, 15], [12, 24], [15, 30], [20, 30], [12, 18], [18, 36],
    [10, 40], [16, 48], [24, 36], [30, 60], [15, 20], [21, 42],
  ];
  workPairs.forEach(([a, b], i) => {
    const ans = (a * b) / (a + b);
    const ansStr = Number.isInteger(ans) ? `${ans} days` : `${ans.toFixed(1)} days`;
    pushQ(
      "numerical-ability",
      "time-and-work",
      `A can complete a piece of work in ${a} days and B can complete the same work in ${b} days. In how many days will they complete it together?`,
      ansStr,
      [`${(a + b) / 2} days`, `${ans + 2} days`, `${Math.max(2, Math.floor(ans) - 1)} days`],
      i < 6 ? "Easy" : "Medium",
      `Combined rate = 1/${a} + 1/${b} = (${a + b})/${a * b}. Days = (${a} × ${b}) / (${a} + ${b}) = ${ansStr}.`,
      `Together time = (A × B) / (A + B).`
    );
  });

  // 10. Pipes and Cisterns (10 questions)
  for (let i = 0; i < 10; i++) {
    const a = 6 + i * 2;
    const b = a * 2;
    const netTime = (a * b) / (b - a);
    pushQ(
      "numerical-ability",
      "pipes-and-cisterns",
      `Pipe A can fill a tank in ${a} hours while Pipe B can empty the full tank in ${b} hours. If both are opened together, in how many hours will the tank be full?`,
      `${netTime} hours`,
      [`${netTime + 4} hours`, `${a + b} hours`, `${Math.max(2, netTime - 3)} hours`],
      i < 5 ? "Easy" : "Medium",
      `Net fill per hour = 1/${a} - 1/${b} = 1/${netTime}. Hence, the tank fills in ${netTime} hours.`,
      `With an outlet pipe: Time = (A × B) / (B - A).`
    );
  }

  // 11. Time, Speed and Distance (12 questions)
  for (let i = 0; i < 12; i++) {
    const speedKmh = 36 + i * 9;
    const speedMs = (speedKmh * 5) / 18;
    const timeSec = 10 + i * 2;
    const dist = speedMs * timeSec;
    pushQ(
      "numerical-ability",
      "time-speed-and-distance",
      `A car travels at a uniform speed of ${speedKmh} km/h. How many meters does it cover in ${timeSec} seconds?`,
      `${dist} m`,
      [`${dist + 50} m`, `${dist - 25} m`, `${speedKmh * timeSec} m`],
      i < 6 ? "Easy" : "Medium",
      `Convert speed to m/s: ${speedKmh} × 5/18 = ${speedMs} m/s. Distance = ${speedMs} × ${timeSec} = ${dist} m.`,
      `km/h × 5/18 = m/s.`
    );
  }

  // 12. Trains (10 questions)
  for (let i = 0; i < 10; i++) {
    const len = 150 + i * 30;
    const speedKmh = 54 + (i % 4) * 18;
    const speedMs = (speedKmh * 5) / 18;
    const time = Math.round(len / speedMs);
    const exactLen = speedMs * time;
    pushQ(
      "numerical-ability",
      "trains",
      `A train ${exactLen} meters long is running at ${speedKmh} km/h. How long will it take to cross an electric pole?`,
      `${time} seconds`,
      [`${time + 3} seconds`, `${time + 6} seconds`, `${Math.max(2, time - 2)} seconds`],
      i < 5 ? "Easy" : "Medium",
      `Speed = ${speedKmh} × 5/18 = ${speedMs} m/s. Time = Length / Speed = ${exactLen} / ${speedMs} = ${time} seconds.`,
      `Crossing a pole = covering the train's own length.`
    );
  }

  // 13. Boats and Streams (10 questions)
  for (let i = 0; i < 10; i++) {
    const boat = 12 + i * 2;
    const stream = 2 + (i % 4);
    const up = boat - stream;
    pushQ(
      "numerical-ability",
      "boats-and-streams",
      `A boat's speed in still water is ${boat} km/h and the speed of the stream is ${stream} km/h. How long will it take to row ${up * (i + 2)} km upstream?`,
      `${i + 2} hours`,
      [`${i + 4} hours`, `${i + 1} hours`, `${i + 5} hours`],
      i < 5 ? "Easy" : "Medium",
      `Upstream speed = ${boat} - ${stream} = ${up} km/h. Time = ${up * (i + 2)} / ${up} = ${i + 2} hours.`,
      `Upstream = B - S; Downstream = B + S.`
    );
  }

  // 14. Ages (10 questions)
  for (let i = 0; i < 10; i++) {
    const k = 4 + i;
    const son = 2 * k;
    const father = 5 * k;
    pushQ(
      "numerical-ability",
      "ages",
      `The present ages of a father and his son are in the ratio 5:2. If the sum of their present ages is ${father + son} years, what is the son's present age?`,
      `${son} years`,
      [`${son + 4} years`, `${father} years`, `${Math.max(4, son - 3)} years`],
      i < 5 ? "Easy" : "Medium",
      `5x + 2x = ${father + son} => 7x = ${father + son} => x = ${k}. Son's age = 2 × ${k} = ${son} years.`,
      `Divide sum by 7 and multiply by 2.`
    );
  }

  // 15. HCF and LCM (10 questions)
  for (let i = 0; i < 10; i++) {
    const a = 12 + i * 6;
    const b = 18 + i * 6;
    const h = gcd(a, b);
    const l = lcm(a, b);
    pushQ(
      "numerical-ability",
      "hcf-and-lcm",
      `If the HCF of ${a} and ${b} is ${h}, what is their LCM?`,
      `${l}`,
      [`${l + h}`, `${l * 2}`, `${Math.max(12, l - a)}`],
      i < 5 ? "Easy" : "Medium",
      `LCM × HCF = a × b => LCM = (${a} × ${b}) / ${h} = ${l}.`,
      `LCM = (Product of numbers) / HCF.`
    );
  }

  // 16. Divisibility (10 questions)
  for (let i = 0; i < 10; i++) {
    const d1 = 2 + (i % 5);
    const d2 = 1 + ((i * 3) % 7);
    const sumFixed = d1 + d2 + 5 + 3;
    const needed = (9 - (sumFixed % 9)) % 9;
    pushQ(
      "numerical-ability",
      "divisibility",
      `If the 5-digit number ${d1}5${d2}3X is divisible by 9, what is the smallest non-negative digit X?`,
      `${needed}`,
      [`${(needed + 2) % 10}`, `${(needed + 4) % 10}`, `${(needed + 5) % 10}`],
      i < 5 ? "Easy" : "Medium",
      `Sum of known digits = ${d1} + 5 + ${d2} + 3 = ${sumFixed}. For divisibility by 9, ${sumFixed} + X must be a multiple of 9, so X = ${needed}.`,
      `A number is divisible by 9 iff the sum of its digits is divisible by 9.`
    );
  }

  // 17. Probability (10 questions)
  for (let i = 0; i < 10; i++) {
    const red = 3 + (i % 4);
    const blue = 4 + (i % 3);
    const total = red + blue;
    const g = gcd(red, total);
    const ans = `${red / g}/${total / g}`;
    pushQ(
      "numerical-ability",
      "probability",
      `A bag contains ${red} red balls and ${blue} blue balls. If one ball is drawn at random, what is the probability that it is red?`,
      ans,
      [`${blue / gcd(blue, total)}/${total / gcd(blue, total)}`, `1/${total}`, `1/2`].filter((x) => x !== ans),
      i < 5 ? "Easy" : "Medium",
      `Total balls = ${red} + ${blue} = ${total}. P(Red) = ${red}/${total} = ${ans}.`,
      `Favorable outcomes / Total outcomes.`
    );
  }

  // 18. Permutations and Combinations (10 questions)
  for (let i = 0; i < 10; i++) {
    const n = 5 + (i % 5);
    const r = 2 + (i % 2);
    const ans = nCr(n, r);
    pushQ(
      "numerical-ability",
      "permutations-and-combinations",
      `In how many ways can a committee of ${r} members be selected from ${n} candidates?`,
      `${ans}`,
      [`${ans * 2}`, `${ans + n}`, `${Math.max(1, ans - r)}`],
      i < 5 ? "Easy" : "Medium",
      `Number of combinations = C(${n}, ${r}) = ${ans}.`,
      `Use nCr = n! / (r!(n-r)!).`
    );
  }

  // 19. Geometry (10 questions)
  for (let i = 0; i < 10; i++) {
    const l = 10 + i * 3;
    const w = 6 + i * 2;
    const area = l * w;
    const perim = 2 * (l + w);
    pushQ(
      "numerical-ability",
      "geometry",
      `A rectangle has length ${l} cm and breadth ${w} cm. What is its area and perimeter respectively?`,
      `${area} cm², ${perim} cm`,
      [`${perim} cm², ${area} cm`, `${area + 10} cm², ${perim + 4} cm`, `${area * 2} cm², ${perim} cm`],
      i < 5 ? "Easy" : "Medium",
      `Area = ${l} × ${w} = ${area} cm². Perimeter = 2(${l} + ${w}) = ${perim} cm.`,
      `Area = l × b; Perimeter = 2(l + b).`
    );
  }

  // 20. Algebra (10 questions)
  for (let i = 0; i < 10; i++) {
    const xPlusInv = 3 + i;
    const ans = xPlusInv * xPlusInv - 2;
    pushQ(
      "numerical-ability",
      "algebra",
      `If x + (1/x) = ${xPlusInv}, find the value of x² + (1/x²).`,
      `${ans}`,
      [`${ans + 2}`, `${ans + 4}`, `${xPlusInv * 2}`],
      i < 4 ? "Easy" : "Medium",
      `Squaring both sides: x² + 2 + 1/x² = ${xPlusInv}² = ${xPlusInv * xPlusInv}. Thus x² + 1/x² = ${ans}.`,
      `If x + 1/x = k, then x² + 1/x² = k² - 2.`
    );
  }

  // 21. Data Interpretation (10 questions)
  for (let i = 0; i < 10; i++) {
    const q1 = 120 + i * 20;
    const q2 = 150 + i * 20;
    const q3 = 180 + i * 20;
    const q4 = 150 + i * 20;
    const total = q1 + q2 + q3 + q4;
    const pct = Math.round((q3 / total) * 1000) / 10;
    pushQ(
      "numerical-ability",
      "data-interpretation",
      `Quarterly sales (in units) of a store are Q1: ${q1}, Q2: ${q2}, Q3: ${q3}, Q4: ${q4}. Approximately what percentage of total annual sales occurred in Q3?`,
      `${pct}%`,
      [`${(pct + 5).toFixed(1)}%`, `${(pct - 4).toFixed(1)}%`, `25%`],
      i < 5 ? "Easy" : "Medium",
      `Total = ${total}. Q3 share = (${q3} / ${total}) × 100 = ${pct}%.`,
      `Part / Whole × 100.`
    );
  }

  // --- ADVANCED QUANTITATIVE AND LOGICAL REASONING (Section 4) ---
  // 22. Advanced Probability (12 questions)
  for (let i = 0; i < 12; i++) {
    const totalCoins = 3 + (i % 3);
    const totalOutcomes = Math.pow(2, totalCoins);
    const fav = totalOutcomes - 1;
    pushQ(
      "advanced-quant-logical",
      "adv-probability",
      `${totalCoins} fair coins are tossed simultaneously. What is the probability of getting at least one head?`,
      `${fav}/${totalOutcomes}`,
      [`1/${totalOutcomes}`, `${fav - 1}/${totalOutcomes}`, `1/2`],
      i < 4 ? "Medium" : "Hard",
      `P(at least 1 head) = 1 - P(all tails) = 1 - 1/${totalOutcomes} = ${fav}/${totalOutcomes}.`,
      `Use complement rule: P(at least 1) = 1 - P(none).`
    );
  }

  // 23. Advanced P&C (12 questions)
  const words = ["APPLE", "BANANA", "ORANGE", "LEADER", "SUCCESS", "ARRANGE", "ENGINE", "SERIES", "DEGREE", "NUMBER", "CODING", "SYSTEM"];
  words.forEach((w, i) => {
    const freq: Record<string, number> = {};
    for (const ch of w) freq[ch] = (freq[ch] || 0) + 1;
    const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
    let denom = 1;
    for (const c of Object.values(freq)) denom *= fact(c);
    const ans = fact(w.length) / denom;
    pushQ(
      "advanced-quant-logical",
      "adv-permutations-combinations",
      `In how many distinct ways can all the letters of the word "${w}" be arranged?`,
      `${ans}`,
      [`${ans * 2}`, `${fact(w.length)}`, `${Math.max(12, Math.floor(ans / 2))}`].filter((x) => x !== `${ans}`),
      i < 5 ? "Medium" : "Hard",
      `Total letters = ${w.length}. Divide ${w.length}! by factorials of repeated letters (${denom}) to get ${ans}.`,
      `Arrangements = n! / (p! q! ...).`
    );
  });

  // 24. Number Theory (12 questions)
  for (let i = 0; i < 12; i++) {
    const a = 2 + (i % 3);
    const b = 3 + (i % 2);
    const num = Math.pow(2, a) * Math.pow(3, b);
    const factors = (a + 1) * (b + 1);
    pushQ(
      "advanced-quant-logical",
      "number-theory",
      `How many positive factors (divisors) does the number ${num} have?`,
      `${factors}`,
      [`${factors + 2}`, `${factors - 1}`, `${a * b}`],
      i < 4 ? "Medium" : "Hard",
      `Prime factorization: ${num} = 2^${a} × 3^${b}. Total factors = (${a}+1)(${b}+1) = ${factors}.`,
      `If N = p^a × q^b, factors = (a+1)(b+1).`
    );
  }

  // 25. Complex Algebra (10 questions)
  for (let i = 0; i < 10; i++) {
    const r1 = 2 + i;
    const r2 = 3 + i;
    const bSum = r1 + r2;
    const cProd = r1 * r2;
    const sumSquares = r1 * r1 + r2 * r2;
    pushQ(
      "advanced-quant-logical",
      "complex-algebra",
      `If α and β are the roots of x² - ${bSum}x + ${cProd} = 0, what is the value of α² + β²?`,
      `${sumSquares}`,
      [`${bSum * bSum}`, `${sumSquares + cProd}`, `${sumSquares - 2}`],
      i < 4 ? "Medium" : "Hard",
      `α + β = ${bSum}, αβ = ${cProd}. Thus α² + β² = (α + β)² - 2αβ = ${bSum}² - 2(${cProd}) = ${sumSquares}.`,
      `α² + β² = (α + β)² - 2αβ.`
    );
  }

  // 26. Advanced Time and Work (10 questions)
  for (let i = 0; i < 10; i++) {
    const men1 = 10 + i * 2;
    const days1 = 12 + i;
    const men2 = men1 / 2;
    const days2 = (men1 * days1) / men2;
    pushQ(
      "advanced-quant-logical",
      "adv-time-and-work",
      `If ${men1} engineers can build a module in ${days1} days working 8 hours a day, how many days will ${men2} engineers take to build the same module working 8 hours a day?`,
      `${days2} days`,
      [`${days1} days`, `${days2 - 4} days`, `${days2 + 6} days`],
      i < 5 ? "Medium" : "Hard",
      `Using M1 × D1 × H1 = M2 × D2 × H2: ${men1} × ${days1} = ${men2} × D2 => D2 = ${days2} days.`,
      `M1 D1 H1 / W1 = M2 D2 H2 / W2.`
    );
  }

  // 27. Advanced Speed and Distance (10 questions)
  for (let i = 0; i < 10; i++) {
    const s1 = 40 + i * 5;
    const s2 = 60 + i * 5;
    const avg = Math.round(((2 * s1 * s2) / (s1 + s2)) * 100) / 100;
    pushQ(
      "advanced-quant-logical",
      "adv-speed-and-distance",
      `A person travels from City A to City B at ${s1} km/h and returns from B to A at ${s2} km/h. What is the average speed for the entire round trip?`,
      `${avg} km/h`,
      [`${(s1 + s2) / 2} km/h`, `${avg + 3} km/h`, `${Math.max(20, avg - 4)} km/h`],
      i < 5 ? "Medium" : "Hard",
      `For equal distances, Average Speed = 2xy / (x + y) = (2 × ${s1} × ${s2}) / (${s1} + ${s2}) = ${avg} km/h.`,
      `Harmonic mean of speeds: 2xy/(x+y).`
    );
  }

  // 28. Advanced Geometry (10 questions)
  for (let i = 0; i < 10; i++) {
    const r = 7 * (i + 1);
    const vol = Math.round((22 / 7) * r * r * 10);
    pushQ(
      "advanced-quant-logical",
      "adv-geometry",
      `Find the volume of a right circular cylinder of radius ${r} cm and height 10 cm (take π = 22/7).`,
      `${vol} cm³`,
      [`${vol + 700} cm³`, `${Math.round(vol / 2)} cm³`, `${vol - 440} cm³`],
      i < 5 ? "Medium" : "Hard",
      `Volume = πr²h = (22/7) × ${r} × ${r} × 10 = ${vol} cm³.`,
      `Cylinder volume = πr²h.`
    );
  }

  // 29. Advanced Data Interpretation (10 questions)
  for (let i = 0; i < 10; i++) {
    const rev2024 = 200 + i * 50;
    const rev2025 = rev2024 + 50 + i * 10;
    const growth = Math.round(((rev2025 - rev2024) / rev2024) * 1000) / 10;
    pushQ(
      "advanced-quant-logical",
      "adv-data-interpretation",
      `A firm's revenue rose from ₹${rev2024} Cr in 2024 to ₹${rev2025} Cr in 2025. What is the year-on-year percentage growth?`,
      `${growth}%`,
      [`${(growth + 5).toFixed(1)}%`, `${Math.max(1, growth - 4).toFixed(1)}%`, `50%`].filter((x) => x !== `${growth}%`),
      i < 5 ? "Medium" : "Hard",
      `Growth % = ((${rev2025} - ${rev2024}) / ${rev2024}) × 100 = ${growth}%.`,
      `% Growth = (Difference / Base Value) × 100.`
    );
  }

  return qs;
}
