import { VideoConfig } from "./types.ts";

export const PRESETS: Record<string, VideoConfig> = {
  // ──────────────────────────────────────────────
  // How Banks Make Money (explainer)
  // ──────────────────────────────────────────────
  banks: {
    title: "How Banks Make Money",
    fps: 30,
    resolution: "1080p",
    theme: "dark_minimal",
    scenes: [
      {
        id: "scene_1",
        title: "Introduction",
        description: "Have you ever wondered how banks actually make money? It's not just storing your cash — they run a carefully balanced financial engine.",
        duration: 6,
        transition: "fade",
        background: { type: "gradient", value: "from-[#050505] via-[#0a1628] to-[#050505]" },
        elements: [
          { type: "heading", text: "How Banks Make Money 💰", level: "h1", alignment: "center", gradient: "from-blue-400 to-emerald-400" },
          { type: "text", text: "The simple mechanics behind the banking business model", fontSize: "xl", alignment: "center", color: "text-slate-400" },
        ],
      },
      {
        id: "scene_2",
        title: "The Core Business: Interest Rate Spread",
        description: "At its simplest, banking is about the spread. They borrow money from depositors at low rates and lend it out at higher rates. The difference is called the Net Interest Margin.",
        duration: 8,
        transition: "slide_left",
        background: { type: "gradient", value: "from-[#050505] via-[#0a1628] to-[#050505]" },
        elements: [
          { type: "heading", text: "The Interest Rate Spread 📊", level: "h2", alignment: "left" },
          { type: "text", text: "Banks pay you ~0.5% on your savings. They charge borrowers ~6% on loans.", fontSize: "lg", className: "mt-2" },
          { type: "callout", text: "Net margin: 5.5% — this is called the Net Interest Margin (NIM)", variant: "highlight", icon: "💡" },
          { type: "list", items: ["💰 Depositors get: 0.5% interest", "🏦 Mortgages: 6-7% interest", "💳 Credit Cards: 15-25% interest"], style: "icon", icon: "•" },
        ],
      },
      {
        id: "scene_3",
        title: "Fractional Reserve Banking",
        description: "Banks are allowed to lend out most of the money you deposit. If you deposit $1000, the bank might keep $100 in reserve and lend out $900. That $900 gets deposited in another bank, which lends out $810, and so on. This is how money multiplies.",
        duration: 10,
        transition: "slide_up",
        background: { type: "gradient", value: "from-[#050505] via-[#1a0a05] to-[#050505]" },
        elements: [
          { type: "heading", text: "Fractional Reserve Banking 🔄", level: "h2", alignment: "left" },
          { type: "text", text: "Banks don't keep all your money — they lend most of it out, creating new money in the process.", fontSize: "base", className: "mt-1" },
          { type: "callout", text: "With a 10% reserve requirement, an initial $1000 deposit can create up to $10,000 in new money!", variant: "tip", icon: "✨" },
          { type: "list", items: ["🏦 You deposit: $1,000", "📋 Bank keeps: $100 (reserve)", "➡️ Bank lends: $900", "🔄 That $900 becomes someone else's deposit..."], style: "icon", icon: "→" },
        ],
      },
      {
        id: "scene_4",
        title: "Other Revenue Streams",
        description: "Beyond lending, banks make money from fees, investment products, and payment processing. Overdraft fees alone generate billions annually.",
        duration: 7,
        transition: "slide_right",
        background: { type: "gradient", value: "from-[#050505] via-[#281005] to-[#050505]" },
        elements: [
          { type: "heading", text: "Beyond Lending: Other Revenue 💳", level: "h2", alignment: "left" },
          { type: "list", items: ["💸 Overdraft & account fees", "📈 Investment banking & trading", "💳 Payment processing (merchant fees)", "🏦 Wealth management & advisory"], style: "icon", icon: "•" },
          { type: "callout", text: "Big banks like JPMorgan Chase earn $15B+ annually from fees alone", variant: "info", icon: "📊" },
        ],
      },
      {
        id: "scene_5",
        title: "Summary",
        description: "In summary, banks make money by borrowing cheap and lending expensive, leveraging deposits through fractional reserve banking, and charging fees for services. Understanding this helps you make smarter financial decisions.",
        duration: 6,
        transition: "fade",
        background: { type: "gradient", value: "from-[#050505] via-[#0a1628] to-[#050505]" },
        elements: [
          { type: "heading", text: "Key Takeaways 🎯", level: "h2", alignment: "center" },
          { type: "list", items: ["📊 Interest spread is the core business model", "🔄 Fractional reserve creates money multiplier", "💳 Fees add billions in revenue", "🧠 Understanding this makes you a smarter customer"], style: "check" },
        ],
      },
    ],
  },

  // ──────────────────────────────────────────────
  // How Money Moves Between Banks (with animations)
  // ──────────────────────────────────────────────
  money_transfer: {
    title: "How Money Moves Between Banks",
    fps: 30,
    resolution: "1080p",
    theme: "cyberpunk",
    scenes: [
      {
        id: "scene_1",
        title: "Introduction to Bank Transfers",
        description: "When you send money from one bank to another, it doesn't just teleport. A complex chain of interbank messaging and settlement systems makes it happen.",
        duration: 6,
        transition: "fade",
        background: { type: "gradient", value: "from-[#08020f] via-[#1a052e] to-[#010103]" },
        elements: [
          { type: "heading", text: "How Money Moves Between Banks 🌐", level: "h1", alignment: "center", gradient: "from-fuchsia-400 to-cyan-400" },
          { type: "text", text: "The hidden infrastructure behind every wire transfer", fontSize: "lg", alignment: "center", color: "text-slate-400" },
        ],
      },
      {
        id: "scene_2",
        title: "Diagram: Bank A → Bank B",
        description: "Let's visualize a $100 transfer from Alice at Bank A to Bob at Bank B. The money passes through a central clearing system.",
        duration: 10,
        transition: "slide_left",
        background: { type: "gradient", value: "from-[#08020f] via-[#120825] to-[#010103]" },
        elements: [
          { type: "heading", text: "The Transfer Path 🛤️", level: "h2", alignment: "center", className: "mb-4" },
          // Positioned diagram nodes
          { type: "node", label: "Bank A 🏦", icon: "🏦", x: "15%", y: "55%", size: "md", color: "#a78bfa", pulse: false },
          { type: "node", label: "Clearing House 🏛️", icon: "🏛️", x: "50%", y: "35%", size: "md", color: "#22d3ee", pulse: true },
          { type: "node", label: "Bank B 🏦", icon: "🏦", x: "85%", y: "55%", size: "md", color: "#34d399", pulse: false },
          // Animated money
          { type: "animated", content: "💰", x: "15%", y: "55%", fontSize: "2.5rem",
            animations: [{ type: "move", waypoints: [{ x: "15%", y: "55%" }, { x: "50%", y: "35%" }, { x: "85%", y: "55%" }], duration: 6, repeat: "infinite", ease: "easeInOut" }]
          },
        ],
      },
      {
        id: "scene_3",
        title: "The SWIFT Network",
        description: "SWIFT (Society for Worldwide Interbank Financial Telecommunication) is the messaging network banks use to communicate transfer instructions. It handles over 40 million messages per day.",
        duration: 8,
        transition: "slide_right",
        background: { type: "gradient", value: "from-[#08020f] via-[#1a052e] to-[#010103]" },
        elements: [
          { type: "heading", text: "SWIFT Messaging Network 📨", level: "h2", alignment: "left" },
          { type: "text", text: "SWIFT doesn't move money — it sends secure payment instructions between 11,000+ institutions across 200+ countries.", fontSize: "base", className: "mt-2" },
          { type: "callout", text: "SWIFT handles ~$5 trillion in transaction instructions per day!", variant: "info", icon: "🌍" },
          { type: "text", text: "Each message follows strict ISO 20022 standards so all banks read the instructions the same way.", fontSize: "sm", color: "text-slate-400" },
        ],
      },
      {
        id: "scene_4",
        title: "Settlement: The Real Final Step",
        description: "The message is just an instruction. The actual settlement happens through accounts banks hold with each other or at a central bank like the Federal Reserve.",
        duration: 8,
        transition: "slide_up",
        background: { type: "gradient", value: "from-[#08020f] via-[#0a1628] to-[#010103]" },
        elements: [
          { type: "heading", text: "Settlement: Where the Money Actually Moves 🏛️", level: "h2", alignment: "left" },
          { type: "text", text: "Banks hold reserve accounts at the central bank. When a transfer settles, the central bank debits Bank A's account and credits Bank B's.", fontSize: "base", className: "mt-2" },
          { type: "callout", text: "In the US, the Fedwire system settles large payments in real-time — each transaction is final and irrevocable", variant: "warning", icon: "⚡" },
        ],
      },
      {
        id: "scene_5",
        title: "Summary",
        description: "So when you hit send on a bank transfer, your money travels through messaging networks like SWIFT, then settles through central bank accounts. The whole system is built on trust, standards, and carefully managed ledgers.",
        duration: 6,
        transition: "fade",
        background: { type: "gradient", value: "from-[#08020f] via-[#0a1628] to-[#010103]" },
        elements: [
          { type: "heading", text: "The Full Picture 🎯", level: "h2", alignment: "center" },
          { type: "list", items: ["📨 SWIFT sends the payment instruction", "🏛️ Clearing houses process & net positions", "💵 Central bank settles the final transfer", "✅ Money arrives in the destination account"], style: "check" },
        ],
      },
    ],
  },

  // ──────────────────────────────────────────────
  // JavaScript Closures (code-focused)
  // ──────────────────────────────────────────────
  closure: {
    title: "JavaScript Closures",
    fps: 30,
    resolution: "1080p",
    theme: "dark_minimal",
    scenes: [
      {
        id: "scene_1",
        title: "Introduction",
        description: "Today we are demystifying JavaScript closures. A closure is created when a nested function retains access to variables declared in its parent execution scope, even after the parent has finished executing.",
        duration: 5,
        transition: "fade",
        background: { type: "gradient", value: "from-[#080810] via-[#101226] to-[#010103]" },
        elements: [
          { type: "heading", text: "JS Closures 🔒", level: "h1", alignment: "center", gradient: "from-accent to-emerald-400" },
          { type: "text", text: "Lexical Scope Retention Explained", fontSize: "lg", alignment: "center", color: "text-slate-400" },
        ],
      },
      {
        id: "scene_2",
        title: "The Code",
        description: "A parent function declares a local variable 'count' and returns an inner function that increments and prints count.",
        duration: 8,
        transition: "slide_left",
        background: { type: "solid", value: "#050505" },
        elements: [
          { type: "heading", text: "The Code 💻", level: "h2", alignment: "left" },
          { type: "code", code: "function createCounter() {\n  let count = 0;\n  \n  return function increment() {\n    count++;\n    console.log(count);\n  };\n}", language: "javascript", highlightedLines: [1, 2, 4, 5, 6, 7], fileName: "closure.js" },
        ],
      },
      {
        id: "scene_3",
        title: "How It Works",
        description: "Normally, when createCounter finishes, 'count' would be destroyed. But because increment references it, JavaScript preserves the variable in a closure.",
        duration: 7,
        transition: "slide_right",
        background: { type: "solid", value: "#050505" },
        elements: [
          { type: "heading", text: "How Closures Work 🧠", level: "h2", alignment: "left" },
          { type: "list", items: ["🏗️ createCounter() executes, creating count = 0", "📤 Returns the increment function", "🧠 increment keeps a reference to count's scope", "🔄 count is NOT garbage collected", "✅ Each call to increment() sees the same count"], style: "icon", icon: "•" },
          { type: "callout", text: "A closure is the combination of a function bundled together with references to its surrounding state (the lexical environment)", variant: "highlight", icon: "🔑" },
        ],
      },
    ],
  },

  // ──────────────────────────────────────────────
  // JavaScript Event Loop
  // ──────────────────────────────────────────────
  event_loop: {
    title: "JS Event Loop",
    fps: 30,
    resolution: "1080p",
    theme: "cyberpunk",
    scenes: [
      {
        id: "scene_1",
        title: "Introduction",
        description: "JavaScript is single-threaded but non-blocking. The Event Loop is the mechanism that coordinates synchronous execution with asynchronous callbacks.",
        duration: 5,
        transition: "fade",
        background: { type: "gradient", value: "from-[#0d011c] via-[#21023c] to-[#010103]" },
        elements: [
          { type: "heading", text: "JS Event Loop 🔄", level: "h1", alignment: "center", gradient: "from-fuchsia-400 to-cyan-400" },
          { type: "text", text: "Concurrency Model Demystified", fontSize: "lg", alignment: "center", color: "text-slate-400" },
        ],
      },
      {
        id: "scene_2",
        title: "The Code",
        description: "Let's trace what happens with this simple async snippet.",
        duration: 7,
        transition: "slide_left",
        background: { type: "solid", value: "#050505" },
        elements: [
          { type: "heading", text: "Async Example 📝", level: "h2", alignment: "left" },
          { type: "code", code: "console.log('Start');\n\nsetTimeout(() => {\n  console.log('Timeout!');\n}, 100);\n\nconsole.log('End');", language: "javascript", highlightedLines: [3, 4, 5] },
        ],
      },
      {
        id: "scene_3",
        title: "The Flow Diagram",
        description: "Let's visualize what happens: Start runs, setTimeout hands the callback to Web APIs, End runs, then after 100ms the callback moves to the queue, and the Event Loop finally pushes it to the call stack.",
        duration: 10,
        transition: "slide_up",
        background: { type: "gradient", value: "from-[#0d011c] via-[#1a052e] to-[#010103]" },
        elements: [
          { type: "heading", text: "Execution Flow 🔄", level: "h2", alignment: "center", className: "mb-4" },
          { type: "node", label: "Call Stack 📚", icon: "📚", x: "20%", y: "40%", size: "md", pulse: true },
          { type: "node", label: "Web APIs 🌐", icon: "🌐", x: "50%", y: "20%", size: "md", color: "#22d3ee" },
          { type: "node", label: "Callback Queue 📥", icon: "📥", x: "80%", y: "40%", size: "md", color: "#f472b6" },
          { type: "node", label: "Event Loop ⭕", icon: "⭕", x: "50%", y: "65%", size: "sm", color: "#a78bfa", pulse: true },
          { type: "animated", content: "⚡", x: "20%", y: "40%", fontSize: "2rem",
            animations: [{ type: "move", waypoints: [{ x: "20%", y: "40%" }, { x: "50%", y: "20%" }, { x: "80%", y: "40%" }, { x: "20%", y: "40%" }], duration: 5, repeat: "infinite", ease: "easeInOut" }]
          },
        ],
      },
    ],
  },

  // ──────────────────────────────────────────────
  // QuickSort Visualizer
  // ──────────────────────────────────────────────
  quicksort: {
    title: "QuickSort Visualizer",
    fps: 30,
    resolution: "1080p",
    theme: "gruvbox",
    scenes: [
      {
        id: "scene_1",
        title: "Introduction",
        description: "QuickSort is a divide-and-conquer algorithm. It selects a pivot, partitions elements around it, and recursively sorts the sub-arrays.",
        duration: 5,
        transition: "fade",
        background: { type: "gradient", value: "from-[#282828] via-[#1d2021] to-[#3c3836]" },
        elements: [
          { type: "heading", text: "QuickSort 📊", level: "h1", alignment: "center", gradient: "from-[#fe8019] to-[#fabd2f]" },
          { type: "text", text: "Divide & Conquer Sorting", fontSize: "lg", alignment: "center", color: "text-[#a89984]" },
        ],
      },
      {
        id: "scene_2",
        title: "The Algorithm",
        description: "Here is the recursive QuickSort implementation. The key is the partition step that picks a pivot and rearranges elements.",
        duration: 8,
        transition: "slide_left",
        background: { type: "solid", value: "#1d2021" },
        elements: [
          { type: "heading", text: "Recursive Implementation 🧮", level: "h2", alignment: "left" },
          { type: "code", code: "function quickSort(arr, low, high) {\n  if (low < high) {\n    let pivotIdx = partition(arr, low, high);\n    quickSort(arr, low, pivotIdx - 1);\n    quickSort(arr, pivotIdx + 1, high);\n  }\n}", language: "typescript", highlightedLines: [3, 4, 5], fileName: "quicksort.ts" },
        ],
      },
      {
        id: "scene_3",
        title: "Stack Depth Visualization",
        description: "Each recursive call pushes a new frame onto the call stack. Here you can see how deep the recursion goes in a typical sort.",
        duration: 8,
        transition: "slide_up",
        background: { type: "solid", value: "#1d2021" },
        elements: [
          { type: "heading", text: "Recursion Stack ⬆️", level: "h2", alignment: "left" },
          { type: "list", items: ["⬆️ quickSort(0, 7) — Full array", "  ⬆️ quickSort(0, 3) — Left half", "    ⬆️ quickSort(0, 1) — Base case", "  ⬆️ quickSort(5, 7) — Right half", "⬇️ Stack unwinds as base cases complete"], style: "icon", icon: "•" },
          { type: "callout", text: "Max depth = O(log n) for average case, O(n) for worst case", variant: "warning", icon: "⚠️" },
        ],
      },
    ],
  },
};
