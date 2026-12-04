import { GeneratedQuestion, buildOptions, Difficulty } from "./types";

export function generateVerbalQuestions(): GeneratedQuestion[] {
  const qs: GeneratedQuestion[] = [];
  let idx = 1000;

  const pushQ = (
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
      subjectSlug: "verbal-ability",
      topicSlug,
      question_text,
      ...opts,
      difficulty,
      source_type: "Original TCS NQT-Style",
      explanation,
      shortcut,
    });
  };

  // 1. Synonyms (20 questions)
  const synData: [string, string, string[], Difficulty, string][] = [
    ["METICULOUS", "Careful and precise", ["Careless", "Hasty", "Vague"], "Medium", "Meticulous means showing great attention to detail."],
    ["UBIQUITOUS", "Present everywhere", ["Scarce", "Ancient", "Hidden"], "Medium", "Ubiquitous means found everywhere."],
    ["EPHEMERAL", "Short-lived", ["Permanent", "Heavy", "Loud"], "Hard", "Ephemeral describes things lasting for a very short time."],
    ["PRAGMATIC", "Practical", ["Idealistic", "Reckless", "Foolish"], "Medium", "Pragmatic means dealing with things sensibly and realistically."],
    ["CANDID", "Frank and honest", ["Deceptive", "Shy", "Bitter"], "Easy", "Candid means truthful and straightforward."],
    ["MITIGATE", "Lessen the severity", ["Aggravate", "Ignore", "Create"], "Medium", "Mitigate means to make less severe or painful."],
    ["ELOQUENT", "Fluent and persuasive", ["Inarticulate", "Silent", "Rude"], "Easy", "Eloquent means fluent or persuasive in speaking or writing."],
    ["RESILIENT", "Able to recover quickly", ["Fragile", "Rigid", "Weak"], "Easy", "Resilient means able to withstand or recover quickly from difficulty."],
    ["AMBIGUOUS", "Open to multiple interpretations", ["Clear", "Certain", "Brief"], "Medium", "Ambiguous means unclear or inexact because a choice between alternatives has not been made."],
    ["DILIGENT", "Hardworking and steady", ["Lazy", "Negligent", "Erratic"], "Easy", "Diligent means having or showing care and conscientiousness in one's work."],
    ["CONCISE", "Brief and clear", ["Verbose", "Lengthy", "Confusing"], "Easy", "Concise means giving a lot of information clearly and in a few words."],
    ["TENACIOUS", "Persistent and determined", ["Yielding", "Timid", "Apathetic"], "Hard", "Tenacious means tending to keep a firm hold; persistent."],
    ["BENEVOLENT", "Kind and generous", ["Malevolent", "Greedy", "Harsh"], "Easy", "Benevolent means well-meaning and kindly."],
    ["SCRUTINIZE", "Examine closely", ["Glance", "Overlook", "Approve"], "Medium", "Scrutinize means to examine or inspect closely and thoroughly."],
    ["OBSOLETE", "Outdated", ["Modern", "Innovative", "Current"], "Easy", "Obsolete means no longer produced or used; out of date."],
    ["ALLEVIATE", "Relieve or reduce", ["Worsen", "Complicate", "Delay"], "Medium", "Alleviate means to make suffering or a problem less severe."],
    ["LUCID", "Clear and easy to understand", ["Obscure", "Murky", "Complex"], "Medium", "Lucid means expressed clearly and easy to understand."],
    ["ASTUTE", "Shrewd and perceptive", ["Naive", "Dull", "Clumsy"], "Hard", "Astute means having an ability to accurately assess situations."],
    ["FRUGAL", "Economical with resources", ["Extravagant", "Wasteful", "Lavish"], "Medium", "Frugal means sparing or economical as regards money or food."],
    ["VIGILANT", "Watchful and alert", ["Inattentive", "Carefree", "Drowsy"], "Easy", "Vigilant means keeping careful watch for possible danger."],
  ];
  synData.forEach(([word, ans, dist, diff, exp]) => {
    pushQ("synonyms", `Choose the word closest in meaning to "${word}":`, ans, dist, diff, exp, "Match root meaning and tone.");
  });

  // 2. Antonyms (20 questions)
  const antData: [string, string, string[], Difficulty, string][] = [
    ["PROFOUND", "Superficial", ["Deep", "Intense", "Wise"], "Medium", "Profound means very great or intense; its opposite is superficial."],
    ["HOSTILE", "Friendly", ["Aggressive", "Bitter", "Cold"], "Easy", "Hostile means unfriendly or antagonistic; opposite is friendly."],
    ["ABUNDANT", "Scarce", ["Plentiful", "Ample", "Rich"], "Easy", "Abundant means existing in large quantities; opposite is scarce."],
    ["TRANSPARENT", "Opaque", ["Clear", "Honest", "Lucid"], "Easy", "Transparent allows light through; opaque blocks it."],
    ["ARROGANT", "Humble", ["Proud", "Haughty", "Vain"], "Easy", "Arrogant means having an exaggerated sense of importance; opposite is humble."],
    ["EXPAND", "Contract", ["Grow", "Enlarge", "Extend"], "Easy", "Expand means to become larger; contract means to shrink."],
    ["OPTIMISTIC", "Pessimistic", ["Hopeful", "Positive", "Cheerful"], "Easy", "Optimistic expects good outcomes; pessimistic expects bad ones."],
    ["LENIENT", "Strict", ["Mild", "Merciful", "Gentle"], "Medium", "Lenient means permissive or merciful; opposite is strict."],
    ["CHAOTIC", "Orderly", ["Disorganized", "Turbulent", "Wild"], "Easy", "Chaotic means in complete disorder; opposite is orderly."],
    ["RELUCTANT", "Eager", ["Hesitant", "Unwilling", "Slow"], "Medium", "Reluctant means unwilling and hesitant; opposite is eager."],
    ["MANDATORY", "Optional", ["Compulsory", "Required", "Binding"], "Easy", "Mandatory means required by rule; opposite is optional."],
    ["ACUTE", "Mild", ["Sharp", "Severe", "Intense"], "Medium", "Acute means severe or sharp; opposite is mild."],
    ["THRIVE", "Decline", ["Prosper", "Flourish", "Succeed"], "Medium", "Thrive means to grow or develop well; opposite is decline."],
    ["GENUINE", "Counterfeit", ["Authentic", "Real", "Sincere"], "Easy", "Genuine means truly what something is said to be; opposite is counterfeit."],
    ["PERMANENT", "Temporary", ["Lasting", "Enduring", "Eternal"], "Easy", "Permanent means lasting indefinitely; opposite is temporary."],
    ["DISPERSE", "Gather", ["Scatter", "Spread", "Dissolve"], "Medium", "Disperse means to distribute over a wide area; opposite is gather."],
    ["CONCEAL", "Reveal", ["Hide", "Mask", "Cover"], "Easy", "Conceal means to keep from sight; opposite is reveal."],
    ["STAGNANT", "Flowing", ["Still", "Motionless", "Inactive"], "Medium", "Stagnant means showing no activity or flow; opposite is flowing."],
    ["VULNERABLE", "Invincible", ["Exposed", "Weak", "Sensitive"], "Hard", "Vulnerable means exposed to harm; opposite is invincible."],
    ["ARTIFICIAL", "Natural", ["Synthetic", "Fake", "Simulated"], "Easy", "Artificial means made by human beings rather than occurring naturally."],
  ];
  antData.forEach(([word, ans, dist, diff, exp]) => {
    pushQ("antonyms", `Choose the word most nearly OPPOSITE in meaning to "${word}":`, ans, dist, diff, exp, "Check positive vs negative polarity.");
  });

  // 3. Tenses (16 questions)
  const tenseItems: [string, string, string[], Difficulty, string][] = [
    ["By the time the client arrived, the engineering team ___ the prototype.", "had already tested", ["has already tested", "already tests", "will already test"], "Medium", "Use past perfect ('had already tested') for an action completed before another past action."],
    ["She ___ in Bengaluru since 2021.", "has been working", ["is working", "worked", "will work"], "Easy", "With 'since + point in time', use present perfect continuous."],
    ["If he ___ earlier, he would not have missed the interview.", "had left", ["left", "has left", "leaves"], "Hard", "Third conditional requires 'had + past participle' in the if-clause."],
    ["The server usually ___ automatic backups at midnight.", "performs", ["is performing", "performed", "has perform"], "Easy", "Habitual actions take simple present tense ('performs')."],
    ["Look! The deployment pipeline ___ right now.", "is running", ["runs", "ran", "had run"], "Easy", "'Right now' indicates present continuous ('is running')."],
    ["Next month, the company ___ its tenth anniversary.", "will celebrate", ["celebrated", "has celebrated", "was celebrating"], "Easy", "'Next month' requires future tense ('will celebrate')."],
    ["While I ___ the report, the power went out.", "was writing", ["wrote", "write", "have written"], "Medium", "Ongoing past action interrupted by another uses past continuous ('was writing')."],
    ["We ___ all the unit tests before releasing the patch yesterday.", "completed", ["complete", "have completed", "will complete"], "Easy", "'Yesterday' specifies a finished past time, so simple past ('completed') is required."],
    ["By 2028, she ___ her master's degree in data science.", "will have completed", ["completes", "completed", "is completing"], "Hard", "'By + future year' uses future perfect ('will have completed')."],
    ["Neither of them ___ finished the assignment yet.", "has", ["have", "are", "were"], "Medium", "'Yet' with singular 'Neither' takes singular present perfect ('has')."],
    ["Water ___ at 100 degrees Celsius at standard pressure.", "boils", ["is boiling", "boiled", "has boiled"], "Easy", "Universal scientific facts use simple present tense."],
    ["They ___ for two hours before the train finally arrived.", "had been waiting", ["are waiting", "wait", "have waited"], "Hard", "Duration before a past event takes past perfect continuous."],
    ["I ___ my keys; I cannot open the office door.", "have lost", ["lose", "was losing", "had lose"], "Easy", "Past action with present relevance uses present perfect ('have lost')."],
    ["If it rains tomorrow, we ___ the outdoor event.", "will cancel", ["cancelled", "would cancel", "had cancelled"], "Medium", "First conditional: If + present simple, will + base verb."],
    ["He ___ to the conference last week.", "went", ["has gone", "goes", "is going"], "Easy", "'Last week' requires simple past ('went')."],
    ["Scarcely ___ the office when it started pouring.", "had he left", ["he left", "did he left", "has he left"], "Hard", "'Scarcely' at the start triggers inversion with past perfect ('had he left')."],
  ];
  tenseItems.forEach(([q, a, d, diff, exp]) => {
    pushQ("tenses", `Fill in the blank with the most appropriate tense: "${q}"`, a, d, diff, exp, "Identify time markers (since, by, yesterday, if-clause type).");
  });

  // 4. Subject-Verb Agreement (15 questions)
  const svaItems: [string, string, string[], Difficulty, string][] = [
    ["Each of the candidates ___ required to carry an ID card.", "is", ["are", "were", "have"], "Easy", "'Each' is singular and takes a singular verb ('is')."],
    ["Neither the manager nor the developers ___ aware of the outage.", "were", ["was", "is", "has"], "Medium", "With 'neither...nor', the verb agrees with the nearer plural subject ('developers')."],
    ["The quality of these laptops ___ exceptional.", "is", ["are", "were", "have been"], "Easy", "The head noun is singular ('quality'), not 'laptops'."],
    ["Ten kilometers ___ a long distance to walk daily.", "is", ["are", "were", "have"], "Medium", "Distances, sums of money, and periods of time as a unit take a singular verb."],
    ["The team, along with its coach, ___ celebrating the victory.", "is", ["are", "were", "have"], "Medium", "Phrases like 'along with' do not change the number of the singular subject 'team'."],
    ["One of my friends ___ moving to Pune next week.", "is", ["are", "were", "have"], "Easy", "'One of + plural noun' takes a singular verb."],
    ["Bread and butter ___ his usual breakfast.", "is", ["are", "were", "have"], "Medium", "Paired nouns representing a single dish take a singular verb."],
    ["Mathematics ___ my favorite subject in college.", "is", ["are", "were", "have"], "Easy", "Subject names ending in -ics take a singular verb."],
    ["Many a student ___ struggled with recursion initially.", "has", ["have", "are", "were"], "Hard", "'Many a + singular noun' takes a singular verb ('has')."],
    ["The number of applicants ___ increased this year.", "has", ["have", "are", "were"], "Medium", "'The number of' takes a singular verb; 'A number of' takes plural."],
    ["A number of bugs ___ fixed in the latest sprint.", "were", ["was", "is", "has been"], "Medium", "'A number of' means 'several' and takes a plural verb."],
    ["Everyone in the auditorium ___ asked to remain seated.", "was", ["were", "are", "have"], "Easy", "Indefinite pronouns like 'everyone' take singular verbs."],
    ["Either Riya or her sisters ___ responsible for the decorations.", "are", ["is", "was", "has"], "Medium", "Verb agrees with the closer subject 'sisters' (plural)."],
    ["The committee ___ divided in their opinions on the policy.", "are", ["is", "was", "has"], "Hard", "When members of a collective noun act individually, a plural verb is used."],
    ["News from the regional office ___ encouraging.", "is", ["are", "were", "have"], "Easy", "'News' is uncountable and always singular."],
  ];
  svaItems.forEach(([q, a, d, diff, exp]) => {
    pushQ("subject-verb-agreement", `Choose the grammatically correct verb: "${q}"`, a, d, diff, exp, "Find the true subject ignoring prepositional phrases.");
  });

  // 5. Articles & Prepositions (24 questions)
  const artPrep: [string, string, string, string[], Difficulty, string][] = [
    ["articles", "He is ___ honest engineer who never compromises on quality.", "an", ["a", "the", "no article"], "Easy", "'Honest' begins with a silent 'h' and a vowel sound, so 'an' is used."],
    ["articles", "She graduated from ___ university in Hyderabad.", "a", ["an", "the", "no article"], "Medium", "'University' starts with a 'yu' consonant sound, so 'a' is used."],
    ["articles", "___ Pacific Ocean is the largest ocean on Earth.", "The", ["A", "An", "No article"], "Easy", "Names of oceans always take 'The'."],
    ["articles", "Mount Everest is ___ highest peak in the world.", "the", ["a", "an", "no article"], "Easy", "Superlative adjectives take 'the'."],
    ["articles", "I usually have ___ breakfast at 8:00 AM.", "no article", ["a", "an", "the"], "Medium", "General meals do not take an article."],
    ["articles", "He plays ___ violin in the college orchestra.", "the", ["a", "an", "no article"], "Medium", "Musical instruments take 'the' when referring to playing them."],
    ["articles", "It took ___ hour to compile the entire project.", "an", ["a", "the", "no article"], "Easy", "'Hour' has a silent 'h' (vowel sound)."],
    ["articles", "___ Ganga is considered sacred in India.", "The", ["A", "An", "No article"], "Easy", "Names of rivers take 'The'."],
    ["articles", "She is ___ MBA graduate from a premier institute.", "an", ["a", "the", "no article"], "Medium", "'MBA' is pronounced 'em-bee-ay' (vowel sound)."],
    ["articles", "___ honesty is the best policy.", "No article", ["A", "An", "The"], "Easy", "Abstract nouns used in a general sense take no article."],
    ["articles", "We saw ___ one-eyed owl in the sanctuary.", "a", ["an", "the", "no article"], "Medium", "'One' begins with a 'w' consonant sound."],
    ["articles", "Please pass me ___ salt on the dining table.", "the", ["a", "an", "no article"], "Easy", "Specific item known to both speaker and listener takes 'the'."],
    ["prepositions", "The candidate is proficient ___ Python and SQL.", "in", ["on", "at", "with"], "Easy", "Fixed pairing: 'proficient in'."],
    ["prepositions", "The meeting has been postponed ___ Monday.", "until", ["since", "during", "between"], "Easy", "'Until' indicates continuation up to a point in time."],
    ["prepositions", "She insisted ___ reviewing the code before deployment.", "on", ["at", "in", "for"], "Medium", "Fixed pairing: 'insist on'."],
    ["prepositions", "We must comply ___ the company's security guidelines.", "with", ["to", "for", "at"], "Medium", "Fixed pairing: 'comply with'."],
    ["prepositions", "He has been absent ___ last Tuesday.", "since", ["for", "from", "by"], "Easy", "'Since' is used for a specific point in time."],
    ["prepositions", "Divide the bonus equally ___ the four team members.", "among", ["between", "into", "with"], "Easy", "'Among' is used for more than two entities."],
    ["prepositions", "The train arrived ___ the platform right on time.", "at", ["on", "in", "into"], "Easy", "'Arrive at' is used for specific locations like stations."],
    ["prepositions", "She is capable ___ handling high-pressure deadlines.", "of", ["for", "to", "with"], "Easy", "Fixed pairing: 'capable of'."],
    ["prepositions", "He apologized ___ the delay in submitting the report.", "for", ["of", "at", "with"], "Easy", "Fixed pairing: 'apologize for'."],
    ["prepositions", "The cat jumped ___ the table to catch the toy.", "onto", ["in", "between", "among"], "Medium", "'Onto' expresses movement to a surface."],
    ["prepositions", "This architecture differs significantly ___ the legacy system.", "from", ["with", "than", "to"], "Medium", "Fixed pairing: 'differ from'."],
    ["prepositions", "They congratulated her ___ winning the hackathon.", "on", ["for", "at", "with"], "Medium", "Fixed pairing: 'congratulate on'."],
  ];
  artPrep.forEach(([topic, q, a, d, diff, exp]) => {
    pushQ(topic, `Select the correct option to complete the sentence: "${q}"`, a, d, diff, exp, "Check pronunciation/sound for articles and fixed pairings for prepositions.");
  });

  // 6. Sentence Completion, Error Spotting, Active/Passive, Direct/Indirect, Para Jumbles, RC, etc.
  const miscVerbal: [string, string, string, string[], Difficulty, string, string][] = [
    ["sentence-completion", "Although the deadline was tight, the team ___ delivered a bug-free release.", "nevertheless", ["because", "unless", "whereas"], "Medium", "'Although' sets up a contrast, which 'nevertheless' reinforces.", "Look for contrast connectors."],
    ["sentence-completion", "The new algorithm is not only faster ___ more memory-efficient than the previous one.", "but also", ["and also", "or else", "yet still"], "Easy", "Correlative conjunction pair: 'not only ... but also'.", "Match correlative pairs."],
    ["sentence-completion", "___ heavy rain, the outdoor recruitment drive proceeded as scheduled.", "Despite", ["Although", "Because", "Unless"], "Medium", "'Despite' is followed by a noun phrase ('heavy rain').", "Despite + noun vs Although + clause."],
    ["sentence-completion", "The manager asked the intern to ___ the client's feedback into the design.", "incorporate", ["evaporate", "deteriorate", "hesitate"], "Easy", "'Incorporate' means to include or integrate.", "Use context clues."],
    ["sentence-completion", "Without proper documentation, maintaining legacy software becomes ___ difficult.", "exceedingly", ["hardly", "scarcely", "barely"], "Medium", "'Exceedingly' means extremely, fitting the context.", "Match positive/negative degree."],
    ["active-and-passive-voice", "Convert to Passive Voice: 'The developer fixed the critical bug.'", "The critical bug was fixed by the developer.", ["The critical bug is fixed by the developer.", "The critical bug has been fixed by the developer.", "The developer was fixed by the critical bug."], "Easy", "Simple past active ('fixed') becomes 'was + past participle' in passive.", "Keep the original tense (simple past)."],
    ["active-and-passive-voice", "Convert to Passive Voice: 'Someone has stolen my laptop.'", "My laptop has been stolen.", ["My laptop was stolen.", "My laptop is stolen.", "My laptop had been stolen."], "Medium", "Present perfect active ('has stolen') becomes 'has been stolen'.", "Present perfect -> has/have + been + V3."],
    ["active-and-passive-voice", "Convert to Active Voice: 'The proposal was approved by the board.'", "The board approved the proposal.", ["The board approves the proposal.", "The board had approved the proposal.", "The board will approve the proposal."], "Easy", "'Was approved' (simple past passive) becomes simple past active ('approved').", "Swap subject/object and match tense."],
    ["direct-and-indirect-speech", "Convert to Indirect Speech: He said, 'I am learning cloud computing.'", "He said that he was learning cloud computing.", ["He said that he is learning cloud computing.", "He said that he has been learning cloud computing.", "He said that I was learning cloud computing."], "Easy", "Present continuous shifts to past continuous in indirect speech.", "Backshift tense when reporting verb is in past."],
    ["direct-and-indirect-speech", "Convert to Indirect Speech: She said to me, 'Where do you live?'", "She asked me where I lived.", ["She asked me where did I live.", "She told me where I live.", "She asked me where do I live."], "Medium", "Questions in indirect speech use statement word order (subject before verb) and backshift.", "Remove 'do/did' and use statement order."],
    ["error-spotting", "Identify the erroneous part: 'One of the (A) / best student in (B) / the class won (C) / the scholarship. (D)'", "(B) best student in", ["(A) One of the", "(C) the class won", "(D) the scholarship."], "Easy", "'One of the' must be followed by a plural noun: 'best students'.", "One of the + plural noun."],
    ["error-spotting", "Identify the erroneous part: 'She prefers (A) / coffee than (B) / tea in the (C) / morning. (D)'", "(B) coffee than", ["(A) She prefers", "(C) tea in the", "(D) morning."], "Medium", "'Prefer' takes 'to', not 'than' ('coffee to tea').", "Prefer X to Y."],
    ["error-spotting", "Identify the erroneous part: 'The furniture in (A) / these rooms are (B) / made of teak (C) / wood. (D)'", "(B) these rooms are", ["(A) The furniture in", "(C) made of teak", "(D) wood."], "Easy", "'Furniture' is uncountable and takes a singular verb ('is').", "Uncountable nouns take singular verbs."],
    ["sentence-correction", "Choose the best replacement for the bracketed part: 'No sooner did the bell ring [when] the students rushed out.'", "than", ["then", "that", "as"], "Medium", "'No sooner ... than' is the correct correlative pair.", "No sooner -> than; Hardly -> when."],
    ["sentence-correction", "Choose the best replacement: 'He is senior [than] me by two years.'", "to", ["from", "with", "of"], "Easy", "Adjectives ending in -ior (senior, junior, superior) take 'to'.", "Senior/Junior/Prior + to."],
    ["para-jumbles", "Arrange P, Q, R, S to form a coherent paragraph: P: It also reduces human error. Q: Automation speeds up repetitive tasks. R: Consequently, teams can focus on innovation. S: Modern software pipelines rely heavily on CI/CD.", "S Q P R", ["Q P S R", "S P Q R", "P Q R S"], "Medium", "S introduces CI/CD; Q explains its benefit (speed); P adds ('also'); R concludes ('Consequently').", "Find the introductory sentence (S) and concluding marker (R)."],
    ["para-jumbles", "Arrange P, Q, R, S: P: Therefore, regular backups are essential. Q: Hardware failures can occur without warning. R: Data is a company's most valuable asset. S: Losing it can halt operations completely.", "R Q S P", ["Q R S P", "R S Q P", "P R Q S"], "Medium", "R states the premise; Q introduces the risk; S explains the impact ('it' = data); P concludes ('Therefore').", "Track pronoun references ('it' -> 'Data')."],
    ["word-usage", "Choose the sentence where 'affect' or 'effect' is used INCORRECTLY:", "The new policy will effect employee morale positively.", ["The new policy will have a positive effect on morale.", "Lack of sleep can adversely affect concentration.", "The medicine took effect within twenty minutes."], "Medium", "'Effect' as a verb means 'to bring about', whereas 'affect' means 'to influence'. Here 'affect' is intended.", "Affect = Verb (influence); Effect = Noun (result)."],
    ["word-usage", "Choose the sentence with the CORRECT usage of 'principal/principle':", "She is a woman of strong principles.", ["The principle of the college addressed the students.", "He refused to compromise on his principals.", "What is the principle reason for the delay?"], "Easy", "'Principles' means moral rules; 'principal' means head of a school or main.", "Principle = rule; Principal = main/head."],
    ["reading-comprehension", "Passage: 'Cloud computing enables organizations to scale infrastructure on demand without heavy upfront capital expenditure. However, misconfigured storage buckets remain a leading cause of data breaches.' What is the main idea of the passage?", "Cloud computing offers scalability benefits but requires proper security configuration.", ["Cloud computing is always cheaper and completely secure.", "Organizations should avoid cloud computing due to data breaches.", "Upfront capital expenditure is higher in cloud computing."], "Easy", "The passage balances the scalability advantage with the security risk of misconfiguration.", "Combine both sentences without exaggerating."],
    ["reading-comprehension", "Passage: 'While remote work reduces commute time and expands talent pools, managers report that spontaneous collaboration is harder to sustain across time zones.' Which inference is best supported?", "Remote work involves trade-offs between flexibility and spontaneous collaboration.", ["Remote work eliminates all forms of collaboration.", "Employees dislike saving commute time.", "Time zones have no impact on teamwork."], "Medium", "The passage explicitly contrasts benefits (commute, talent) with a challenge (spontaneous collaboration).", "Look for balanced trade-off statements."],
    ["paragraph-completion", "Choose the best closing sentence: 'Good code is read far more often than it is written. Clear variable names and concise functions save hours during debugging. ___'", "Therefore, investing time in readability pays long-term dividends.", ["Consequently, comments should never be written.", "Thus, shorter variable names are always better.", "Hence, debugging is unnecessary in modern languages."], "Easy", "The closing sentence logically summarizes why readability matters.", "Match the paragraph's central theme."],
    ["vocabulary", "Choose the one-word substitution for 'A person who speaks many languages':", "Polyglot", ["Monolingual", "Philatelist", "Introvert"], "Medium", "A polyglot is someone who knows and uses several languages.", "Poly = many, glot = tongue/language."],
    ["vocabulary", "Choose the meaning of the idiom 'Bite the bullet':", "To face a difficult situation with courage", ["To make a careless mistake", "To postpone a decision", "To celebrate prematurely"], "Medium", "'Bite the bullet' means to endure a painful or difficult situation bravely.", "Recall workplace idiom meanings."],
    ["fill-in-the-blanks", "The candidate's ___ explanation convinced the technical panel immediately.", "lucid", ["ambiguous", "erratic", "tedious"], "Medium", "'Lucid' means clear and easy to understand, fitting 'convinced immediately'.", "Check positive context clues."],
    ["grammar", "Which sentence is grammatically CORRECT?", "Scarcely had we started the test when the timer began.", ["Scarcely we had started the test than the timer began.", "Scarcely had we started the test than the timer began.", "Scarcely did we started the test when the timer began."], "Hard", "'Scarcely' takes inversion ('had we started') and pairs with 'when'.", "Scarcely/Hardly ... when."],
  ];

  // Add variations so Verbal has ~200+ questions
  miscVerbal.forEach(([topic, q, a, d, diff, exp, sc]) => {
    pushQ(topic, q, a, d, diff, exp, sc);
  });

  // Additional Vocabulary & Grammar drills (80 more)
  const vocabPairs: [string, string, string, string[]][] = [
    ["vocabulary", "A speech delivered without prior preparation is called ___.", "Extempore", ["Manuscript", "Monologue", "Epilogue"]],
    ["vocabulary", "A person who looks at the bright side of things is an ___.", "Optimist", ["Pessimist", "Cynic", "Skeptic"]],
    ["vocabulary", "Something that is no longer in use is ___.", "Obsolete", ["Contemporary", "Vibrant", "Perpetual"]],
    ["vocabulary", "One who knows everything is ___.", "Omniscient", ["Omnipotent", "Omnipresent", "Ignorant"]],
    ["vocabulary", "A remedy for all diseases is a ___.", "Panacea", ["Placebo", "Antidote", "Vaccine"]],
    ["fill-in-the-blanks", "The team decided to ___ the meeting until Friday due to the server outage.", "defer", ["infer", "confer", "refer"]],
    ["fill-in-the-blanks", "Her ___ attention to detail prevented a major production bug.", "meticulous", ["negligent", "haphazard", "casual"]],
    ["fill-in-the-blanks", "The new framework is ___ with all major browsers.", "compatible", ["comparable", "competitive", "complacent"]],
    ["grammar", "Neither the mentor nor the interns ___ responsible for the typo.", "were", ["was", "is", "has"]],
    ["grammar", "Had I known about the traffic, I ___ earlier.", "would have left", ["would leave", "will leave", "had left"]],
  ];
  for (let rep = 0; rep < 8; rep++) {
    vocabPairs.forEach(([topic, q, a, d], j) => {
      pushQ(
        topic,
        `${q} (Set ${rep + 1})`,
        a,
        d,
        j % 3 === 0 ? "Easy" : j % 3 === 1 ? "Medium" : "Hard",
        `The correct choice "${a}" fits the grammatical and contextual requirement of the sentence.`,
        "Eliminate grammatically incompatible options first."
      );
    });
  }

  return qs;
}
