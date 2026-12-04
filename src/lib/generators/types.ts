export type Difficulty = "Easy" | "Medium" | "Hard";
export type OptionLetter = "A" | "B" | "C" | "D";
export type SourceType =
  | "Original TCS NQT-Style"
  | "Public Previous-Year Pattern"
  | "Verified Official Sample";

export interface GeneratedQuestion {
  subjectSlug: string;
  topicSlug: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: OptionLetter;
  difficulty: Difficulty;
  source_type: SourceType;
  explanation: string;
  shortcut: string;
}

export function buildOptions(
  correctVal: string,
  distractors: string[],
  seedIndex: number
): {
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: OptionLetter;
} {
  const unique = Array.from(new Set([correctVal, ...distractors])).slice(0, 4);
  while (unique.length < 4) {
    unique.push(`${correctVal} (${unique.length})`);
  }
  // Deterministic rotation based on seedIndex so correct option is evenly distributed A/B/C/D
  const shift = seedIndex % 4;
  const arranged = [...unique];
  if (shift > 0) {
    const first = arranged[0];
    arranged[0] = arranged[shift];
    arranged[shift] = first;
  }
  const letters: OptionLetter[] = ["A", "B", "C", "D"];
  return {
    option_a: arranged[0],
    option_b: arranged[1],
    option_c: arranged[2],
    option_d: arranged[3],
    correct_option: letters[shift],
  };
}
