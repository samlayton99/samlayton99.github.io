# Pre-Lecture—C++ Refresher

## Overview

This is a ground-up refresher for CME 213. The course will be in C++ — and CUDA-flavored C++ for the GPU portions — so the goal here is to build a working mental model of the language, especially the parts that don't exist in Python: explicit memory, pointers vs. references, ownership, templates, and the toolchain.

The single most important thing to internalize before reading further: **C++ exposes the machine where Python hides it**. In Python, every variable is a heap-allocated reference and a garbage collector cleans up after you. You never see addresses, you never free anything, and the only "type" most variables have is whatever the runtime currently thinks they hold. C++ inverts all of this. Most variables live on the stack (small, fast, scope-bound), the type system distinguishes "the thing" from "an address pointing at the thing," and you (or RAII helpers — explained later) are responsible for cleanup. Once that flip lands, the rest of the language follows.

The arc of the document: setup and syntax → the memory model and pointers → ownership and RAII → object orientation → generics and lambdas → the standard library → build tools → CUDA additions. Read top to bottom the first time. The headers double as an index, and the final section is a cheat sheet for fast lookup later.

## Key Concepts

Compilation toolchain, headers and namespaces, stack vs. heap, pointers, references, `const` and access-path mutability, `nullptr`, arrays and pointer decay, `new`/`delete`, RAII, smart pointers, structs vs. classes, constructors/destructors, `this`, operator overloading, inheritance, virtual functions, slicing and polymorphism, `static_cast`, templates, lambdas, capture groups, exceptions, iterators and iterator categories, `<algorithm>`, `<numeric>`, `auto`, range-for, Makefiles, CMake, CUDA (`nvcc`, host/device split, kernel launch, `cudaMalloc`/`cudaMemcpy`/`cudaFree`).

---

## Lecture Notes

### Part I — Setup and Syntax

#### 1. The compilation model

C++ is a compiled language, which means there's an extra step between writing code and running it: a program called the **compiler** translates your `.cpp` source files into a binary executable that the operating system can run directly. Python skips this — the interpreter reads your source and runs it on the spot — so the compile step is the first new piece of machinery to get used to. The upside is that the compiler catches a lot of mistakes (type errors, undeclared variables, signature mismatches) before your program ever runs, and the resulting binary is fast.

The minimum workflow is two commands:

```bash
clang++ -std=c++17 -Wall -Wextra -O2 hello.cpp -o hello
./hello
```

`clang++` is the compiler (on macOS, `g++` is also installed and is actually an alias for Clang). `-std=c++17` picks the language version — use `c++17` or `c++20` unless you have a reason not to; older standards are missing useful features. `-Wall -Wextra` turns on the compiler's warnings, which catch a remarkable number of beginner mistakes for free. `-O2` enables optimizations (use `-O0 -g` instead when you want to debug). `-o hello` names the output binary; without it you get the historical default `a.out`.

If `clang++` isn't installed, the first invocation pops a system dialog asking you to install Apple's Command Line Tools — accept and you're done in a few minutes.

A useful iteration shortcut is `clang++ -std=c++17 -Wall hello.cpp -o hello && ./hello` — the `&&` runs the second command only if the compile succeeded, so failed compiles don't run a stale binary.

#### 2. Hello world and the basic syntactic furniture

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3, 4, 5};
    for (auto x : v) std::cout << x << "\n";
    return 0;
}
```

Not everything in this program will make sense yet — the `#include`, the `std::vector`, the `auto` all come later. But the overall shape is clear enough: every C++ program has an `int main()` function that serves as the entry point, statements end in semicolons, and blocks are delimited by `{}`. Whitespace is ignored by the compiler, and the language is case-sensitive — `Foo` and `foo` are different identifiers. Forgetting semicolons is the most common beginner error.

Before walking through the hello-world scaffolding itself, here's the basic syntax you'll need to write your own programs from scratch.

**Comments** use `//` for end-of-line and `/* ... */` for multi-line:

```cpp
// single-line comment
int x = 5;  // comments can trail code too

/* This comment
   spans multiple lines. */
```

**Variables have types, and the type comes first.** Unlike Python, every variable has a declared type that never changes. The basic built-in types you'll use constantly:

```cpp
int     n    = 42;          // integer
double  pi   = 3.14159;     // 64-bit floating point — use this by default
float   f    = 1.5f;        // 32-bit floating point (the 'f' suffix marks it)
char    c    = 'A';         // a single character — note single quotes
bool    flag = true;        // true or false
std::string s = "hello";    // a string (requires #include <string>)
```

Note carefully: `'A'` (single quotes) is a single `char`, while `"A"` (double quotes) is a string. That distinction matters in C++ in a way it doesn't in Python. Always initialize variables when you declare them — writing `int n;` by itself is legal but leaves `n` holding whatever garbage bytes were in memory at that address, and reading from it is undefined behavior.

You'll see three initialization syntaxes in the wild:

```cpp
int n = 42;    // copy initialization — most common, most Python-like
int n(42);     // direct (constructor-style) initialization
int n{42};     // brace initialization (C++11) — safest, rejects narrowing
```

For plain types they all do essentially the same thing. The brace form is the most modern and catches narrowing conversions: `int n{3.14};` is a compile error (can't silently drop the `.14`), while `int n = 3.14;` would silently truncate to `3`. When the initializer makes the type obvious and you don't want to write it out, **`auto`** asks the compiler to deduce it:

```cpp
auto x = 5;                   // int
auto y = 3.14;                // double
auto s = std::string("hi");   // std::string
```

**Arithmetic and comparison** work mostly like Python:

```cpp
int a = 10, b = 3;        // declare two ints on one line, comma-separated
int sum  = a + b;         // 13
int diff = a - b;         // 7
int prod = a * b;         // 30
int quot = a / b;         // 3  — integer division when both operands are int!
int rem  = a % b;         // 1  — modulo
double frac = 10.0 / 3;   // 3.3333... — floating division because at least one is double
```

The one Python-user trap: `/` on two `int`s is **integer division**. `7 / 2` gives `3`, not `3.5`. If you want a fractional result, at least one operand must be a floating-point type — often you just write `10.0` instead of `10`.

Comparisons produce a `bool` and use the familiar `==`, `!=`, `<`, `>`, `<=`, `>=`. But logical operators are *not* the English words — they're **`&&` (and), `||` (or), `!` (not)**:

```cpp
if (x > 0 && x < 10) { ... }      // Python: x > 0 and x < 10
if (!done || retry)  { ... }       // Python: not done or retry
```

Compound assignment (`+=`, `-=`, `*=`, `/=`, `%=`) works as in Python. Two C++-specific shortcuts: `x++` increments `x` by one and `x--` decrements by one. (There's also `++x` and `--x`, which differ in subtle ways inside larger expressions, but `x++;` alone on a line is always fine.)

**Control flow.** The `if` / `else if` / `else` chain and the `while` loop look like Python except the condition goes in parentheses and the body in braces:

```cpp
if (x > 0) {
    std::cout << "positive\n";
} else if (x < 0) {
    std::cout << "negative\n";
} else {
    std::cout << "zero\n";
}

while (n > 1) {
    n /= 2;
}
```

The condition inside the parentheses is implicitly converted to `bool` — any nonzero number or non-null pointer counts as true. Braces can technically be omitted around single-statement bodies, but always write them; the brace-less form is error-prone.

The classic C++ `for` loop has three semicolon-separated parts in its header — initialization, condition, and step:

```cpp
for (int i = 0; i < 10; i++) {
    std::cout << i << "\n";     // prints 0 through 9
}
```

Read it as "start with `i = 0`; while `i < 10`, do the body and then `i++`." This is the shape you'll use most of the time when you need a counter.

For iterating over elements of a container (a vector, array, string, etc.), the C++11 **range-for** loop is closer to Python's `for x in ...`:

```cpp
std::vector<int> v = {1, 2, 3};
for (auto x : v)        { /* x is a copy of each element */ }
for (auto& x : v)       { /* x is a reference — can mutate the container */ }
for (const auto& x : v) { /* read-only reference, no copy */ }
```

Use `const auto&` by default: no copy, no accidental mutation. (The `&` and `const` will be explained in §8 and §12.)

There's also a `switch` statement for multi-way branching on integer or enum values, and a `do { ... } while (cond);` loop that runs the body at least once before checking. Both exist; you'll reach for `if`/`else` chains and regular `while` loops far more often.

**Functions** are declared with a return type, a name, a parenthesized parameter list (each parameter typed), and a body:

```cpp
int add(int a, int b) {
    return a + b;
}

double average(double x, double y) {
    return (x + y) / 2.0;
}

void greet(std::string name) {     // void = "returns nothing"
    std::cout << "Hello, " << name << "\n";
}
```

Default parameter values work like Python: `void log(std::string msg, int level = 0) { ... }`. A function can return at most one value; to return multiple, you'd bundle them into a struct or use `std::tuple`.

One thing to watch: functions must be **declared** before the compiler encounters them being called. Either define them above the call site, or provide a **forward declaration** — the signature followed by a semicolon:

```cpp
int square(int x);      // forward declaration — "this function exists"

int main() {
    std::cout << square(5);   // OK — compiler has seen the declaration
}

int square(int x) {     // actual definition
    return x * x;
}
```

This pattern is how you split programs across multiple files: declarations go in `.h` header files, definitions in `.cpp` source files, and each `.cpp` file `#include`s the headers it needs.

---

That's enough to write real code. Now, the three pieces of hello-world scaffolding that appear in nearly every C++ program:

The `#include <iostream>` line is a **preprocessor directive** — before compilation proper, a tool called the preprocessor literally pastes the contents of the named header file into your source. Headers are how C++ makes declarations from other files available; angle brackets (`<...>`) are for standard or system headers, and quotes (`"..."`) are for project-local headers. The compiler then sees one giant file with everything it needs.

Names from the standard library live inside a **namespace** called `std`, accessed with the `::` scope operator: `std::cout`, `std::vector`, `std::string`. Namespaces prevent name collisions between libraries. You'll see tutorials write `using namespace std;` to avoid the prefix — don't do this in real code. It dumps every standard-library name into your global namespace and will eventually collide with something. Just write `std::` — it's three characters.

Output is done by streaming values into `std::cout` with the `<<` operator:

```cpp
int age = 24;
std::cout << "You are " << age << " years old.\n";
```

The operator chains because each `<<` returns the stream itself (why this works is covered in §22 on operator overloading). `std::endl` is similar to `"\n"` but additionally flushes the output buffer, which is slower; prefer `"\n"` unless you specifically want a flush. Input mirrors output with `std::cin` and `>>`:

```cpp
int n;
std::cout << "Enter a number: ";
std::cin >> n;                           // read an int from stdin into n
std::cout << "You entered " << n << "\n";
```

One last keyword worth mentioning now because it'll show up immediately: **`void`**. As a function return type it means "this function returns nothing": `void log(std::string msg) { ... }`. As a pointer type (`void*`), it means "pointer to anything" — used when the type is unknown, like the return value of `malloc`. In modern code you almost never write `void*` yourself.

---

### Part II — The Memory Model

#### 3. Stack vs. heap

To understand pointers and ownership, you have to understand where variables actually live in memory. Every C++ variable is in one of two regions: the **stack** or the **heap**. They have very different properties and exist for different reasons.

The **stack** is a region of memory tied to the currently executing function. When you call a function, the program pushes a chunk of memory (a "stack frame") for that function's local variables; when the function returns, the frame is popped and the memory is reclaimed automatically. This is fast — allocation is just bumping a pointer — and it's automatic, which is wonderful. Two limitations though: the total stack is small (typically 1–8 MB for the whole program), and the size of every stack variable has to be known at compile time. You cannot stack-allocate "an array of however many ints the user types in."

The **heap** is a large pool of memory managed separately by the operating system. You explicitly request chunks from it (via `new` or `malloc`, covered later), use them as long as you want, and explicitly return them when done. Heap allocation is slower than stack allocation, and *nothing automatic happens* — if you forget to return a chunk, it stays allocated until your program exits, which is a **memory leak**. If you return it twice, or use it after returning it, you get **undefined behavior** (typically a crash, sometimes a security hole). The benefit is that heap memory is large (effectively limited only by RAM), and its lifetime is independent of any function's scope.

The default in C++ is the stack. When you write `int x = 42;` inside a function, `x` lives on the stack — no heap, no allocation overhead, no cleanup needed. You only reach for the heap when one of these is true: the object needs to outlive the function that creates it, you need polymorphism (covered later), the object is too large for the stack, or its size is determined at runtime *and* a standard container doesn't already cover the case. In practice, the standard library's `std::vector` and `std::string` handle "dynamically sized data" for you with no visible heap interaction in your own code.

The Python comparison is sharp here. In Python, every variable is essentially a heap reference, and there is no stack-vs-heap distinction visible at the language level. In C++, *most* variables are on the stack, and you have to take a deliberate action to put something on the heap.

#### 4. Pointers, mechanically

Now the central new concept. A **pointer** is a variable whose value is a memory address — a number identifying a location in RAM. The whole purpose of pointers is to let one piece of code refer to data that lives somewhere else: a different scope, the heap, an array element, a hardware register. Without pointers, you'd be limited to passing copies of everything around, you couldn't share state between functions, you couldn't build linked structures (lists, trees, graphs), and you couldn't talk to the operating system or hardware. They're foundational.

Two operators do all the work:

- `&x` reads "the address of `x`" (the **address-of** operator).
- `*p` reads "the thing at the address stored in `p`" (the **dereference** operator).

```cpp
int x = 42;
int* p = &x;     // p holds x's address
*p = 100;        // write 100 into the memory that x occupies
// x is now 100 — *p and x refer to the same 4 bytes
```

That last point is the whole game: `*p` and `x` are two ways to name the same memory. The variable `x` is just a label your source code uses; at runtime there's only an address (say `0x7ffe1234`) and four bytes there holding an integer. The pointer `p` stores that address as its value, and dereferencing follows the address back to the bytes.

A crucial detail: `int` and `int*` are *different types*, and the type system enforces this. You cannot write `int p = &x;` (you're trying to put an address into a plain int) or `*x = 100;` (you're trying to dereference a plain int, which has no address inside it to follow). Both are compile errors. This sounds restrictive but it's the entire reason pointers are usable at all — the compiler tracks which variables hold values and which hold addresses and prevents you from mixing them up.

Where Python differs: in Python, every variable is implicitly a reference to a heap object. When you write `y = x`, you don't copy the integer; you make `y` point to the same object `x` points to. There's no `&` or `*` because the indirection is universal and hidden. C++ makes you write the `&` and `*` because some variables are direct values and others are addresses, and the compiler needs to know which is which.

#### 5. Why pointers exist — the actual use cases

The situations where you genuinely need pointers (or their close cousin, references — covered below) all share a common thread: **indirection**, the separation between "where the data lives" and "who is currently working with it." Once you see that pattern, the rest of pointer use cases become variations on it.

The most basic case is letting a function modify its caller's variables. A function taking `int x` gets a copy and any changes stay local; a function taking `int* x` receives the address and can write back through it to the caller's memory. The same mechanism, used for a different reason, solves a second problem: a pointer is 8 bytes on a 64-bit machine regardless of what it points to, so passing a 10 MB struct by pointer costs 8 bytes where passing by value would copy all 10 MB. (In modern C++ you'd typically use a *reference* for this — a safer kind of pointer covered in §8 — but the underlying mechanism is the same.)

Pointers are also the mechanism for heap allocation (§13). When you request heap memory with `new`, the result is necessarily a pointer: the heap object has no name, so its address is your only handle to it. This is what ties heap allocation and pointers structurally together. And once you have pointers, you can build linked data structures — trees, lists, graphs — where a node refers to other nodes by storing their addresses rather than containing them.

Two more specialized but essential uses round out the picture. **Polymorphism** — calling the right derived-class method through a base-class interface — only works through pointers or references in C++ (covered in §24); you literally cannot get polymorphic behavior without one of these two tools. And **hardware and C APIs** speak in pointers universally: every operating-system call, every GPU driver, every C library returns and accepts pointers. CUDA's `cudaMalloc`, for instance, hands you a `float*` into GPU memory — you'll be working with raw pointers whether you want to or not.

#### 6. `nullptr` (and not `NULL`)

A pointer can be made to point at "nothing" with the literal `nullptr`. This is C++11's replacement for the older C macro `NULL`, which is just `#define NULL 0` — literally the integer zero. There are two real bugs that `nullptr` fixes. First, ambiguity with overloads: if you have both `void foo(int)` and `void foo(char*)`, then `foo(NULL)` calls `foo(int)` (because `NULL` is `0`, an int), while `foo(nullptr)` calls `foo(char*)` as you'd expect. Second, type safety: `int x = NULL;` compiles silently (`NULL` is just `0`), while `int x = nullptr;` is a compile error caught immediately. **Always use `nullptr` in new code.**

#### 7. Pointer arithmetic and arrays

You can do arithmetic on pointers, and the result respects the pointed-to type:

```cpp
int arr[5] = {10, 20, 30, 40, 50};
int* p = arr;        // arrays "decay" to a pointer to their first element
std::cout << *p;     // 10
std::cout << *(p+1); // 20 — p+1 advances by sizeof(int) bytes, not 1 byte
p++;                 // now p points to arr[1]
```

Two things to absorb. First, `arr[i]` is *literally* defined as `*(arr + i)` — array indexing is sugar for pointer arithmetic. Second, `p + 1` advances by the size of the pointed-to type, not by one byte. For `int*` (4 bytes) it advances 4 bytes; for `double*` (8 bytes) it advances 8. This is what makes pointer arithmetic ergonomic — you index in element units, not bytes.

The phrase "arrays decay to pointers" describes the implicit conversion: when you pass an array to a function or assign it to a pointer variable, you get a pointer to the first element. The downside is that the resulting pointer carries *no length information* — it knows where the array starts but not where it ends. Bounds checking does not exist for raw arrays; reading past the end is undefined behavior and a major source of security vulnerabilities historically.

This is the main reason `std::vector<T>` and `std::array<T, N>` exist. They wrap raw arrays with size tracking and a bounds-checked accessor (`v.at(i)` throws if `i` is out of range; `v[i]` doesn't, for speed). Default to `std::vector` for any sequence; reach for raw arrays only in low-level code.

#### 8. References

A **reference** is an alias — a second name for an existing variable. Once bound, the reference *is* that variable for all syntactic purposes. References were added to C++ partly to give you the practical benefits of pointers (no copying, mutating the caller's variable) without the sharp edges (null, reseating, arithmetic).

```cpp
int x = 42;
int& r = x;     // r is another name for x
r = 100;        // x is now 100
```

There's no `&` or `*` operator at the use site — `r = 100` looks like an ordinary assignment. The `&` only appears in the *declaration* (`int& r`) to mark that this is a reference type, not a plain int.

References trade flexibility for safety, and every restriction compared to pointers is deliberate. A reference must be initialized when declared — `int& r;` is a compile error, and there's no way to declare one and bind it later. Once bound, a reference cannot be reseated: once `r` aliases `x`, it aliases `x` forever. Writing `r = y;` later does *not* make `r` refer to `y`; it copies `y`'s value into `x`. There's no null reference — every reference refers to a real object, so you never need to defensively check for validity. And there's no reference arithmetic: `r + 1` is integer addition, not address advancement.

These restrictions are the whole point. They eliminate entire categories of bugs. Pointers can be uninitialized, can be null, can be reseated to invalid memory, can dangle past the lifetime of what they pointed to; references are immune to all of this in well-formed code. (The one way to get a dangling reference is to bind one to a local variable that goes out of scope before the reference is used — easy to avoid once you're aware of it.)

#### 9. Pointer or reference?

The modern C++ guideline is to **prefer references; fall back to pointers when you actually need their flexibility**. The "actually need" cases are exactly the things references can't do: the parameter might be absent (encode "no value" as `nullptr`), you need to point at A now and B later (reseating), you're doing arithmetic over a buffer (CUDA device pointers, raw memory), you're owning a heap object (raw `new`/`delete` or smart pointers — both are pointer types), or you're talking to a C API. Outside these cases, reach for a reference.

The single most common reference idiom — the one you'll write dozens of times in a course like CME 213 — is "pass a big object cheaply and read-only":

```cpp
void process(const Matrix& m);   // no copy, can't be null
void process(const Matrix* m);   // works, but caller might pass null
```

The reference version is both cleaner at the call site (no `&` needed by the caller, no null checks inside the function) and structurally safer.

#### 10. Pointer/reference declaration style

You will see both `int* p` and `int *p` in the wild. The compiler treats them identically — whitespace around `*` is meaningless. The "type-first" style `int* p` reads more naturally with the modern mental model ("`p` is of type pointer-to-int"); the "name-first" style `int *p` is inherited from C and makes a real gotcha visible:

```cpp
int* a, b;     // looks like both are int*, but b is just plain int!
int *a, *b;    // this style makes the trap obvious
```

The `*` binds to the variable name when you declare multiple variables on one line. The pragmatic fix is to declare one variable per line; then either style is fine.

#### 11. C strings vs. `std::string`

For historical reasons there are two kinds of string in C++. A C-style string is a `const char*` pointing to a sequence of bytes ending in a special null byte (`'\0'`); the length is found by walking until the null. This is what literally lives in your binary when you write a string literal: `const char* s = "hello";` puts the bytes `h e l l o \0` somewhere in the binary and gives you a pointer to them.

The C++ string class, `std::string`, wraps a heap-allocated character buffer with a length, a capacity, and dozens of methods. It supports `+` for concatenation, `==` for comparison, `.size()`, `.substr()`, iteration, the works. It also manages its own memory (RAII — see below), so you never have to free anything.

**Use `std::string` by default.** Only deal with `const char*` when interfacing with a C API that demands one. Conversion is easy: `std::string s = "hello";` constructs a `std::string` from a literal, and `s.c_str()` gives you back a `const char*` for passing into C code.

#### 12. `const` and the access-path rule

C++ defaults to mutable. To make something immutable you opt in with `const`:

```cpp
const int x = 42;
x = 100;  // ERROR — x is const
```

When pointers enter the picture, two things could potentially be `const`: the pointer itself, and the thing it points to. The four combinations all exist, and the syntax distinguishes them by the position of `const`. Read declarations right-to-left:

```cpp
int* p1;              // mutable pointer to mutable int
const int* p2;        // pointer to const int       — can't write *p2 = ...
int* const p3;        // const pointer to int       — can't reseat p3
const int* const p4;  // both
```

The crucial subtle point — and the one place `const` is most often misunderstood — is that `const int* p = &x` does **not** make `x` itself immutable. `x` stays mutable; you've simply promised not to modify it *through `p`*. Constness here is a property of the **access path**, not the underlying object. You can still write `x = 100;` directly on the next line and `p` will see the change.

```cpp
int x = 42;
const int* p = &x;
*p = 100;            // ERROR — promised not to write through p
x = 100;             // FINE — x itself is still mutable
std::cout << *p;     // 100 — p sees the change
```

This is exactly the pattern that makes `void process(const Matrix& m)` meaningful: the function is promising the caller "I won't mutate your matrix through this handle." The caller's matrix is still mutable in the caller's own code; the function just can't be the one to mutate it.

---

### Part III — Heap Allocation and Ownership

#### 13. `malloc` and `free` — the C inheritance

Heap memory predates C++; the original C interface is `malloc` (memory allocate) and `free`:

```cpp
int* arr = (int*) malloc(n * sizeof(int));   // ask for n*4 bytes
free(arr);                                    // give them back
```

`malloc(n)` returns `n` raw, uninitialized bytes as a `void*` — bytes with no concept of type. You cast it to whatever pointer type you want; the cast does nothing at runtime, it just tells the compiler "trust me, treat these bytes as ints." `free(p)` returns the bytes to the heap.

**The critical fact for C++:** `malloc` does not run constructors and `free` does not run destructors. Constructors and destructors are special functions that initialize and tear down C++ objects (see §20). For objects with nontrivial setup or cleanup — anything more interesting than a plain int or float — `malloc`/`free` is the wrong tool. Reserve them for raw byte buffers and C interop.

#### 14. `new` and `delete` — the C++ way

`new` does two things, in order: it allocates heap memory of the right size, *and it runs the constructor*. `delete` does two things: it runs the destructor, *and then* frees the memory.

```cpp
Foo* f = new Foo(arg1, arg2);   // allocate + run Foo's constructor
delete f;                       // run destructor + free

int* arr = new int[100];        // array form
delete[] arr;                   // array delete — note the brackets
```

`new` always returns a pointer, because the freshly created heap object has no name — the address is your only handle to it. There's no form of `new` that gives you back a non-pointer value. This is the structural reason heap allocation and pointers are tied together.

The pairing rules are strict and unforgiving: `new` matches with `delete`, `new[]` matches with `delete[]`. Mixing them is undefined behavior — `delete` on a `new[]` allocation typically destructs only the first element and corrupts the heap.

There's a deeper problem with `new`/`delete` even when used correctly: **you must manually pair every `new` with exactly one `delete` on every code path**, including paths where exceptions get thrown. In real code with branches, early returns, and exception-throwing operations, getting this right by hand is genuinely hard:

```cpp
void f() {
    int* p = new int[1000];
    do_something(p);   // if this throws, we never reach the delete — leak
    delete[] p;
}
```

You can wrap this in try/catch to be safe, but doing so everywhere is tedious and error-prone. This is the problem smart pointers solve.

#### 15. RAII — the unifying idea

Before getting to smart pointers themselves, the underlying technique deserves a name: **RAII**, which stands for Resource Acquisition Is Initialization. It is the single most important idiom in modern C++. The rule is: tie every resource (heap memory, file handle, lock, GPU buffer, network socket) to the lifetime of a stack object. The stack object's destructor releases the resource. Because stack objects' destructors fire automatically at scope exit — *including when an exception is thrown* — the resource is always released without any user-visible cleanup code.

`std::vector` is RAII: it allocates a heap buffer in its constructor and frees it in its destructor, so you never call `delete` on the buffer. `std::string` is RAII for the character buffer. File streams are RAII for file handles. Smart pointers are RAII for arbitrary heap objects. The pattern is everywhere.

#### 16. Smart pointers: `unique_ptr` and `shared_ptr`

A **smart pointer** is a small stack object that owns a heap object and `delete`s it automatically when the smart pointer goes out of scope. Two flavors are essential.

**`std::unique_ptr<T>`** represents *exclusive* ownership: exactly one `unique_ptr` owns each heap object at a time. Construction is via `std::make_unique<T>(args...)`, which allocates the heap object, runs its constructor with the given arguments, and wraps the resulting pointer:

```cpp
#include <memory>

void f() {
    std::unique_ptr<Foo> p = std::make_unique<Foo>(arg1, arg2);
    p->do_thing();          // -> works just like a raw pointer
    // no delete needed — destructor runs at scope exit
}
```

`unique_ptr` is non-copyable (copying would create two owners) but *movable* — you can transfer ownership with `std::move`:

```cpp
auto a = std::make_unique<Foo>();
auto b = std::move(a);   // a is now empty (nullptr); b owns the Foo
```

Critically, `unique_ptr` has **zero runtime overhead** compared to a raw pointer — same size, same access cost, the destructor inlines to a single `delete`. There is no reason to prefer raw `new`/`delete` over `make_unique` in modern application code.

**`std::shared_ptr<T>`** represents *shared* ownership — multiple smart pointers can co-own the same object, and the object is deleted only when the *last* one goes out of scope. It works by keeping a reference count alongside the object: each copy increments the count, each destruction decrements it, and the object is deleted when the count hits zero.

```cpp
auto a = std::make_shared<Foo>();   // refcount = 1
auto b = a;                          // copy is fine; refcount = 2
// when both go out of scope: refcount → 0 → Foo deleted
```

`shared_ptr` is more expensive than `unique_ptr`: it allocates a separate control block for the count, and the increments/decrements have to be atomic (thread-safe) for correctness. **Default to `unique_ptr`** unless ownership is genuinely shared. Reaching for `shared_ptr` everywhere is a sign of not having thought carefully about who owns what.

(There's a third type, `std::weak_ptr<T>`, which is a non-owning observer used to break cycles between `shared_ptr`s. You'll meet it eventually but don't worry about it now.)

#### 17. The Foo example — seeing it all happen

Here is the example that makes the whole memory-management story concrete. The class prints its own construction and destruction along with its address:

```cpp
#include <memory>
#include <iostream>
#include <cstdlib>

class Foo {
public:
    Foo()  { std::cout << "Constructed Foo: " << this << std::endl; }
    ~Foo() { std::cout << "Destroying Foo:  " << this << std::endl; }
};
```

(The constructor runs at object creation; the destructor — the function with the `~` — runs at object destruction. `this` is an implicit pointer to the current object, so `<< this` prints the object's address. All of this is explained more carefully in §20 and §21; for now just take it as printing a marker line at birth and death.)

Three sections, three approaches:

```cpp
int main() {
    std::cout << "===== malloc =====" << std::endl;
    Foo* f1 = (Foo*) malloc(sizeof(Foo));
    free(f1);
    std::cout << "==================" << std::endl;

    std::cout << "===== new =====" << std::endl;
    Foo* f2 = new Foo();
    delete f2;
    std::cout << "===============" << std::endl;

    std::cout << "===== shared =====" << std::endl;
    std::shared_ptr<Foo> f3 = std::make_shared<Foo>();
    std::cout << "==================" << std::endl;
    return 0;
}
```

The output:

```
===== malloc =====
==================
===== new =====
Constructed Foo: 0x132605f10
Destroying Foo:  0x132605f10
===============
===== shared =====
Constructed Foo: 0x132605f38
==================
Destroying Foo:  0x132605f38
```

Three things to notice. The `malloc`/`free` section prints nothing — `malloc` allocated `sizeof(Foo)` bytes but never ran the constructor, and `free` released them but never ran the destructor. From C++'s perspective, no `Foo` ever existed there. The `new`/`delete` section prints both lines inside the section, in order, as expected — `new` allocated and constructed, `delete` destructed and freed. The `shared_ptr` section is the interesting one: construction prints immediately, but the destruction line appears **after** the closing separator. That's because `f3` is a stack variable inside `main`; the `shared_ptr` itself only goes out of scope at the closing `}` of `main`, *after* the separator has printed. At that moment the refcount drops to zero and the destructor fires.

You did not write `delete` anywhere in the `shared_ptr` section. You couldn't have forgotten to. That's RAII in operation — the cleanup is tied to the smart pointer's scope, not to a manual call. Compare with the `new` section, where forgetting `delete f2;` would leak the `Foo` and silently never destroy it.

#### 18. Why misbehaving programs won't crash your computer

A short reassurance before moving on: experiment freely. Modern operating systems run every program in its own isolated address space. If your C++ program dereferences a null pointer, reads past the end of an array, or runs an infinite loop, the OS catches it and kills *just that process*, leaving your shell, your editor, and the rest of the system completely untouched. Memory leaks are reclaimed in full when the process exits — even a leak-ridden short program cleans up completely on termination. The worst-case scenarios for an experimentation session are: program crashes (hit re-run), program hangs (Ctrl+C), program eats memory in a runaway loop (the OS slows down briefly and kills it).

Two safety nets worth knowing: compile with `-Wall -Wextra` always, and add `-fsanitize=address,undefined -g` when you suspect a memory bug — these flags instrument the binary to catch use-after-free, buffer overruns, and undefined behavior with clear error reports.

---

### Part IV — Object-Oriented C++

#### 19. Structs and classes

A **class** is a user-defined type that bundles data (called *members* or *fields*) together with functions that operate on that data (called *methods* or *member functions*). The point is encapsulation: grouping related state and behavior into a unit, and controlling which parts of the unit are visible from outside.

C++ has both `struct` and `class`. Mechanically they're identical — the only difference is the default access level. **Members of a `struct` are public by default; members of a `class` are private by default.** Public members are accessible from anywhere; private members can only be touched by the class's own methods. The convention is to use `struct` for plain data aggregates with no invariants ("a `Point` is just `(x, y)`") and `class` when you have encapsulated state with methods that maintain invariants.

```cpp
class Foo {
    int a_;            // private (default for class)
public:
    Foo(int a) { this->a_ = a; }    // constructor (see §20)
    ~Foo();                          // destructor (see §20)
    void bar();                      // public method
private:
    void bar1();                     // explicitly private
};

Foo f(1);             // stack-allocated; runs constructor with arg 1
f.bar();              // OK — public
f.bar1();             // ERROR — private
Foo* fp = new Foo(1); // heap-allocated
fp->bar();            // -> for pointer access (see §21)
```

Notice the trailing underscore on `a_` — this is a widespread convention for marking private member variables. It distinguishes `this->a_` (the field) from `a` (a constructor parameter), avoiding name clashes.

#### 20. Constructors, destructors, and `this`

A **constructor** is a special function that runs automatically when an object is created. Its job is to initialize the object's fields and acquire any resources it needs. Constructors have the same name as the class, take parameters like a normal function, and have *no return type*. You don't call them directly — they fire when you write `Foo f(1);` or `new Foo(1)`.

A **destructor** is the mirror image: a special function that runs automatically when the object is destroyed. Its name is the class name with a leading `~`, it takes no parameters, and it has no return type. Its job is to release whatever the constructor acquired — free memory, close files, release locks. Together they bracket the object's lifetime: constructor at birth, destructor at death.

```cpp
class Buffer {
    int* data_;
    size_t n_;
public:
    Buffer(size_t n) : n_(n), data_(new int[n]) {}   // constructor
    ~Buffer() { delete[] data_; }                    // destructor
};
```

The `: n_(n), data_(new int[n])` syntax after the constructor signature is a **member initializer list**. It initializes members *before* the constructor body runs, in their declaration order. Prefer it over assignment in the body — it's slightly cheaper, and it's required for `const` members and reference members (which can't be assigned, only initialized).

Inside any non-static member function, **`this`** is an implicit pointer to the object the method is being called on. If you have `Foo f;` and call `f.method()`, then inside `method`, `this == &f`. You use it when you need to disambiguate (e.g., a constructor parameter has the same name as a field: `this->a_ = a;`) or when you need the object's address explicitly. Most of the time `this->` can be omitted — bare `a_` refers to the member just fine — but writing it explicitly is also common and clear.

The Python comparison: a constructor is `__init__`, a destructor is `__del__`, and `this` is `self`. The big mechanical difference is that C++ destructors are **deterministic** — they fire at the exact moment the object goes out of scope, not whenever the garbage collector decides to run. This determinism is what makes RAII work.

#### 21. The `->` operator

If `obj` is an object (or reference), you access members with the dot: `obj.field`, `obj.method()`. If `p` is a *pointer* to an object, you'd technically write `(*p).field` — dereference, then dot. That's awkward, so C++ provides `->` as a shorthand: **`p->field` is exactly `(*p).field`**. Use the dot when you have an object or reference; use the arrow when you have a pointer.

```cpp
Foo f;
Foo* p = &f;
f.bar();        // dot for object
p->bar();       // arrow for pointer
(*p).bar();     // same as p->bar(), but ugly
```

Smart pointers also overload `->` to feel like raw pointers — that's why `auto p = std::make_unique<Foo>(); p->bar();` works.

#### 22. Operator overloading

Many built-in operators (`+`, `-`, `*`, `==`, `[]`, `<<`, etc.) can be defined for your own types. This is called **operator overloading**. The function name is the keyword `operator` followed by the symbol:

```cpp
struct Vec2 {
    double x, y;
    Vec2(double x, double y) : x(x), y(y) {}

    Vec2 operator+(const Vec2& o) const {
        return Vec2(x + o.x, y + o.y);
    }
};

Vec2 a(1, 2), b(3, 4);
Vec2 c = a + b;   // compiler rewrites this as a.operator+(b)
```

When the compiler sees `a + b`, it looks for an `operator+` defined for `Vec2` and rewrites the expression as a normal method call. There's no runtime magic — it's pure syntactic sugar. You can overload arithmetic (`+ - * / %`), comparison (`== != < > <= >=`), assignment (`= += -=`), subscript (`[]`), function call (`()`), increment/decrement (`++ --`), stream (`<< >>`), and dereference (`* ->`). A few — `.`, `::`, `?:`, `sizeof` — are off limits.

This is the explanation for `std::cout << x`. The `<<` operator is normally bitwise left-shift on integers; the standard library overloads it for stream types so that `std::cout << "hello"` means "send the string to the output stream." Each overload returns the stream itself, which is why you can chain: `std::cout << a << b` works because `std::cout << a` returns `std::cout`, which then has `<< b` applied. You can overload `<<` for your own types so they print nicely:

```cpp
std::ostream& operator<<(std::ostream& os, const Vec2& v) {
    os << "(" << v.x << ", " << v.y << ")";
    return os;
}

std::cout << Vec2(3, 4) << std::endl;   // prints "(3, 4)"
```

Stream operators must be free functions (not member functions), because the left operand is `std::ostream`, which you don't own.

**The cultural rule:** only overload when the operator's meaning is obvious. `+` for vector addition: yes. `+` for "concatenate two database connections": no — write a named method. The good examples — `std::cout <<`, `std::vector`'s `[]`, `std::string`'s `+`, smart pointer `->` — all share the property that the meaning is exactly what you'd guess. That's the bar.

The Python comparison is dunder methods (`__add__`, `__eq__`, `__getitem__`). Same idea, different syntax.

#### 23. Inheritance

A **derived class** inherits the members of a **base class**, optionally adding new ones and overriding existing ones. This is the standard "is-a" relationship: `Dog` is an `Animal`, `Circle` is a `Shape`.

```cpp
class Animal {
public:
    virtual void speak() { std::cout << "..."; }
};

class Dog : public Animal {
public:
    void speak() override { std::cout << "Woof"; }
};
```

The `: public Animal` part says "Dog inherits publicly from Animal" — meaning Animal's public members stay public in Dog. Public inheritance is the usual choice; the alternatives (`protected`, `private`) are rare and won't be needed for CME 213.

Three keywords govern how methods participate in inheritance, and they're best understood together rather than individually.

The foundational one is **`virtual`**, placed on a base-class method. It enables **runtime dispatch**: when you call a virtual method through a base-class pointer or reference, the call finds the most-derived override based on the *actual* object type at runtime, not the declared pointer type. Without `virtual`, calls are resolved at compile time using the declared type — so `Animal* ap = &d; ap->speak();` would call `Animal::speak` regardless of `d` being a Dog. `virtual` is what makes polymorphism work.

The companion keyword is **`override`**, placed on a derived-class method. It tells the compiler "I intend this to override a base virtual." If the signature doesn't actually match any base virtual — a typo, a wrong parameter type, a missing `const` — the compiler errors out instead of silently creating a new unrelated method with a similar name. This catches a painful category of bug at compile time, and costs nothing. Always use it.

The third piece is **`= 0`**, written after the parameter list on a base-class virtual, which makes it **pure virtual**: a declaration with no implementation, which derived classes are *required* to provide. A class with any pure virtual method is **abstract** and cannot be instantiated directly. This is how C++ expresses interfaces — `Shape` declares "all shapes have an `area()`" without committing to what area means until a concrete subclass like `Circle` defines it.

```cpp
class Shape {
public:
    virtual double area() const = 0;     // pure virtual — no body
    virtual ~Shape() = default;          // virtual destructor (see warning below)
};

class Circle : public Shape {
    double r_;
public:
    Circle(double r) : r_(r) {}
    double area() const override { return 3.14159 * r_ * r_; }
};

Shape s;            // ERROR — Shape is abstract, can't instantiate
Circle c(2.0);      // OK
```

**An important warning: always declare destructors `virtual` in any class that has virtual methods.** If you don't, then `delete base_ptr;` will only run the base class's destructor and leak the derived part of the object. The pattern `virtual ~Shape() = default;` (use the compiler-generated destructor, but make it virtual) covers this with one line.

#### 24. Polymorphism requires indirection (the slicing trap)

Here's the part that catches everyone the first time. Virtual dispatch — the mechanism that picks the derived method when called through a base interface — only works through pointers or references. If you copy a derived object into a base-typed variable, you *slice* off the derived part:

```cpp
Dog d;
Animal a = d;        // SLICING — copies only Animal's portion of d into a
Animal* ap = &d;     // pointer to the original Dog
Animal& ar = d;      // reference to the original Dog

a.speak();           // calls Animal::speak  — "..." (a is genuinely just an Animal)
ap->speak();         // calls Dog::speak     — "Woof"
ar.speak();          // calls Dog::speak     — "Woof"
```

The variable `a` has type `Animal`, occupies exactly the size of an `Animal`, and is genuinely just an `Animal` — there's no room for Dog's additional data. Calling `a.speak()` calls `Animal`'s version because that's all `a` knows about. Through the pointer `ap` and reference `ar`, the original `Dog` is still intact and virtual dispatch finds `Dog::speak`.

The practical consequence: when you want polymorphic behavior, store derived objects via pointers (typically `std::unique_ptr<Base>`) or pass them by reference (`Base&`). Never store them by value in a base-typed variable.

#### 25. Casting

C++ has four named casts. The everyday one is `static_cast`, used for compile-time-known type conversions:

```cpp
double d = 3.7;
int i = static_cast<int>(d);    // explicit truncation to 3

Dog dog;
Animal* a = &dog;
Dog* back = static_cast<Dog*>(a);   // downcast — unchecked
```

`static_cast` does no runtime check on downcasts. If you `static_cast` an `Animal*` that doesn't actually point to a `Dog`, the resulting `Dog*` is a lie and using it is undefined behavior. When you need a runtime check, `dynamic_cast` performs one — it returns `nullptr` on failure (for pointers) or throws (for references), but it requires the types to be polymorphic (have at least one virtual function) and has a small runtime cost.

The other two — `const_cast` (strips `const`) and `reinterpret_cast` (raw bit reinterpretation) — are rare and usually code smells. Avoid C-style casts (`(int)d`) entirely; the named casts make intent explicit and grep-able.

#### 26. The inheritance example

```cpp
class A {
public:
    virtual int get_id() = 0;
};

class B : public A {
public:
    int get_id() override { return 1; }
};

class C : public B {
public:
    int get_id() override { return 2; }
};

int main() {
    C c;
    std::cout << c.get_id() << std::endl;     // 2

    B b = static_cast<B>(c);                  // SLICING
    std::cout << b.get_id() << std::endl;     // 1 — b is genuinely just a B

    // A a = static_cast<A>(c);               // ERROR — A is abstract

    B* bptr = &c;
    A* aptr = &c;
    std::cout << bptr->get_id() << std::endl; // 2 — virtual dispatch
    std::cout << aptr->get_id() << std::endl; // 2 — virtual dispatch
}
```

The takeaway is the same as §24 made concrete: through pointers (`bptr`, `aptr`) virtual dispatch finds the most-derived `get_id` and prints `2`; through value-cast slicing (`b`), the derived part is gone and we get `B`'s implementation, printing `1`.

#### 27. Getters, setters, and `friend`

Getters and setters are member methods that read and write private fields, often used to enforce invariants:

```cpp
class Account {
    double balance_;
public:
    double balance() const { return balance_; }    // getter
    void set_balance(double b) {                    // setter with validation
        if (b < 0) throw std::invalid_argument("negative");
        balance_ = b;
    }
};
```

The trailing `const` on `balance()` is a promise that the method does not mutate the object. Always mark accessors `const` — it lets you call them on `const` instances, which you'll want to do constantly when working with `const Account&` parameters.

The **`friend`** keyword lets a specific outside function or class reach into your private members. Used most often for stream operators (which can't be member functions but often need access to private data) and tightly-coupled helper functions:

```cpp
class Foo {
    int secret_;
    friend std::ostream& operator<<(std::ostream&, const Foo&);
};

std::ostream& operator<<(std::ostream& os, const Foo& f) {
    return os << f.secret_;   // allowed because of friend declaration
}
```

Use sparingly — `friend` punches a hole in encapsulation, and overuse defeats the point of having private members in the first place.

#### 28. The DenseMatrix example

This one example pulls together templates (next section), operator overloading, getter/setter via two `operator()` overloads, exceptions, RAII, and `friend`. It's worth reading carefully:

```cpp
template <typename T>
class DenseMatrix {
public:
    DenseMatrix(uint rows, uint cols)
        : n_rows(rows), n_cols(cols), elements(new T[rows * cols]) {}

    // Copy constructor — runs when a DenseMatrix is copied
    DenseMatrix(const DenseMatrix<T>& dm)
        : n_rows(dm.n_rows), n_cols(dm.n_cols),
          elements(new T[dm.n_rows * dm.n_cols]) {
        std::memcpy(elements, dm.elements, n_rows * n_cols * sizeof(T));
    }

    ~DenseMatrix() { delete[] elements; }   // RAII cleanup

    DenseMatrix<T> operator+(const DenseMatrix<T>& dm) {
        if (n_rows != dm.n_rows || n_cols != dm.n_cols)
            throw std::invalid_argument("Invalid matrix dimension.");
        DenseMatrix<T> temp(n_rows, n_cols);
        for (uint i = 0; i < n_rows * n_cols; i++)
            temp.elements[i] = elements[i] + dm.elements[i];
        return temp;
    }

    // Two overloads of operator() — getter (const) and setter (non-const)
    const T& operator()(uint r, uint c) const {
        if (r >= n_rows || c >= n_cols) throw std::out_of_range("oob");
        return elements[r * n_cols + c];
    }
    T& operator()(uint r, uint c) {
        if (r >= n_rows || c >= n_cols) throw std::out_of_range("oob");
        return elements[r * n_cols + c];
    }

    template <typename U>
    friend std::ostream& operator<<(std::ostream&, DenseMatrix<U>);

private:
    uint n_rows, n_cols;
    T* elements;
};
```

A few things to highlight. The `operator()` overloading lets you write `m(i, j)` to access entries — natural matrix syntax. There are two versions: a `const` one returning `const T&` (called when the matrix is `const`, used as a getter) and a non-`const` one returning `T&` (allowing `m(i, j) = 5;`, used as a setter). The compiler picks the right one based on whether the matrix expression is `const`. The destructor releases the heap buffer via `delete[]`, so callers never have to think about cleanup. The stream operator is a free function declared `friend` so it can read the private fields, with a separate template parameter `U` because it's a template free function rather than a method.

---

### Part V — Generics and Lambdas

#### 29. Templates

Some code is genuinely type-agnostic: a swap function works the same for any type, a container holds whatever you put in it. **Templates** let you parameterize code by type. The compiler stamps out a specialized version for each type you actually use, all at compile time.

```cpp
template <typename T>
T square(const T& x) { return x * x; }

int x = square(5);        // T = int,    returns 25
double y = square(3.14);  // T = double, returns 9.8596
```

The `template <typename T>` line declares `T` as a placeholder type for what follows. (`typename` and `class` are interchangeable here; `T` is conventional but the name can be anything.) When you call `square(5)`, the compiler deduces `T = int` from the argument type and generates an `int` version of the function.

Class templates work the same way:

```cpp
template <typename T>
struct Box { T value; };

Box<int> bi;
Box<std::string> bs;
```

For class templates you have to write the type explicitly inside `<>`, which is what you've already been doing with `std::vector<int>`, `std::unique_ptr<Foo>`, `std::shared_ptr<Foo>`, and `std::make_unique<Foo>()` — every one of those is a template instantiation. The angle-bracket syntax is universal across the standard library because most of it is built from templates.

One practical consequence of compile-time stamping: template definitions usually have to live in headers, not `.cpp` files, because the compiler needs to see the body to instantiate it for each type. This is why `std::vector`'s implementation lives in `<vector>`.

#### 30. Lambdas

A **lambda** is an anonymous function — a small function defined inline at the point where you need it, without bothering to give it a name. They were added in C++11 specifically to make standard-library algorithms (sort, transform, accumulate) ergonomic, since those algorithms take a function as an argument.

```cpp
auto add = [](int a, int b) { return a + b; };
add(2, 3);   // 5
```

The general form is `[capture_group](parameters) -> return_type { body }`. The return type is almost always inferred and omitted. The `[]` is required even when empty — it's how the compiler distinguishes a lambda from other syntax.

The interesting part is the **capture group** — variables from the enclosing scope that the lambda can use inside its body. A lambda doesn't have access to outer variables by default; you have to explicitly capture them. The capture syntax encodes both *which* variables and *how* they're captured (by value or by reference):

| Capture | Meaning |
|---|---|
| `[x]` | capture `x` by value (copy at lambda creation) |
| `[&x]` | capture `x` by reference (alias to the outer variable) |
| `[=]` | capture all used outer variables by value |
| `[&]` | capture all used outer variables by reference |
| `[this]` | capture the enclosing class's `this` pointer |

```cpp
int n = 10;
auto times_n = [n](int x) { return x * n; };   // n captured by value
auto append  = [&n](int x) { n += x; };        // n captured by reference
```

The distinction matters. By-value captures are *frozen* at the moment the lambda is created — later changes to the outer variable don't affect the captured copy. By-reference captures see live changes but become **dangling** (referring to deleted memory) if the outer variable goes out of scope before the lambda is called. Capture by reference only when you're sure the lambda's lifetime is shorter than the captured variables'; capture by value when in doubt.

Lambdas can be multi-line and contain whatever logic you'd put in a function:

```cpp
auto process = [&data](int idx) {
    if (idx >= data.size()) return -1;
    auto val = data[idx];
    return val * 2 + 1;
};
```

Under the hood, a lambda is a unique compiler-generated class with `operator()` overloaded — the captures are member variables of that class. You don't need to think about this to use lambdas, but it explains why they're a zero-overhead abstraction (no heap allocation, no virtual dispatch).

#### 31. Exceptions vs. assertions

When something goes wrong at runtime, you have two main mechanisms to signal it.

**Exceptions** are runtime errors that propagate up the call stack until something catches them. You `throw` an exception object; the runtime walks up the stack, destroying objects along the way (RAII cleanup happens automatically), until it finds a matching `catch` block.

```cpp
#include <stdexcept>

void withdraw(double amt) {
    if (amt > balance_)
        throw std::invalid_argument("insufficient funds");
    balance_ -= amt;
}

try {
    account.withdraw(1000);
} catch (const std::invalid_argument& e) {
    std::cerr << "caught: " << e.what() << std::endl;
}
```

The standard library provides several exception types: `std::invalid_argument`, `std::out_of_range`, `std::runtime_error`, `std::logic_error`. They all inherit from `std::exception` and carry a message accessible via `.what()`.

**Assertions** (`#include <cassert>`) are *programmer sanity checks* — invariants that should never fail if the code is correct:

```cpp
assert(idx < size);   // aborts the program if false
```

If the condition is false, the program aborts immediately with a message identifying the failed assertion. Assertions are compiled out entirely when you build with `-DNDEBUG`, so they have zero cost in release builds.

The rule of thumb: use exceptions for *recoverable runtime conditions* (bad user input, file not found, network failure) and assertions for *"this can't happen if my code is correct"* checks. Don't use exceptions for normal control flow.

---

### Part VI — Standard Library

#### 32. Containers

The standard library provides a family of container classes for storing collections of objects. Each has different performance characteristics, so picking the right one matters:

| Container | Structure | Index access | Insertion |
|---|---|---|---|
| `std::vector<T>` | resizable contiguous array | $O(1)$ | $O(1)$ amortized at end |
| `std::array<T, N>` | fixed-size contiguous array | $O(1)$ | — |
| `std::list<T>` | doubly linked list | — | $O(1)$ anywhere given iterator |
| `std::deque<T>` | double-ended queue | $O(1)$ | $O(1)$ at both ends |
| `std::map<K, V>` | sorted key-value tree | $O(\log n)$ | $O(\log n)$ |
| `std::unordered_map<K, V>` | hash table | $O(1)$ avg | $O(1)$ avg |
| `std::set<T>` / `std::unordered_set<T>` | sorted / hash set | — | $O(\log n)$ / $O(1)$ |

"Amortized $O(1)$" means individual operations are $O(1)$ on average — `vector::push_back` is constant time most of the time, but occasionally has to reallocate the underlying buffer when it fills up, which is $O(n)$. Spread over many pushes, the cost averages to constant.

**Default to `std::vector<T>`.** It's the right answer for the vast majority of "I need a sequence" problems. The contiguous memory layout makes it dramatically faster than `std::list` in practice, even for operations where list has better asymptotic complexity, because modern CPUs are vastly faster at sequential memory access than at chasing pointers (this is the **cache-friendliness** argument — sequential reads hit the CPU's fast on-chip caches; random reads through linked-list pointers miss and pay full memory latency every time).

Common `vector` operations:

```cpp
std::vector<int> v;
v.push_back(1);          // append
v.push_back(2);
v[0];                    // unchecked access
v.at(0);                 // bounds-checked, throws on out-of-range
v.size();                // current size
v.resize(10);            // grow to 10 elements
std::vector<int> w(5, 0);   // 5 ints, all initialized to zero
```

#### 33. Iterators and the range-for loop

An **iterator** is a generalized pointer — an object that knows how to walk through a container's elements. Every standard container provides `begin()` and `end()` returning iterators: `begin()` points to the first element, `end()` points to *one past* the last (the standard half-open convention, which makes `for (it = begin; it != end; ++it)` loops work cleanly).

```cpp
std::vector<int> v = {1, 2, 3};
for (auto it = v.begin(); it != v.end(); ++it) {
    std::cout << *it;    // dereference like a pointer
}
```

The C++11 range-for loop is sugar for exactly this pattern:

```cpp
for (auto& x : v) { std::cout << x; }   // identical effect
```

Different containers provide iterators with different capabilities, organized into **iterator categories**:

| Category | Operations | Used by |
|---|---|---|
| Random Access | `++`, `--`, `+= n`, `[]`, `<` | `vector`, `array`, `deque` |
| Bidirectional | `++`, `--` | `list`, `map`, `set` |
| Forward | `++` only | `forward_list`, hash containers |

Algorithms requiring random access (like `std::sort`) won't compile with `list`'s bidirectional iterators. `std::list` provides its own `.sort()` member function as a workaround. This is why you'll occasionally see `std::sort(v.begin(), v.end())` for a vector but `l.sort()` for a list.

#### 34. `auto` — type inference

The keyword **`auto`** asks the compiler to deduce a variable's type from its initializer:

```cpp
auto x = 5;                    // int
auto y = 3.14;                 // double
auto v = std::vector<int>{};   // std::vector<int>
auto it = v.begin();           // std::vector<int>::iterator (verbose to write out)
```

`auto` is heavily used for iterator types (which are wordy) and for lambdas (whose types are unnameable — only the compiler knows them). It's also common in range-for loops: `for (const auto& x : v)`. Don't use `auto` when it harms readability — `auto x = compute();` hides the return type and makes the code harder to read. Use it when the type is obvious from context, very long, or genuinely doesn't matter.

#### 35. `<algorithm>` and `<numeric>`

The standard library provides a large family of generic functions over iterator ranges, organized in two headers. The pattern is consistently `algorithm(begin, end, ...)`.

From `<algorithm>` — operations on sequences:

```cpp
#include <algorithm>

// Apply a lambda to each element (often for side effects)
std::for_each(v.begin(), v.end(), [](int& x) { x *= 2; });

// Transform: apply lambda, write result to a destination range
std::transform(v.begin(), v.end(), dst.begin(),
               [](int x) { return x * x; });

// Sort in-place. Default: ascending. Optional comparator via lambda.
std::sort(v.begin(), v.end());
std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });   // descending

// Find — returns iterator to match, or end() if not found
auto it = std::find(v.begin(), v.end(), 42);

// Count elements satisfying a predicate
auto n = std::count_if(v.begin(), v.end(), [](int x) { return x > 0; });
```

From `<numeric>` — numerical reductions and sequence generation:

```cpp
#include <numeric>

// Fill with sequential values starting from given start
std::vector<int> v(10);
std::iota(v.begin(), v.end(), 0);   // v = [0, 1, ..., 9]

// Reduce: init value + binary op applied left to right
int sum = std::accumulate(v.begin(), v.end(), 0);
int sum_of_squares = std::accumulate(
    v.begin(), v.end(), 0,
    [](int acc, int x) { return acc + x * x; }
);
```

A canonical worked example — sum every other element of a vector, using `iota`, `for_each`, and `accumulate`:

```cpp
double sum_every_other_element(const std::vector<double>& vec) {
    // 1. Generate index sequence 0, 1, 2, ..., size/2 - 1
    std::vector<unsigned int> indices(vec.size() / 2);
    std::iota(indices.begin(), indices.end(), 0);

    // 2. Multiply each index by 2 in place: 0, 2, 4, ...
    std::for_each(indices.begin(), indices.end(),
                  [](unsigned int& idx) { idx = idx * 2; });

    // 3. Sum vec[idx] for each idx, capturing vec by reference
    return std::accumulate(
        indices.begin(), indices.end(), 0.0,
        [&vec](double sum, unsigned int idx) { return sum + vec[idx]; }
    );
}
```

The `[&vec]` capture in the final lambda is the canonical use of by-reference capture: the lambda needs to reach into the outer scope to index into `vec`, and `vec` is guaranteed to outlive the algorithm call.

---

### Part VII — Build Tools

#### 36. Compiling from the command line

The general form of a compile command is:

```
g++ [include paths] [library flags] [other flags] source-files -o output
```

The flags worth memorizing:

| Flag | Effect |
|---|---|
| `-std=c++17` | Pick language version. Use `c++17` or `c++20`. |
| `-Wall -Wextra` | Enable common and additional warnings. Always. |
| `-Wpedantic` | Reject non-standard extensions (stricter still). |
| `-g` | Include debug symbols (for `lldb`/`gdb`). |
| `-O0` | No optimization (best for debugging). |
| `-O2` | Recommended for release builds. |
| `-O3` | Aggressive optimization (sometimes slower due to code bloat). |
| `-o name` | Name the output binary (default: `a.out`). |
| `-I path` | Add include search path. |
| `-l name` | Link against library `lib<n>`. |
| `-fsanitize=address,undefined` | Runtime memory & UB detector. Invaluable for debugging. |

The everyday command for development is something like `g++ -std=c++17 -Wall -Wextra -g main.cpp -o main`. For release, replace `-g` with `-O2`. For debugging memory bugs, add `-fsanitize=address,undefined`.

#### 37. Makefiles

Typing out long compile commands gets old fast. A **Makefile** encodes the build instructions in a file so you just type `make`. The tool `make` reads `Makefile` in the current directory and runs the recipe for the requested target:

```makefile
CXX=g++
CXXFLAGS=-std=c++17 -g -Wall

default: prog

prog: main.cpp other.cpp
	$(CXX) $(CXXFLAGS) $^ -o $@

clean:
	rm -f prog *.o
```

The structure is `target: prerequisites` followed by an indented recipe. Run `make prog` (or just `make`, which builds the `default` target). The variables `$@`, `$^`, `$<` are special: `$@` is the target name, `$^` is all prerequisites, `$<` is just the first prerequisite.

**The single most infamous Makefile trap: recipe lines must be indented with literal tab characters, not spaces.** If you indent with spaces, `make` will give you a confusing error. Configure your editor to insert tabs in `Makefile`s.

The CME 213 example Makefile, lightly cleaned:

```makefile
CXX=g++
CXXFLAGS=-std=c++17 -g -Wall

default: densematrix memorymgmt inherit numeric

densematrix: densematrix.cpp
	$(CXX) $(CXXFLAGS) $< -o $@

memorymgmt: memorymgmt.cpp
	$(CXX) $(CXXFLAGS) $< -o $@

inherit: inherit.cpp
	$(CXX) $(CXXFLAGS) $< -o $@

numeric: numeric.cpp
	$(CXX) $(CXXFLAGS) $< -o $@

clean:
	rm -f *.o densematrix memorymgmt inherit numeric
```

#### 38. CMake

Makefiles are platform-specific and become awkward as projects grow. **CMake** is the de facto cross-platform build system: you write a high-level description of your project in `CMakeLists.txt`, and CMake generates Makefiles (or Ninja files, or Xcode projects, or Visual Studio solutions) appropriate to your platform.

A minimal `CMakeLists.txt`:

```cmake
cmake_minimum_required(VERSION 3.20)
project(myproject CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
add_executable(myprog main.cpp other.cpp)
```

Build with the out-of-source pattern (keeps generated files separate from source):

```bash
mkdir build && cd build
cmake ..
make
```

Reach for CMake when you exceed roughly three source files or need to manage external libraries. For single-file experimentation, plain `g++` is faster.

#### 39. Debugging

The Mac debugger is `lldb`. The minimum cycle to know:

```bash
g++ -std=c++17 -g -O0 hello.cpp -o hello
lldb ./hello
(lldb) b main          # breakpoint at main
(lldb) run             # start the program
(lldb) n               # next line (step over)
(lldb) s               # step into function
(lldb) p x             # print variable x
(lldb) c               # continue until next breakpoint
(lldb) q               # quit
```

For visual debugging in Cursor (which is a VS Code fork), install the C/C++ extension; it wraps `lldb` with a UI. Set breakpoints by clicking the gutter, hit F5.

A practical observation: `-fsanitize=address,undefined` plus `std::cout` print-debugging will catch and explain most issues without ever opening a debugger. Reach for `lldb` when the bug is genuinely subtle.

---

### Part VIII — CUDA additions

For CME 213, the GPU portions of the course will use **CUDA**, NVIDIA's extension to C++ for GPU programming. You don't need to know CUDA before the course starts, but it helps to understand the *shape* of CUDA code — what it adds to regular C++ and why — before encountering it in a homework. This section covers the tooling and syntax surface area, not how to write efficient kernels; that's what the course itself will teach.

The right way to approach CUDA is to remember that a CUDA program is still a C++ program. Everything from the previous seven parts applies: the same types, the same RAII, the same standard library on the host side. What CUDA adds is a small set of extensions to handle the fact that your program now runs on *two* processors at once, with separate memories, and needs a way to describe which code goes where and how data moves between the two. Most of the new syntax you'll meet exists to manage that one thing.

#### 40. The mental model: host and device

A CUDA program has two halves running on two different processors. **Host code** runs on the CPU and uses normal main memory (RAM) — this is regular C++, written exactly as you've been learning. **Device code** runs on the GPU and uses GPU memory (VRAM, the memory on the graphics card) — this is C++ with a few extensions and restrictions.

Crucially, **host and device have separate memory address spaces**. A pointer you got from `malloc` or `new` points into host memory and is meaningless on the GPU; a pointer you got from `cudaMalloc` points into GPU memory and is meaningless on the host. The type system cannot tell them apart — both are just `float*` or whatever — but if you dereference the wrong one in the wrong place, you'll read random memory and get garbage or crash. By convention, CUDA codebases prefix host pointers with `h_` and device pointers with `d_` precisely because the compiler can't enforce the distinction. To move data between the two memories, you explicitly copy it with `cudaMemcpy`.

This separation — two processors, two memory spaces, explicit transfers — is the central thing CUDA adds to your mental model. Everything else (the function qualifiers, the launch syntax, the memory functions) exists to manage it.

#### 41. The compiler: `nvcc`

CUDA source files use the extension `.cu` and are compiled by **`nvcc`**, NVIDIA's compiler driver. `nvcc` is conceptually a wrapper: it reads your `.cu` file, separates the host code from the device code, hands the host code off to your normal C++ compiler (`g++` on Linux, Clang on macOS), compiles the device code itself targeting the GPU's instruction set, and links everything together into a single executable you can run like any other program.

```bash
nvcc -std=c++17 -O2 program.cu -o program
./program
```

Most flags are the same as `g++` — `-std=c++17`, `-O2`, `-o`, `-I`, `-l` all work the way you'd expect. A few CUDA-specific ones are worth recognizing. `-arch=sm_XX` picks the GPU architecture you're targeting (e.g., `-arch=sm_80` for an A100), and you'll need to set this when using features specific to a GPU generation. `-G` includes device debug information, the GPU equivalent of `-g`. `-lineinfo` is a lighter-weight option that just embeds line numbers in device code for profiler-friendly output without the full debug overhead.

A Makefile for CUDA looks identical to a regular one, with `nvcc` swapped in for `g++`:

```makefile
NVCC=nvcc
NVCCFLAGS=-std=c++17 -O2

prog: prog.cu
	$(NVCC) $(NVCCFLAGS) $< -o $@
```

#### 42. Function qualifiers: telling the compiler where code runs

Because your program now contains code for two different processors, the compiler needs to know which functions run where. CUDA adds three qualifier keywords that mark this explicitly — and once you see them, the mental model from §40 connects directly to the syntax.

The default qualifier, which you almost never write explicitly, is **`__host__`**: a regular CPU function, callable from other CPU code. Every function in a plain `.cpp` file is implicitly `__host__`. The new qualifier for GPU helper functions is **`__device__`**: these run on the GPU and can *only* be called from other GPU code. You use them as utilities inside kernels — things like a small `square` or `clamp` helper that gets called from your parallel work. The third qualifier, **`__global__`**, marks a **kernel**: a function whose body runs on the GPU but whose call comes from the host. Kernels are the bridge between the two worlds — the one place where CPU code triggers GPU work.

```cpp
__device__ int square(int x) { return x * x; }    // GPU helper

__global__ void my_kernel(int* data, int n) {     // kernel — GPU entry point
    // ... parallel work here ...
}

int main() {                                       // implicitly __host__
    my_kernel<<<...>>>(...);                       // host launches kernel
}
```

Two constraints worth knowing. `__global__` functions must return `void` — you can't return values from a kernel the way you'd return from an ordinary function, because thousands of threads run the body in parallel and there's no single value to return. Kernels communicate results by writing into GPU memory that the host later copies back. And kernel parameters are passed by value, which in practice means pointers and small structs — you can't pass a `std::vector` to a kernel.

#### 43. Launching kernels

The syntax for launching a kernel from host code is the famous **triple-angle-bracket** syntax, which is the only fundamentally new piece of syntax CUDA introduces:

```cpp
my_kernel<<<grid_dim, block_dim>>>(arg1, arg2);
```

The triple brackets specify *how many GPU threads to launch*. The two arguments, `grid_dim` and `block_dim`, together describe a 1D, 2D, or 3D grid of threads; the total thread count is their product. The kernel body then runs once per thread, and each thread uses built-in variables (`threadIdx`, `blockIdx`, `blockDim`) to figure out which slice of the work it's responsible for. *How* to choose these dimensions and write parallel kernel logic is the core content of CME 213 — for the purposes of this refresher, just recognize the syntax so it doesn't look alien when you encounter it.

One behavior surprises people the first time: **kernel launches are asynchronous**. Control returns to the host immediately, before the GPU has actually finished running the kernel. This is a performance feature (the CPU can do other work in parallel), but it means that if you `cudaMemcpy` results back to the host right after a launch, the copy might happen before the kernel has written anything and you'll read stale memory. To wait for the GPU to finish, call `cudaDeviceSynchronize()`. In practice you'll see a sync either immediately after a kernel launch or just before the copy-back step.

#### 44. Device memory: `cudaMalloc`, `cudaMemcpy`, `cudaFree`

Because host and device have separate address spaces (§40), you can't just hand a kernel a `std::vector` or a pointer from `new` — a host pointer dereferenced in GPU code would read random GPU memory. CUDA provides a parallel set of memory functions that operate on device memory, and they deliberately mirror the C `malloc`/`free` interface so the pattern is familiar:

```cpp
float* d_data;                                    // d_ prefix = device pointer
cudaMalloc(&d_data, n * sizeof(float));           // allocate n floats on GPU

cudaMemcpy(d_data, h_data, n * sizeof(float),
           cudaMemcpyHostToDevice);               // copy host → device

my_kernel<<<grid, block>>>(d_data, n);            // run on GPU
cudaDeviceSynchronize();                          // wait for completion

cudaMemcpy(h_data, d_data, n * sizeof(float),
           cudaMemcpyDeviceToHost);               // copy device → host

cudaFree(d_data);                                 // release GPU memory
```

A few details worth absorbing. `cudaMalloc` takes a **pointer-to-a-pointer** — you pass `&d_data` so the function can write the newly allocated device address into your pointer variable. This is the standard C-API convention for "return a value through a pointer parameter," and you'll see it all over CUDA. The fourth argument to `cudaMemcpy` is a direction enum — `cudaMemcpyHostToDevice`, `cudaMemcpyDeviceToHost`, `cudaMemcpyDeviceToDevice`, or `cudaMemcpyHostToHost` — that tells the runtime which way data is moving. And the `h_`/`d_` naming convention is genuinely load-bearing here: the type system sees both as `float*`, so the prefix is the only thing keeping you from mixing them up in a signature like `cudaMemcpy(dst, src, ...)` where getting the order wrong silently corrupts memory.

One unfortunate aspect of the core CUDA API is that there are no built-in smart pointers for device memory, so you're back to manual `cudaMalloc`/`cudaFree` pairing with all the lifetime-tracking discomfort §14 warned about. Higher-level libraries help: **Thrust**, which ships with CUDA, provides `thrust::device_vector<T>` — a GPU analog of `std::vector` with RAII semantics, automatic allocation and cleanup. For raw CUDA code you can also write a simple RAII wrapper around `cudaMalloc`/`cudaFree` once and reuse it across projects.

#### 45. Error checking

CUDA's API predates modern C++ conventions and stays C-flavored: functions return a `cudaError_t` status code instead of throwing exceptions. This means errors are silent unless you explicitly check for them — and a silent CUDA error typically produces garbage output rather than a crash, which is much harder to debug. The universal practice is to wrap every CUDA call in an error-check macro that inspects the return code:

```cpp
#define CUDA_CHECK(call) do {                                   \
    cudaError_t err = (call);                                   \
    if (err != cudaSuccess) {                                   \
        std::cerr << "CUDA error: " << cudaGetErrorString(err)  \
                  << " at " << __FILE__ << ":" << __LINE__      \
                  << std::endl;                                 \
        std::exit(1);                                           \
    }                                                           \
} while (0)

CUDA_CHECK(cudaMalloc(&d_data, n * sizeof(float)));
```

Kernel launches are the one call that doesn't return a `cudaError_t` directly — the launch itself is fire-and-forget — so you check for kernel problems in two places: `cudaGetLastError()` catches configuration errors (invalid grid dimensions, out-of-bounds shared memory requests), and a following `cudaDeviceSynchronize()` catches anything that went wrong during actual execution.

```cpp
my_kernel<<<grid, block>>>(d_data, n);
CUDA_CHECK(cudaGetLastError());          // catch launch-config errors
CUDA_CHECK(cudaDeviceSynchronize());     // catch errors during execution
```

The course materials will almost certainly provide a `CUDA_CHECK` macro — use it on every CUDA call without exception. Skipping checks is the single biggest source of time wasted debugging CUDA code.

#### 46. The CUDA workflow in summary

Every CUDA program, large or small, follows essentially the same shape. Host side: allocate host memory and populate it with input data. Device side: `cudaMalloc` device buffers for inputs and outputs. Transfer: `cudaMemcpy` inputs from host to device. Compute: launch one or more kernels with `<<<grid, block>>>`, and `cudaDeviceSynchronize` to wait for completion. Transfer back: `cudaMemcpy` outputs from device to host. Cleanup: `cudaFree` the device memory.

The interesting algorithmic content lives entirely in the compute step — designing kernels that use the GPU's massive parallelism efficiently. Everything around it is scaffolding that becomes routine after you've written a few CUDA programs. CME 213 spends most of its time on the compute step; this section is here so you recognize the surrounding scaffolding when you see it and know what's C++ vs. what's a CUDA addition.

---

## Emphasized Topics

A short list of the points that catch people most often and are worth re-reading:

The **`const int* p = &x` confusion**: this does *not* freeze `x`. It freezes your ability to mutate `x` *through `p`*. The original `x` stays mutable. Constness is a property of the access path.

**Polymorphism requires indirection.** `Animal a = Dog();` slices the Dog away. Use `std::unique_ptr<Animal>`, raw `Animal*`, or `Animal&` to preserve derived behavior.

**Always declare destructors `virtual` in classes with virtual methods.** Otherwise `delete base_ptr;` only destroys the base part of the object and leaks the derived part.

**Default to `unique_ptr`, not `shared_ptr`.** `shared_ptr` is heavier (atomic refcount, extra control block) and using it everywhere is usually a sign of unclear ownership thinking.

**`new`/`delete` should rarely appear in modern application code.** Use `std::make_unique<T>(args)` or `std::vector<T>` instead. The exception is low-level work — CUDA, C interop, RAII wrappers.

**Capture lambdas by reference (`[&]`) only when the lambda is short-lived.** A lambda outliving its captured variables is a classic dangling-reference bug.

**Tabs in Makefiles, not spaces.** Most painful Makefile mistake to debug.

**In CUDA, host pointers and device pointers are not interchangeable.** The compiler can't tell them apart — only the `h_`/`d_` naming convention saves you. Mixing them up will corrupt memory.

**Always error-check CUDA calls.** Without `CUDA_CHECK` and a `cudaGetLastError`/`cudaDeviceSynchronize` after kernel launches, GPU bugs become silent garbage output.

---

## Quick Reference

### Pointer/reference cheat sheet

```cpp
int x = 42;

// Pointers
int* p = &x;          // p holds x's address
*p = 100;             // dereference: write through p
p = nullptr;          // pointers can be null

// References
int& r = x;           // r is another name for x (must initialize)
r = 50;               // writes 50 into x
// int& r2;           // ERROR — must initialize
// r = q;             // does NOT reseat — assigns *q's value into x

// const placement
int* const cp = &x;        // const pointer to mutable int
const int* pc = &x;        // pointer to const int (read-only view)
const int* const cpc = &x; // both
```

### Memory management cheat sheet

```cpp
// Stack — default, automatic cleanup
Foo f(arg);
f.method();

// Modern heap — RAII, automatic cleanup
auto fp = std::make_unique<Foo>(arg);
fp->method();
auto fs = std::make_shared<Foo>(arg);   // when shared ownership needed

// Legacy heap — manual cleanup, error-prone
Foo* fr = new Foo(arg);
delete fr;

// Arrays
std::vector<int> v(100);                // preferred
auto av = std::make_unique<int[]>(100); // smart-pointer array
int* ar = new int[100];                 // legacy
delete[] ar;                            // must use delete[]

// C-style — only for C interop
int* m = (int*) malloc(100 * sizeof(int));
free(m);
```

### Class skeleton

```cpp
template <typename T>
class Foo {
public:
    Foo(T x) : x_(x) {}                          // constructor
    Foo(const Foo& other) = default;             // copy constructor
    Foo& operator=(const Foo&) = default;        // copy assignment
    ~Foo() = default;                            // destructor

    T get() const { return x_; }                 // const = no mutation
    void set(T x) { x_ = x; }

    Foo operator+(const Foo& o) const { return Foo(x_ + o.x_); }
    bool operator==(const Foo& o) const { return x_ == o.x_; }

    template <typename U>
    friend std::ostream& operator<<(std::ostream&, const Foo<U>&);

private:
    T x_;
};
```

### Inheritance skeleton

```cpp
class Base {
public:
    virtual ~Base() = default;          // ALWAYS virtual destructor
    virtual void foo() = 0;             // pure virtual (abstract)
    virtual void bar() { /* default */ } // overridable with default
};

class Derived : public Base {
public:
    void foo() override { /* required */ }
    void bar() override { /* optional */ }
};

std::unique_ptr<Base> b = std::make_unique<Derived>();
b->foo();   // calls Derived::foo via virtual dispatch
```

### Lambda capture cheat sheet

| Capture | Meaning |
|---|---|
| `[]` | nothing |
| `[x]` | `x` by value |
| `[&x]` | `x` by reference |
| `[=]` | all used variables by value |
| `[&]` | all used variables by reference |
| `[this]` | enclosing object's `this` pointer |
| `[&, x]` | all by reference except `x` (by value) |
| `[=, &x]` | all by value except `x` (by reference) |

### STL algorithm cheat sheet

```cpp
#include <algorithm>
#include <numeric>

std::for_each(v.begin(), v.end(), [](T& x) { /*...*/ });
std::transform(v.begin(), v.end(), dst.begin(), [](T x) { return /*...*/; });
std::sort(v.begin(), v.end());
std::sort(v.begin(), v.end(), [](T a, T b) { return a < b; });
auto it = std::find(v.begin(), v.end(), value);
auto n  = std::count_if(v.begin(), v.end(), [](T x) { return /*...*/; });

std::iota(v.begin(), v.end(), start_value);
T total = std::accumulate(v.begin(), v.end(), T{0});
T total = std::accumulate(v.begin(), v.end(), T{0},
                          [](T acc, T x) { return acc + x; });
```

### Compiler flag cheat sheet

```bash
# Day-to-day development
g++ -std=c++17 -Wall -Wextra -g main.cpp -o main

# Debugging dynamic memory issues
g++ -std=c++17 -Wall -g -fsanitize=address,undefined main.cpp -o main

# Release build
g++ -std=c++17 -Wall -O2 main.cpp -o main

# Compile-and-run shortcut
g++ -std=c++17 -Wall main.cpp -o main && ./main

# Inside lldb
b main      # breakpoint
run         # start
n / s       # next / step
p var       # print
c           # continue
q           # quit
```

### Makefile minimal template

```makefile
CXX=g++
CXXFLAGS=-std=c++17 -g -Wall

default: prog

prog: main.cpp other.cpp
	$(CXX) $(CXXFLAGS) $^ -o $@

clean:
	rm -f prog *.o
```

(Indent recipes with **tabs**, not spaces. `$^` = all prerequisites, `$<` = first prerequisite, `$@` = target name.)

### CUDA cheat sheet

```cpp
// Function qualifiers
__host__   void f();   // CPU function (default)
__device__ int g();    // GPU helper, callable from kernels only
__global__ void k();   // kernel: GPU body, host launches

// Kernel launch
my_kernel<<<grid_dim, block_dim>>>(args);
cudaDeviceSynchronize();    // wait for GPU

// Device memory
float* d_data;
cudaMalloc(&d_data, n * sizeof(float));
cudaMemcpy(d_data, h_data, n * sizeof(float), cudaMemcpyHostToDevice);
cudaMemcpy(h_data, d_data, n * sizeof(float), cudaMemcpyDeviceToHost);
cudaFree(d_data);

// Error checking
CUDA_CHECK(cudaMalloc(&d_data, bytes));
my_kernel<<<grid, block>>>(d_data, n);
CUDA_CHECK(cudaGetLastError());        // catch launch errors
CUDA_CHECK(cudaDeviceSynchronize());   // catch execution errors

// Compile
// nvcc -std=c++17 -O2 file.cu -o file
```

### Python ↔ C++ translation table

| Python | C++ |
|---|---|
| `x = 5` | `int x = 5;` (stack) or `auto x = 5;` |
| `x = obj` | `Obj x = obj;` (copy), `Obj& x = obj;` (alias), `Obj* x = &obj;` (pointer) |
| `def f(x):` | `ReturnType f(ParamType x) { ... }` |
| `def f(x):` (mutate `x`) | `void f(T& x) { ... }` (reference) |
| `class Foo: def __init__(self):` | `class Foo { public: Foo() { ... } };` |
| `class Foo: def __add__(self, other):` | `Foo operator+(const Foo& o) const { ... }` |
| `class Foo(Base):` | `class Foo : public Base { ... };` |
| `[x*x for x in v]` | `std::transform(v.begin(), v.end(), dst.begin(), [](T x){ return x*x; });` |
| `sum(v)` | `std::accumulate(v.begin(), v.end(), 0)` |
| `lambda x: x + 1` | `[](int x) { return x + 1; }` |
| `list` | `std::vector<T>` |
| `dict` | `std::unordered_map<K, V>` |
| `set` | `std::unordered_set<T>` |
| `try: ... except E as e:` | `try { ... } catch (const E& e) { ... }` |
| `assert cond` | `assert(cond);` |
| `del obj` | (automatic on scope exit, or `delete p;` for raw pointers) |
