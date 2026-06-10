# Why Lean Works: The Theory Before MIL

This course installs the conceptual scaffolding you need to read *Mathematics in Lean* (MIL) without the foundations being the obstacle. It is built around one thesis: **a proof is an object you construct, and checking it is checking that the object inhabits the right set** — so mathematical correctness reduces to a single mechanical check, which is why a machine can verify mathematics at all. Everything else — dependent types, inductive types, tactics, typeclasses — is the machinery for building and checking those objects. By the end you should be able to take a real MIL proof and say, line by line, what the goal is, what each hypothesis is, what each tactic does, and what term is being built.

Everything is rebuilt from sets, elements, and functions — the objects you already trust. Lean syntax is shown so it is recognizable in MIL, but you are never asked to run anything; the reps are pen-and-paper term construction and goal parsing.

**The scaffold, stated once.** Throughout, read *type* as *set* and *term* as *element*. This is a deliberate loosening, and there are exactly two debts, neither of which affects any reasoning here: (i) a term has exactly one type by construction, unlike an element that can belong to many sets; (ii) the types that hold proofs satisfy *proof irrelevance* (any two proofs of one proposition are treated as equal), so those "sets" behave more like truth values than like sets with distinguishable elements. Flagged and deferred — the scaffold is safe to use everywhere below.

**Reasonable compared to what?** You already live in a foundation: ZFC, first-order logic, and informal proof checked by a careful reader. The trouble is the last part — informal proof *as practiced* is not mechanically checkable; correctness rests on a human's judgment. To make any foundation machine-checkable you must formalize it (set theory can be formalized and checked too — Metamath and Mizar do exactly this). Type theory is the choice Lean makes because in it, **formalizing a proof makes checking it the very same operation as type-checking a term** — uniform and decidable — rather than a separate proof-checker bolted on top of the logic. That single move is the through-line of this course.

## Table of Contents

1. **Terms, Types, and Functions as Objects**
    1.1 `a : A` as set membership
    1.2 Functions are terms; lambda, application, currying
2. **Propositions as Types — the Dictionary, Derived**
    2.1 Proof = term, proposition = type
    2.2 Keystone: a proof of $P ⇒ Q$ is a function $⟦P⟧ → ⟦Q⟧$
    2.3 The rest as set operations
    2.4 Introduction vs elimination — the spine
    2.5 Why this is checkable
3. **Quantifiers and Dependent Types**
    3.1 $\forall$ as a section, $\exists$ as a dependent pair
    3.2 The MIL tactic verbs as intro/elim moves
    3.3 Implicit arguments
4. **Inductive Types — Where the Objects Come From**
    4.1 $ℕ$ from constructors; recursion is induction
    4.2 The connectives are inductive types
5. **Equality and Computation**
    5.1 Definitional vs propositional equality
    5.2 Rewriting, and the `n + 0` / `0 + n` asymmetry
6. **Structures and Typeclasses**
    6.1 A structure bundles data with axioms
    6.2 Why `ring` and `add_comm` just work on $ℝ$
7. **Capstone — Read a Real MIL Proof**

---

## 1. Terms, Types, and Functions as Objects

Before anything about logic, fix the two primitives Lean is built from: terms and types, and the fact that functions are themselves terms.

### 1.1 `a : A` as set membership

Lean's most basic judgment is written `a : A` and read **"`a` is an element of the set `A`."** The colon is membership. `3 : ℕ` says $3$ is a natural number; `f : ℝ → ℝ` says $f$ is an element of the set of functions from $ℝ$ to $ℝ$. Every well-formed term carries a type — there are no untyped objects — so the colon is not an afterthought but the thing that makes a term meaningful: to know what `a` *is* is to know which `A` it inhabits.

Types themselves are terms with types: `ℕ : Type` says the set $ℕ$ is an element of `Type`, the collection of ordinary mathematical sets. And `Type` has a type too (`Type : Type 1`, the start of a hierarchy of "sets of sets") — a one-line fact you will never need to use here, mentioned only so `Type` is not mysterious when MIL prints it.

The one operation you perform on `a : A` is the one allowed reuse of a computing word in this course: to **type-check** `a` against `A` is to verify that `a` really inhabits `A`. Hold onto that verb; in Chapter 2 it becomes the whole game.

### 1.2 Functions are terms; lambda, application, currying

A function `f : A → B` is not a special second-class citizen — it is a term whose type happens to be the function set $A → B$ (the set $B^A$ of all functions from $A$ to $B$). It can be passed to other functions, returned from them, and stored, because it is just an element of a set like any other.

You write a function with **lambda notation**: `fun x => e` is exactly the mathematician's $x ↦ e$, the rule sending input $x$ to output $e$. Applying a function is **substitution**: `(fun x => e) a` is $e$ with $a$ put in for $x$. Nothing more — application means "substitute the argument."

```lean
fun x => x + 1        -- the rule  x ↦ x + 1
(fun x => x + 1) 4    -- substitute 4 for x, giving 4 + 1
```

A function of two arguments is, on this reading, **a function that returns a function** — this is *currying*. The signature `A → B → C` associates to the right, meaning `A → (B → C)`: feed it an `A` and you get back a function `B → C`. So if `g : ℕ → ℕ → ℕ`, then `g 3` is itself a function of type `ℕ → ℕ` (the first argument has been substituted, the second is still awaited), and `g 3 4 : ℕ` is the final number. Multi-argument functions are an illusion built from single-argument ones, and reading a signature is just peeling off one arrow at a time.

**Reps.**
1. Write $x ↦ x^2$ and $x ↦ (y ↦ x + y)$ as `fun`-expressions; apply the second to $3$, then to $4$, and track the type after each application.
2. Read each signature and name every argument and the result: `h : ℝ → ℝ → Prop`, `comp : (B → C) → (A → B) → (A → C)`, `eval : (A → B) → A → B`.
3. **Exit check.** For `g : ℕ → ℕ → ℕ`, state the type of `g 3` and the type of `g 3 4`, and say why they differ.

---

## 2. Propositions as Types — the Dictionary, Derived

This is the heart of the course. You already hold the propositions-as-sets reading; here it is made operational and turned into the engine that makes Lean checkable.

### 2.1 Proof = term, proposition = type

Identify a proposition `P` with the set $⟦P⟧$ of its proofs. Then two things follow immediately, and they are the entire interface you use when reading MIL:

- A **goal** `⊢ P` means **"construct a term of type `P`"** — produce an element of $⟦P⟧$. Proving is building, not persuading.
- A **hypothesis** `h : P` is **a proof-object already in hand** — an element of $⟦P⟧$ you may use.

Propositions live in a dedicated universe `Prop`, and this is where the proof-irrelevance debt from the introduction sits: inside `Prop`, any two elements of $⟦P⟧$ are treated as equal, so $⟦P⟧$ is really "empty or inhabited" rather than a set you'd count. Stated once; it changes nothing below.

### 2.2 Keystone: a proof of $P ⇒ Q$ is a function $⟦P⟧ → ⟦Q⟧$

Derive this slowly, because every other entry in the dictionary is a variation on it. Ask: what *is* a proof of the implication $P ⇒ Q$? It is a method that, handed any proof of $P$, produces a proof of $Q$. Rephrase with the membership reading: given any element of $⟦P⟧$, it yields an element of $⟦Q⟧$. A rule sending each element of one set to an element of another is, by definition from Chapter 1, **a function**:

$$⟦P ⇒ Q⟧ \;=\; ⟦P⟧ → ⟦Q⟧.$$

A proof of an implication is *literally a function between proof-sets*. This is not an analogy. To see it bite, build the simplest one: a proof of $P ⇒ P$ must send each proof of $P$ to a proof of $P$, and the rule that does so with no extra information is the identity $x ↦ x$:

```lean
fun h => h        -- proof of  P → P : take the proof of P, hand it back
```

The proof *is* the term `fun h => h`. There is nothing else to it.

### 2.3 The rest as set operations

With the keystone in place, the other connectives are read off as operations on proof-sets. Keeping the columns separate:

| Proposition | Proof-set $⟦\cdot⟧$ | A proof is… | Lean builder |
|---|---|---|---|
| $P ∧ Q$ | $⟦P⟧ × ⟦Q⟧$ (product) | a pair: a proof of $P$ **and** a proof of $Q$ | `⟨hp, hq⟩` |
| $P ∨ Q$ | $⟦P⟧ ⊔ ⟦Q⟧$ (tagged union) | a proof of one side **plus a tag** saying which | `Or.inl hp` / `Or.inr hq` |
| `True` | one-point set | the single canonical proof | `trivial` |
| `False` | $\varnothing$ | (none exist) | — |
| $¬P$ | $⟦P⟧ → \varnothing$ | a function from $⟦P⟧$ to the empty set | (a `fun`) |

The tag on $∨$ is load-bearing: a proof of $P ∨ Q$ does not merely assert one side holds, it *records which*, because to use it you must handle each case. And $¬P$ is defined, not primitive: $¬P := (P ⇒ \text{False})$, a function $⟦P⟧ → \varnothing$. Such a function exists exactly when $⟦P⟧$ is itself empty (the empty function), so "$¬P$ is provable" means "$P$ has no proofs" — the constructive reading of negation.

> *Tempting to think* this makes the system intuitionistic and therefore weaker — that with $∨$ a tagged union you lose proof by contradiction and excluded middle. *But* Lean's core is intuitionistic only by default: Mathlib assumes the law of excluded middle and choice as **explicitly stated axioms**, so $P ∨ ¬P$, `by_contra`, and the rest of classical reasoning are fully available to you. The only cost is that these axioms are *named* rather than free — which matters for exactly one thing, the honesty clause in §2.5.

### 2.4 Introduction vs elimination — the spine

Notice the shape repeating: each connective comes with **one way to build a proof** and **one way to use a proof**. Name them, because every tactic in MIL is named after one of these two moves, and every later chapter refers back here.

- **Introduction** = the *builder*: how you *construct* a proof of the connective.
- **Elimination** = the *un-builder*: how you *consume* a proof you already have.

| Connective | Introduction (build) | Elimination (use) |
|---|---|---|
| $⇒$ | assume $P$, produce $Q$ (write a function) | apply the function to a proof of $P$ (modus ponens) |
| $∧$ | pair two proofs $⟨p, q⟩$ | project out `.1` / `.2` |
| $∨$ | tag one side (`inl` / `inr`) | case-split on the tag |

Introduction builds a bigger object from parts; elimination takes an object apart to use it. This intro/elim pair is the spine of the whole course — quantifiers (Chapter 3), inductive types (Chapter 4), and structures (Chapter 6) are all just more instances of it.

### 2.5 Why this is checkable

Here is the payoff that justifies the course's title, and it follows from §2.1 alone. If a proof *is* a term and a proposition *is* the type of its proofs, then the question **"is this a valid proof of `P`?"** is identical to **"does this term have type `P`?"** — it is type-checking, in the Chapter 1 sense of verifying an element inhabits a set.

That check is mechanical and decidable: walk the term's construction and confirm that at each step a builder was applied to arguments of the right type, bottoming out at known facts. No judgment, no persuasion — just structural verification. So the entire question of mathematical correctness collapses onto one mechanical procedure, carried out by a single small program. The trust base of the whole enterprise is therefore **that one program plus the handful of explicitly stated axioms** from §2.3 — and that is all. The program is small and independently auditable (thousands of lines, against the millions in the surrounding system); you take its smallness as a fact here, without needing its internals.

This is exactly what informal-proof-over-ZFC cannot offer: there, checking is a human reading an argument. Here, checking is type-checking, and type-checking is a decision procedure. That is the sense in which Lean's foundation was a reasonable thing to build. It also raises the obvious next question — *everything else* in the system (the tools that help you build the term) is enormous and complex, so why is it safe to trust them? Held until §3.2, once those tools have names.

**Reps — build the `↦`-rule each time.** Construct the proof-term; do not argue in prose.

1. **Identity**, $P ⇒ P$: `fun h => h`.
2. **Constant**, $P ⇒ (Q ⇒ P)$: a proof of $P$, then a function ignoring its $Q$-input and returning that proof — `fun hp => fun hq => hp`.
3. **Modus ponens**, $(P ∧ (P ⇒ Q)) ⇒ Q$: take the pair, project both parts, apply — `fun h => h.2 h.1`.
4. **$∧$-commutativity**, $(P ∧ Q) ⇒ (Q ∧ P)$: project and repair — `fun h => ⟨h.2, h.1⟩`.
5. **$∨$-commutativity**, $(P ∨ Q) ⇒ (Q ∨ P)$: you cannot proceed without inspecting the tag, so case-split — `fun h => match h with | Or.inl p => Or.inr p | Or.inr q => Or.inl q`.
6. **Non-example**, $P ⇒ (P ∧ Q)$: to build the pair you would need an element of $⟦Q⟧$, and you have none — there is no rule that conjures one. The term cannot be written, and that *is* the proof that the proposition is not provable. This is the boundary between provable and not.
7. **Exit check (unaided).** Build the proof-term for composition $(P ⇒ Q) ⇒ ((Q ⇒ R) ⇒ (P ⇒ R))$: `fun f => fun g => fun x => g (f x)`.

---

## 3. Quantifiers and Dependent Types

This chapter buys the most MIL-reading fluency, because every logical proof in MIL is a chain of the verbs introduced here. The new idea is that the function and pair of Chapter 2 each have a *dependent* version, and that is all a quantifier is.

### 3.1 $\forall$ as a section, $\exists$ as a dependent pair

A quantifier ranges over a family of propositions $\{P(x)\}_x$, hence a family of proof-sets $\{⟦P(x)⟧\}_x$ indexed by the elements $x$.

A proof of $\forall x,\, P(x)$ must hand you, for *every* $x$, a proof of $P(x)$. That is a function whose output for input $x$ lands in $⟦P(x)⟧$ — a function whose **output set depends on the input value**. In the language of families this is a *section*, an element of the product:

$$⟦\forall x,\, P(x)⟧ \;=\; \prod_{x} ⟦P(x)⟧.$$

A proof of $\exists x,\, P(x)$ must supply a particular witness $w$ together with a proof that $P$ holds *of that witness* — a pair $(w,\, h)$ where $h : P(w)$. The type of the second component depends on the value of the first. This is a *dependent pair*, an element of the coproduct:

$$⟦\exists x,\, P(x)⟧ \;=\; \coprod_{x} ⟦P(x)⟧.$$

A **dependent type** is precisely this: *a set that depends on a value.* And now the unification worth flagging loudly: $⇒$ was the special case of $\forall$ in which $P(x)$ does not actually depend on $x$ (a non-dependent function), and $∧$ was the special case of $\exists$ in which the second component's type does not depend on the first (a non-dependent pair). Four connectives become two shapes — function and pair — each in a plain and a dependent flavor. The whole dictionary is functions and pairs.

### 3.2 The MIL tactic verbs as intro/elim moves

A **tactic** is a command that builds part of the proof-term for you, so you state the move rather than write the raw `fun`/`⟨⟩` term by hand. Each core tactic is exactly an introduction or an elimination from §2.4, now including the quantifiers:

| Move | Connective | Tactic | What it does |
|---|---|---|---|
| **Intro** | $\forall$, $⇒$ | `intro x` | name the input; start building the (dependent) function |
| **Elim** | $\forall$, $⇒$ | `apply h` / `exact h` / `h a` | apply the function to an argument |
| **Intro** | $\exists$ | `use w` | supply the witness, leaving $P(w)$ to prove |
| **Elim** | $\exists$ | `obtain ⟨w, hw⟩ := h` | unpack the dependent pair |
| **Intro** | $∧$ | `⟨_, _⟩` / `constructor` | build the pair |
| **Elim** | $∧$ | `obtain ⟨hp, hq⟩ := h` | project both parts |
| **Intro** | $∨$ | `left` / `right` | choose and tag a side |
| **Elim** | $∨$ | `rcases h with hp \| hq` | case-split on the tag |

(`obtain` and `rcases` are the same elimination written two ways; MIL uses both.)

Now the deferred payoff from §2.5. A tactic block is **a program that emits a proof-term**, and the term — not the script — is what the small checker from §2.5 verifies. Therefore the tactics, the elaborator that runs them, and the whole of Mathlib **need not be trusted**: however a tactic constructs the term, the checker re-checks the finished term against the goal. A buggy tactic can fail, or build a term that doesn't type-check, but it **cannot make the checker accept a term that lacks the claimed type**. This is why MIL is wall-to-wall tactic blocks while the result stays as trustworthy as the small kernel: the tactics are convenience for *you*, the term is the proof for the *checker*. It also resolves the dissonance you would otherwise hit on MIL's first page — "you told me a proof is a term, yet I see only `intro`/`apply`/`rw`": the term is there, built silently by the tactics, and checked.

### 3.3 Implicit arguments

A lemma like commutativity is stated with its variables in braces:

```lean
add_comm : ∀ {a b : ℝ}, a + b = b + a
```

The braces `{a b}` mark **implicit arguments**: Lean infers them from the goal rather than making you write them. So when your goal is `x + y = y + x`, `apply add_comm` succeeds with no arguments — Lean matches the goal against the lemma's conclusion and reads off `a := x`, `b := y` by unification. (Explicit arguments, written `(a b : ℝ)`, you would have to supply.) This is reasonable precisely because those values are *determined* by the goal; forcing you to restate them would be redundant. It is the same idea you will meet again in §6.2, where an instance argument is filled not by unification but by a registry search.

**Reps — keep these automatic; they are the motor skills MIL assumes.**

1. **Specialization.** From a section `f : ∀ x, P x`, obtain a proof of `P a` by *evaluating* the function at `a`: the term is `f a`. (Elimination of $\forall$ is application — nothing more.)
2. **Witness supply.** Goal `⊢ ∃ n, n > 5`. Name the tactic that makes progress (`use 6`) and the goal it leaves (`⊢ 6 > 5`).
3. **Pair unpacking.** Hypothesis `h : ∃ x, P x ∧ Q x`. Name the tactic (`obtain ⟨w, hp, hq⟩ := h`) and the three things it puts in your context (`w`, `hp : P w`, `hq : Q w`).
4. **Capstone.** Build the proof-term for
$$\big(\forall x,\, P(x) ⇒ Q(x)\big) \;⇒\; \big((\exists x,\, P(x)) ⇒ (\exists x,\, Q(x))\big).$$
The term unpacks the $\exists$, evaluates the section at the witness, applies, and repackages:
```lean
fun h => fun hex =>
  match hex with
  | ⟨w, hw⟩ => ⟨w, h w hw⟩
```
Walk it: `obtain` the witness `w` and proof `hw : P w`; evaluate the section `h w : P w ⇒ Q w`; apply to get `h w hw : Q w`; pack `⟨w, h w hw⟩ : ∃ x, Q x`. In tactic form the same proof reads `intro h hex; obtain ⟨w, hw⟩ := hex; exact ⟨w, h w hw⟩` — four moves, each an intro or elim.
5. **Exit check.** Given any `∀`- or `∃`-goal or hypothesis, name the tactic that makes progress and state exactly what it leaves to prove.

---

## 4. Inductive Types — Where the Objects Come From

Chapters 1–3 used $ℕ$, pairs, and the connectives as if handed down. They are not: a single mechanism generates all of them, and that economy is a large part of why the foundation is reasonable.

### 4.1 $ℕ$ from constructors; recursion is induction

Define the natural numbers by listing the ways to build one and asserting there are no others:

```lean
inductive Nat where
  | zero : Nat
  | succ : Nat → Nat
```

`zero` is a natural number; `succ` turns a natural number into its successor; and — the clause that does the real work — **nothing else is a natural number**. Every element is reachable by finitely many `succ`s from `zero`, with no junk and no duplicates. This is exactly the generated-set construction you know: the smallest set closed under the given operations.

Because every element arises in *precisely* these ways, there is a single principle for *using* an element: to define a function out of $ℕ$, or to prove a statement about all of $ℕ$, it suffices to handle `zero` and to handle `succ n` *given* the result for `n`. That principle is the **recursor**. And here recursion and induction are revealed to be one operation: proving $\forall n,\, P(n)$ is building a section of $\{⟦P(n)⟧\}_n$ (Chapter 3), and you build it by saying what it is at `zero` and how to get its value at `succ n` from its value at `n` — a definition by recursion. *Define-by-recursion and prove-by-induction are the same act*, differing only in whether the family $P(n)$ is data or a proposition.

The mechanism declares constructors and hands back a recursor — and it produces every object in the system, data and logic alike.

### 4.2 The connectives are inductive types

The connectives of Chapter 2 are not primitive either; they are inductive types, and their structure is read off from their constructor count — recovering, on the nose, the set operations of §2.3:

| Connective | Constructors | Recovered structure (§2.3) |
|---|---|---|
| $∧$ | one, taking two arguments | product (a single pair) |
| $∨$ | two, one argument each | tagged union (which constructor = the tag) |
| `True` | one, taking no arguments | one-point set |
| `False` | **zero** | empty set |

`False` having zero constructors is the sharpest case: there is no way to build an element, so $⟦\text{False}⟧ = \varnothing$, and its recursor — handling zero cases — is the empty function, which produces an element of *any* type from a proof of `False`. That is *ex falso quodlibet*, `False.elim`, not an axiom but the recursor of the empty type.

This closes the spine. **A constructor is an introduction; a recursor is an elimination.** The intro/elim pairing named in §2.4 was never connective-specific bookkeeping — it is the universal interface that the inductive mechanism attaches to every type it builds.

**Reps.**
1. State $ℕ$'s recursor in the $⟦\cdot⟧$ language: to inhabit $⟦P(n)⟧$ for all $n$, give an element of $⟦P(\text{zero})⟧$ and a function $⟦P(n)⟧ → ⟦P(\text{succ }n)⟧$.
2. For each of $∧$, $∨$, `False`, recover its §2.3 set operation from its constructor count alone.
3. **Exit check.** In one sentence, say why "define by recursion" and "prove by induction" are the same operation.

---

## 5. Equality and Computation

`rw` and `calc` saturate MIL because most algebra and analysis steps are equational. To read them you need the two notions of equality and the rule for which one a given step uses.

### 5.1 Definitional vs propositional equality

**Definitional equality** holds when two terms reduce to the same thing under Lean's *computation* — unfolding definitions and performing the substitutions of Chapter 1. It is closed by `rfl` and carries no real proof-content: the checker simply computes both sides and sees they coincide. Crucially, this is the very computation the small checker from §2.5 already performs while type-checking — so facts true *by computation* cost nothing extra to verify.

**Propositional equality**, written `a = b`, is a proposition like any other — an inductive type with a *single* constructor, reflexivity:

```lean
inductive Eq : α → α → Prop where
  | refl (a : α) : Eq a a
```

To prove a general `a = b` you build a term of this type, frequently by induction (Chapter 4). Definitional equality is the strictly smaller notion: anything definitionally equal is propositionally equal by handing over `rfl`, but most true equations are *not* definitional and must be proven.

### 5.2 Rewriting, and the `n + 0` / `0 + n` asymmetry

`rw [h]`, given `h : a = b`, **substitutes** `a` by `b` in the goal — the elimination move for propositional equality. `calc` chains such equalities (and inequalities) into a single verified sequence, each step justified by a term. That is the entire content of most MIL equational proofs.

The trap that catches everyone, walked both ways. Addition on $ℕ$ is *defined by recursion on its second argument*:

```lean
n + 0      := n
n + succ m := succ (n + m)
```

- **`n + 0 = n` is `rfl`.** The left side matches the first defining equation and reduces to `n` by computation. Definitional — no induction.
- **`0 + n = n` is *not* `rfl`.** With `n` a variable, `0 + n` matches *neither* equation (the second argument is neither literally `0` nor literally `succ _`), so computation is stuck. The statement is true but must be *proven* by induction on `n`: base `0 + 0 = 0` (which is `rfl`), and step, assuming `0 + n = n`, show `0 + succ n = succ n` — the left reduces to `succ (0 + n)` by the second equation, then the inductive hypothesis finishes it.

> *Tempting to think* both hold by `rfl` since $+$ is commutative. *But* commutativity is a *theorem*, proven by induction — not part of the definition. The definition is asymmetric (it recurses on one argument), so only the side that matches the recursion computes; the other side waits for a proof.

**Reps.**
1. Predict `rfl` or induction for each, and justify by the definition: `n + 0 = n`; `0 + n = n`; `succ n = n + 1`; `n + succ m = succ (n + m)`.
2. **Exit check.** Given a simple equation on $ℕ$, decide whether `rfl` closes it or induction is needed, and state why in terms of which argument the relevant operation recurses on.

---

## 6. Structures and Typeclasses

MIL's algebra and analysis chapters lean on two constructs that would otherwise ambush you. This is forewarning, not mastery — one solid parse is enough.

### 6.1 A structure bundles data with axioms

A `structure` packages data together with the axioms it must satisfy, as one labeled (and possibly dependent) product — the Chapter 2/4 pair, scaled up and named. Using your analysis background, a metric space is a set $X$, a distance $d : X × X → ℝ$, and the axioms ($d(x,y) \ge 0$, $d(x,y)=0 \iff x=y$, symmetry, the triangle inequality):

```lean
structure MetricSpace (X : Type) where
  dist        : X → X → ℝ
  dist_self   : ∀ x, dist x x = 0
  dist_comm   : ∀ x y, dist x y = dist y x
  dist_triangle : ∀ x y z, dist x z ≤ dist x y + dist y z
  -- (and nonnegativity / identity of indiscernibles)
```

A term of this type is a tuple carrying both the data field `dist` *and* proof fields for each axiom — building one is an introduction (provide every field), using one is an elimination (project the field you need), the spine again.

### 6.2 Why `ring` and `add_comm` just work on $ℝ$

A **typeclass** is a structure that Lean **resolves automatically** per type. Lean maintains a registry of *instances* — declarations recording "this type satisfies this class, here are its data and axiom fields." When a lemma requires that some type be, say, a commutative ring, Lean searches the registry and supplies the matching instance itself.

This is why `add_comm` and the `ring` tactic apply to $ℝ$ without your ever stating that $ℝ$ is a ring. A lemma like

```lean
add_comm : ∀ {α} [CommMonoid α] {a b : α}, a + b = b + a
```

has an **instance argument** `[CommMonoid α]`; faced with $α := ℝ$, Lean finds $ℝ$'s registered instance and fills it in. It is the implicit-argument mechanism of §3.3 with one change: the value is found by *registry search* rather than by unification with the goal. The algebraic hierarchy is a chain of such structures, each extending the last —

$$\text{monoid} \longrightarrow \text{group} \longrightarrow \text{ring} \longrightarrow \text{field}$$

— so registering $ℝ$ as a field automatically makes every lemma proven for monoids, groups, and rings available on $ℝ$, because each layer's instance is built from the one below.

**Rep.**
1. Read `theorem foo {G : Type} [Group G] (a b : G) : (a * b)⁻¹ = b⁻¹ * a⁻¹` and say what the `[Group G]` argument requires (that `G` be registered as a group; Lean supplies the witness) and how Lean discharges it (instance search, not by you).
2. **Exit check.** In one sentence, say why a ring lemma works on $ℝ$ without your telling it $ℝ$ is a ring.

---

## 7. Capstone — Read a Real MIL Proof

Everything above converges here. Below is a short, MIL-style proof: transitivity-flavored divisibility, proving that if $a$ divides $b$ and $a$ divides $c$ then $a$ divides $b+c$, over the integers. Recall that for integers `a ∣ b` *unfolds to* `∃ k, b = a * k` — divisibility is an existential, which is why it is taken apart with `obtain`/`rcases` and built with `use`.

First, annotate every line yourself: state the goal, each hypothesis, the intro/elim move each tactic makes, and the term being built. Then read the model annotation.

```lean
theorem dvd_sum {a : ℤ} : ∀ b c, a ∣ b → a ∣ c → a ∣ (b + c) := by
  intro b c hb hc
  obtain ⟨d, hd⟩ := hb
  rcases hc with ⟨e, he⟩
  use d + e
  calc b + c = a * d + a * e := by rw [hd, he]
    _ = a * (d + e)          := by ring
```

**Model annotation.**

- `theorem dvd_sum {a : ℤ} : ∀ b c, a ∣ b → a ∣ c → a ∣ (b + c)` — the goal is to inhabit the type $\forall b\, c,\; (a∣b) ⇒ (a∣c) ⇒ (a∣(b+c))$. By Chapter 3 this proof-set is a dependent function taking $b$, $c$, and two implication-functions; `a` is an implicit argument (§3.3), inferred wherever the theorem is used.
- `intro b c hb hc` — **introduction** of the $\forall$ and the two $⇒$'s (§2.4, §3.2): name the inputs `b c : ℤ` and the hypotheses `hb : a ∣ b`, `hc : a ∣ c`. Term being built: `fun b c hb hc => …`. Remaining goal: `⊢ a ∣ (b + c)`, i.e. `⊢ ∃ k, b + c = a * k`.
- `obtain ⟨d, hd⟩ := hb` — **elimination** of the $\exists$ inside `hb` (§3.2): unpack the dependent pair into a witness `d : ℤ` and its proof `hd : b = a * d`.
- `rcases hc with ⟨e, he⟩` — the same $\exists$-elimination written the other way (§3.2): `e : ℤ`, `he : c = a * e`.
- `use d + e` — **introduction** of the goal's $\exists$ (§3.2): supply the witness `k := d + e`. The pair's second component is now the remaining goal, `⊢ b + c = a * (d + e)`.
- `calc … := by rw [hd, he]` — a `calc` chain (§5.2) opening with the equational goal. The first step asserts `b + c = a * d + a * e`, justified `by rw [hd, he]`: rewriting (eliminating propositional equality, §5.2) substitutes `b ↦ a * d` and `c ↦ a * e`, after which both sides are definitionally equal and `rfl` closes the step silently.
- `_ = a * (d + e) := by ring` — the closing step, `a * d + a * e = a * (d + e)`, discharged by `ring`. `ring` works because `ℤ` is a registered instance of the commutative-ring class (§6.2); the instance is found by search, not passed by you. The two `calc` steps compose into a term of type `b + c = a * (d + e)` — and each `:= proof` is an `exact`-style move, *providing the term* for that step. (Had a step instead been closed by giving a lemma whose conclusion matched and leaving its hypotheses as new goals, that would be `apply`.)

The whole tactic block elaborates to a single proof-term — a function returning a dependent pair `⟨d + e, (the calc-proof)⟩` — and *that term*, not the script, is what the small checker of §2.5 verifies against the stated type. The tactics built it; the kernel certifies it. If you can produce this annotation on an unfamiliar MIL proof, the foundations are no longer the obstacle — only Lean's mechanics remain, and those MIL teaches.
