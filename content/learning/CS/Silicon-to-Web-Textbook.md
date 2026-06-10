# From Silicon to the Web
### A Crash Course for Computational Mathematicians

---

## Index

**Preface — How to read this book**

### Movement I — The Machine
1. The CPU as a Loop
2. The Instruction Set Architecture
3. Machine Code and Assembly
4. Two Philosophies: CISC and RISC

### Movement II — From Source to Silicon
5. What a Compiler Actually Is
6. The C Language and Native Compilation
7. The Three Stages: Lex, Parse, Generate
8. Bootstrapping and Self-Hosting Compilers

### Movement III — The Operating System
9. What Problem the OS Solves
10. Boot: From Power Button to Kernel
11. Kernel Mode, User Mode, and System Calls
12. Virtual Memory and Process Isolation
13. Scheduling and the Illusion of Parallelism

### Movement IV — Virtual Machines and Interpreters
14. The Idea of a Virtual Machine
15. Bytecode: Code Made of Bytes
16. The Anatomy of CPython
17. Bytecode vs Machine Code: Same Process, Different Audience
18. JIT Compilation: The Best of Both Worlds
19. WebAssembly: A Hybrid

### Movement V — The Web Stack
20. What a Browser Really Is
21. HTTP, HTML, CSS, JavaScript
22. The Sandbox as a Load-Bearing Constraint
23. Node.js: V8 Outside the Browser
24. npm and the JavaScript Ecosystem
25. React, Next.js, and Vercel
26. Postgres, Supabase, and the Backend
27. A Request, End to End
28. WebGPU and the Frontier
29. The Pieces Worth Naming: TypeScript, DOM, Bundlers

**Coda — The Whole Stack in One Picture**

---

## Preface — How to read this book

This book builds the modern computing stack from the silicon up, for someone fluent in math and code but without a CS background. Every chapter takes one layer, shows the concrete problem it solves, what the layer below left open, and the cost it pays. By the end you should be able to answer, for any line of code you write, *what is physically happening on my machine right now*, in a chain that bottoms out at electrons in transistors and tops out at pixels in a browser tab.

Two principles run through everything. **First: every layer is a program written by humans to solve a concrete problem.** Nothing is magic; every abstraction can be opened. **Second: every abstraction is a tradeoff.** Portability vs speed, safety vs control, productivity vs transparency. There is no free lunch — only well-chosen tradeoffs.

---

# Movement I — The Machine

## 1. The CPU as a Loop

Strip a computer to its essentials and you find one thing: a chip running the same operation, billions of times per second:

$$\text{fetch} \to \text{decode} \to \text{execute} \to \text{advance} \to \text{repeat}$$

The CPU has a register called the **program counter** holding the address of the next instruction. Each cycle: read the bytes at that address from RAM, match them against a hardwired table of operation patterns, send signals through internal circuits to perform the operation, update the program counter. That is the entire job of a CPU. Everything you have ever done with a computer is a consequence of this loop running long enough on the right bytes.

Instructions are not text. They are numbers — specific patterns of bytes in RAM. The whole edifice rests on a contract about which byte patterns mean what.

## 2. The Instruction Set Architecture

The **Instruction Set Architecture** (ISA) is the formal specification, published by the chip designer, of every primitive operation the CPU can perform. For each operation, the ISA gives a binary encoding (the byte pattern) and a human-readable name (the mnemonic). On x86-64: byte `0x90` is `nop` ("do nothing"), `0xc3` is `ret` ("return from function"), and a multi-byte sequence encodes `add rax, rbx`.

The ISA is finite — maybe 1000+ instructions on x86, maybe 50 in a clean RISC base. Every program in existence is built by composing operations from this fixed menu.

ISAs are hardware-specific. Bytes meaningful to an x86 chip are nonsense to an ARM chip. This is why software is built separately for different architectures. The ISA is also a stable contract: Intel cannot remove instructions without breaking every program ever compiled, only add new ones. Forty years of additions is why x86 is so baroque.

## 3. Machine Code and Assembly

**Machine code** is the raw bytes the CPU consumes. A compiled program on disk *is* machine code — open one in a hex editor and you see bytes like `55 48 89 e5 c3`.

Humans cannot productively read raw bytes. So the ISA also gives every instruction a short text **mnemonic**. **Assembly language** is just those mnemonics laid out as text, one per line. An **assembler** (e.g. `as`, `nasm`) performs mostly-mechanical transcription from assembly text into machine-code bytes via a lookup table.

```
mov rax, 5     ; load immediate 5 into register rax
add rax, rbx   ; rax ← rax + rbx
ret            ; return (encodes to 0xc3)
```

The crucial point: **assembly is not a different language from machine code. It is a different *notation* for the same thing.** Writing assembly is writing machine code with training wheels. There is no abstraction between them — no decisions for the assembler to make, no optimization, no translation, just textual names for byte patterns.

## 4. Two Philosophies: CISC and RISC

ISAs split into two design camps. **CISC** (Complex Instruction Set Computing), exemplified by x86, accumulates many specialized instructions. **RISC** (Reduced Instruction Set Computing), exemplified by ARM and RISC-V, keeps the instruction set small and uniform, expecting compilers to do more work composing simple primitives. Apple Silicon is ARM. Most servers/laptops are x86. New designs increasingly target RISC-V. Modern high-performance chips actually translate CISC instructions into smaller internal micro-ops before executing them, blurring the philosophical line — but the split still shapes the ISAs you encounter.

---

# Movement II — From Source to Silicon

## 5. What a Compiler Actually Is

A compiler is a program whose input is text in one language and whose output is text (or bytes) in another. That is it. It is not a runtime; it does not execute your code. It *translates* it, statically, before execution begins. A compiler is closer in spirit to Google Translate than to a Python interpreter.

This dissolves a lot of mystery. Writing a compiler is just writing a program that reads text and writes different text. You can write a compiler in Python, in Rust, or in the language you are compiling. There is no special blessing required, and the source language and target language can be anything.

## 6. The C Language and Native Compilation

C is a language designed in the early 1970s to sit one thin layer above assembly. Its primitive operations — arithmetic, memory access, function calls, pointers — map closely to what real CPUs do. This closeness is why C is fast: when a C compiler translates `x = a + b;`, the result is a few machine instructions, not hundreds.

When you compile C with `gcc` or `clang`, the compiler reads your source, makes long sequences of decisions (register allocation, optimization, stack-frame layout), and emits a file full of machine-code bytes targeting a specific ISA + OS. That file is your executable. The OS loads its bytes into memory, points the CPU at them, and the CPU starts fetching. **There is no interpreter, no runtime check, no safety net.** The bytes in the file *are* the program.

You can see this with your own eyes: write a tiny C function, run `gcc -S file.c`, and look at the assembly the compiler chose. This single exercise demystifies compilation more than any explanation.

The cost of C's speed is portability and safety. Native binaries target one ISA + OS. And bugs that touch memory can corrupt anything in the process — the hardware has no notion of your intent. Buffer overflows, the source of decades of security vulnerabilities, are a direct consequence of giving you raw access to memory.

## 7. The Three Stages: Lex, Parse, Generate

Every compiler — C, Python, JavaScript, Rust — has the same three-stage skeleton. Engineering depth varies enormously; the bones are the same.

**Lexing.** A state machine walks the source character by character and groups characters into **tokens**. The string `int x = 5 + 3;` becomes `[KEYWORD("int"), IDENTIFIER("x"), EQUALS, NUMBER(5), PLUS, NUMBER(3), SEMICOLON]`. Straightforward state-machine code; you could write a working lexer in a few hundred lines.

**Parsing.** The parser consumes the flat token sequence and builds a tree capturing program *structure* — the **abstract syntax tree** (AST). The expression above becomes:

```
Assignment(
  target = Variable("x"),
  value  = BinaryOp(op=Plus, left=Number(5), right=Number(3))
)
```

The parser knows the language's grammar and consumes tokens accordingly. Recursive descent is the most readable algorithm; most hand-written parsers use it.

**Code generation.** Walk the AST, emit target instructions for each node. Visit `Assignment`: recursively generate code for the right-hand side (which leaves a value in some register), then emit a store. Real compilers also do enormous amounts of optimization between parsing and codegen — rearranging the tree, eliminating redundant computation, vectorizing loops into SIMD — but the skeleton is always: tree in, instructions out.

The output of code generation does not have to be machine code. It can be assembly, bytecode for a virtual machine, JavaScript, or any other formal language. The choice of target is a design decision, not a structural property of compilation.

## 8. Bootstrapping and Self-Hosting Compilers

If a C compiler is itself a program, what compiled the C compiler? Another C compiler. But what compiled *that* one? The recursion bottoms out in **bootstrapping**: the very first C compiler was written in an earlier language (a subset of B), whose compiler was written in assembly, whose assembler was originally hand-written in raw machine code by a human typing hex bytes from a reference manual at a teletype in the 1970s.

Once a working compiler exists in any form, you can rewrite the compiler in its own language, compile that source with the previous compiler, and now you have a compiler written in itself. This is **self-hosting**. GCC is written in C/C++; Rust's compiler is in Rust; TypeScript's is in TypeScript. Every modern compiler descends, through an unbroken chain of "this version compiled the next version," from a primordial hand-assembled ancestor.

Ken Thompson's 1984 paper *Reflections on Trusting Trust* observes a slightly unsettling consequence: a malicious compiler could insert a backdoor into every future compiler it compiles, and the backdoor would propagate forever even after the source was cleaned. Short and worth reading.

---

# Movement III — The Operating System

## 9. What Problem the OS Solves

Imagine your laptop with no OS. The CPU starts fetching from a fixed address, and whatever bytes are there run with total control: all of RAM, the disk, the keyboard, the network card. One program, no boundaries. This is how the earliest computers worked.

It breaks down the moment you want anything realistic: multiple programs at once, isolation between them, portability across hardware, abstract file/network access, fault tolerance. The **operating system kernel** solves all of these at once. It is the first program to run at boot, never stops running, and mediates every interaction between user programs and hardware.

## 10. Boot: From Power Button to Kernel

Press power. Electricity flows. The CPU wakes up doing the only thing it knows: fetching from a hardwired address. There the motherboard manufacturer placed firmware (BIOS/UEFI), which does basic hardware checks, locates a bootable disk, reads the first chunk into RAM, and jumps to it. That chunk is the **bootloader**. Its job is to find the OS kernel on disk, load it into RAM, and jump to it. Now the kernel is running on the bare CPU, and from this moment until shutdown **the kernel never stops running.**

## 11. Kernel Mode, User Mode, and System Calls

The hardware enforces a separation. The CPU has an internal flag — essentially one bit — saying "kernel mode" or "user mode." Some instructions (talk to disk controllers, reprogram memory mappings, disable interrupts) only execute when the bit says kernel. If user-mode code attempts them, the CPU refuses and traps into the kernel.

**The kernel runs in kernel mode. Every other program runs in user mode.** This is enforced by silicon, not convention. A user-mode program *physically cannot* directly touch hardware. It is trapped in a padded room.

The only way out is a **system call** — a specific machine instruction (on x86-64, literally `syscall`) whose only purpose is "transfer control into the kernel in a controlled way." When your Python code does `open("file.txt")`, CPython eventually executes a `syscall` instruction. The CPU flips the mode bit to kernel and jumps to a pre-registered kernel function. The kernel inspects what was requested (a number in a register identifies the syscall — `open`, `read`, `write`, etc.), checks permissions, performs the privileged operation (talking to a disk driver), and returns — flipping the bit back to user mode and resuming the caller.

**Every interaction your programs have with the outside world flows through syscalls.** Files, network packets, screen pixels, keystrokes. There is no other path. A typical Python script triggers thousands of syscalls just to start up. On Linux, `strace python script.py` shows the firehose.

## 12. Virtual Memory and Process Isolation

**This is the most important OS concept. If you understand only one thing about operating systems, make it this.**

Question: Chrome and your terminal both run in the same physical RAM. What stops Chrome from reading your terminal's memory?

Answer: **They never use the same addresses, even when they appear to.** When a program asks for memory and gets back a pointer like `0x7f8a4c001000`, that address is *virtual*. It is not a real location in the RAM chip. The kernel maintains a **page table** — a data structure mapping virtual addresses (what the process sees) to physical addresses (where data actually lives). On every memory access, a hardware unit called the **MMU** (Memory Management Unit), sitting between the CPU and RAM, intercepts the access, looks up the virtual address in the current process's page table, finds the corresponding physical address, and forwards the access.

Every memory access goes through this translation. The MMU is silicon designed to do these lookups fast enough not to bottleneck the CPU.

The magical consequence: **every process has its own page table.** When the scheduler switches from running Chrome to running your terminal, it tells the MMU "switch to this other page table." Now the same virtual addresses point to different physical memory. Chrome's `0x7f8a4c001000` and your terminal's `0x7f8a4c001000` are unrelated locations. **Chrome cannot read your terminal's memory because it cannot even *name* it.** No virtual address Chrome can compute maps to the physical bytes where your terminal's secrets live. Isolation is not a check the kernel performs on each access — it is a structural impossibility enforced by hardware on every memory operation.

Almost every security guarantee you rely on rests on this. Process isolation, the browser sandbox (which works partly by running each tab as its own process), the inability of one program to crash another — all downstream of MMU-enforced virtual memory.

## 13. Scheduling and the Illusion of Parallelism

A CPU core does exactly one thing at a time. Eight cores: eight things at once, period. Yet your laptop runs hundreds of processes. How?

The kernel plays a shell game. It runs process A for, say, 5 milliseconds. Then a hardware timer fires an **interrupt** — a forcible transfer of control back to the kernel. The kernel saves all of A's CPU state (every register, the program counter) into memory, picks process B to run next, restores B's saved state into the registers, switches the MMU to B's page table, and jumps back to where B left off. From A's perspective, nothing happened — it was suspended and resumed atomically. **The illusion of parallelism is manufactured entirely by aggressive time-slicing.** This swap is called a **context switch**; the part of the kernel deciding who runs next is the **scheduler**.

---

# Movement IV — Virtual Machines and Interpreters

## 14. The Idea of a Virtual Machine

We have a clean picture of compilation: source → machine code → CPU executes. This works well for languages whose primitives map onto hardware, like C. But Python's `+` is not one hardware operation — it might add ints, lists, strings, or invoke a user-defined `__add__` on an arbitrary object. Compiling it directly to machine code would require hundreds of instructions per use, all calling into a runtime library to handle dynamic dispatch.

Alternative: **invent your own imaginary CPU.** Design an instruction set tailored to your language — operations like "call this method," "look up this attribute," "create a list." Then write a program, in some real language like C, that *pretends* to be that imaginary CPU: it reads your made-up instructions one at a time and simulates their effects.

That program is a **virtual machine**. It is a CPU implemented in software instead of silicon. The instructions it consumes are called **bytecode**, because each instruction is typically encoded as one byte. A VM is "virtual" in the sense that it behaves *as if* there were a second processor that natively understood the bytecode — but there isn't, and the simulation is done by software running on the real CPU.

This is what CPython is. What V8 is. What the JVM is. Each is a program that simulates an imaginary processor customized for the language it implements. Inside each is a loop that fetches bytecode instructions and dispatches on opcode.

## 15. Bytecode: Code Made of Bytes

After parsing, the compiler has an AST in memory. The most obvious way to execute it is a recursive function `execute(node)` walking the tree and acting on each node — a **tree-walking interpreter**. It works, but it is slow: every loop iteration re-traverses the same tree, re-checking node types and following pointers scattered across memory.

The optimization: walk the tree once, in advance, and write down a flat linear sequence of primitive steps that accomplishes what the tree meant. Then at runtime just march through the flat sequence. No tree, no type checks, no pointer chasing — just a contiguous array of small integers saying what to do next.

That sequence is bytecode. The phrase means literally what it says: code made of bytes. A flat array of one-byte opcodes (sometimes with one-byte arguments) sitting in memory.

For `def f(a, b): return a + b`, the bytecode is roughly:

```
LOAD_FAST    a       # push local variable a onto the stack
LOAD_FAST    b       # push local variable b onto the stack
BINARY_OP    +       # pop two, add, push result
RETURN_VALUE         # pop top, return it
```

You can see this yourself:
```python
import dis
def f(a, b): return a + b
dis.dis(f)
```

A useful metaphor: **a player piano**. A player piano is a fixed mechanical machine — levers, hammers, strings — that reads a paper roll with holes punched in it. Each hole position triggers a hammer to strike a string. The roll doesn't "contain music"; it's just holes. The piano doesn't "know" the song; it just reacts to holes as the roll passes through. **The piano is the interpreter. The roll is the bytecode.** The piano was built once. The roll is generated fresh from your `.py` file each time.

## 16. The Anatomy of CPython

CPython is a program written in C by the Python developers. Its source lives on GitHub. Years ago, that source was compiled by a C compiler into a native machine-code binary — the file called `python3` on your computer. **You do not need a C compiler to run Python.** The C compiler did its job once, on a build server. The output binary is self-contained machine code for your CPU. C is nowhere in the runtime picture.

When you type `python3 script.py`:

1. The OS loads the `python3` binary into memory and executes its machine code. The CPU is now running CPython's compiled instructions.
2. CPython reads `script.py` from disk via syscalls.
3. CPython's lexer (its compiled machine code, originally from C source) tokenizes the text.
4. CPython's parser builds an AST.
5. CPython's bytecode compiler walks the AST and emits a flat array of bytecode opcodes.
6. CPython's **dispatch loop** — a giant while-loop with a switch statement on opcode — reads the bytecode, one opcode at a time, and jumps to the appropriate handler. Conceptually:

```
pc = 0
while True:
    opcode = instructions[pc]; pc += 1
    switch opcode:
        case LOAD_FAST:    push(locals[instructions[pc]]); pc += 1
        case BINARY_OP:    b = pop(); a = pop(); push(a + b); pc += 1
        case RETURN_VALUE: return pop()
        ...
```

This loop, originally written in C, was compiled into machine code when CPython was built. That stretch of machine code sits inside `python3` and is what your real CPU executes. Your bytecode is **data** the dispatch loop reads. Your bytecode never touches the real CPU directly.

`.pyc` files in `__pycache__` are simply cached bytecode, so subsequent runs can skip the lex/parse/compile steps.

## 17. Bytecode vs Machine Code: Same Process, Different Audience

A sharp question: **if generating bytecode is "compilation," and generating machine code is also "compilation," what's the difference?**

The *process* is identical. Both lex, parse, and emit instructions. The difference is who consumes the output.

| Compiler | Output | Consumer |
|---|---|---|
| GCC | x86-64 machine code | Real CPU (silicon) |
| CPython's `compile()` | Python bytecode | CPython's dispatch loop (software) |
| `javac` | JVM bytecode | The JVM (software) |
| TypeScript compiler | JavaScript source | A JS engine (which compiles further) |
| Rust's `rustc` | Native machine code | Real CPU |

**A compiler's output is only meaningful relative to whatever executes it.** GCC's output is meaningful to silicon — the chip exists, fabricated from transistors, ready to fetch and execute x86 instructions. CPython's bytecode compiler's output is meaningful to the dispatch loop — a software simulation of an imaginary CPU customized for Python's needs.

The phrase "Python is interpreted, C is compiled" is misleading. Both involve compilation. The accurate phrasing: **C compiles to instructions that hardware executes directly; Python compiles to instructions that require a software interpreter to execute.** "Compiled vs interpreted" isn't a property of the language — it's a property of how far down the stack compilation stops before execution takes over.

Why bother with bytecode? Three reasons: hardware ISAs are too low-level for high-level semantics (you'd need a runtime library either way); bytecode is portable across architectures; and the interpreter mediates safety — every operation can be checked. The cost is speed: a simulated CPU is slower than a real one, which is why CPython is roughly 50× slower than C on tight numeric loops.

## 18. JIT Compilation: The Best of Both Worlds

The slowness of pure interpretation can be partly recovered by adding a *second* compilation step that happens at runtime. This is **just-in-time compilation** (JIT).

A JIT-equipped VM starts out interpreting bytecode normally. It also profiles: which functions are called repeatedly, which loops are hot. When it identifies a hot piece of code, it pauses, runs that bytecode through a second compiler that translates bytecode into native machine code for the actual CPU, stores the result in memory, and redirects execution into it. The hot function now runs at near-native speed. Cold code keeps being interpreted. If runtime assumptions break, the JIT discards the compiled version and falls back.

So a JIT-equipped VM has two compilers stacked:
1. **Source → bytecode**, run once when the program loads.
2. **Bytecode → machine code**, run on demand at runtime for hot paths.

**V8 (JavaScript) does this aggressively** — modern JS runs within 2-3× of C on numeric workloads. **CPython historically does not JIT** (work is underway to add one). **PyPy** is an alternative Python with a JIT, often 5-10× faster than CPython on compute-heavy code. **The JVM** has had a sophisticated JIT (HotSpot) for decades.

## 19. WebAssembly: A Hybrid

**WebAssembly** (Wasm) is a fascinating point on the spectrum. It is a bytecode format — a low-level instruction set for an imaginary CPU, similar in spirit to LLVM IR — but the imaginary CPU was designed to be **trivially translatable to real CPUs**. Browsers don't interpret Wasm; they compile it to native machine code on load, almost instantly. So Wasm gets you portability, sandbox safety, *and* near-native speed.

This is the first time the web has had a proper compilation target that isn't JavaScript. Write Rust, C++, or Go, compile to Wasm, ship it to a browser, and it runs at speeds JavaScript's JIT cannot match. Pyodide runs Python in a browser tab via Wasm. Figma's rendering engine is C++ shipped as Wasm.

---

# Movement V — The Web Stack

## 20. What a Browser Really Is

A browser is a program that does exactly three things, on which everything else is built:

1. **It speaks HTTP** — fetches resources from servers.
2. **It renders HTML and CSS** — turns a structured document into a visual layout.
3. **It executes JavaScript** — runs code, written by strangers, inside a sandboxed virtual machine.

That is the whole job. Tabs, bookmarks, password managers, dev tools — features bolted on top of those three.

## 21. HTTP, HTML, CSS, JavaScript

**HTTP** is the protocol by which browsers and servers exchange data. Text-based, stateless, request-response: the client sends a request (method like GET/POST, URL, headers, optional body), the server returns a response (status code, headers, body). Status codes group into 2xx (success), 3xx (redirect), 4xx (client error), 5xx (server error). Underneath HTTP sits TCP/IP, which sits on Ethernet/Wi-Fi, which sits on physical signals.

**HTML** is a tree-structured document format. Tags like `<h1>`, `<p>`, `<div>` describe the *structure*. The browser parses HTML text into an in-memory tree called the **DOM** (Document Object Model). The DOM is what JavaScript manipulates and what gets rendered to pixels.

**CSS** is a separate language for *appearance*: colors, fonts, sizes, positions, animations. The separation of structure (HTML) from appearance (CSS) is foundational.

**JavaScript** is the programming language the browser executes. Originally added in 1995 to make pages slightly interactive. For about 25 years it was the *only* language that ran in browsers — not because well-designed (it was written in 10 days), but because Netscape shipped it and it stuck. The forced monoculture is the historical reason the JS ecosystem is so enormous.

## 22. The Sandbox as a Load-Bearing Constraint

The most important constraint shaping the web: **when you visit a site, you download code written by strangers and run it on your computer.** The browser must protect you from that code.

The protection is the **sandbox**. JavaScript in a browser tab cannot read or write files on your disk, open arbitrary network connections (only to the same origin or via opt-in CORS), access other tabs' data, talk to hardware directly, or run native code. The sandbox is implemented with multiple layers: each tab runs as a separate OS process (leveraging MMU-enforced isolation), and within each process the JS engine adds further restrictions.

Once you see the sandbox as load-bearing, the rest of the web makes sense. WebAssembly exists to let other languages run inside the sandbox. WebGPU exists to give JS GPU access without breaking it. Frameworks exist to make sandboxed code productive. Backends exist because some operations *cannot* happen in the sandbox.

## 23. Node.js: V8 Outside the Browser

Around 2009, Ryan Dahl took **V8** — Google's open-source JavaScript engine, trapped inside Chrome — wrapped it in a standalone C++ program, and bolted on a filesystem API, networking, processes, and modules. The result was a binary called `node`. JavaScript was now a general-purpose language.

$$\text{Node.js} = \text{V8} + \text{standard library} + \text{event loop}$$

Two consequences mattered. **Cultural**: web developers already knew JavaScript and could now reuse the skill on the server. **Technical**: Node bet on a single-threaded **event loop** instead of thread-per-request. When code needs to wait for something slow — a database query, a file read — it registers a callback and immediately returns to handling other work. When the slow operation completes, the callback fires. Same pattern as Python's `asyncio`, but Node was async-first from day one. For I/O-bound web workloads, this scales efficiently.

Today Node is the runtime under nearly every JS build tool, bundler, framework, and dev tool. Even if you never write a Node server, you use Node every day if you work on any web project.

## 24. npm and the JavaScript Ecosystem

**npm** is the package manager bundled with Node — pip for JavaScript. `npm install react` downloads `react` and all transitive dependencies into `node_modules`. The `package.json` file records direct dependencies. The `node_modules` folder is famously gigantic: JS culture favors tiny single-purpose packages, so a typical project pulls thousands of them transitively.

## 25. React, Next.js, and Vercel

**React** (Facebook, 2013) is a library that lets you describe UI as a function of state. You write **components** — small functions taking data and returning a description of what to render. React diffs the new description against the previous and updates the DOM minimally. The mental model is declarative: "given state $s$, the UI should look like $f(s)$"; React handles the rest. It is the PyTorch of frontend.

**Next.js**, built by Vercel, is a *framework* on top of React. React handles rendering. A real website also needs routing, server-side rendering, API endpoints, image optimization, and a build pipeline. Next.js packages all of this with sensible defaults. If React is PyTorch, Next.js is PyTorch Lightning.

**Vercel** is the company behind Next.js and a host. You `git push`; Vercel builds and deploys to a global edge network.

## 26. Postgres, Supabase, and the Backend

**PostgreSQL** is the mature, boring, excellent default relational database — SQL, ACID, rich types, decades of polish. The NumPy of databases.

**Supabase** is Postgres-as-a-service with batteries included: hosted Postgres + auto-generated REST and realtime APIs over your tables + authentication + file storage, with row-level security in the database deciding who can see what. The pitch: instead of writing a custom backend that talks to Postgres, let Supabase expose the database directly to the frontend. For solo developers, this collapses weeks of backend boilerplate into an afternoon. Positioned as open-source Firebase.

The structural shift Supabase represents is that **the database is the API**. Custom backends, traditionally the home of business logic, are replaced by SQL views, database functions, and row-level security policies. Not right for everything — complex business logic still wants a real backend — but for many applications, dramatically simpler.

## 27. A Request, End to End

Trace one request through everything. You visit a Next.js app on Vercel with a Supabase backend.

1. You type a URL. The browser performs DNS lookup (translating the domain to an IP address) via syscalls into the OS networking stack.
2. The browser opens a TCP connection and sends an HTTP GET. Each byte travels through the OS network stack, out the network card driver, across Wi-Fi, through routers, to a Vercel edge server.
3. Vercel runs your Next.js code — JavaScript executing inside a Node.js (V8) process on Vercel's machines.
4. Your code may query Supabase. Another HTTP request, server-to-server.
5. Supabase translates it into SQL, runs it against Postgres. Postgres reads from disk via syscalls, returns rows.
6. Supabase serializes to JSON and returns to your Next.js code.
7. Next.js interpolates data into React components and renders to an HTML string on the server.
8. Vercel returns an HTTP response containing HTML plus references to JS/CSS bundles.
9. Your browser parses HTML into a DOM, fetches the bundles, executes the JavaScript inside V8, which "hydrates" the static HTML into a live React app.
10. Pixels appear, manufactured by the browser's rendering engine from the DOM and CSS, drawn via GPU calls that go through the OS graphics driver to actual GPU silicon.

Every layer in this book appears. Syscalls. Process isolation. Virtual memory. Bytecode interpretation (V8 running your JS). JIT compilation (V8 JIT-ing hot paths). The OS scheduler juggling Node, Postgres, the browser. Network stacks. Compilers (the bundler, React, TypeScript). Concrete, comprehensible work all the way down.

## 28. WebGPU and the Frontier

For a long time the GPU was inaccessible from the web. **WebGL** brought graphics-oriented GPU access (a port of OpenGL ES). **WebGPU**, finalized in 2023, is the successor — modeled on Vulkan/Metal, exposing **compute shaders** (general-purpose GPU programs). This is what makes running real neural networks in a browser viable. `transformers.js` and WebLLM run quantized LLMs directly in a Chrome tab through WebGPU, with no server. For inference-efficiency research, this is a deployment target where every constraint matters more than usual, and the prize is "your model runs on a billion devices with no infrastructure cost."

## 29. The Pieces Worth Naming: TypeScript, DOM, Bundlers

**TypeScript** is JavaScript plus a structural static type system. You write TypeScript, the compiler checks types and emits plain JavaScript. Nearly every serious JS codebase uses it. To Python type hints + mypy, but more deeply integrated and more universally adopted. Given any background where types matter, you'd find TypeScript far more pleasant than raw JavaScript.

**The DOM** is the in-memory tree representation of an HTML page that JS manipulates. When React "re-renders," it computes a new desired DOM and diffs it. The DOM is a *runtime* concept — it exists only inside a running browser tab. Understanding it as a tree of objects, not a string of HTML, is the leap that makes frontend programming click.

**Bundlers** (Webpack, Vite, esbuild, Turbopack) take your source files and `node_modules` dependencies and smoosh them into a few optimized files the browser can download efficiently. They handle tree-shaking, minification, code-splitting, and dependency resolution. They are the `make` of the JavaScript world. Vite and esbuild — written in Go and Rust — made bundling fast enough that the historical pain mostly went away.

---

## Coda — The Whole Stack in One Picture

When you write a line of Python that ends up rendering a pixel in someone else's browser, you have invoked, at minimum:

- **Silicon** executing machine code defined by an ISA, governed by privilege levels, managed by an MMU translating virtual addresses to physical RAM.
- **The kernel** — a C program loaded at boot, never paused, mediating every interaction with hardware via syscalls, scheduling processes via context switches, isolating them via per-process page tables.
- **Native programs** — your shell, editor, language runtimes (CPython, V8, Node, Postgres) — written mostly in C/C++, compiled ahead of time by self-hosting compilers whose lineage traces back to a hand-assembled ancestor in the 1970s.
- **Virtual machines** — the dispatch loops inside CPython, V8, and the JVM — simulating imaginary CPUs by reading bytecode and reacting to opcodes, themselves running on native code.
- **Bytecode** — the intermediate format your dynamic-language source is compiled into, a flat array of opcodes meaningful only to the matching VM.
- **JIT compilation** — the second compilation step at runtime, translating hot bytecode to native machine code.
- **The web platform** — HTTP carrying requests over TCP/IP carrying packets over physical media; HTML parsed into DOMs; CSS rendered to pixels; JavaScript executed inside browser sandboxes; all isolated by the same MMU-enforced boundaries the kernel uses for processes.
- **Frameworks** — React, Next.js, Vercel, Supabase, Postgres — productive abstractions on top of all of this, so you can think in terms of "components and data" instead of "syscalls and packets."

Every layer was built by humans solving concrete problems. Every layer can, in principle, be opened and read. The path from electrons to pixels is long but unbroken and knowable. There is no point at which understanding has to stop. The stack rewards curiosity at every level.

The two highest-leverage exercises if you want to make this real:

1. **Write a tiny interpreter.** Peter Norvig's "Lispy" implements a working Lisp interpreter in about 100 lines of Python. Doing this once collapses the abstraction between "language" and "program that processes a language" forever.

2. **Compile a C function and read the assembly.** Write a five-line C function, run `gcc -S file.c`, and look at the output. Watch your code become assembly, become bytes, run on your CPU. The chain from text to silicon will never feel mysterious again.

Welcome to the stack.
