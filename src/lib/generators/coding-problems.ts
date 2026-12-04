export interface CodingProblemSeed {
  slug: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  description: string;
  input_format: string;
  output_format: string;
  constraints: string;
  sample_input: string;
  sample_output: string;
  hidden_tests: { input: string; expected_output: string }[];
  starter_python: string;
  starter_java: string;
  starter_cpp: string;
  solution_explanation: string;
}

export const CODING_PROBLEMS: CodingProblemSeed[] = [
  {
    slug: "sum-of-array-elements",
    title: "Sum of Array Elements",
    difficulty: "Easy",
    topic: "Arrays",
    description:
      "Given an integer N followed by N space-separated integers, compute and print the sum of all elements in the array.",
    input_format: "First line contains integer N.\nSecond line contains N space-separated integers.",
    output_format: "Print a single integer representing the sum.",
    constraints: "1 <= N <= 10^5\n-10^9 <= A[i] <= 10^9",
    sample_input: "5\n10 20 30 40 50",
    sample_output: "150",
    hidden_tests: [
      { input: "5\n10 20 30 40 50", expected_output: "150" },
      { input: "3\n-5 10 -5", expected_output: "0" },
      { input: "1\n99", expected_output: "99" },
    ],
    starter_python: `n = int(input().strip())\narr = list(map(int, input().split()))\nprint(sum(arr))`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt();\n    long sum = 0;\n    for (int i = 0; i < n; i++) sum += sc.nextLong();\n    System.out.println(sum);\n  }\n}`,
    starter_cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  int n; cin >> n;\n  long long sum = 0, x;\n  for (int i = 0; i < n; i++) { cin >> x; sum += x; }\n  cout << sum << endl;\n  return 0;\n}`,
    solution_explanation:
      "Read N, iterate through the N integers accumulating into a 64-bit integer (to prevent overflow), and print the total sum. Time complexity: O(N), Space complexity: O(1).",
  },
  {
    slug: "palindrome-check",
    title: "Palindrome String Check",
    difficulty: "Easy",
    topic: "Strings",
    description:
      "Given a string S (case-sensitive, no spaces), print YES if it is a palindrome, otherwise print NO.",
    input_format: "A single line containing string S.",
    output_format: "Print YES or NO.",
    constraints: "1 <= |S| <= 10^4",
    sample_input: "madam",
    sample_output: "YES",
    hidden_tests: [
      { input: "madam", expected_output: "YES" },
      { input: "tcsnqt", expected_output: "NO" },
      { input: "racecar", expected_output: "YES" },
    ],
    starter_python: `s = input().strip()\nprint("YES" if s == s[::-1] else "NO")`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    String s = sc.next();\n    String rev = new StringBuilder(s).reverse().toString();\n    System.out.println(s.equals(rev) ? "YES" : "NO");\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() {\n  string s; cin >> s;\n  string r = s; reverse(r.begin(), r.end());\n  cout << (s == r ? "YES" : "NO") << endl;\n  return 0;\n}`,
    solution_explanation:
      "Compare characters from both ends using two pointers (or compare the string with its reverse). Time: O(|S|).",
  },
  {
    slug: "second-largest-element",
    title: "Second Largest Distinct Element",
    difficulty: "Easy",
    topic: "Arrays",
    description:
      "Given an array of N integers, find the second largest distinct element. If no second largest distinct element exists, print -1.",
    input_format: "First line: N.\nSecond line: N space-separated integers.",
    output_format: "Print the second largest distinct integer or -1.",
    constraints: "1 <= N <= 10^5",
    sample_input: "6\n12 35 1 10 34 1",
    sample_output: "34",
    hidden_tests: [
      { input: "6\n12 35 1 10 34 1", expected_output: "34" },
      { input: "4\n5 5 5 5", expected_output: "-1" },
      { input: "2\n10 20", expected_output: "10" },
    ],
    starter_python: `n = int(input().strip())\narr = sorted(set(map(int, input().split())), reverse=True)\nprint(arr[1] if len(arr) >= 2 else -1)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt();\n    long first = Long.MIN_VALUE, second = Long.MIN_VALUE;\n    for (int i = 0; i < n; i++) {\n      long x = sc.nextLong();\n      if (x > first) { second = first; first = x; }\n      else if (x > second && x != first) { second = x; }\n    }\n    System.out.println(second == Long.MIN_VALUE ? -1 : second);\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <climits>\nusing namespace std;\nint main() {\n  int n; cin >> n;\n  long long first = LLONG_MIN, second = LLONG_MIN, x;\n  for (int i = 0; i < n; i++) {\n    cin >> x;\n    if (x > first) { second = first; first = x; }\n    else if (x > second && x != first) second = x;\n  }\n  cout << (second == LLONG_MIN ? -1 : second) << endl;\n  return 0;\n}`,
    solution_explanation:
      "Track `first` and `second` largest in a single O(N) pass, updating `second` only when `x != first`.",
  },
  {
    slug: "count-vowels-consonants",
    title: "Count Vowels and Consonants",
    difficulty: "Easy",
    topic: "Strings",
    description:
      "Given an alphabetic string S, count the number of vowels and consonants (case-insensitive) and print them separated by a space.",
    input_format: "A single string S containing only English letters.",
    output_format: "Two space-separated integers: vowels consonants.",
    constraints: "1 <= |S| <= 10^4",
    sample_input: "TCSNQTPro",
    sample_output: "1 8",
    hidden_tests: [
      { input: "TCSNQTPro", expected_output: "1 8" },
      { input: "aeiou", expected_output: "5 0" },
      { input: "rhythm", expected_output: "0 6" },
    ],
    starter_python: `s = input().strip().lower()\nv = sum(1 for c in s if c in "aeiou")\nprint(v, len(s) - v)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    String s = sc.next().toLowerCase();\n    int v = 0;\n    for (char c : s.toCharArray()) if ("aeiou".indexOf(c) >= 0) v++;\n    System.out.println(v + " " + (s.length() - v));\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <cctype>\nusing namespace std;\nint main() {\n  string s; cin >> s;\n  int v = 0;\n  for (char ch : s) {\n    char c = tolower(ch);\n    if (c=='a'||c=='e'||c=='i'||c=='o'||c=='u') v++;\n  }\n  cout << v << " " << s.size() - v << endl;\n  return 0;\n}`,
    solution_explanation:
      "Convert characters to lowercase and check membership in {a, e, i, o, u}. Time: O(|S|).",
  },
  {
    slug: "prime-check",
    title: "Prime Number Verification",
    difficulty: "Easy",
    topic: "Number-Based Problems",
    description:
      "Given a positive integer N, print PRIME if N is a prime number, otherwise print NOT PRIME.",
    input_format: "A single integer N.",
    output_format: "PRIME or NOT PRIME",
    constraints: "1 <= N <= 10^9",
    sample_input: "29",
    sample_output: "PRIME",
    hidden_tests: [
      { input: "29", expected_output: "PRIME" },
      { input: "1", expected_output: "NOT PRIME" },
      { input: "49", expected_output: "NOT PRIME" },
    ],
    starter_python: `import math\nn = int(input().strip())\nif n < 2:\n    print("NOT PRIME")\nelse:\n    ok = all(n % i != 0 for i in range(2, math.isqrt(n) + 1))\n    print("PRIME" if ok else "NOT PRIME")`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    long n = sc.nextLong();\n    if (n < 2) { System.out.println("NOT PRIME"); return; }\n    for (long i = 2; i * i <= n; i++) {\n      if (n % i == 0) { System.out.println("NOT PRIME"); return; }\n    }\n    System.out.println("PRIME");\n  }\n}`,
    starter_cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  long long n; cin >> n;\n  if (n < 2) { cout << "NOT PRIME\\n"; return 0; }\n  for (long long i = 2; i * i <= n; i++) {\n    if (n % i == 0) { cout << "NOT PRIME\\n"; return 0; }\n  }\n  cout << "PRIME\\n";\n  return 0;\n}`,
    solution_explanation:
      "Check divisibility from 2 up to floor(sqrt(N)). Time complexity: O(sqrt(N)).",
  },
  {
    slug: "rotate-array-k",
    title: "Rotate Array Right by K Steps",
    difficulty: "Medium",
    topic: "Arrays",
    description:
      "Given an array of N integers and an integer K, rotate the array to the right by K positions and print the resulting array.",
    input_format: "Line 1: N and K.\nLine 2: N space-separated integers.",
    output_format: "N space-separated integers after rotation.",
    constraints: "1 <= N <= 10^5, 0 <= K <= 10^9",
    sample_input: "5 2\n1 2 3 4 5",
    sample_output: "4 5 1 2 3",
    hidden_tests: [
      { input: "5 2\n1 2 3 4 5", expected_output: "4 5 1 2 3" },
      { input: "4 6\n10 20 30 40", expected_output: "30 40 10 20" },
    ],
    starter_python: `n, k = map(int, input().split())\narr = list(map(int, input().split()))\nk %= n\nres = arr[-k:] + arr[:-k] if k > 0 else arr\nprint(*res)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt(), k = sc.nextInt() % n;\n    int[] a = new int[n];\n    for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n    StringBuilder sb = new StringBuilder();\n    for (int i = 0; i < n; i++) {\n      if (i > 0) sb.append(" ");\n      sb.append(a[(n - k + i) % n]);\n    }\n    System.out.println(sb);\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n; long long k; cin >> n >> k;\n  k %= n;\n  vector<int> a(n);\n  for (int i = 0; i < n; i++) cin >> a[i];\n  for (int i = 0; i < n; i++) cout << a[(n - k + i) % n] << (i + 1 < n ? " " : "");\n  cout << endl;\n  return 0;\n}`,
    solution_explanation:
      "Reduce K modulo N (`K %= N`) and output elements starting from index `(N - K) % N`.",
  },
  {
    slug: "kadane-max-subarray",
    title: "Maximum Subarray Sum (Kadane)",
    difficulty: "Medium",
    topic: "Problem Solving",
    description:
      "Given an integer array of size N (which may contain negative numbers), find the contiguous subarray with the largest sum and print that sum.",
    input_format: "Line 1: N.\nLine 2: N space-separated integers.",
    output_format: "Single integer representing maximum subarray sum.",
    constraints: "1 <= N <= 10^5",
    sample_input: "8\n-2 -3 4 -1 -2 1 5 -3",
    sample_output: "7",
    hidden_tests: [
      { input: "8\n-2 -3 4 -1 -2 1 5 -3", expected_output: "7" },
      { input: "3\n-5 -2 -9", expected_output: "-2" },
    ],
    starter_python: `n = int(input().strip())\narr = list(map(int, input().split()))\ncur = best = arr[0]\nfor x in arr[1:]:\n    cur = max(x, cur + x)\n    best = max(best, cur)\nprint(best)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt();\n    long cur = sc.nextLong(), best = cur;\n    for (int i = 1; i < n; i++) {\n      long x = sc.nextLong();\n      cur = Math.max(x, cur + x);\n      best = Math.max(best, cur);\n    }\n    System.out.println(best);\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; cin >> n;\n  long long cur, best; cin >> cur; best = cur;\n  for (int i = 1; i < n; i++) {\n    long long x; cin >> x;\n    cur = max(x, cur + x);\n    best = max(best, cur);\n  }\n  cout << best << endl;\n  return 0;\n}`,
    solution_explanation:
      "Kadane's algorithm maintains `cur = max(x, cur + x)` and `best = max(best, cur)` in O(N) time and O(1) space.",
  },
  {
    slug: "balanced-brackets",
    title: "Balanced Parentheses Validator",
    difficulty: "Medium",
    topic: "Basic Data Structures",
    description:
      "Given a string containing only '(', ')', '{', '}', '[', ']', determine whether the bracket sequence is balanced. Print BALANCED or NOT BALANCED.",
    input_format: "A single bracket string S.",
    output_format: "BALANCED or NOT BALANCED",
    constraints: "1 <= |S| <= 10^4",
    sample_input: "{[()]}",
    sample_output: "BALANCED",
    hidden_tests: [
      { input: "{[()]}", expected_output: "BALANCED" },
      { input: "{[(])}", expected_output: "NOT BALANCED" },
      { input: "((()))", expected_output: "BALANCED" },
    ],
    starter_python: `s = input().strip()\nst = []\nmp = {')': '(', '}': '{', ']': '['}\nok = True\nfor c in s:\n    if c in "({[":\n        st.append(c)\n    elif not st or st[-1] != mp.get(c):\n        ok = False\n        break\n    else:\n        st.pop()\nprint("BALANCED" if ok and not st else "NOT BALANCED")`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    String s = sc.next();\n    Deque<Character> st = new ArrayDeque<>();\n    boolean ok = true;\n    for (char c : s.toCharArray()) {\n      if (c == '(' || c == '{' || c == '[') st.push(c);\n      else {\n        if (st.isEmpty()) { ok = false; break; }\n        char top = st.pop();\n        if ((c == ')' && top != '(') || (c == '}' && top != '{') || (c == ']' && top != '[')) { ok = false; break; }\n      }\n    }\n    System.out.println((ok && st.isEmpty()) ? "BALANCED" : "NOT BALANCED");\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <stack>\nusing namespace std;\nint main() {\n  string s; cin >> s;\n  stack<char> st;\n  bool ok = true;\n  for (char c : s) {\n    if (c=='('||c=='{'||c=='[') st.push(c);\n    else {\n      if (st.empty()) { ok = false; break; }\n      char t = st.top(); st.pop();\n      if ((c==')'&&t!='(')||(c=='}'&&t!='{')||(c==']'&&t!='[')) { ok = false; break; }\n    }\n  }\n  cout << (ok && st.empty() ? "BALANCED" : "NOT BALANCED") << endl;\n  return 0;\n}`,
    solution_explanation:
      "Use a Stack: push opening brackets and pop/verify matching pairs on closing brackets. Time: O(N).",
  },
  {
    slug: "anagram-check",
    title: "Valid Anagram Check",
    difficulty: "Easy",
    topic: "Strings",
    description:
      "Given two lowercase strings A and B, print YES if they are anagrams of each other, else print NO.",
    input_format: "Two lines containing strings A and B.",
    output_format: "YES or NO",
    constraints: "1 <= |A|, |B| <= 10^4",
    sample_input: "listen\nsilent",
    sample_output: "YES",
    hidden_tests: [
      { input: "listen\nsilent", expected_output: "YES" },
      { input: "hello\nworld", expected_output: "NO" },
    ],
    starter_python: `a = input().strip()\nb = input().strip()\nprint("YES" if sorted(a) == sorted(b) else "NO")`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    char[] a = sc.next().toCharArray(), b = sc.next().toCharArray();\n    Arrays.sort(a); Arrays.sort(b);\n    System.out.println(Arrays.equals(a, b) ? "YES" : "NO");\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() {\n  string a, b; cin >> a >> b;\n  sort(a.begin(), a.end()); sort(b.begin(), b.end());\n  cout << (a == b ? "YES" : "NO") << endl;\n  return 0;\n}`,
    solution_explanation:
      "Count character frequencies (O(N)) or sort both strings and compare (O(N log N)).",
  },
  {
    slug: "climbing-stairs-dp",
    title: "Climbing Stairs (Dynamic Programming)",
    difficulty: "Hard",
    topic: "Problem Solving",
    description:
      "You are climbing a staircase with N steps. Each time you can climb either 1 or 2 steps. In how many distinct ways can you reach the top?",
    input_format: "A single integer N.",
    output_format: "Number of distinct ways.",
    constraints: "1 <= N <= 45",
    sample_input: "5",
    sample_output: "8",
    hidden_tests: [
      { input: "5", expected_output: "8" },
      { input: "1", expected_output: "1" },
      { input: "10", expected_output: "89" },
    ],
    starter_python: `n = int(input().strip())\na, b = 1, 1\nfor _ in range(n - 1):\n    a, b = b, a + b\nprint(b)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt();\n    long a = 1, b = 1;\n    for (int i = 1; i < n; i++) { long c = a + b; a = b; b = c; }\n    System.out.println(b);\n  }\n}`,
    starter_cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  int n; cin >> n;\n  long long a = 1, b = 1;\n  for (int i = 1; i < n; i++) { long long c = a + b; a = b; b = c; }\n  cout << b << endl;\n  return 0;\n}`,
    solution_explanation:
      "ways(n) = ways(n-1) + ways(n-2), identical to Fibonacci. Computed iteratively in O(N) time and O(1) space.",
  },
  {
    slug: "move-zeros-to-end",
    title: "Chocolate Factory (Move Zeros to End)",
    difficulty: "Easy",
    topic: "Arrays",
    description:
      "A chocolate factory packs chocolates into packets represented by an array of N integers. Empty packets are represented by 0. Push all empty packets (0s) to the end of the array while maintaining the relative order of non-zero elements.",
    input_format: "Line 1: Integer N.\nLine 2: N space-separated integers.",
    output_format: "N space-separated integers with all 0s at the end.",
    constraints: "1 <= N <= 10^5",
    sample_input: "8\n4 5 0 1 9 0 5 0",
    sample_output: "4 5 1 9 5 0 0 0",
    hidden_tests: [
      { input: "8\n4 5 0 1 9 0 5 0", expected_output: "4 5 1 9 5 0 0 0" },
      { input: "4\n0 0 1 2", expected_output: "1 2 0 0" },
    ],
    starter_python: `n = int(input().strip())\narr = list(map(int, input().split()))\nres = [x for x in arr if x != 0] + [0] * arr.count(0)\nprint(*res)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt(), idx = 0;\n    int[] a = new int[n];\n    for (int i = 0; i < n; i++) { int x = sc.nextInt(); if (x != 0) a[idx++] = x; }\n    StringBuilder sb = new StringBuilder();\n    for (int i = 0; i < n; i++) { if (i > 0) sb.append(" "); sb.append(a[i]); }\n    System.out.println(sb);\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n; cin >> n;\n  vector<int> a(n, 0);\n  int idx = 0, x;\n  for (int i = 0; i < n; i++) { cin >> x; if (x != 0) a[idx++] = x; }\n  for (int i = 0; i < n; i++) cout << a[i] << (i + 1 < n ? " " : "");\n  cout << endl;\n  return 0;\n}`,
    solution_explanation:
      "Use a write pointer `idx = 0`. Copy all non-zero elements forward, then fill remaining positions with 0. Time: O(N), Space: O(1) extra.",
  },
  {
    slug: "automobile-two-four-wheelers",
    title: "Automobile Company (Two & Four Wheelers)",
    difficulty: "Easy",
    topic: "Scenario-Based Problems",
    description:
      "An automobile company manufactures both two-wheelers (TW) and four-wheelers (FW). Given total number of vehicles V and total number of wheels W, find how many TW and FW need to be manufactured. Print INVALID INPUT if W < 2, W is odd, or V >= W.",
    input_format: "Line 1: V (total vehicles).\nLine 2: W (total wheels).",
    output_format: "Print `TW=<x> FW=<y>` or `INVALID INPUT`.",
    constraints: "1 <= V, W <= 10^6",
    sample_input: "200\n540",
    sample_output: "TW=130 FW=70",
    hidden_tests: [
      { input: "200\n540", expected_output: "TW=130 FW=70" },
      { input: "100\n201", expected_output: "INVALID INPUT" },
      { input: "10\n40", expected_output: "TW=0 FW=10" },
    ],
    starter_python: `v = int(input().strip())\nw = int(input().strip())\nif w < 2 or w % 2 != 0 or v >= w or w < 2 * v or w > 4 * v:\n    print("INVALID INPUT")\nelse:\n    fw = (w - 2 * v) // 2\n    tw = v - fw\n    print(f"TW={tw} FW={fw}")`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    long v = sc.nextLong(), w = sc.nextLong();\n    if (w < 2 || w % 2 != 0 || v >= w || w < 2 * v || w > 4 * v) {\n      System.out.println("INVALID INPUT");\n    } else {\n      long fw = (w - 2 * v) / 2, tw = v - fw;\n      System.out.println("TW=" + tw + " FW=" + fw);\n    }\n  }\n}`,
    starter_cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  long long v, w; cin >> v >> w;\n  if (w < 2 || w % 2 != 0 || v >= w || w < 2 * v || w > 4 * v) {\n    cout << "INVALID INPUT\\n";\n  } else {\n    long long fw = (w - 2 * v) / 2, tw = v - fw;\n    cout << "TW=" << tw << " FW=" << fw << endl;\n  }\n  return 0;\n}`,
    solution_explanation:
      "Solve TW + FW = V and 2*TW + 4*FW = W => FW = (W - 2V)/2 and TW = V - FW. Validate W is even and 2V <= W <= 4V.",
  },
  {
    slug: "missing-number-array",
    title: "Find Missing Number in 1..N",
    difficulty: "Easy",
    topic: "Arrays",
    description:
      "Given an integer N and an array of N-1 distinct integers in the range 1 to N, find and print the missing number.",
    input_format: "Line 1: N.\nLine 2: N-1 space-separated integers.",
    output_format: "Print the missing integer.",
    constraints: "2 <= N <= 10^5",
    sample_input: "5\n1 2 4 5",
    sample_output: "3",
    hidden_tests: [
      { input: "5\n1 2 4 5", expected_output: "3" },
      { input: "4\n2 3 4", expected_output: "1" },
    ],
    starter_python: `n = int(input().strip())\narr = list(map(int, input().split()))\nprint(n * (n + 1) // 2 - sum(arr))`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    long n = sc.nextLong(), sum = 0;\n    for (int i = 0; i < n - 1; i++) sum += sc.nextLong();\n    System.out.println(n * (n + 1) / 2 - sum);\n  }\n}`,
    starter_cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  long long n, sum = 0, x; cin >> n;\n  for (int i = 0; i < n - 1; i++) { cin >> x; sum += x; }\n  cout << (n * (n + 1) / 2 - sum) << endl;\n  return 0;\n}`,
    solution_explanation:
      "Expected sum is N*(N+1)/2. Subtract the actual array sum in O(N) time and O(1) space.",
  },
  {
    slug: "first-non-repeating-char",
    title: "First Non-Repeating Character",
    difficulty: "Medium",
    topic: "Strings",
    description:
      "Given a string S of lowercase English letters, find the first non-repeating character and print it. If every character repeats, print -1.",
    input_format: "A single string S.",
    output_format: "Print the first non-repeating character or -1.",
    constraints: "1 <= |S| <= 10^5",
    sample_input: "aabbcdde",
    sample_output: "c",
    hidden_tests: [
      { input: "aabbcdde", expected_output: "c" },
      { input: "aabbcc", expected_output: "-1" },
    ],
    starter_python: `from collections import Counter\ns = input().strip()\nc = Counter(s)\nans = next((ch for ch in s if c[ch] == 1), "-1")\nprint(ans)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    String s = sc.next();\n    int[] freq = new int[26];\n    for (char ch : s.toCharArray()) freq[ch - 'a']++;\n    for (char ch : s.toCharArray()) if (freq[ch - 'a'] == 1) { System.out.println(ch); return; }\n    System.out.println(-1);\n  }\n}`,
    starter_cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  string s; cin >> s;\n  int f[26] = {0};\n  for (char c : s) f[c - 'a']++;\n  for (char c : s) if (f[c - 'a'] == 1) { cout << c << endl; return 0; }\n  cout << -1 << endl;\n  return 0;\n}`,
    solution_explanation:
      "Count character frequencies in a 26-element array, then scan the string once to return the first character with frequency 1. Time: O(N).",
  },
  {
    slug: "subarray-sum-k",
    title: "Count Subarrays with Sum Equal to K",
    difficulty: "Medium",
    topic: "Hashing & Prefix Sums",
    description:
      "Given an integer array of size N and a target sum K, count the total number of contiguous subarrays whose sum equals K.",
    input_format: "Line 1: N and K.\nLine 2: N space-separated integers.",
    output_format: "Single integer count.",
    constraints: "1 <= N <= 10^5",
    sample_input: "5 5\n1 2 3 -1 1",
    sample_output: "2",
    hidden_tests: [
      { input: "5 5\n1 2 3 -1 1", expected_output: "2" },
      { input: "3 2\n1 1 1", expected_output: "2" },
    ],
    starter_python: `n, k = map(int, input().split())\narr = list(map(int, input().split()))\ncnt = {0: 1}\npref = ans = 0\nfor x in arr:\n    pref += x\n    ans += cnt.get(pref - k, 0)\n    cnt[pref] = cnt.get(pref, 0) + 1\nprint(ans)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt(); long k = sc.nextLong();\n    Map<Long, Integer> mp = new HashMap<>();\n    mp.put(0L, 1);\n    long pref = 0, ans = 0;\n    for (int i = 0; i < n; i++) {\n      pref += sc.nextLong();\n      ans += mp.getOrDefault(pref - k, 0);\n      mp.put(pref, mp.getOrDefault(pref, 0) + 1);\n    }\n    System.out.println(ans);\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\nint main() {\n  int n; long long k; cin >> n >> k;\n  unordered_map<long long, long long> mp;\n  mp[0] = 1;\n  long long pref = 0, ans = 0, x;\n  for (int i = 0; i < n; i++) {\n    cin >> x; pref += x;\n    if (mp.count(pref - k)) ans += mp[pref - k];\n    mp[pref]++;\n  }\n  cout << ans << endl;\n  return 0;\n}`,
    solution_explanation:
      "Maintain running prefix sum and a HashMap of prefix frequencies. At each index, add `freq[pref - k]` to the answer. Time: O(N).",
  },
  {
    slug: "majority-element",
    title: "Majority Element (Boyer-Moore Voting)",
    difficulty: "Medium",
    topic: "Arrays",
    description:
      "Given an array of N integers, find the element that appears more than N/2 times. Print -1 if no majority element exists.",
    input_format: "Line 1: N.\nLine 2: N space-separated integers.",
    output_format: "Print the majority element or -1.",
    constraints: "1 <= N <= 10^5",
    sample_input: "7\n2 2 1 1 1 2 2",
    sample_output: "2",
    hidden_tests: [
      { input: "7\n2 2 1 1 1 2 2", expected_output: "2" },
      { input: "4\n1 2 3 4", expected_output: "-1" },
    ],
    starter_python: `n = int(input().strip())\narr = list(map(int, input().split()))\ncand, cnt = None, 0\nfor x in arr:\n    if cnt == 0: cand = x\n    cnt += 1 if x == cand else -1\nprint(cand if arr.count(cand) > n // 2 else -1)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt();\n    long[] a = new long[n];\n    for (int i = 0; i < n; i++) a[i] = sc.nextLong();\n    long cand = 0; int cnt = 0;\n    for (long x : a) { if (cnt == 0) cand = x; cnt += (x == cand ? 1 : -1); }\n    int freq = 0; for (long x : a) if (x == cand) freq++;\n    System.out.println(freq > n / 2 ? cand : -1);\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n; cin >> n;\n  vector<long long> a(n);\n  for (int i = 0; i < n; i++) cin >> a[i];\n  long long cand = 0; int cnt = 0;\n  for (long long x : a) { if (cnt == 0) cand = x; cnt += (x == cand ? 1 : -1); }\n  int f = 0; for (long long x : a) if (x == cand) f++;\n  cout << (f > n / 2 ? cand : -1) << endl;\n  return 0;\n}`,
    solution_explanation:
      "Boyer-Moore Voting Algorithm finds a candidate in O(N) time and O(1) space, followed by a verification pass.",
  },
  {
    slug: "next-greater-element",
    title: "Next Greater Element to the Right",
    difficulty: "Hard",
    topic: "Stack & Queue",
    description:
      "Given an array of N integers, for each element find the first greater element to its right. If none exists, output -1 for that position.",
    input_format: "Line 1: N.\nLine 2: N space-separated integers.",
    output_format: "N space-separated integers.",
    constraints: "1 <= N <= 10^5",
    sample_input: "4\n4 5 2 25",
    sample_output: "5 25 25 -1",
    hidden_tests: [
      { input: "4\n4 5 2 25", expected_output: "5 25 25 -1" },
      { input: "4\n13 7 6 12", expected_output: "-1 12 12 -1" },
    ],
    starter_python: `n = int(input().strip())\narr = list(map(int, input().split()))\nres = [-1] * n\nst = []\nfor i in range(n - 1, -1, -1):\n    while st and st[-1] <= arr[i]:\n        st.pop()\n    res[i] = st[-1] if st else -1\n    st.append(arr[i])\nprint(*res)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt();\n    long[] a = new long[n], res = new long[n];\n    for (int i = 0; i < n; i++) a[i] = sc.nextLong();\n    Deque<Long> st = new ArrayDeque<>();\n    for (int i = n - 1; i >= 0; i--) {\n      while (!st.isEmpty() && st.peek() <= a[i]) st.pop();\n      res[i] = st.isEmpty() ? -1 : st.peek();\n      st.push(a[i]);\n    }\n    StringBuilder sb = new StringBuilder();\n    for (int i = 0; i < n; i++) { if (i > 0) sb.append(" "); sb.append(res[i]); }\n    System.out.println(sb);\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <vector>\n#include <stack>\nusing namespace std;\nint main() {\n  int n; cin >> n;\n  vector<long long> a(n), res(n, -1);\n  for (int i = 0; i < n; i++) cin >> a[i];\n  stack<long long> st;\n  for (int i = n - 1; i >= 0; i--) {\n    while (!st.empty() && st.top() <= a[i]) st.pop();\n    if (!st.empty()) res[i] = st.top();\n    st.push(a[i]);\n  }\n  for (int i = 0; i < n; i++) cout << res[i] << (i + 1 < n ? " " : "");\n  cout << endl;\n  return 0;\n}`,
    solution_explanation:
      "Traverse from right to left using a monotonic decreasing stack. Pop elements <= current element; the stack top is the next greater element. Time: O(N).",
  },
  {
    slug: "longest-unique-substring",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Hard",
    topic: "Sliding Window",
    description:
      "Given a string S, find the length of the longest substring without repeating characters.",
    input_format: "A single string S.",
    output_format: "Single integer length.",
    constraints: "1 <= |S| <= 10^5",
    sample_input: "abcabcbb",
    sample_output: "3",
    hidden_tests: [
      { input: "abcabcbb", expected_output: "3" },
      { input: "bbbbb", expected_output: "1" },
      { input: "pwwkew", expected_output: "3" },
    ],
    starter_python: `s = input().strip()\nlast = {}\nl = best = 0\nfor r, ch in enumerate(s):\n    if ch in last and last[ch] >= l:\n        l = last[ch] + 1\n    last[ch] = r\n    best = max(best, r - l + 1)\nprint(best)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    String s = sc.next();\n    int[] last = new int[256]; Arrays.fill(last, -1);\n    int l = 0, best = 0;\n    for (int r = 0; r < s.length(); r++) {\n      char c = s.charAt(r);\n      if (last[c] >= l) l = last[c] + 1;\n      last[c] = r;\n      best = Math.max(best, r - l + 1);\n    }\n    System.out.println(best);\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  string s; cin >> s;\n  vector<int> last(256, -1);\n  int l = 0, best = 0;\n  for (int r = 0; r < (int)s.size(); r++) {\n    if (last[s[r]] >= l) l = last[s[r]] + 1;\n    last[s[r]] = r;\n    best = max(best, r - l + 1);\n  }\n  cout << best << endl;\n  return 0;\n}`,
    solution_explanation:
      "Use a sliding window `[l, r]` and store the last seen index of each character to jump `l` forward in O(1). Total time: O(N).",
  },
  {
    slug: "coin-change-min-coins",
    title: "Minimum Coins for Target Amount (DP)",
    difficulty: "Hard",
    topic: "Dynamic Programming",
    description:
      "Given N coin denominations and a target amount A, find the minimum number of coins required to make amount A. Print -1 if it is not possible.",
    input_format: "Line 1: N and A.\nLine 2: N space-separated coin values.",
    output_format: "Minimum coins or -1.",
    constraints: "1 <= N <= 50, 1 <= A <= 10^4",
    sample_input: "3 11\n1 2 5",
    sample_output: "3",
    hidden_tests: [
      { input: "3 11\n1 2 5", expected_output: "3" },
      { input: "1 3\n2", expected_output: "-1" },
    ],
    starter_python: `n, a = map(int, input().split())\ncoins = list(map(int, input().split()))\nINF = 10**9\ndp = [0] + [INF] * a\nfor x in range(1, a + 1):\n    for c in coins:\n        if x >= c:\n            dp[x] = min(dp[x], dp[x - c] + 1)\nprint(dp[a] if dp[a] < INF else -1)`,
    starter_java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt(), a = sc.nextInt();\n    int[] coins = new int[n];\n    for (int i = 0; i < n; i++) coins[i] = sc.nextInt();\n    int[] dp = new int[a + 1]; Arrays.fill(dp, 1000000000); dp[0] = 0;\n    for (int x = 1; x <= a; x++) for (int c : coins) if (x >= c) dp[x] = Math.min(dp[x], dp[x - c] + 1);\n    System.out.println(dp[a] >= 1000000000 ? -1 : dp[a]);\n  }\n}`,
    starter_cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, a; cin >> n >> a;\n  vector<int> c(n); for (int i = 0; i < n; i++) cin >> c[i];\n  vector<int> dp(a + 1, 1e9); dp[0] = 0;\n  for (int x = 1; x <= a; x++) for (int coin : c) if (x >= coin) dp[x] = min(dp[x], dp[x - coin] + 1);\n  cout << (dp[a] >= 1e9 ? -1 : dp[a]) << endl;\n  return 0;\n}`,
    solution_explanation:
      "Bottom-up 1D DP: `dp[x] = min(dp[x], dp[x - coin] + 1)`. Time: O(N * A), Space: O(A).",
  },
];
