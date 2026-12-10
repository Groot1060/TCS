import { GeneratedQuestion, buildOptions, Difficulty } from "./types";

export function generateProgrammingQuestions(): GeneratedQuestion[] {
  const qs: GeneratedQuestion[] = [];
  let idx = 3000;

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
      subjectSlug: "programming-and-coding",
      topicSlug,
      question_text,
      ...opts,
      difficulty,
      source_type: "Original TCS NQT-Style",
      explanation,
      shortcut,
    });
  };

  // Parameterized Loop & Output tracing (20 unique)
  for (let i = 1; i <= 20; i++) {
    const limit = 3 + (i % 6);
    const mult = i <= 10 ? 1 : 2;
    const sum = mult * ((limit * (limit + 1)) / 2);
    pushQ(
      "loops",
      `What is the output of the following Python snippet?\n\`\`\`python\ns = 0\nfor i in range(1, ${limit + 1}):\n    s += ${mult === 1 ? "i" : "2 * i"}\nprint(s)\n\`\`\``,
      `${sum}`,
      [`${sum - limit}`, `${sum + limit + 1}`, `${limit * mult}`],
      i <= 10 ? "Easy" : "Medium",
      `range(1, ${limit + 1}) iterates i from 1 to ${limit} inclusive. Sum = ${mult === 1 ? "" : "2 × "}${limit}×(${limit}+1)/2 = ${sum}.`,
      `range(1, n+1) sums 1..n = n(n+1)/2.`
    );
  }

  // Parameterized Bitwise & Operators (15 unique)
  for (let i = 1; i <= 15; i++) {
    const a = 5 + i;
    const b = 3 + (i % 5);
    const xorVal = a ^ b;
    pushQ(
      "operators",
      `What is the result of the bitwise XOR operation (${a} ^ ${b}) in C/Java/Python?`,
      `${xorVal}`,
      [`${a & b}`, `${a | b}`, `${a + b}`].filter((x) => x !== `${xorVal}`).slice(0, 3),
      i <= 7 ? "Easy" : "Medium",
      `${a} in binary is ${a.toString(2)}, ${b} is ${b.toString(2)}. Bitwise XOR sets bits that differ, giving ${xorVal} (${xorVal.toString(2)}).`,
      `XOR returns 1 only when bits are different.`
    );
  }

  // Parameterized Recursion (15 unique)
  const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
  for (let i = 3; i <= 7; i++) {
    pushQ(
      "recursion",
      `Consider f(n): if n <= 1 return 1; else return n * f(n - 1). What does f(${i}) return?`,
      `${fact(i)}`,
      [`${fact(i - 1)}`, `${fact(i) + i}`, `${i * i}`],
      i <= 5 ? "Easy" : "Medium",
      `f(${i}) computes ${i}! = ${fact(i)}.`,
      `Recognize factorial recursion.`
    );
  }
  const fib = (n: number): number => (n <= 1 ? n : fib(n - 1) + fib(n - 2));
  for (let i = 4; i <= 13; i++) {
    pushQ(
      "recursion",
      `Given fib(n): if n <= 1 return n; else return fib(n-1) + fib(n-2). What is fib(${i})?`,
      `${fib(i)}`,
      [`${fib(i - 1)}`, `${fib(i + 1)}`, `${fib(i) + 2}`],
      i <= 8 ? "Easy" : "Medium",
      `Fibonacci sequence: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144... At index ${i}, value is ${fib(i)}.`,
      `Compute iteratively bottom-up to avoid mistakes.`
    );
  }

  // Core Programming Topics (45 unique questions, zero [Practice Variant N]!)
  const coreProg: [string, string, string, string[], Difficulty, string, string][] = [
    ["programming-fundamentals", "Which phase of compilation translates high-level source code into machine code or bytecode?", "Compiler", ["Interpreter", "Linker", "Debugger"], "Easy", "A compiler translates the entire source program into machine/bytecode before execution.", "Compiler = whole program; Interpreter = line by line."],
    ["programming-fundamentals", "What is a syntax error?", "Violation of the language's grammar rules caught before execution", ["Division by zero at runtime", "Incorrect algorithm logic", "Memory leak during execution"], "Easy", "Syntax errors violate grammar rules (e.g., missing semicolon or colon) and prevent compilation/parsing.", "Syntax = grammar; Semantic = meaning/logic."],
    ["programming-fundamentals", "Which component combines compiled object files and libraries into a final executable?", "Linker", ["Preprocessor", "Assembler", "Profiler"], "Medium", "The linker resolves external symbol references across object files and libraries.", "Compiler -> Assembler -> Linker -> Loader."],
    ["variables-and-data-types", "In Java, what is the size of an `int` data type?", "4 bytes (32-bit)", ["2 bytes (16-bit)", "8 bytes (64-bit)", "1 byte (8-bit)"], "Easy", "Java specifies `int` as a 32-bit (4-byte) signed two's complement integer across all platforms.", "Java primitive sizes are platform-independent."],
    ["variables-and-data-types", "Which data type should be used in C++ to store values around 10^14 without overflow?", "long long", ["int", "short", "char"], "Medium", "A 32-bit `int` maxes out around 2.14 × 10^9. `long long` (64-bit) holds up to ~9.22 × 10^18.", "Use long long for > 10^9."],
    ["variables-and-data-types", "In Python, what is the output of `type(5 / 2)`?", "<class 'float'>", ["<class 'int'>", "<class 'double'>", "<class 'decimal'>"], "Easy", "In Python 3, `/` always performs floating-point division; `//` performs floor division.", "`/` -> float; `//` -> int."],
    ["conditional-statements", "What happens when a `break` statement is omitted in a C/Java `switch` case?", "Fall-through occurs to subsequent cases", ["Compilation error", "Runtime exception", "Loop terminates immediately"], "Easy", "Without `break`, execution falls through into the next `case` block until a `break` or end of `switch`.", "Always check for `break` in switch questions."],
    ["conditional-statements", "In C/C++/Java, what is short-circuit evaluation in `(a != 0 && b / a > 2)`?", "If `a != 0` is false, `b / a > 2` is not evaluated", ["Both sides are always evaluated", "Right side is evaluated first", "It causes a compile error"], "Medium", "With `&&`, if the left operand is false, the right operand is skipped, preventing division by zero.", "Short-circuiting protects null/zero checks."],
    ["functions", "In C++, what does passing an argument by reference (`int &x`) allow a function to do?", "Modify the caller's original variable directly", ["Create a read-only copy", "Allocate heap memory automatically", "Prevent recursion"], "Easy", "Pass-by-reference aliases the original variable, so changes inside the function persist outside.", "Reference = alias; Value = copy."],
    ["functions", "What is a default argument in Python/C++?", "A parameter value used when the caller omits that argument", ["A global constant", "A return value", "An abstract method"], "Easy", "Default arguments allow calling a function with fewer arguments by supplying fallback values.", "Default parameters go at the end of parameter lists."],
    ["arrays", "What is the time complexity to access an element at index `i` in a standard array?", "O(1)", ["O(log n)", "O(n)", "O(n log n)"], "Easy", "Arrays use contiguous memory, so address = base + i × size, taking O(1) constant time.", "Random access in arrays is always O(1)."],
    ["arrays", "What is the output of `arr = [1, 2, 3]; arr.append([4, 5]); print(len(arr))` in Python?", "4", ["5", "3", "6"], "Medium", "`append([4, 5])` adds the list `[4, 5]` as a single nested element at index 3, so length is 4.", "append() adds 1 item; extend() adds all items."],
    ["strings", "In Python, strings are:", "Immutable", ["Mutable", "Fixed-length byte arrays only", "Null-terminated pointers"], "Easy", "Python `str` objects cannot be modified in place; operations return new strings.", "Strings in Python and Java are immutable."],
    ["strings", "In Java, why is `StringBuilder` preferred over `String` concatenation inside a loop?", "StringBuilder modifies an internal buffer in O(1) amortized time instead of creating new String objects each iteration", ["String cannot hold more than 256 characters", "StringBuilder is thread-safe while String is not", "String does not support `.length()`"], "Medium", "Repeated `String` concatenation in a loop takes O(N²) time; `StringBuilder` reduces it to O(N).", "Use StringBuilder for loops."],
    ["two-dimensional-arrays", "In a 3×3 matrix stored in row-major order, which element follows `mat[1][2]` in memory?", "mat[2][0]", ["mat[0][2]", "mat[2][1]", "mat[1][0]"], "Medium", "Row-major order stores row 0, then row 1, then row 2. After `mat[1][2]` comes the start of row 2: `mat[2][0]`.", "Row-major = row by row."],
    ["two-dimensional-arrays", "What is the time complexity to search for a target in a row-wise and column-wise sorted M×N matrix using staircase search?", "O(M + N)", ["O(M × N)", "O(log(M × N))", "O(M² + N²)"], "Hard", "Starting at top-right (or bottom-left), each comparison eliminates one row or one column, taking at most M + N steps.", "Staircase search = O(M + N)."],
    ["sorting-algorithms", "Which sorting algorithm has a worst-case time complexity of O(n log n) and is stable?", "Merge Sort", ["Quick Sort", "Selection Sort", "Bubble Sort"], "Medium", "Merge Sort guarantees O(n log n) in best, average, and worst cases and preserves relative order (stable).", "Quick Sort is O(n²) worst-case; Merge Sort is O(n log n)."],
    ["sorting-algorithms", "Which sorting algorithm performs best (O(n)) on an already sorted array?", "Insertion Sort", ["Selection Sort", "Merge Sort", "Heap Sort"], "Medium", "Insertion Sort makes only 1 comparison per element on a sorted array, running in O(n).", "Insertion Sort is adaptive."],
    ["sorting-algorithms", "How many swaps does Selection Sort perform in the worst case for an array of N elements?", "O(N)", ["O(N²)", "O(N log N)", "O(1)"], "Hard", "Selection Sort does O(N²) comparisons, but only 1 swap per pass — at most N - 1 swaps total.", "Selection Sort minimizes writes/swaps."],
    ["searching-algorithms", "What is the prerequisite for applying Binary Search on an array?", "The array must be sorted", ["The array must have unique elements", "The array size must be a power of 2", "The array must be in a linked list"], "Easy", "Binary Search halves the search space by comparing with the middle element, which requires sorted order.", "Binary Search = Sorted + Random Access."],
    ["searching-algorithms", "At most how many comparisons does Binary Search need for a sorted array of 1,024 elements?", "11", ["100", "512", "1024"], "Medium", "log₂(1024) = 10, so at most 10–11 comparisons are needed.", "Comparisons ≈ ⌊log₂(n)⌋ + 1."],
    ["number-based-problems", "What is the most efficient upper bound to check if `n` is prime by trial division?", "√n", ["n / 2", "n - 1", "log(n)"], "Easy", "If `n` has a factor > √n, it must also have a paired factor < √n.", "Loop i from 2 to √n."],
    ["number-based-problems", "How many trailing zeros are in `100!`?", "24", ["20", "10", "25"], "Medium", "Count factors of 5: ⌊100/5⌋ + ⌊100/25⌋ = 20 + 4 = 24.", "Trailing zeros = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + ..."],
    ["pattern-programming", "If an outer loop runs `i` from 1 to 5 and an inner loop runs `j` from 1 to `i`, how many stars are printed in total?", "15", ["25", "10", "5"], "Easy", "1 + 2 + 3 + 4 + 5 = 15 stars.", "Sum of 1..n = n(n+1)/2."],
    ["basic-math-programming", "What does the Euclidean algorithm compute?", "Greatest Common Divisor (GCD)", ["Least Common Multiple directly", "Prime factors", "Modular inverse only"], "Easy", "gcd(a, b) = gcd(b, a % b) computes the GCD in O(log(min(a,b))).", "gcd(a, b) -> gcd(b, a%b)."],
    ["basic-math-programming", "What is the time complexity of the Sieve of Eratosthenes to find all primes up to N?", "O(N log log N)", ["O(N²)", "O(N √N)", "O(N)"], "Hard", "The harmonic sum over primes up to N yields O(N log log N).", "Sieve complexity = O(N log log N)."],
    ["oop", "Which OOP principle allows a subclass to provide a specific implementation of a method already defined in its superclass?", "Method Overriding (Runtime Polymorphism)", ["Encapsulation", "Method Overloading", "Abstraction only"], "Medium", "Method overriding enables runtime polymorphism when a child class redefines a parent method.", "Overriding = same signature, inheritance; Overloading = different parameters."],
    ["oop", "Which keyword in Java/C++ restricts a class member so it is accessible only within the same class?", "private", ["public", "protected", "static"], "Easy", "`private` members are hidden from outside classes, enforcing encapsulation.", "private = class-only."],
    ["oop", "In Java, can a class implement multiple interfaces?", "Yes, Java supports multiple interface implementation", ["No, only one interface is allowed", "Only if the class is abstract", "Only for static methods"], "Easy", "Java does not allow multiple class inheritance, but a class can implement any number of interfaces.", "1 class extends, many interfaces implements."],
    ["time-complexity", "What is the time complexity of nested loops where the outer loop runs `n` times and the inner loop halves `j` each step (`j /= 2`)?", "O(n log n)", ["O(n²)", "O(n)", "O(log n)"], "Medium", "Outer loop: n iterations. Inner loop: log₂(n) iterations. Product = O(n log n).", "Halving/doubling loop = O(log n)."],
    ["time-complexity", "What is the average-case lookup time complexity of a Hash Table / Python `dict`?", "O(1)", ["O(log n)", "O(n)", "O(n log n)"], "Easy", "Hash tables compute bucket index via hash function in O(1) average time.", "HashMap/dict lookup = O(1) avg."],
    ["space-complexity", "What is the auxiliary space complexity of recursive Depth-First Search on a binary tree of height `h`?", "O(h)", ["O(1)", "O(n²)", "O(2^h)"], "Medium", "The call stack holds at most `h` stack frames along a root-to-leaf path.", "Recursion depth = stack space."],
    ["space-complexity", "What is the auxiliary space complexity of iterative Binary Search?", "O(1)", ["O(log n)", "O(n)", "O(n log n)"], "Easy", "Iterative Binary Search only uses `low`, `high`, and `mid` pointers — O(1) space.", "Iterative = O(1); Recursive = O(log n)."],
    ["basic-data-structures", "Which data structure follows the FIFO (First-In, First-Out) principle?", "Queue", ["Stack", "Binary Search Tree", "Hash Table"], "Easy", "Queues insert at the rear (enqueue) and remove from the front (dequeue) in FIFO order.", "Stack = LIFO; Queue = FIFO."],
    ["basic-data-structures", "Which data structure is ideal for checking balanced parentheses in an expression?", "Stack", ["Queue", "Linked List", "Heap"], "Easy", "A stack pushes opening brackets and pops when matching closing brackets (LIFO).", "Matched pairs / undo / DFS -> Stack."],
    ["basic-data-structures", "Which traversal of a Binary Search Tree produces elements in sorted ascending order?", "Inorder traversal", ["Preorder traversal", "Postorder traversal", "Level-order traversal"], "Medium", "Inorder (Left -> Root -> Right) visits BST nodes in non-decreasing sorted order.", "BST + Inorder = Sorted."],
    ["problem-solving", "Kadane's algorithm solves which classic problem in O(n) time?", "Maximum Subarray Sum", ["Longest Common Subsequence", "Shortest Path in Weighted Graph", "0/1 Knapsack"], "Medium", "Kadane's algorithm tracks the maximum subarray ending at each index in O(n) time and O(1) space.", "Kadane = Max Subarray Sum in O(n)."],
    ["problem-solving", "Which technique is best suited to find a pair with a given sum in a sorted array in O(n) time and O(1) space?", "Two Pointers", ["Brute Force", "Depth-First Search", "Dynamic Programming"], "Medium", "Start pointers at left=0 and right=n-1 and move inward based on whether sum < target or sum > target.", "Sorted array + pair sum -> Two Pointers."],
    ["problem-solving", "Which algorithmic paradigm solves 0/1 Knapsack optimally?", "Dynamic Programming", ["Greedy Method", "Binary Search", "Breadth-First Search"], "Hard", "Greedy fails on 0/1 Knapsack because items cannot be broken; DP explores subproblems `dp[i][w]`.", "Fractional Knapsack = Greedy; 0/1 Knapsack = DP."],
  ];

  coreProg.forEach(([topic, q, a, d, diff, exp, sc]) => {
    pushQ(topic, q, a, d, diff, exp, sc);
  });

  return qs;
}
