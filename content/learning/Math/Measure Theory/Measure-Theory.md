# Measure Theory: An Accelerated Introduction

This course is built around a single question: **when may we exchange a limit and an integral?** The Riemann integral you know from calculus answers it badly, and almost all of analysis, probability, and machine learning is about limits — sequences of functions, expectations of approximating distributions, gradient flows. Repairing that defect forces, in order, a notion of *size* robust under countable operations (measures), a class of *functions* robust under pointwise limits (measurable functions), and an *integral* built so that the repair actually goes through (the Lebesgue integral, and its three convergence theorems). Everything else here — $L^p$ spaces, Fubini's theorem, the Radon–Nikodym derivative — is machinery those theorems make available. By the end you should be able to read any measure-theoretic argument fluently, recognize when a hypothesis such as $\sigma$-finiteness, completeness, or domination is carrying real weight rather than decoration, pass limits through integrals without hesitation, and step into probability, functional analysis, PDE, or ergodic theory on solid ground.

A note on how to read this. Every concept is *derived from the problem it solves*, not handed to you. Where a hypothesis matters, we drop it and watch the theorem break. A handful of named tricks (the "$\varepsilon/2^n$ trick", "an epsilon of room", "partition the range") recur; once you recognize them the subject compresses. Probability runs alongside as a second language — measure becomes probability, integral becomes expectation, the Radon–Nikodym derivative becomes a likelihood ratio — but it shares the page with analysis, not replaces it.

## Table of Contents

1. **Why the Riemann Integral Isn't Enough**
    1.1 Integration versus limits: the defect
    1.2 The problem of measure and the additivity trilemma
    1.3 The axioms as residue: $\sigma$-algebras and measures
    1.4 First consequences: continuity, null sets, completeness

2. **Constructing a Measure**
    2.1 Outer measure: approximation from outside
    2.2 The Carathéodory criterion
    2.3 Carathéodory's theorem: the engine
    2.4 Lebesgue measure, regularity, and the Vitali set

3. **Measurable Functions**
    3.1 Definition by preimages
    3.2 Closure, and the pointwise-limit property
    3.3 Simple functions and approximation from below

4. **The Integral and Its Three Theorems**
    4.1 The integral, built from below
    4.2 The Monotone Convergence Theorem
    4.3 Fatou's Lemma
    4.4 The Dominated Convergence Theorem
    4.5 Almost everywhere, $L^1$, and what Lebesgue costs
    4.6 Change of variables and the law of a random variable

5. **Modes of Convergence**
    5.1 The modes, and two separating examples
    5.2 The implication diagram
    5.3 Egorov and the subsequence theorem
    5.4 Uniform integrability: the sharp condition for mean convergence

6. **Product Measures and Fubini**
    6.1 The product measure
    6.2 Tonelli and Fubini

7. **$L^p$ Spaces**
    7.1 The norm, the essential supremum, and why we quotient
    7.2 Hölder and Minkowski
    7.3 Completeness: the Riesz–Fischer theorem
    7.4 Duality

8. **Differentiation and the Radon–Nikodym Theorem**
    8.1 The two faces of the Fundamental Theorem
    8.2 The Lebesgue Differentiation Theorem
    8.3 Signed measures, singularity, absolute continuity
    8.4 Radon–Nikodym and the Lebesgue decomposition
    8.5 Capstone: the dual of $L^p$

Appendix: Named Theorem Statements

---

## 1. Why the Riemann Integral Isn't Enough

This chapter earns the entire subject. We watch the Riemann integral fail at the one task analysis cares about most — surviving limits — diagnose exactly why, and read off from the diagnosis the minimal structure a repair must have. That structure is a $\sigma$-algebra and a countably additive measure, and we will arrive at their axioms not as definitions handed down but as the residue of what the repair requires.

### 1.1 Integration versus limits: the defect

Recall the Riemann integral. To integrate $f$ on $[a,b]$, you partition the *domain* into thin vertical strips, approximate $f$ by a constant on each strip, sum up width $\times$ height, and refine. For continuous functions this works beautifully. The trouble appears the moment limits enter — and limits are the whole business of analysis.

Here is the defect in its sharpest form. Enumerate the rationals in $[0,1]$ as $q_1, q_2, q_3, \dots$ (there are countably many, so this is possible). Define
$$f_n := \mathbf{1}_{\{q_1, \dots, q_n\}}, \qquad \text{i.e. } f_n(x) = \begin{cases} 1 & x \in \{q_1,\dots,q_n\} \\ 0 & \text{otherwise.}\end{cases}$$
Each $f_n$ is zero except at finitely many points, so it is Riemann integrable with $\int_0^1 f_n = 0$. The sequence increases ($f_n \le f_{n+1}$) and converges *pointwise* — meaning $f_n(x) \to f(x)$ for every fixed $x$ — to
$$f := \mathbf{1}_{\mathbb{Q} \cap [0,1]},$$
the indicator of the rationals (the Dirichlet function). But $f$ is **not** Riemann integrable: every strip, however thin, contains both a rational and an irrational, so the upper Riemann sums are always $1$ and the lower sums always $0$, and they never meet. So a monotone increasing sequence of Riemann-integrable functions, every one with integral $0$, converges pointwise to a function the Riemann theory cannot integrate at all. The "obvious" answer — the limit is zero except on a negligible set of rationals, so its integral should be $0$ — is invisible to Riemann.

A second example shows that even when the limit *is* integrable, the integrals can refuse to converge. On $\mathbb{R}$ let
$$f_n := n \cdot \mathbf{1}_{(0, 1/n)}, \qquad \text{a spike of height } n \text{ and width } 1/n.$$
For every fixed $x$, eventually $1/n < x$, so $f_n(x) \to 0$; thus $f_n \to 0$ pointwise. Yet $\int f_n = n \cdot \tfrac1n = 1$ for all $n$. Here
$$\lim_n \int f_n = 1 \neq 0 = \int \lim_n f_n.$$
The mass does not vanish; it escapes upward through the shrinking spike.

What do we want? An integral, and a class of functions, for which $\lim_n \int f_n = \int \lim_n f_n$ holds under *mild, checkable* hypotheses, and for which the class is *closed under pointwise limits* so that the limit is at least always integrable. The spike shows we cannot hope for this with no hypotheses — mass can genuinely escape — but we can ask the hypotheses to be light, and we can ask the integrable class never to collapse the way Riemann's did. Riemann fails on both counts.

The diagnosis points the way. Riemann partitions the *domain*, and a function like the Dirichlet function is wild on every interval, so no domain partition controls it. Lebesgue's idea is to partition the *range* instead: group together all $x$ where $f(x)$ lies near a given value $c$, and weight by the *size of that set*. For the Dirichlet function the set where $f = 1$ is $\mathbb{Q}\cap[0,1]$, which is countable and ought to have size zero, and the set where $f = 0$ is everything else, with size one — giving integral $1 \cdot 0 + 0 \cdot 1 = 0$ (each value times the size of its level set) once we make "size" precise. Partitioning the range trades the question "is $f$ nice on intervals?" for the question "can we measure the set $\{x : f(x) \approx c\}$?" That question — assigning a size to general subsets — is the **problem of measure**, and it is where we now turn.

### 1.2 The problem of measure and the additivity trilemma

To integrate by partitioning the range we must assign a size $\mu(E) \in [0,\infty]$ to subsets $E$ of $\mathbb{R}$ (or $\mathbb{R}^d$), generalizing length (area, volume). What must such a $\mu$ obey? Reading off from length:

- $\mu(\varnothing) = 0$, and $\mu \ge 0$;
- $\mu$ agrees with volume on boxes: $\mu\big([a_1,b_1]\times\cdots\times[a_d,b_d]\big) = \prod_i (b_i - a_i)$;
- *translation invariance*: $\mu(E + x) = \mu(E)$, since shifting a set does not change its length;
- *additivity*: if $E, F$ are disjoint, $\mu(E \cup F) = \mu(E) + \mu(F)$.

Everything hinges on one question: additivity over how many sets at once? There are three candidates, and choosing among them is the central design decision of the whole subject.

- **Finite additivity:** $\mu\big(\bigcup_{i=1}^n E_i\big) = \sum_{i=1}^n \mu(E_i)$ for finite disjoint families.
- **Countable additivity:** $\mu\big(\bigcup_{i=1}^\infty E_i\big) = \sum_{i=1}^\infty \mu(E_i)$ for countable disjoint families.
- **Uncountable additivity:** the same for arbitrary families.

Here is why countable additivity is forced — the trilemma.

*Uncountable additivity is too strong.* The interval $[0,1]$ is the disjoint union of its singletons $\{x\}$, one for each $x \in [0,1]$, of which there are uncountably many. A single point has length $0$. Uncountable additivity would then give $\mu([0,1]) = \sum_{x \in [0,1]} 0 = 0$, which is absurd. So uncountable additivity is incompatible with assigning points measure zero, and must be rejected.

*Finite additivity is too weak.* Our entire purpose is to pass to limits, and finite additivity cannot do it. Consider $\mathbb{Q}\cap[0,1]$, a countable union of single points, each of measure $0$. Finite additivity says nothing about the total. Countable additivity gives $\mu(\mathbb{Q}\cap[0,1]) = \sum_i 0 = 0$ immediately — and recovers exactly the answer that made the Dirichlet integral come out to $0$ in §1.1. More fundamentally, countable additivity is *precisely the bridge between size and limits*: as we will prove, it is equivalent (for a finitely additive $\mu$) to the statement that if $E_n$ increases up to $E$ then $\mu(E_n) \to \mu(E)$. That continuity under limits is what finite additivity lacks and what the whole course needs.

*Countable additivity is the survivor* — strong enough to handle the countable operations that build limits, weak enough to avoid the singleton catastrophe.

But there is a price, and it is unavoidable: **no countably additive, translation-invariant $\mu$ can be defined on every subset of $\mathbb{R}$** with $\mu([0,1]) = 1$. We will prove this in §2.4 by exhibiting a specific set — the *Vitali set* — that defeats any such $\mu$. The one-line idea: using the axiom of choice, pick one representative from each translate $x + \mathbb{Q}$ of the rationals; the chosen set and its countably many rational shifts are disjoint translates of one another that pack into a bounded region, so their measures (all equal, by translation invariance) must sum to a finite positive number — impossible for countably many copies of a single value, which sum to $0$ or $\infty$. In dimension three the failure becomes the dramatic Banach–Tarski paradox: a solid ball can be cut into finitely many (non-measurable) pieces and reassembled by rigid motions into two copies of itself.

The resolution is not to weaken countable additivity but to **shrink the domain**: we give up measuring *every* set and instead measure a large, well-behaved class — large enough to contain every set analysis actually builds (anything obtained from boxes by countably many unions, intersections, and complements), small enough to exclude the axiom-of-choice pathologies. That class, and the size function on it, are what we now axiomatize. The pathological sets we excise are genuinely exotic; you will never meet one without invoking the axiom of choice on purpose.

### 1.3 The axioms as residue: $\sigma$-algebras and measures

What must the measurable class be closed under? Limits of sets are built from countable unions and intersections — for instance the set of points belonging to infinitely many $E_n$ is $\bigcap_n \bigcup_{k \ge n} E_k$. If we can size a set we can size its complement (what is left over). And the whole space and the empty set should be measurable. A collection closed under complement and countable union (hence, by De Morgan's laws, countable intersection too) is exactly what we need, and it has a name.

**Definition (σ-algebra).** A collection $\mathcal{A}$ of subsets of a set $X$ is a *$\sigma$-algebra* if
1. $X \in \mathcal{A}$;
2. $A \in \mathcal{A} \implies A^c \in \mathcal{A}$ (closed under complement);
3. $A_1, A_2, \dots \in \mathcal{A} \implies \bigcup_{i=1}^\infty A_i \in \mathcal{A}$ (closed under countable union).

From these, $\varnothing = X^c \in \mathcal{A}$, and $\bigcap_i A_i = \big(\bigcup_i A_i^c\big)^c \in \mathcal{A}$. The pair $(X, \mathcal{A})$ is a *measurable space* and the members of $\mathcal{A}$ are the *measurable sets*. (The "$\sigma$" signals *countable*, an old convention from "sum".)

It is worth contrasting this with a topology, which you know from point-set topology: a topology is closed under *arbitrary* unions but only *finite* intersections, and is generally *not* closed under complements. A $\sigma$-algebra is closed under complements and under both countable unions and countable intersections, but not uncountable ones. Same raw material — collections of subsets closed under certain set operations — but different closure profiles, and the two theories behave entirely differently. *Tempting to think the two are minor variants of one idea; in fact the closure rules are what each theory is, and they diverge immediately.*

Now the size function.

**Definition (measure).** A *measure* on a measurable space $(X, \mathcal{A})$ is a function $\mu : \mathcal{A} \to [0, \infty]$ such that
1. $\mu(\varnothing) = 0$;
2. *countable additivity*: if $A_1, A_2, \dots \in \mathcal{A}$ are pairwise disjoint, then $\mu\big(\bigcup_i A_i\big) = \sum_i \mu(A_i)$.

The triple $(X, \mathcal{A}, \mu)$ is a *measure space*. The codomain is the *extended* nonnegative reals $[0,\infty]$ because sets can have infinite size (all of $\mathbb{R}$). We adopt the conventions $a + \infty = \infty$ and, crucially, $0 \cdot \infty = 0$ — the latter encoding "a function of height $0$ over a set of infinite size contributes nothing", which we will need for the integral. Subtraction of infinities is left undefined; we avoid it by working with nonnegative quantities wherever possible, a discipline that will shape the integral in §4.1.

These two axioms are the entire residue of §1.2 — exactly the closure of $\mathcal{A}$ that limit-operations require, and exactly the additivity that survives the trilemma. Nothing more.

**Examples (a cast we will reuse).**

- *Counting measure.* On any set $X$ with $\mathcal{A}$ all subsets, $\mu(E) = $ the number of elements of $E$ (and $\infty$ if $E$ is infinite). Countable additivity is the statement that disjoint finite sets' cardinalities add. This is the measure of the discrete world; integration against it will turn out to be summation.
- *Dirac measure.* Fix $p \in X$ and set $\delta_p(E) = 1$ if $p \in E$, else $0$. All the mass sits at the single point $p$.
- *Lebesgue measure* (promised, built in Chapter 2): the measure on $\mathbb{R}^d$ that assigns boxes their volume and is translation invariant. Its construction is the work of the next chapter.

**Probability.** A *probability measure* is simply a measure with $\mu(X) = 1$. Then $(X, \mathcal{A}, \mu)$ is a *probability space*, the measurable sets are *events*, and $\mu(A)$ is the probability of $A$. This is Kolmogorov's 1933 axiomatization of probability: every theorem we prove about measures is a theorem about probability. We will keep this translation running.

### 1.4 First consequences: continuity, null sets, completeness

A few lemmas follow from the two axioms alone and get used on nearly every page.

**Monotonicity.** If $A \subseteq B$ are measurable, then $\mu(A) \le \mu(B)$. *Proof.* $B = A \sqcup (B \setminus A)$ is a disjoint union of measurable sets, so $\mu(B) = \mu(A) + \mu(B \setminus A) \ge \mu(A)$ by finite additivity (the case of two sets, padding with $\varnothing$) and nonnegativity. $\blacksquare$

**Countable subadditivity.** For any measurable $A_1, A_2, \dots$ (not necessarily disjoint), $\mu\big(\bigcup_i A_i\big) \le \sum_i \mu(A_i)$. *Proof.* Disjointify: set $B_i = A_i \setminus (A_1 \cup \cdots \cup A_{i-1})$. The $B_i$ are disjoint, $B_i \subseteq A_i$, and $\bigcup_i B_i = \bigcup_i A_i$, so by countable additivity and monotonicity $\mu(\bigcup_i A_i) = \sum_i \mu(B_i) \le \sum_i \mu(A_i)$. $\blacksquare$

The next result is the one that makes countable additivity worth its price: it is *continuity under limits of sets*.

**Continuity from below.** If $A_1 \subseteq A_2 \subseteq \cdots$ with union $A = \bigcup_n A_n$, then $\mu(A_n) \to \mu(A)$. *Proof.* Disjointify into $B_n = A_n \setminus A_{n-1}$ (with $A_0 = \varnothing$). Then $A = \bigsqcup_n B_n$ and $A_N = \bigsqcup_{n \le N} B_n$, so by countable additivity $\mu(A) = \sum_n \mu(B_n) = \lim_N \sum_{n \le N} \mu(B_n) = \lim_N \mu(A_N)$. $\blacksquare$

This is the concrete cash value of choosing countable additivity: measure is continuous along increasing sequences of sets, the set-level form of "limits commute with size". It is the seed of the Monotone Convergence Theorem (§4.2).

**Continuity from above.** If $A_1 \supseteq A_2 \supseteq \cdots$ with intersection $A = \bigcap_n A_n$, **and $\mu(A_1) < \infty$**, then $\mu(A_n) \to \mu(A)$.

The finiteness hypothesis is **load-bearing**, not bookkeeping. Drop it and the theorem is false. *Counterexample.* Take counting measure on $\mathbb{N}$ and $A_n = \{n, n+1, n+2, \dots\}$. Each $A_n$ is infinite, so $\mu(A_n) = \infty$ and $\lim_n \mu(A_n) = \infty$. But $\bigcap_n A_n = \varnothing$, so $\mu(\bigcap_n A_n) = 0 \ne \infty$. The mass "escapes to infinity" exactly as in the spike example of §1.1; the finiteness of $\mu(A_1)$ is what pins it down. (Given finiteness, the proof applies continuity from below to the increasing sets $A_1 \setminus A_n$.)

**Null sets and "almost everywhere".** A *null set* is a measurable $N$ with $\mu(N) = 0$. A property holds *almost everywhere* (a.e.) if it holds for all $x$ outside some null set. The reason a.e. is so usable: by subadditivity a countable union of null sets is null, so countably many a.e.-statements hold simultaneously a.e. — you can combine them freely, just as you combine finitely many "for all $x$" statements. In probability, a.e. is *almost surely* (a.s.), an event of probability one.

**Completeness.** A measure space is *complete* if every subset of a null set is itself measurable (and so null). We want this because we will constantly replace a function by one equal to it a.e.; if the alteration happens on a subset of a null set, we need that subset to be measurable for the altered function to remain measurable. Lebesgue measure (Chapter 2) is complete by construction; the smaller Borel $\sigma$-algebra is not, and one repairs it by *completion* — adjoining all subsets of null sets — which §2.4 makes precise.

**Intuition anchor.** A measure is a single abstraction covering length, area, volume (Lebesgue), counting (the discrete world), mass (a mass distribution), and probability. Its two axioms are exactly the rules all of these obey, and nothing more. The rest of the course is: build the one we most want (Lebesgue), find the functions and the integral it supports, and harvest the theorems that the choice of *countable* additivity makes possible.

---

## 2. Constructing a Measure

Chapter 1 gave us the axioms and two easy examples (counting and Dirac measure), but the measure we actually want — Lebesgue measure, the rigorous notion of length, area, and volume — is not handed to us. It must be built, and building it is genuinely hard: we are trying to assign a size to wildly irregular sets while keeping countable additivity. The construction we use is not special to length; it is a general recipe, due to Carathéodory, that manufactures a measure out of any reasonable way of "covering from outside". We present the recipe in general, prove that it works, and then feed it boxes to get Lebesgue measure. The generality is not showing off: we will run the same recipe again in Chapter 6 to build product measures.

### 2.1 Outer measure: approximation from outside

We can already measure boxes: a box $B = I_1 \times \cdots \times I_d$ (a product of intervals) has volume $|B| = \prod_i |I_i|$, where $|I| = b - a$ is the length of an interval with endpoints $a \le b$. The idea for an arbitrary set $E$ is to **approximate it from outside**: cover $E$ by countably many boxes, add up their volumes, and take the cheapest such cover.

**Definition (Lebesgue outer measure).** For $E \subseteq \mathbb{R}^d$,
$$m^*(E) := \inf\left\{ \sum_{n=1}^\infty |B_n| \;:\; E \subseteq \bigcup_{n=1}^\infty B_n,\ \text{each } B_n \text{ a box} \right\}.$$
The infimum ranges over all countable box-covers of $E$; it may be $\infty$.

Why *countable* covers, rather than the finite covers of classical (Jordan) content? Because countable covers are what make the construction sensitive to countable structure — exactly the sensitivity §1.2 demanded. Watch it work on $\mathbb{Q} \cap [0,1] = \{q_1, q_2, \dots\}$. Cover the point $q_n$ by an interval of length $\varepsilon / 2^n$. The total length is $\sum_{n=1}^\infty \varepsilon/2^n = \varepsilon$, so $m^*(\mathbb{Q}\cap[0,1]) \le \varepsilon$ for every $\varepsilon > 0$, hence $m^*(\mathbb{Q}\cap[0,1]) = 0$. This is the **$\varepsilon/2^n$ trick** — spend a budget of $\varepsilon$, split it geometrically across countably many sets so the pieces sum to $\varepsilon$ — and it recurs throughout the subject. Note that a *finite* cover of the dense set $\mathbb{Q}\cap[0,1]$ would have to cover all of $[0,1]$, with total length at least $1$; finite covers see $\mathbb{Q}$ as large, countable covers see it as negligible. Countable covering is the whole point.

The outer measure has three properties, the *outer measure axioms*, which we state generally because the Carathéodory recipe needs only these.

**Definition (abstract outer measure).** A function $\mu^* : \mathcal{P}(X) \to [0,\infty]$ on *all* subsets of $X$ is an *outer measure* if
1. $\mu^*(\varnothing) = 0$;
2. *monotone*: $E \subseteq F \implies \mu^*(E) \le \mu^*(F)$;
3. *countably subadditive*: $\mu^*\big(\bigcup_n E_n\big) \le \sum_n \mu^*(E_n)$.

Lebesgue outer measure $m^*$ satisfies all three. The first two are immediate from the definition. Subadditivity is the $\varepsilon/2^n$ trick again: cover each $E_n$ by boxes of total volume $\le \mu^*(E_n) + \varepsilon/2^n$; the combined collection covers $\bigcup_n E_n$ with total volume $\le \sum_n \mu^*(E_n) + \varepsilon$; let $\varepsilon \to 0$.

Notice what is *missing*: **additivity**. An outer measure is only sub-additive — even for disjoint sets we may have strict inequality. And this is not a defect we can repair on all sets: §1.2 told us no translation-invariant countably additive measure exists on *all* of $\mathcal{P}(\mathbb{R})$, and $m^*$ is defined on all of $\mathcal{P}(\mathbb{R})$, so $m^*$ cannot be countably additive everywhere. The over-counting happens when two sets are "entangled": a single cheap box-cover of $E \cup F$ may be impossible to split into a cover of $E$ and a cover of $F$ without double-counting the overlap region. The way forward is to identify the sets that are *not* entangled with anything — on which $\mu^*$ does behave additively — and restrict to them.

There is a very intuitive way to say which sets these are, due to Littlewood: a set is measurable if it is *almost open*. Precisely, $E$ is Lebesgue measurable if for every $\varepsilon > 0$ there is an open set $U \supseteq E$ with $m^*(U \setminus E) \le \varepsilon$ — $E$ differs from an open set by an arbitrarily small amount. This is the right picture to keep in mind. But "open" is special to $\mathbb{R}^d$, and we want a criterion that works for any outer measure (so the recipe transfers to product measures, where there is no ambient topology). For that we use a purely measure-theoretic condition, which we now motivate and will later prove equivalent to "almost open".

### 2.2 The Carathéodory criterion

We want to select the sets $A$ on which $\mu^*$ behaves additively. The cleanest demand is that $A$ split *every* set additively.

**Definition (Carathéodory measurability).** Given an outer measure $\mu^*$ on $X$, a set $A \subseteq X$ is *measurable* if for every "test set" $E \subseteq X$,
$$\mu^*(E) = \mu^*(E \cap A) + \mu^*(E \cap A^c).$$

In words: $A$ cuts any set $E$ into the part inside $A$ and the part outside, and the outer measures of the two pieces add back up to that of $E$. By subadditivity the inequality $\mu^*(E) \le \mu^*(E \cap A) + \mu^*(E \cap A^c)$ is automatic, always; so the real content — the thing one checks — is the reverse,
$$\mu^*(E) \ge \mu^*(E \cap A) + \mu^*(E \cap A^c) \quad \text{for all } E.$$

Why is *this* the right definition? Because it is exactly the minimal requirement that forces $\mu^*$ to be additive across the boundary of $A$, tested against every possible probe $E$. A measurable set is one that never creates the over-counting that broke additivity in §2.1: it slices every set cleanly. The definition looks unmotivated the first time you see it, but it is precisely "$A$ is not entangled with anything", made into an equation.

### 2.3 Carathéodory's theorem: the engine

**Theorem (Carathéodory).** Let $\mu^*$ be an outer measure on $X$, and let $\mathcal{M}$ be the collection of Carathéodory-measurable sets. Then $\mathcal{M}$ is a $\sigma$-algebra, and the restriction $\mu := \mu^*|_{\mathcal{M}}$ is a complete measure.

This is the engine of the entire construction. It takes *any* outer measure — anything built by "cover from outside and take the infimum" — and returns a genuine, complete, countably additive measure. We prove it in full once; thereafter we reuse it. The proof is also instructive: watch which axiom does which job.

*Proof.*

**$\mathcal{M}$ contains $\varnothing$ and is closed under complement.** For $A = \varnothing$ the defining equation reads $\mu^*(E) = \mu^*(\varnothing) + \mu^*(E) = \mu^*(E)$, true. The equation is symmetric in $A$ and $A^c$ (swapping $A \leftrightarrow A^c$ swaps the two terms on the right), so $A \in \mathcal{M} \iff A^c \in \mathcal{M}$.

**$\mathcal{M}$ is closed under finite union.** Let $A, B \in \mathcal{M}$ and let $E$ be any test set. Apply $A$'s splitting to $E$, then $B$'s splitting to each of the two resulting pieces:
$$\mu^*(E) = \mu^*(E \cap A) + \mu^*(E \cap A^c)$$
$$= \mu^*(E \cap A \cap B) + \mu^*(E \cap A \cap B^c) + \mu^*(E \cap A^c \cap B) + \mu^*(E \cap A^c \cap B^c).$$
Now $A \cup B = (A\cap B) \cup (A \cap B^c) \cup (A^c \cap B)$, so the first three terms dominate (by subadditivity) $\mu^*(E \cap (A\cup B))$, while the last term is $\mu^*(E \cap (A\cup B)^c)$. Hence $\mu^*(E) \ge \mu^*(E \cap (A \cup B)) + \mu^*(E \cap (A\cup B)^c)$, which is the criterion for $A \cup B$. So $A \cup B \in \mathcal{M}$. By induction $\mathcal{M}$ is closed under all finite unions.

**$\mu^*$ is finitely additive on $\mathcal{M}$.** If $A, B \in \mathcal{M}$ are disjoint, test $A$'s splitting against $E = A \cup B$: since $(A \cup B) \cap A = A$ and $(A\cup B)\cap A^c = B$, we get $\mu^*(A \cup B) = \mu^*(A) + \mu^*(B)$. Induction extends this to finite disjoint unions.

**$\mathcal{M}$ is closed under countable union, and $\mu^*$ is countably additive there.** It suffices to treat *disjoint* unions (a general countable union can be disjointified as in §1.4, and the resulting pieces are in $\mathcal{M}$ since it is closed under complements and finite unions). So let $A_1, A_2, \dots \in \mathcal{M}$ be disjoint, with partial unions $B_N = \bigcup_{n \le N} A_n$ and full union $B = \bigcup_n A_n$. We claim that for any test set $E$,
$$\mu^*(E \cap B_N) = \sum_{n=1}^N \mu^*(E \cap A_n).$$
This is induction on $N$: applying $A_N$'s splitting to the set $E \cap B_N$ (and using $B_N \cap A_N = A_N$, $B_N \cap A_N^c = B_{N-1}$) gives $\mu^*(E \cap B_N) = \mu^*(E \cap A_N) + \mu^*(E \cap B_{N-1})$, and the induction hypothesis finishes it. Now, since each $B_N \in \mathcal{M}$,
$$\mu^*(E) = \mu^*(E \cap B_N) + \mu^*(E \cap B_N^c) \ge \sum_{n=1}^N \mu^*(E \cap A_n) + \mu^*(E \cap B^c),$$
using $B_N^c \supseteq B^c$ and monotonicity for the last term. Let $N \to \infty$:
$$\mu^*(E) \ge \sum_{n=1}^\infty \mu^*(E \cap A_n) + \mu^*(E \cap B^c) \ge \mu^*(E \cap B) + \mu^*(E \cap B^c) \ge \mu^*(E),$$
where the middle inequality is subadditivity applied to $E \cap B = \bigcup_n (E \cap A_n)$, and the last is subadditivity again. Every inequality is therefore an equality. Equality of the outer ends gives the criterion for $B$, so $B \in \mathcal{M}$. And taking $E = B$ collapses the chain to $\mu^*(B) = \sum_n \mu^*(A_n)$: countable additivity. (Here is where subadditivity of the *outer* measure is spent to buy *additivity* of the restricted measure.)

**Completeness.** Suppose $\mu^*(N) = 0$ and $M \subseteq N$. For any $E$, monotonicity gives $\mu^*(E \cap M) \le \mu^*(N) = 0$, so $\mu^*(E) \ge \mu^*(E \cap M^c) = \mu^*(E \cap M) + \mu^*(E \cap M^c)$, the criterion for $M$. Thus every set of outer measure zero — and every subset of one — is measurable. The manufactured measure is automatically complete. $\blacksquare$

The takeaway is worth stating plainly: **any "cover from outside" scheme yields a complete measure.** Feed the engine boxes and you get Lebesgue measure; feed it rectangles $A \times B$ and you get product measure (Chapter 6); feed it intervals weighted by an increasing function and you get the measures behind probability distributions. We built one machine and will run it repeatedly.

### 2.4 Lebesgue measure, regularity, and the Vitali set

Apply the engine to Lebesgue outer measure $m^*$. Out comes **Lebesgue measure** $m$, defined on the $\sigma$-algebra $\mathcal{L}$ of *Lebesgue measurable* sets. It remains to check that $m$ is the measure we wanted — that it gives boxes their volume and contains all the sets we care about — and then to confront the non-measurable set that §1.2 promised.

**Boxes get their volume; the familiar sets are all measurable.** One must verify $m^*(B) = |B|$ for a box $B$ (the cover $\{B\}$ gives $\le$; the reverse, that no countable cover of $B$ undercuts its volume, is the one place a compactness argument is needed — enlarge the covering boxes slightly to open boxes, extract a finite subcover by Heine–Borel, and finite covers manifestly cannot undercount volume). One then checks every box is in $\mathcal{M}$, hence measurable. Granting this:

- **Open sets are measurable.** Every open set in $\mathbb{R}^d$ is a countable union of (almost disjoint) boxes — chop space into a dyadic grid and keep the cubes that fit inside — and $\mathcal{L}$ is closed under countable unions.
- **Closed sets are measurable**, being complements of open sets.
- **Borel sets are measurable.** The *Borel $\sigma$-algebra* $\mathcal{B}$ is the smallest $\sigma$-algebra containing the open sets (the intersection of all such $\sigma$-algebras, which is again one). Since $\mathcal{L}$ is a $\sigma$-algebra containing the open sets, $\mathcal{B} \subseteq \mathcal{L}$. Borel sets are the sets you can build from open sets by countably many unions, intersections, and complements — essentially every set named in practice.

**Regularity: the working characterization.** In practice one rarely manipulates the Carathéodory criterion directly. Instead one uses *regularity*, which says Lebesgue measurable sets are exactly those well-approximated by the simple sets on either side:

> **Theorem (regularity).** For Lebesgue measurable $E$,
> $$m(E) = \inf\{ m(U) : U \supseteq E,\ U \text{ open}\} = \sup\{ m(K) : K \subseteq E,\ K \text{ compact}\}.$$
> Moreover $E$ is measurable if and only if it is *almost open*: for every $\varepsilon > 0$ there is an open $U \supseteq E$ with $m^*(U \setminus E) \le \varepsilon$.

This reconciles the two pictures of §2.1–2.2: the abstract Carathéodory criterion (which we used because it generalizes) is *equivalent*, for Lebesgue measure, to Littlewood's intuitive "almost open". The approximation statements are the workhorse — to prove something about a measurable set, squeeze it between an open set from outside and a compact set from inside, each within $\varepsilon$ of its measure.

**The Borel and Lebesgue $\sigma$-algebras differ by null sets.** $\mathcal{L}$ is strictly larger than $\mathcal{B}$, and the gap is exactly completeness: $\mathcal{L}$ is the *completion* of $\mathcal{B}$, meaning every Lebesgue set is a Borel set adjusted by a subset of a Borel null set. (For instance, every subset of the measure-zero Cantor set is Lebesgue measurable — completeness forces it — but most such subsets are not Borel.) This is why we prefer the complete measure $\mathcal{L}$ when integrating: it lets us alter functions on subsets of null sets freely.

**The Vitali set: closing the loop.** We promised in §1.2 that some set must escape measurement, and here it is. Define an equivalence relation on $\mathbb{R}$ by $x \sim y \iff x - y \in \mathbb{Q}$; this partitions $\mathbb{R}$ into cosets $x + \mathbb{Q}$, each dense, each meeting $[0,1]$. By the **axiom of choice**, form a set $V \subseteq [0,1]$ containing exactly one representative from each coset. Enumerate the rationals in $[-1,1]$ as $\{q_1, q_2, \dots\}$ and consider the translates $V + q_i$. They are pairwise disjoint (two points of $V$ differing by a rational would lie in the same coset, contradicting "one representative each"), and
$$[0,1] \subseteq \bigcup_i (V + q_i) \subseteq [-1, 2].$$
(Every $y \in [0,1]$ shares a coset with some $v \in V$, so $y - v \in \mathbb{Q} \cap [-1,1]$, giving $y \in V + (y-v)$.) Suppose $V$ were measurable. Translation invariance gives $m(V + q_i) = m(V)$ for all $i$, and countable additivity applied to the disjoint union, together with monotonicity from the inclusions above, gives
$$1 \le \sum_{i=1}^\infty m(V) \le 3.$$
But $\sum_{i=1}^\infty m(V)$ is a sum of countably many copies of a single number $m(V)$: it is $0$ if $m(V) = 0$ and $\infty$ if $m(V) > 0$. Neither lies in $[1,3]$. Contradiction — $V$ is not Lebesgue measurable. This is precisely the impossibility of §1.2 made concrete, and it required the axiom of choice in an essential way: you cannot write down a non-measurable set explicitly.

**Honest accounting and scope.** The class $\mathcal{L}$ is enormous and contains everything analysis constructs; non-measurability is an artifact of the axiom of choice, never encountered by accident. A few constructions we deliberately omit, as they do not advance the theory we need: *Lebesgue–Stieltjes measures* (run the same engine but cover by half-open intervals $(a,b]$ weighted $F(b) - F(a)$ for an increasing right-continuous $F$ — this is exactly how a probability distribution's cumulative distribution function $F$ becomes a measure, possibly with atoms); the determinant formula $m(TE) = |\det T|\, m(E)$ for linear images; and the transfinite hierarchy of Borel sets. None is load-bearing for what follows.

---

## 3. Measurable Functions

We can now measure a rich class of sets. The plan from §1.1 was to integrate by *partitioning the range*: to integrate $f$, form the sets $\{x : f(x) \approx c\}$ and weight each by its measure. For this to make sense those sets must be measurable. The functions for which they always are — the *measurable functions* — are the functions we can integrate, and this chapter identifies them and establishes the one property that makes them the right class: they are closed under pointwise limits.

### 3.1 Definition by preimages

Partitioning the range of $f : X \to \mathbb{R}$ means looking at preimages $f^{-1}(I) = \{x : f(x) \in I\}$ of pieces $I$ of the range. We need these to be measurable. That is the definition, and it has a familiar shape.

**Definition (measurable function).** Let $(X, \mathcal{A})$ and $(Y, \mathcal{B})$ be measurable spaces. A function $f : X \to Y$ is *measurable* if $f^{-1}(B) \in \mathcal{A}$ for every $B \in \mathcal{B}$.

Compare this with continuity: a map between topological spaces is *continuous* if the preimage of every *open* set is *open*. A measurable map is one for which the preimage of every *measurable* set is *measurable*. Same template — preimages preserve the distinguished class — with $\sigma$-algebras in place of topologies. The analogy is more than cosmetic: if $X$ and $Y$ are topological spaces equipped with their Borel $\sigma$-algebras, then every continuous $f$ is measurable, because $f^{-1}(\text{open})$ is open and hence Borel. Measurability *generalizes* continuity. But it is a far weaker condition — the preimage of an open set need only be measurable, not open — so the measurable functions form a vastly larger class, as we are about to exploit.

For real-valued functions $f : X \to \mathbb{R}$ we always put the Borel $\sigma$-algebra on the target $\mathbb{R}$. (We sometimes allow the *extended* reals $\overline{\mathbb{R}} = [-\infty, \infty]$ as target, to accommodate suprema and limits that run off to $\pm\infty$; the convention is the obvious one.) Checking measurability against *every* Borel set sounds onerous, but it reduces to checking a generating family.

**Proposition (generating-set criterion).** If $\mathcal{B} = \sigma(\mathcal{G})$ is generated by a family $\mathcal{G}$, then $f$ is measurable as soon as $f^{-1}(G) \in \mathcal{A}$ for every $G \in \mathcal{G}$. In particular, $f : X \to \mathbb{R}$ is measurable if and only if
$$\{x : f(x) > a\} \in \mathcal{A} \quad \text{for every } a \in \mathbb{R},$$
since the rays $(a, \infty)$ generate the Borel $\sigma$-algebra of $\mathbb{R}$.

*Proof.* The collection $\{B \subseteq Y : f^{-1}(B) \in \mathcal{A}\}$ is a $\sigma$-algebra (because preimages commute with complements and countable unions: $f^{-1}(B^c) = f^{-1}(B)^c$ and $f^{-1}(\bigcup B_n) = \bigcup f^{-1}(B_n)$). If it contains the generators $\mathcal{G}$, it contains the whole $\sigma$-algebra they generate. $\blacksquare$

This argument — *the sets that behave form a $\sigma$-algebra; show it contains a generating family; conclude it contains everything* — is a recurring move; call it the **good-sets principle**. We will use it repeatedly, because one usually cannot describe the members of a generated $\sigma$-algebra explicitly, and this principle lets us avoid having to.

**The $\pi$–$\lambda$ theorem and uniqueness of measures.** The good-sets principle decides membership; its quantitative partner decides *equality of measures*. The question: if two measures agree on a generating family $\mathcal{G}$, must they agree on all of $\sigma(\mathcal{G})$? In general no — but yes if $\mathcal{G}$ is closed under finite intersection. Call $\mathcal{P}$ a *$\pi$-system* if $A, B \in \mathcal{P} \implies A \cap B \in \mathcal{P}$ (the half-lines $(-\infty, a]$ form one; so do the boxes of §2.1).

> **Theorem (Dynkin's $\pi$–$\lambda$, uniqueness form).** If measures $\mu, \nu$ agree on a $\pi$-system $\mathcal{P}$, and $X$ is exhausted by sets $X_n \uparrow X$ in $\mathcal{P}$ with $\mu(X_n) < \infty$, then $\mu = \nu$ on all of $\sigma(\mathcal{P})$.

The mechanism: the sets on which $\mu$ and $\nu$ agree form a *$\lambda$-system* (closed under complements and increasing unions), and a $\lambda$-system containing a $\pi$-system contains the whole $\sigma$-algebra it generates — a structural lemma in the same spirit as the good-sets principle. This is the engine behind uniqueness claims we will otherwise make in passing: a measure on $\mathbb{R}$ is *determined by its values on intervals*, so a probability law is determined by its CDF $F(a) = \mathbb{P}(X \le a)$ (the rays are a $\pi$-system generating $\mathcal{B}$); Lebesgue measure is the unique translation-invariant measure giving the unit cube measure $1$; and the product measure of Chapter 6 is unique. Whenever we "pin a measure down on a generating family and conclude it everywhere", this is the license.

**Examples.** The indicator $\mathbf{1}_E$ is measurable iff $E$ is a measurable set (its only nontrivial preimages are $E$ and $E^c$). Continuous functions are measurable. *Simple functions* — finite combinations $\sum_i c_i \mathbf{1}_{E_i}$ of indicators of measurable sets — are measurable.

**Probability.** A measurable function $X \to \mathbb{R}$ on a probability space is exactly a *random variable*. The criterion $\{X > a\} \in \mathcal{A}$ says the event "$X$ exceeds $a$" has a well-defined probability — which is precisely what a random variable must guarantee in order for its distribution function $a \mapsto \mathbb{P}(X \le a)$ to make sense.

### 3.2 Closure, and the pointwise-limit property

Measurable functions are stable under everything we will want to do to them.

**Algebraic operations.** If $f, g$ are measurable and $c \in \mathbb{R}$, then $cf$, $f + g$, $fg$, and $f/g$ (where $g \ne 0$) are measurable. The one worth seeing is $f + g$: 
$$\{f + g > a\} = \bigcup_{q \in \mathbb{Q}} \big(\{f > q\} \cap \{g > a - q\}\big),$$
a *countable* union (over rationals $q$) of measurable sets, hence measurable. The rest follow similarly. So do $|f|$, $\max(f,g)$, $\min(f,g)$.

Now the property that justifies the whole notion.

**Theorem (closure under limits).** If $f_1, f_2, \dots : X \to \overline{\mathbb{R}}$ are measurable, then so are
$$\sup_n f_n, \quad \inf_n f_n, \quad \limsup_n f_n, \quad \liminf_n f_n,$$
and consequently, if $f_n \to f$ pointwise, then $f$ is measurable.

*Proof.* For the supremum, $\{\sup_n f_n > a\} = \bigcup_n \{f_n > a\}$, a countable union of measurable sets. (A point exceeds $a$ in the sup iff some $f_n$ does.) Dually for the infimum. Then $\limsup_n f_n = \inf_N \sup_{n \ge N} f_n$ and $\liminf_n f_n = \sup_N \inf_{n \ge N} f_n$ are measurable by applying these twice. When the pointwise limit exists, $f = \limsup_n f_n$, so $f$ is measurable. $\blacksquare$

Pause on why this matters. The defining feature of analysis is taking pointwise limits of functions, and **measurability survives pointwise limits** — the proof above is nothing but the fact that $\sigma$-algebras are closed under *countable* unions and intersections, the very closure §1.3 built in. Contrast continuity, which does *not* survive pointwise limits: the Dirichlet function $\mathbf{1}_{\mathbb{Q}\cap[0,1]}$ is a pointwise limit of (limits of) continuous functions yet is discontinuous everywhere. *It is tempting to think the "nice" functions to integrate should be the continuous ones; but continuity is the wrong closure property for a theory built on limits.* The measurable functions are the smallest natural class containing the simple functions and closed under pointwise limits — exactly matched to the operation the subject revolves around. This is the function-level echo of why we chose countable additivity in Chapter 1.

(On a complete measure space there is a bonus: a function equal almost everywhere to a measurable function is measurable, and a pointwise-a.e. limit of measurable functions is measurable. This is the payoff of completeness flagged in §1.4 — we may ignore null sets when checking measurability.)

### 3.3 Simple functions and approximation from below

To build the integral we will define it first on the simplest functions and then extend by a limit. The simplest functions are the simple ones.

**Definition (simple function).** A *simple function* is a measurable function taking finitely many values, equivalently $\varphi = \sum_{i=1}^n c_i \mathbf{1}_{E_i}$ with $c_i \in \mathbb{R}$ and $E_i$ measurable.

For a simple nonnegative function there is an obvious notion of integral — $\sum_i c_i \cdot (\text{measure of } E_i)$ — and the bridge to *all* nonnegative measurable functions is the following.

**Theorem (approximation from below).** Every measurable $f : X \to [0,\infty]$ is the pointwise limit of an *increasing* sequence of nonnegative simple functions:
$$0 \le \varphi_1 \le \varphi_2 \le \cdots \le f, \qquad \varphi_n(x) \to f(x) \text{ for all } x.$$
If $f$ is bounded, the convergence is uniform.

*Proof (the dyadic range-chop).* This is, fittingly, an instance of partitioning the range. At stage $n$, slice the range $[0, n]$ into $n 2^n$ bands of height $2^{-n}$, and round $f$ down to the bottom of its band, capping values above $n$ at $n$:
$$\varphi_n := \sum_{k=0}^{n 2^n - 1} \frac{k}{2^n}\, \mathbf{1}_{\{k/2^n \le f < (k+1)/2^n\}} + n\, \mathbf{1}_{\{f \ge n\}}.$$
Each set appearing is a preimage $f^{-1}(\text{interval})$, hence measurable, so $\varphi_n$ is simple. Refining the bands and raising the cap only increases the rounded-down value, so $\varphi_n \le \varphi_{n+1}$; and for any $x$ with $f(x) < \infty$, once $n > f(x)$ the value $\varphi_n(x)$ is within $2^{-n}$ of $f(x)$, so $\varphi_n(x) \to f(x)$ (and $\varphi_n(x) \to \infty = f(x)$ where $f(x) = \infty$). Boundedness makes the cap irrelevant for large $n$, giving uniformity. $\blacksquare$

**The slogan.** This is the precise sense in which **Lebesgue partitions the range while Riemann partitions the domain.** Riemann chops $[a,b]$ into intervals and asks the function to be nearly constant on each — a demand the function controls. Lebesgue chops the *range* into bands $\{c \le f < c + \Delta\}$ and weighs each by the measure of the level set — a demand on the *sets*, not on the function's behavior over any interval. This is exactly why the Lebesgue integral will handle functions, like the Dirichlet function, that oscillate too violently for any domain partition: we never need $f$ to be tame on an interval, only that each level set is measurable, which §3.2 guarantees for every measurable $f$.

With the integrable functions identified and a route to approximate them from below, we can build the integral and prove the theorems the whole construction was for.

---

## 4. The Integral and Its Three Theorems

This is the chapter the whole construction was for. We define the Lebesgue integral — once, building from below — and then prove the three theorems that let limits and integrals trade places. Those theorems, the Monotone Convergence Theorem, Fatou's Lemma, and the Dominated Convergence Theorem, are the entire payoff of choosing countable additivity back in Chapter 1, and they are the tools you will actually use for the rest of your mathematical life.

### 4.1 The integral, built from below

We build the integral in three stages, mirroring §3.3: simple functions, then nonnegative measurable functions, then general (signed or complex) functions. Throughout, $(X, \mathcal{A}, \mu)$ is a fixed measure space.

**Stage 1: simple functions.** For a nonnegative simple function $\varphi = \sum_{i=1}^n c_i \mathbf{1}_{E_i}$ with the $E_i$ disjoint and $c_i \ge 0$, define
$$\int \varphi \, d\mu := \sum_{i=1}^n c_i\, \mu(E_i).$$
This is the only reasonable choice: $\varphi$ has height $c_i$ over the set $E_i$, contributing height $\times$ size. The convention $0 \cdot \infty = 0$ (from §1.3) makes a height-zero band over an infinite set contribute nothing. One checks the value does not depend on how $\varphi$ is written, and that $\int$ is *linear* and *monotone* on simple functions.

**Stage 2: nonnegative measurable functions.** For measurable $f : X \to [0,\infty]$, define
$$\int f \, d\mu := \sup\left\{ \int \varphi \, d\mu \;:\; 0 \le \varphi \le f,\ \varphi \text{ simple} \right\}.$$
This is the best approximation *from below* by simple functions, and by §3.3 such approximations climb all the way up to $f$. The integral always exists in $[0, \infty]$.

Why *from below*, and not from above? Partly to mirror the construction of measure, which took the infimum of outer covers but kept the sets where outside and inside agree. But the deeper reason is an asymmetry in the arithmetic of $[0,\infty]$. Multiplication there is *upward continuous* — if $x_n \uparrow x$ and $y_n \uparrow y$ then $x_n y_n \uparrow xy$ — but **not** downward continuous: $\tfrac1n \to 0$ yet $\tfrac1n \cdot \infty = \infty \not\to 0 \cdot \infty = 0$. Approximating from below rides the upward continuity and stays well-behaved even where $f = \infty$. This single asymmetry has two visible consequences: the foundational convergence theorem (the next section) will be for *increasing* sequences, and the theory will split into a robust "nonnegative" branch where everything is defined and $\infty$ is allowed, and a more delicate "integrable" branch for signed functions, which we set up now.

**Stage 3: signed and complex functions.** Split a measurable $f : X \to \overline{\mathbb{R}}$ into its positive and negative parts,
$$f = f^+ - f^-, \qquad f^+ = \max(f, 0) \ge 0, \quad f^- = \max(-f, 0) \ge 0,$$
both nonnegative and measurable, with $|f| = f^+ + f^-$. Define
$$\int f \, d\mu := \int f^+ \, d\mu - \int f^- \, d\mu,$$
*provided at least one of the two integrals is finite* (so we never write $\infty - \infty$). We call $f$ **integrable** if both are finite, equivalently if
$$\int |f| \, d\mu < \infty.$$
For complex $f$, integrate the real and imaginary parts separately. The integrable functions form a vector space, $\int$ is linear on it, and the triangle inequality $\big|\int f\big| \le \int |f|$ holds.

**Probability.** On a probability space, $\int X \, d\mu$ is the *expectation* $\mathbb{E}[X]$, and $\int_A f \, d\mu := \int f \mathbf{1}_A \, d\mu$ is the expectation of $f$ restricted to the event $A$. Integrability $\int |X| < \infty$ is exactly "$X$ has finite mean".

**Intuition anchor.** $\int f \, d\mu$ is the total amount of $f$, each height weighted by the size of the set attaining it — the area under the graph, made literal: $\int f \, d\mu$ equals the $(d+1)$-dimensional measure of the region $\{(x,t) : 0 \le t \le f(x)\}$ beneath the graph. Against counting measure, $\int f$ is just the sum $\sum_n f(n)$ — so series are a special case of the integral, and the convergence theorems below specialize to theorems about interchanging limits and sums.

### 4.2 The Monotone Convergence Theorem

**Theorem (Monotone Convergence, MCT).** If $0 \le f_1 \le f_2 \le \cdots$ are measurable and $f_n \uparrow f$ pointwise, then
$$\int f_n \, d\mu \;\uparrow\; \int f \, d\mu.$$

*Proof.* Monotonicity of the integral gives $\int f_n \le \int f_{n+1} \le \int f$, so the limit $L := \lim_n \int f_n$ exists and $L \le \int f$. For the reverse, fix a simple $0 \le \varphi \le f$ and a constant $t \in (0,1)$, and set $A_n := \{x : f_n(x) \ge t\varphi(x)\}$. Since $f_n \uparrow f \ge \varphi > t\varphi$ (where $\varphi > 0$), the sets $A_n$ increase up to $X$. Now
$$\int f_n \, d\mu \;\ge\; \int_{A_n} f_n \, d\mu \;\ge\; t \int_{A_n} \varphi \, d\mu.$$
Writing $\varphi = \sum_i c_i \mathbf{1}_{E_i}$, we have $\int_{A_n}\varphi \, d\mu = \sum_i c_i\, \mu(E_i \cap A_n) \to \sum_i c_i \, \mu(E_i) = \int \varphi \, d\mu$ as $n \to \infty$, **by continuity from below** (§1.4) applied to each $E_i \cap A_n \uparrow E_i$. So $L \ge t \int \varphi$. Let $t \uparrow 1$, then take the supremum over all simple $\varphi \le f$: $L \ge \int f$. $\blacksquare$

Look at what powered the proof: continuity from below, which was itself the direct consequence of countable additivity. **MCT is countable additivity lifted from sets to functions** — it is the function-level statement that measure is continuous along increasing limits. From it everything in the nonnegative branch follows: linearity of the integral on nonnegative functions ($\int (f+g) = \int f + \int g$, proved by approximating $f$ and $g$ from below by simple functions and passing to the limit), the term-by-term integration of nonnegative series $\int \sum_n f_n = \sum_n \int f_n$, and the fact that $\int f$ may be computed as $\lim_n \int \varphi_n$ for *any* increasing simple sequence climbing to $f$, not just as the supremum in the definition.

**Why "increasing" is load-bearing.** MCT fails for *decreasing* sequences. On $\mathbb{R}$ let $f_n = \mathbf{1}_{[n, \infty)}$; then $f_n \downarrow 0$ pointwise, yet $\int f_n = \infty$ for every $n$, so $\lim_n \int f_n = \infty \ne 0 = \int \lim_n f_n$. This is the downward-discontinuity of §4.1 surfacing exactly where predicted, and it is the same "mass escapes to infinity" failure as continuity-from-above without a finiteness bound (§1.4).

### 4.3 Fatou's Lemma

MCT requires monotonicity. The next result removes that hypothesis entirely, at the cost of trading the equality for a one-sided inequality — but a one-sided inequality that always holds is extraordinarily useful.

**Lemma (Fatou).** For any measurable $f_n \ge 0$,
$$\int \liminf_n f_n \, d\mu \;\le\; \liminf_n \int f_n \, d\mu.$$

*Proof.* Let $g_n := \inf_{k \ge n} f_k$. Then $g_n$ increases pointwise to $\liminf_n f_n$, so MCT gives $\int g_n \to \int \liminf_n f_n$. But $g_n \le f_k$ for every $k \ge n$, so $\int g_n \le \inf_{k \ge n} \int f_k$, and taking $n \to \infty$ yields $\int \liminf_n f_n = \lim_n \int g_n \le \liminf_n \int f_n$. $\blacksquare$

**The mental image, and why it is one-directional.** Fatou says **mass can leak away in the limit but cannot appear from nowhere**: the integral of the limit can fall short of the limit of the integrals, never exceed it. The escaping spike $f_n = n\mathbf{1}_{(0,1/n)}$ from §1.1 makes the inequality strict — $\liminf f_n = 0$ so the left side is $0$, while $\int f_n = 1$ so the right side is $1$, and $0 < 1$. The mass leaked out the top; Fatou records that it cannot have been created. *Strict inequality is the normal case, not a pathology* — closing the gap is exactly what the extra hypotheses of MCT (monotonicity) and DCT (domination) buy you. Fatou is the inequality you always have, requiring nothing but nonnegativity, and it is the engine of the theorem we actually use most.

### 4.4 The Dominated Convergence Theorem

**Theorem (Dominated Convergence, DCT).** Suppose $f_n \to f$ pointwise (a.e.), and there is an integrable $g$ with $|f_n| \le g$ for all $n$. Then $f$ is integrable and
$$\int f_n \, d\mu \to \int f \, d\mu \qquad\text{(indeed } \int |f_n - f| \, d\mu \to 0\text{)}.$$

*Proof.* Both $g + f_n \ge 0$ and $g - f_n \ge 0$, so Fatou applies to each. From $g + f_n$:
$$\int (g + f) \le \liminf_n \int (g + f_n) = \int g + \liminf_n \int f_n \implies \int f \le \liminf_n \int f_n.$$
From $g - f_n$:
$$\int (g - f) \le \liminf_n \int (g - f_n) = \int g - \limsup_n \int f_n \implies \int f \ge \limsup_n \int f_n.$$
(We cancelled the finite quantity $\int g$, legitimate because $g$ is integrable — here is where domination is spent.) Combining, $\limsup_n \int f_n \le \int f \le \liminf_n \int f_n$, forcing $\int f_n \to \int f$. $\blacksquare$

Notice Fatou did all the work, once from below and once from above; domination is what made $\int g$ finite and cancellable.

**Why domination is load-bearing.** Without an integrable envelope, the conclusion fails: the escaping spike $f_n = n\mathbf{1}_{(0,1/n)} \to 0$ pointwise but $\int f_n = 1 \not\to 0$. There is no integrable $g$ dominating all the $f_n$ at once — the smallest candidate, $\sup_n f_n$, behaves like $1/x$ near $0$ and is not integrable. DCT's content is precisely this: **a single integrable ceiling $g$ over the whole sequence forbids mass from escaping**, and then the limit passes through the integral. The hypothesis is not technical fine print; it is the exact condition that rules out the one way convergence can fail.

DCT is the theorem you reach for daily: differentiating under the integral sign, exchanging an infinite sum with an integral, proving $t \mapsto \int f_t \, d\mu$ is continuous — each is DCT with a suitable dominating function. **In probability it is the license to swap $\mathbb{E}$ and $\lim$** (and, via that, $\mathbb{E}$ and $\partial_\theta$): it underwrites the interchange steps in maximum-likelihood asymptotics, the EM algorithm, and score-function/REINFORCE gradient estimators.

### 4.5 Almost everywhere, $L^1$, and what Lebesgue costs

A few facts tie off the chapter and set up the next ones.

**The integral ignores null sets.** First, $\int |f| \, d\mu = 0$ if and only if $f = 0$ almost everywhere. *Proof.* If $f = 0$ a.e., every simple $0 \le \varphi \le |f|$ is also $0$ a.e., so $\int \varphi = 0$ and the sup is $0$. Conversely, if $\int|f| = 0$, then by the inequality below each set $\{|f| > 1/k\}$ has measure $0$, and $\{f \ne 0\} = \bigcup_k \{|f| > 1/k\}$ is a countable union of null sets, hence null. $\blacksquare$ Consequently $f = g$ a.e. implies $\int f = \int g$: the integral cannot see what happens on a null set, so we may integrate functions defined only almost everywhere, extending them arbitrarily across the null set where they are undefined.

**Markov's inequality.** For measurable $f$ and $\lambda > 0$,
$$\mu\big(\{|f| \ge \lambda\}\big) \le \frac{1}{\lambda} \int |f| \, d\mu.$$
*Proof.* Pointwise, $\lambda \mathbf{1}_{\{|f| \ge \lambda\}} \le |f|$; integrate. $\blacksquare$ Small as it is, this is the bridge from an integral bound to a size bound on a level set — the "first moment method". In probability it is literally Markov's inequality (and, applied to $|X - \mathbb{E}X|^2$, Chebyshev's), the starting point of nearly every concentration estimate.

**The space $L^1$.** The integrable functions, with functions equal a.e. identified, form a vector space $L^1(X)$ normed by $\|f\|_1 := \int |f| \, d\mu$. Convergence in this norm — $\int |f_n - f| \to 0$ — is *convergence in mean*, a new mode of convergence distinct from pointwise, which Chapter 5 takes up and Chapter 7 generalizes to $L^p$.

**What Lebesgue gains, and what it costs (honest accounting).** Every Riemann-integrable $f$ on $[a,b]$ is Lebesgue integrable with the *same* value (a bounded $f$ is Riemann integrable precisely when its set of discontinuities is null), so nothing calculus already handles is lost — the gain is the convergence theorems and the enormous class of new integrable functions. But there is a genuine, narrow cost. Because Lebesgue integrability demands $\int |f| < \infty$, it cannot exploit cancellation between large positive and negative parts. The improper Riemann integral $\int_0^\infty \frac{\sin x}{x}\, dx$ *converges* (conditionally, $= \pi/2$) by cancellation of its oscillations, yet $\frac{\sin x}{x}$ is **not** Lebesgue integrable, because $\int_0^\infty \frac{|\sin x|}{x}\, dx = \infty$. Lebesgue insists on absolute integrability and so declines this integral; one recovers it only as a limit of Lebesgue integrals over $[0, R]$. This is the price of a theory built on the robust, cancellation-free quantity $\int |f|$ — and it is a price worth paying for the convergence theorems, which conditional convergence could never support.

### 4.6 Change of variables and the law of a random variable

We have an integral on an abstract space $(X, \mathcal{A}, \mu)$. In practice we rarely want to integrate there: we want to push the problem onto $\mathbb{R}$, where we can compute with densities. The device that does this is the *pushforward*, and it is the single most-used construction in applied probability — the reason you may forget the underlying space entirely.

**Definition (pushforward measure).** Let $f : (X, \mathcal{A}) \to (Y, \mathcal{B})$ be measurable and $\mu$ a measure on $X$. The *pushforward* (or *image measure*) $f_* \mu$ on $Y$ is
$$(f_* \mu)(B) := \mu\big(f^{-1}(B)\big), \qquad B \in \mathcal{B}.$$
It is a measure because $f^{-1}$ turns disjoint countable unions into disjoint countable unions, so countable additivity transfers verbatim. It relocates all the mass of $\mu$ onto $Y$ along $f$.

**Theorem (change of variables).** For measurable $g : Y \to [0, \infty]$ — or for $g \in L^1(f_*\mu)$ —
$$\int_Y g \, d(f_* \mu) = \int_X (g \circ f) \, d\mu.$$

*Proof (the build-from-below ladder once more).* For an indicator $g = \mathbf{1}_B$, the right side is $\int_X \mathbf{1}_B(f(x)) \, d\mu = \int_X \mathbf{1}_{f^{-1}(B)} \, d\mu = \mu(f^{-1}(B)) = (f_*\mu)(B)$, the left side. Linearity extends this to simple $g$; **MCT** (§4.2) extends it to nonnegative measurable $g$ via simple functions climbing from below; and splitting $g = g^+ - g^-$ extends it to $L^1$. $\blacksquare$

The content is that *you never compute $g \circ f$ on $X$ if you know $f_*\mu$ on $Y$* — the integral on the abstract space collapses to an integral on the target.

**Probability — the law of a random variable, and LOTUS.** Let $X : \Omega \to \mathbb{R}$ be a random variable on $(\Omega, \mathcal{F}, \mathbb{P})$. Its *law* (or *distribution*) is the pushforward
$$\mathbb{P}_X := X_* \mathbb{P} \quad \text{on } \mathbb{R}, \qquad \mathbb{P}_X(B) = \mathbb{P}(X \in B).$$
Change of variables becomes the **law of the unconscious statistician**:
$$\mathbb{E}[g(X)] = \int_\Omega g(X) \, d\mathbb{P} = \int_\mathbb{R} g \, d\mathbb{P}_X = \int_\mathbb{R} g(x)\, f_X(x)\, dx,$$
where the final step holds when $\mathbb{P}_X \ll \text{Lebesgue}$ with *density* $f_X = \dfrac{d\mathbb{P}_X}{d(\text{Lebesgue})}$ — a Radon–Nikodym derivative (§8.4). This chain is why every expectation in practice is computed as an ordinary integral against a density on $\mathbb{R}$, with the sample space $\Omega$ never mentioned: the law carries everything. The same identity against *counting* measure recovers $\mathbb{E}[g(X)] = \sum_k g(x_k)\, \mathbb{P}(X = x_k)$ for discrete $X$ — discrete and continuous expectation are one formula, differing only in the reference measure, exactly as §8.4 will say of densities and mass functions.

---

## 5. Modes of Convergence

So far "$f_n \to f$" has meant pointwise. But §4.5 introduced another sense — convergence in mean, $\int|f_n - f| \to 0$ — and the convergence theorems already showed these are not interchangeable: the escaping spike converges pointwise but not in mean, and DCT exists precisely to relate the two. There are several genuinely distinct notions of convergence for a sequence of measurable functions, and they form a strict hierarchy. Knowing which mode implies which — and, just as important, which example breaks each non-implication — is the fluency the rest of analysis and all of probability assume. This is the convergence zoo, and for a statistician it is not optional: it is the difference between almost-sure and in-probability convergence.

### 5.1 The modes, and two separating examples

Fix a measure space $(X, \mathcal{A}, \mu)$ and measurable functions $f_n, f$.

- **Pointwise a.e.:** $f_n(x) \to f(x)$ for almost every $x$.
- **Uniform:** $\sup_x |f_n(x) - f(x)| \to 0$ — one rate works everywhere at once.
- **Almost uniform:** for every $\varepsilon > 0$ there is a set $E$ with $\mu(E^c) < \varepsilon$ on which $f_n \to f$ *uniformly*. (Uniform off a small exceptional set.)
- **In mean ($L^1$), more generally in $L^p$:** $\int |f_n - f|^p \, d\mu \to 0$.
- **In measure:** for every $\delta > 0$, $\mu\big(\{|f_n - f| > \delta\}\big) \to 0$ — the set where $f_n$ is more than $\delta$ off shrinks in measure.

Two examples carry the entire subject, because between them they separate every mode that can be separated.

**The escaping window** (a.e. but not in measure or mean). On $\mathbb{R}$, let $f_n = \mathbf{1}_{[n, n+1]}$. For each fixed $x$, eventually $x < n$, so $f_n(x) \to 0$: convergence everywhere, hence a.e. But $\mu(\{|f_n| > \tfrac12\}) = \mu([n,n+1]) = 1$ for all $n$, so $f_n \not\to 0$ in measure; and $\int |f_n| = 1 \not\to 0$, so not in mean either. The "bump" keeps its size and merely walks off to infinity. (This requires infinite total measure — and that is exactly the loophole the rescue theorems of §5.3 will close.)

**The typewriter sequence** (in measure and in mean, but nowhere pointwise). On $[0,1]$, sweep a shrinking indicator across the interval. List the dyadic subintervals
$$[0,1];\quad [0,\tfrac12], [\tfrac12,1];\quad [0,\tfrac14],[\tfrac14,\tfrac12],[\tfrac12,\tfrac34],[\tfrac34,1];\quad \dots$$
and let $f_n$ be the indicator of the $n$-th interval on this list. Their widths $\to 0$, so $\mu(\{f_n > \delta\}) \to 0$ (in measure) and $\int f_n \to 0$ (in mean). But for *every* point $x \in [0,1]$, infinitely many of these intervals contain $x$ and infinitely many miss it, so $f_n(x)$ equals $1$ infinitely often and $0$ infinitely often: $f_n(x)$ converges for *no* $x$. So convergence in measure and in mean does not give convergence at even a single point.

These two examples are worth memorizing; nearly every "does mode A imply mode B?" question is answered by one of them.

### 5.2 The implication diagram

Here is the complete picture for a general measure space. Each row is an implication that *holds*; each "fails" entry names the example that breaks the converse or the missing hypothesis.

| If $f_n \to f$ ... | then ... | provided ... | sharpness |
|---|---|---|---|
| uniformly | a.e. | always | converse fails (any pointwise-only sequence) |
| uniformly | in mean | $\mu(X) < \infty$ | fails on $\mathbb{R}$: $\tfrac1n\mathbf{1}_{[0,n]} \to 0$ uniformly, $\int = 1$ |
| in $L^p$ | in measure | always (Chebyshev) | converse fails (escaping window) |
| a.e. | in measure | $\mu(X) < \infty$ (Egorov) | fails on $\mathbb{R}$: escaping window |
| in measure | a.e. *along a subsequence* | always | full sequence fails (typewriter) |
| a.e. + dominated | in mean | dominating $g \in L^1$ (DCT) | fails without $g$ (escaping spike) |

Two of these deserve a word. The implication "$L^p \Rightarrow$ in measure" is just Markov/Chebyshev: $\mu(\{|f_n - f| > \delta\}) \le \delta^{-p}\int|f_n - f|^p \to 0$. And "in mean" and "in measure" are both *weaker* than a.e. in one direction (they tolerate the typewriter, which a.e. forbids) but *stronger* in another (a.e. tolerates the escaping window, which they forbid on finite measure): the modes are genuinely incomparable in general, not merely ordered. The diagram is the map; the two examples of §5.1 are why every missing arrow is missing.

### 5.3 Egorov and the subsequence theorem

Two theorems rescue partial converses, and both are workhorses.

**Theorem (Egorov).** On a *finite* measure space, a.e. convergence implies almost uniform convergence (hence convergence in measure).

So on a finite measure space the only obstruction to uniformity is a set of arbitrarily small measure — pointwise a.e. convergence is "uniform except on a small bad set". *Proof sketch.* For each $k$, the sets $E_{n,k} := \{x : \sup_{m \ge n} |f_m(x) - f(x)| > 1/k\}$ decrease in $n$ to a null set (where convergence holds, eventually all $f_m$ are within $1/k$). By continuity from above — which needs $\mu(X) < \infty$ — choose $n_k$ with $\mu(E_{n_k, k}) < \varepsilon/2^k$ (the $\varepsilon/2^n$ trick once more). Off the union $\bigcup_k E_{n_k,k}$, of measure $< \varepsilon$, convergence is uniform. $\blacksquare$ The finiteness is **load-bearing**: the escaping window on $\mathbb{R}$ converges a.e. but not almost uniformly, because the bad set never shrinks below measure $1$.

**Theorem (subsequence).** Convergence in measure implies a.e. convergence *along some subsequence*.

This is the standard way to upgrade the weak conclusion "in measure" to the strong one "a.e." when you are allowed to pass to a subsequence — which, in proofs, you usually are. *Proof sketch.* Pick $n_k$ with $\mu(\{|f_{n_k} - f| > 2^{-k}\}) < 2^{-k}$. These bad sets have summable measures, $\sum_k 2^{-k} < \infty$, so by the Borel–Cantelli lemma (a point lies in only finitely many bad sets, since a convergent series of measures forces it) almost every $x$ eventually has $|f_{n_k}(x) - f(x)| \le 2^{-k}$, giving $f_{n_k}(x) \to f(x)$ a.e. $\blacksquare$ (Borel–Cantelli is itself just countable subadditivity plus the $\varepsilon/2^n$ trick.)

**The two Borel–Cantelli lemmas (pointer).** The lemma just used is the *first Borel–Cantelli*: if $\sum_n \mu(A_n) < \infty$, then almost every point lies in only finitely many $A_n$ — that is, $\mu(\limsup_n A_n) = 0$, where $\limsup_n A_n = \bigcap_N \bigcup_{n \ge N} A_n$ is the set of points belonging to infinitely many $A_n$. Its partial converse, the *second Borel–Cantelli*, needs *independence*: if the $A_n$ are independent and $\sum_n \mathbb{P}(A_n) = \infty$, then almost every point lies in infinitely many, $\mathbb{P}(\limsup_n A_n) = 1$. Together they form a zero–one law — under independence, "infinitely often" has probability $0$ or $1$ according as $\sum_n \mathbb{P}(A_n)$ converges or diverges — and they are the standard machinery for almost-sure statements (the strong law, almost-sure behavior of random series, and the like).

**Probability.** This entire diagram is the probabilist's convergence vocabulary. Convergence *in measure* is convergence *in probability*; *a.e.* is *almost sure*; *in mean / $L^p$* is *$L^p$ convergence*. The implications are exactly the ones every probability course states: almost sure $\Rightarrow$ in probability, $L^p \Rightarrow$ in probability, and in probability $\Rightarrow$ almost sure *along a subsequence*. The subsequence theorem's engine, Borel–Cantelli, is the standard route to almost-sure results such as the strong law of large numbers. (One mode lies outside this picture: *convergence in distribution* compares the laws of the $X_n$ rather than the $X_n$ themselves, is weaker than all of the above, and does not fit the single-fixed-space framework here — it belongs to a later course.)

### 5.4 Uniform integrability: the sharp condition for mean convergence

DCT closed the gap between pointwise and mean convergence with a *sufficient* hypothesis — a dominating $g$. But domination is cruder than necessary: it forbids escaping mass by capping the whole sequence under one integrable ceiling, when all we truly need is that no member hides a fixed chunk of its mass out at large values. The exact condition has a name.

**Definition (uniform integrability).** On a *finite* measure space, a family $\{f_n\}$ is *uniformly integrable* (UI) if
$$\sup_n \int_{\{|f_n| > M\}} |f_n| \, d\mu \;\longrightarrow\; 0 \qquad \text{as } M \to \infty.$$
The tails — the mass each $f_n$ keeps on the set where it is large — shrink to zero *uniformly in $n$*. A single integrable dominator forces this (if $|f_n| \le g$ then $\int_{\{|f_n| > M\}} |f_n| \le \int_{\{g > M\}} g \to 0$ by DCT applied to $g$), so **UI is strictly weaker than domination**.

**Theorem (Vitali convergence).** On a finite measure space, suppose $f_n \to f$ in measure (or a.e.). Then
$$f_n \to f \text{ in } L^1 \quad\Longleftrightarrow\quad \{f_n\} \text{ is uniformly integrable.}$$

So UI is not just *a* sufficient condition for mean convergence — it is *exactly* the missing ingredient that promotes convergence in measure to convergence in mean. DCT is the corollary "dominated $\Rightarrow$ UI $\Rightarrow$ $L^1$". The escaping spike $n\mathbf{1}_{(0,1/n)}$ fails UI — it parks its entire unit of mass on $\{|f_n| = n\} = (0,1/n)$, which the tail integral never releases — and that single failure is the whole reason its integrals do not converge.

**Probability — why UI is the load-bearing regularity condition.** On a probability space ($\mu(X) = 1$, the setting UI was made for) Vitali says: in-probability convergence plus UI gives convergence of means, $\mathbb{E}[X_n] \to \mathbb{E}[X]$, *with no dominating variable required* — and a dominating variable rarely exists in practice, which is why UI, not DCT, is the tool that actually gets used. It is the exact hypothesis under which a martingale converges in $L^1$ (a martingale converges in $L^1$ iff it is UI), making UI the backbone of martingale convergence and of the optional-stopping theorem. Where DCT is the everyday workhorse, UI is the precision instrument the moment no ceiling is available.

---

## 6. Product Measures and Fubini

To integrate functions of two variables — and, in probability, to model independent quantities and to marginalize one out — we need a measure on a product space $X \times Y$. We build it with the Carathéodory engine of §2.3, exactly as we built Lebesgue measure, and then prove the theorems that let a double integral be computed one variable at a time. The catch, which turns out to be the entire practical content, is *when* the order of integration may be swapped.

### 6.1 The product measure

Let $(X, \mathcal{A}, \mu)$ and $(Y, \mathcal{B}, \nu)$ be measure spaces. The natural "boxes" in $X \times Y$ are the *measurable rectangles* $A \times B$ with $A \in \mathcal{A}$, $B \in \mathcal{B}$, and the size they obviously should have is
$$\lambda(A \times B) := \mu(A)\,\nu(B).$$
This is the analogue of "volume of a box", and we run the same recipe: cover an arbitrary $E \subseteq X \times Y$ by countably many rectangles, sum $\sum_n \mu(A_n)\nu(B_n)$, take the infimum to get a product outer measure, and feed it to **Carathéodory's theorem (§2.3)** — which we proved in general precisely so we could reuse it here. Out comes a complete measure.

**Definition / Theorem (product measure).** The **product $\sigma$-algebra** $\mathcal{A} \otimes \mathcal{B}$ is the $\sigma$-algebra generated by the measurable rectangles. The construction above yields the **product measure** $\mu \otimes \nu$ on $\mathcal{A} \otimes \mathcal{B}$ with
$$(\mu \otimes \nu)(A \times B) = \mu(A)\,\nu(B).$$
If $\mu$ and $\nu$ are *$\sigma$-finite*, the product measure with this property is unique.

The hypothesis **$\sigma$-finite** — $X$ is a countable union of measurable pieces of finite measure (e.g. $\mathbb{R} = \bigcup_n [-n, n]$) — is the standing assumption that makes products and the theorems below behave. It is mild (Lebesgue measure and every probability measure are $\sigma$-finite) but genuinely necessary, and we will see it fail without it.

Two structural facts we record without full proof, both instances of the good-sets principle from §3.1. First, *sections of measurable sets are measurable*: for $E \in \mathcal{A} \otimes \mathcal{B}$ and fixed $x$, the slice $E_x := \{y : (x,y) \in E\}$ lies in $\mathcal{B}$ (the sets with this property form a $\sigma$-algebra containing the rectangles). Second, **Lebesgue measure on $\mathbb{R}^{m+n}$ is the product** of Lebesgue measures on $\mathbb{R}^m$ and $\mathbb{R}^n$ — up to completion. (A wrinkle worth flagging honestly: the product of two complete measures need not be complete, so $\mathcal{L}(\mathbb{R}^{m+n})$ is the *completion* of $\mathcal{L}(\mathbb{R}^m) \otimes \mathcal{L}(\mathbb{R}^n)$, not the bare product $\sigma$-algebra. This is the same Borel-versus-Lebesgue gap from §2.4, reappearing.)

### 6.2 Tonelli and Fubini

Now the payoff: computing a double integral as an iterated single integral. There are two theorems, and the difference between them is the whole point.

**Theorem (Tonelli).** Let $\mu, \nu$ be $\sigma$-finite and $f : X \times Y \to [0, \infty]$ measurable (nonnegative). Then the inner integrals $x \mapsto \int_Y f(x,y)\,d\nu(y)$ and $y \mapsto \int_X f(x,y)\,d\mu(x)$ are measurable, and all three integrals agree:
$$\int_{X \times Y} f \, d(\mu \otimes \nu) = \int_X \!\left( \int_Y f \, d\nu \right) d\mu = \int_Y \!\left( \int_X f \, d\mu \right) d\nu.$$

**For nonnegative $f$ you may *always* swap the order** (any of the three may be $+\infty$, in which case all are). This is the nonnegative branch again: no integrability needed, because nothing can be lost when there is nothing negative to cancel. Tonelli is, at bottom, MCT applied to simple approximations of $f$ — the same "build from below, pass to the limit" we have used throughout.

**Theorem (Fubini).** Let $\mu, \nu$ be $\sigma$-finite and $f : X \times Y \to \mathbb{C}$ *integrable*, $\int |f| \, d(\mu\otimes\nu) < \infty$. Then the same chain of equalities holds, and all the inner integrals are finite for a.e. fixed variable.

The two theorems combine into a single **two-step protocol**, which is how Fubini–Tonelli is actually used and where the errors hide:

1. **Tonelli on $|f|$.** Compute $\int_X \int_Y |f| \, d\nu \, d\mu$ — an unconditional nonnegative iterated integral, always legitimate. 
2. **If it is finite, $f$ is integrable**, so Fubini applies and you may swap the order of integration for $f$ itself.

Skipping step 1 — swapping the order of a signed integral without first checking $\int|f| < \infty$ — is the classic mistake, and it can give a wrong answer.

**The counterexample (why integrability is load-bearing).** Take counting measure on $\mathbb{N}$ for both factors, so the "integral" is a double sum, and define $a_{mn}$ on $\mathbb{N} \times \mathbb{N}$ by
$$a_{nn} = 1, \qquad a_{n,\,n+1} = -1, \qquad a_{mn} = 0 \text{ otherwise.}$$
Sum the rows first: row $n$ contains a $+1$ (at column $n$) and a $-1$ (at column $n+1$), so each row sums to $0$, and $\sum_m \big(\sum_n a_{mn}\big) = 0$. Sum the columns first: column $1$ contains only the $+1$ from row $1$, so it sums to $1$; every later column $m \ge 2$ has a $+1$ (from row $m$) and a $-1$ (from row $m-1$), summing to $0$; so $\sum_n \big(\sum_m a_{mn}\big) = 1$. The two iterated sums are $0$ and $1$ — **different**. There is no contradiction with Fubini, because $\sum |a_{mn}| = \infty$: the array is not integrable, step 1 fails, and the swap is illegal. (The $\sigma$-finiteness hypothesis is likewise essential; it fails for, e.g., counting measure against Lebesgue measure, and Tonelli can break there too.)

**Probability.** Product measure is the joint law of *independent* random variables: if $\mu, \nu$ are the laws of $X$ and $Y$, then $\mu \otimes \nu$ is the law of $(X, Y)$ precisely when $X, Y$ are independent. Fubini is then *marginalization* — integrating out one coordinate to get the marginal of the other, and the iterated-expectation tower $\mathbb{E}[\,g(X,Y)\,] = \mathbb{E}_X\big[\mathbb{E}_Y[g(X,Y)]\big]$ for independent $X, Y$. Tonelli is the reason nonnegative double sums and integrals — joint densities, normalizing constants, marginal likelihoods — may be reordered without a second thought, while the integrability check is the reason you must be careful the moment signs (or complex phases) enter.

**Beyond finite products: the Kolmogorov extension theorem (pointer).** Probability eventually needs *infinitely* many coordinates at once — a stochastic process $(X_t)_{t \in T}$ is a single measure on the product space $\prod_{t} \mathbb{R}$. You cannot reach it by multiplying measures one factor at a time. The fix specifies the process by all of its *finite-dimensional distributions* — the law of every finite tuple $(X_{t_1}, \dots, X_{t_k})$ — and asks for one measure on the product having all of them as marginals. The **Kolmogorov extension theorem** says exactly such a measure exists and is unique, provided the finite-dimensional laws are *consistent* (marginalizing a coordinate out of a larger tuple reproduces the smaller tuple's law). The proof is the same machinery already in hand: define a premeasure on the algebra of *cylinder sets* (events depending on finitely many coordinates), run it through the Carathéodory engine of §2.3, and get uniqueness from the $\pi$–$\lambda$ theorem of §3.1 (the cylinders form a $\pi$-system). It is the existence theorem under all of stochastic-process theory — Brownian motion, continuous-time Markov chains, Gaussian processes — and it is reachable from precisely the tools this course built.

---

## 7. $L^p$ Spaces

The convergence theorems of Chapter 4 do more than let us swap limits and integrals; they make certain spaces of functions *complete* — every Cauchy sequence converges to a limit inside the space. Completeness is what makes infinite-dimensional analysis possible: you solve a problem by constructing approximate solutions, show they are Cauchy, and conclude a genuine solution exists as their limit. The $L^p$ spaces are these complete function spaces, and they are where analysis, PDE, signal processing, and machine learning actually take place. This chapter builds them and proves the completeness that is the deepest single reason the Lebesgue integral was worth constructing.

### 7.1 The norm, the essential supremum, and why we quotient

**Definition ($L^p$, for $1 \le p < \infty$).** $L^p(X)$ consists of measurable $f$ with $\int |f|^p \, d\mu < \infty$, equipped with
$$\|f\|_p := \left( \int |f|^p \, d\mu \right)^{1/p}.$$

For this to be a genuine *norm* we need $\|f\|_p = 0$ to force $f = 0$. But $\int |f|^p = 0$ only gives $f = 0$ *almost everywhere* (§4.5), not everywhere. The fix is to stop distinguishing functions that agree a.e.: **we identify $f$ and $g$ when $f = g$ a.e.**, so an element of $L^p$ is really an equivalence class. We continue to call its members "functions" and write $f$, but remember that pointwise values on a null set are meaningless in $L^p$ — only the a.e.-class matters. This is the same "ignore null sets" discipline from §1.4, now promoted to the definition of the space.

The case $p = \infty$ needs its own notion of "size", because there is no integral to take. The naive supremum $\sup_x |f(x)|$ is wrong: it is not invariant under changing $f$ on a null set, which would clash with the quotient we just imposed. The right notion ignores null sets:
$$\operatorname{ess\,sup} |f| := \inf\{ M : |f| \le M \text{ a.e.} \},$$
the smallest bound that holds almost everywhere.

**Definition ($L^\infty$).** $L^\infty(X)$ consists of the *essentially bounded* measurable functions (those with $\operatorname{ess\,sup}|f| < \infty$), with $\|f\|_\infty := \operatorname{ess\,sup}|f|$.

**Probability.** $L^p$ is the space of random variables with finite $p$-th moment, $\|X\|_p^p = \mathbb{E}|X|^p$. So $L^1$ is finite mean, and $L^2$ is finite variance — the home of everything built on second moments.

### 7.2 Hölder and Minkowski

Two inequalities make $L^p$ a normed space and are the everyday tools for estimating integrals of products and sums. Call $p$ and $q$ *conjugate exponents* if $\tfrac1p + \tfrac1q = 1$ (with the conventions $1' = \infty$, $\infty' = 1$).

**Theorem (Hölder).** If $\tfrac1p + \tfrac1q = 1$, $f \in L^p$, $g \in L^q$, then $fg \in L^1$ and
$$\int |fg| \, d\mu \le \|f\|_p \, \|g\|_q.$$
The case $p = q = 2$ is the Cauchy–Schwarz inequality. *Proof idea.* The pointwise Young inequality $ab \le \tfrac{a^p}{p} + \tfrac{b^q}{q}$ (for $a, b \ge 0$, immediate from concavity of $\log$) applied to $a = |f|/\|f\|_p$ and $b = |g|/\|g\|_q$ and integrated gives the result. $\blacksquare$ Hölder is the workhorse: it is how you bound the integral of a product by separating the two factors into different $L^p$ spaces.

**Theorem (Minkowski).** For $1 \le p \le \infty$, $\|f + g\|_p \le \|f\|_p + \|g\|_p$. *Proof idea.* Write $|f+g|^p \le |f+g|^{p-1}(|f| + |g|)$ and apply Hölder to each term. $\blacksquare$ Minkowski is the triangle inequality, and it is exactly what certifies that $\|\cdot\|_p$ is a norm, so that $L^p$ is a normed vector space (with the a.e.-quotient making it a norm rather than a seminorm). In probability, Cauchy–Schwarz bounds covariance ($|\mathbb{E}[XY]| \le \|X\|_2\|Y\|_2$) and Hölder bounds general moment products.

### 7.3 Completeness: the Riesz–Fischer theorem

**Theorem (Riesz–Fischer).** For $1 \le p \le \infty$, $L^p(X)$ is **complete**: every Cauchy sequence in $\|\cdot\|_p$ converges in $\|\cdot\|_p$ to an element of $L^p$.

A complete normed space is a **Banach space**; $L^p$ is one for every $p$. And $L^2$ is special: its norm comes from the inner product $\langle f, g \rangle = \int f \bar g \, d\mu$, making it a **Hilbert space** — the infinite-dimensional analogue of Euclidean space, with lengths, angles, and orthogonality.

This theorem is the deepest justification for the entire enterprise. Recall the defect that opened the course: the space of Riemann-integrable functions, under the mean norm $\|f\|_1 = \int|f|$, is **not complete** — a Cauchy sequence of perfectly nice functions can have no Riemann-integrable limit, the very phenomenon of §1.1 seen through the lens of function spaces. The Lebesgue integral repairs exactly this: $L^p$ supplies the missing limits. We built measure theory to make these spaces complete.

*Proof (via absolutely convergent series).* A normed space is complete if and only if every *absolutely convergent* series converges — that is, $\sum_k \|g_k\| < \infty$ implies $\sum_k g_k$ converges in the space. (Given that criterion, a Cauchy sequence has a rapidly-Cauchy subsequence whose consecutive differences form an absolutely convergent series, forcing the subsequence — and hence the whole Cauchy sequence — to converge.) So suppose $\sum_k \|g_k\|_p =: M < \infty$ (take $1 \le p < \infty$). Let $h := \sum_k |g_k|$. By Minkowski applied to partial sums and then **MCT** (§4.2) to pass to the limit, $\|h\|_p \le M < \infty$, so $h \in L^p$ and in particular $h < \infty$ a.e. Where $h(x) < \infty$ the series $\sum_k g_k(x)$ converges absolutely, hence converges, to some $f(x)$ with $|f| \le h$. Finally the tails satisfy $\big| f - \sum_{k \le n} g_k \big|^p \le (2h)^p \in L^1$, so **DCT** (§4.4) gives $\big\| f - \sum_{k\le n} g_k \big\|_p \to 0$. $\blacksquare$

The proof is worth absorbing: completeness of $L^p$ is *powered directly by MCT and DCT* — the two convergence theorems are not just useful tools, they are what makes these spaces close up. A corollary falls out of the construction and ties back to Chapter 5:

**Corollary.** If $f_n \to f$ in $L^p$, then some subsequence $f_{n_k} \to f$ pointwise a.e.

(This is the subsequence that the proof builds; the full sequence need not converge a.e. — the typewriter sequence of §5.1 lives in $L^1$ and converges to $0$ in $L^1$ while diverging pointwise everywhere.)

**Why completeness is the point (applied).** Completeness is what lets you *construct objects as limits and know they exist in your space*. The orthogonal projection onto a closed subspace of a Hilbert space exists *because* $L^2$ is complete — and that projection is exactly **least squares**, and, projected onto the functions of a sub-collection of data, exactly the **conditional expectation** $\mathbb{E}[X \mid \mathcal{G}]$. Galerkin and finite-element methods for PDE, Fourier series, and the convergence of stochastic approximation schemes all rest on the limit living in a complete space. Without Lebesgue's $L^p$, these limits would fall out of the space, and the methods would be building toward objects that do not exist.

### 7.4 Duality

The last structural fact about $L^p$ is the identification of its *dual* — the space of bounded (equivalently, continuous) linear functionals on it.

**Theorem (duality).** For $1 \le p < \infty$ with conjugate $q$, every bounded linear functional $F$ on $L^p$ has the form
$$F(f) = \int f g \, d\mu \qquad\text{for a unique } g \in L^q,$$
and $\|F\| = \|g\|_q$. In short, $(L^p)^* = L^q$.

Each $g \in L^q$ *gives* such a functional by Hölder (that direction is easy); the content is that *every* functional arises this way. The proof of the hard direction runs through the Radon–Nikodym theorem of the next chapter, so we defer it to §8.5 — a forward pointer, not a gap: nothing here depends on it.

One asymmetry must be flagged honestly. The result covers $1 \le p < \infty$ (the $p = 1$ case requiring $\sigma$-finiteness). It **fails at $p = \infty$**: $(L^1)^* = L^\infty$, but $(L^\infty)^*$ is strictly larger than $L^1$ — it contains exotic functionals (finitely additive measures, "Banach limits") with no integral representation. Consequently $L^1$ and $L^\infty$ are not *reflexive* (a space need not equal its double dual), while $L^p$ for $1 < p < \infty$ is. We will not develop the $L^\infty$ dual; it is rarely the right tool, and one usually sidesteps it by treating $L^\infty$ as the dual of $L^1$ instead. **Applied:** duality is the foundation of weak and weak-$*$ convergence (the workhorses of optimization, the calculus of variations, and optimal transport) and of representing linear functionals — expectations, observations, measurements — as integration against a density, which is precisely the object the next chapter constructs.

---

## 8. Differentiation and the Radon–Nikodym Theorem

The Fundamental Theorem of Calculus has two halves: differentiating an integral returns the integrand, and integrating a derivative recovers the function. Measure theory generalizes both, and the generalizations are among the most-used results in the subject — especially the second, whose abstract form, the Radon–Nikodym theorem, produces the single object on which statistics most depends: the density of one measure with respect to another. This chapter is the destination toward which the previous seven have built.

### 8.1 The two faces of the Fundamental Theorem

For a nice $f$ on $\mathbb{R}$, the FTC says two things:
$$\textbf{(I)}\quad \frac{d}{dx} \int_a^x f(t)\, dt = f(x), \qquad\qquad \textbf{(II)}\quad F(x) = F(a) + \int_a^x F'(t)\, dt.$$
Form (I) — *the derivative of the integral is the integrand* — asks: for a general integrable $f$, is $f(x)$ recovered from its integral near $x$? We answer this with the Lebesgue Differentiation Theorem (§8.2), reading the derivative as a limit of *averages*. Form (II) — *a function is the integral of its derivative* — is really a statement about *measures*: writing $F(x) = \nu([a,x])$ for a measure $\nu$, it says $\nu$ is the integral of a density $F'$ against length. The abstract question is then: when is one measure $\nu$ the integral of a density against another measure $\mu$? That is the Radon–Nikodym theorem (§8.4), and it is the climax.

### 8.2 The Lebesgue Differentiation Theorem

Rewrite FTC-(I) symmetrically: $f(x) = \lim_{r \to 0} \frac{1}{2r}\int_{x-r}^{x+r} f(t)\, dt$ — the value of $f$ at $x$ is the limit of its averages over shrinking intervals around $x$. In $\mathbb{R}^n$, averaging over balls $B_r(x)$:

**Theorem (Lebesgue Differentiation, LDT).** For locally integrable $f$ on $\mathbb{R}^n$, for almost every $x$,
$$\lim_{r \to 0} \frac{1}{|B_r(x)|} \int_{B_r(x)} f(y) \, dy = f(x),$$
and in fact the stronger averaged statement $\lim_{r\to 0}\frac{1}{|B_r(x)|}\int_{B_r(x)} |f(y) - f(x)|\,dy = 0$ holds a.e. (such $x$ are *Lebesgue points* of $f$).

So FTC-(I) survives in full generality, but only *almost everywhere* — the natural and unavoidable weakening once $f$ is merely integrable rather than continuous.

The proof rests on one object, which is worth meeting in its own right.

**The Hardy–Littlewood maximal function** records the *largest* average around each point:
$$Mf(x) := \sup_{r > 0} \frac{1}{|B_r(x)|} \int_{B_r(x)} |f(y)|\, dy.$$
Its key property is a *weak* bound: $Mf$ need not be integrable, but it cannot be large on a large set.

**Theorem (Hardy–Littlewood maximal inequality).** There is a constant $C = C_n$ with
$$|\{ Mf > \lambda \}| \le \frac{C}{\lambda} \|f\|_1 \qquad \text{for all } \lambda > 0.$$

*Proof (compressed).* Around each point of $\{Mf > \lambda\}$ there is a ball whose average of $|f|$ exceeds $\lambda$, so $|B| < \tfrac1\lambda \int_B |f|$. A simple covering lemma extracts from these a *disjoint* subfamily $\{B_j\}$ whose threefold dilates cover the whole set, losing only a dimensional factor $3^n$. Then $|\{Mf > \lambda\}| \le 3^n \sum_j |B_j| \le \tfrac{3^n}{\lambda} \sum_j \int_{B_j}|f| \le \tfrac{3^n}{\lambda}\|f\|_1$, using disjointness in the last step. $\blacksquare$

*Proof of LDT (sketch).* For *continuous* $f$ the limit is trivially $f(x)$ everywhere, by uniform continuity on a small ball. A general integrable $f$ splits as continuous-plus-small-error in $L^1$ (continuous functions are dense, §4.5/§7), and the maximal inequality controls the error term — it caps how badly the averages of the small-$L^1$ piece can misbehave on a non-negligible set. Letting the error shrink kills the bad set, leaving the conclusion a.e. $\blacksquare$

The maximal function is far more than scaffolding for LDT: it is the prototype of the operators that control averages and concentration throughout harmonic analysis, ergodic theory, and high-dimensional probability. Meeting it once here pays dividends well beyond this theorem.

### 8.3 Signed measures, singularity, absolute continuity

FTC-(II) is about *representing a measure as an integral*, and to state it cleanly we need measures that can be negative (the integral of a signed density is signed) and the right vocabulary for how two measures relate.

**Definition (signed measure).** A *signed measure* $\nu : \mathcal{A} \to (-\infty, \infty]$ is countably additive with $\nu(\varnothing) = 0$, attaining at most one of $\pm\infty$ (to avoid $\infty - \infty$). Think *charge* rather than *mass* — regions can carry either sign.

Every signed measure untangles into a positive and a negative part.

**Theorem (Jordan decomposition).** Every signed measure $\nu$ is uniquely $\nu = \nu^+ - \nu^-$, where $\nu^+, \nu^-$ are (nonnegative) measures living on disjoint sets. Its *total variation* is $|\nu| := \nu^+ + \nu^-$.

This follows from the **Hahn decomposition** $X = P \sqcup N$ into a set $P$ where $\nu$ is everywhere $\ge 0$ and a set $N$ where it is everywhere $\le 0$ — obtained by exhausting the most negative subsets — after which $\nu^+(A) = \nu(A \cap P)$ and $\nu^-(A) = -\nu(A \cap N)$. We take this as scaffolding and move to the two relationships between measures that the climax needs.

**Definition (singular, $\perp$).** Measures $\mu, \nu$ are *mutually singular*, $\mu \perp \nu$, if they live on disjoint sets: $X = M \sqcup N$ with $\nu(M) = 0$ and $\mu(N) = 0$. They occupy different parts of the space entirely. *Example:* the Dirac measure $\delta_0$ (all mass at $0$) is singular to Lebesgue measure (which gives $\{0\}$ measure zero); so is the Cantor measure, spread over the measure-zero Cantor set.

**Definition (absolutely continuous, $\ll$).** $\nu$ is *absolutely continuous* with respect to $\mu$, $\nu \ll \mu$, if every $\mu$-null set is $\nu$-null: $\mu(A) = 0 \implies \nu(A) = 0$. Here $\nu$ sees *less* than $\mu$ — wherever $\mu$ finds nothing, so does $\nu$.

These are opposite extremes: singular measures share no common ground, while an absolutely continuous $\nu$ is wholly subordinate to $\mu$'s notion of negligibility. **In probability, $\nu \ll \mu$ is exactly "$\nu$ has a density with respect to $\mu$"** — which the next theorem turns from slogan into theorem.

### 8.4 Radon–Nikodym and the Lebesgue decomposition

**Theorem (Radon–Nikodym).** Let $\mu$ be $\sigma$-finite and $\nu$ a $\sigma$-finite (signed) measure with $\nu \ll \mu$. Then there is a measurable function $f$, unique up to $\mu$-a.e. equality, with
$$\nu(A) = \int_A f \, d\mu \qquad \text{for all } A \in \mathcal{A}.$$
The function $f$ is the **Radon–Nikodym derivative**, written $f = \dfrac{d\nu}{d\mu}$.

This is the abstract FTC-(II): an absolutely continuous measure *is* the integral of a density, and the density is its derivative with respect to $\mu$. Together with the decomposition below it says every measure splits into a part with a density and a part that is singular.

**Theorem (Lebesgue decomposition).** Any $\sigma$-finite $\nu$ decomposes uniquely as $\nu = \nu_a + \nu_s$ with $\nu_a \ll \mu$ and $\nu_s \perp \mu$.

*Proof (the maximal-density argument; the climax of the course).* Reduce to $\mu, \nu$ finite measures (the $\sigma$-finite case pastes countably many finite pieces together). Consider the candidate densities that *under*-estimate $\nu$:
$$\mathcal{F} := \left\{ g \ge 0 \text{ measurable} : \int_A g \, d\mu \le \nu(A) \text{ for all } A \right\}.$$
$\mathcal{F}$ is closed under taking the maximum of two members: given $g, h \in \mathcal{F}$, split any $A$ into the part where $g > h$ and the part where $g \le h$, integrate $\max(g,h)$ on each piece using whichever function is larger there, and the two bounds add back to $\le \nu(A)$. Let $m := \sup_{g \in \mathcal{F}} \int g \, d\mu \le \nu(X) < \infty$, and pick $g_n \in \mathcal{F}$ with $\int g_n \to m$. Replacing $g_n$ by $\max(g_1, \dots, g_n)$ makes the sequence increasing while keeping it in $\mathcal{F}$; let $f := \lim_n g_n$. By **MCT**, $f \in \mathcal{F}$ and $\int f \, d\mu = m$.

Define the remainder $\nu_s(A) := \nu(A) - \int_A f \, d\mu \ge 0$, a measure. The claim is $\nu_s \perp \mu$, which finishes everything. Suppose not. Then (this is the one technical lemma) for some $\varepsilon > 0$ there is a set $P$ with $\mu(P) > 0$ on which $\nu_s \ge \varepsilon \mu$ — obtained by taking a Hahn decomposition of the signed measure $\nu_s - \varepsilon\mu$ for small $\varepsilon$. But then $f + \varepsilon \mathbf{1}_P$ still lies in $\mathcal{F}$:
$$\int_A (f + \varepsilon\mathbf{1}_P)\, d\mu = \int_A f\, d\mu + \varepsilon\mu(A \cap P) \le \int_A f\, d\mu + \nu_s(A \cap P) \le \int_A f\,d\mu + \nu_s(A) = \nu(A),$$
yet $\int (f + \varepsilon\mathbf{1}_P)\, d\mu = m + \varepsilon\mu(P) > m$, contradicting the maximality of $m$. Hence $\nu_s \perp \mu$. This gives the Lebesgue decomposition with $\nu_a(A) = \int_A f\, d\mu$; and if moreover $\nu \ll \mu$, then the singular piece $\nu_s$, being both $\ll \mu$ (as $\nu - \nu_a$) and $\perp \mu$, must vanish, leaving $\nu = \int_\bullet f \, d\mu$. Uniqueness of $f$ up to a.e. equality is §4.5. $\blacksquare$

**$\sigma$-finiteness is load-bearing.** Drop it and the derivative need not exist. Let $\mu$ be Lebesgue measure on $[0,1]$ and $\nu$ counting measure. Then $\mu \ll \nu$ (a $\nu$-null set is empty, hence $\mu$-null). But there is no $f$ with $\mu(A) = \int_A f \, d\nu = \sum_{x \in A} f(x)$: a countable-style sum cannot produce $\mu([0,1]) = 1$ while $\mu(\{x\}) = 0$ forces every $f(x) = 0$. The culprit is that $\nu$ is not $\sigma$-finite on $[0,1]$ (it is not a countable union of finite-measure pieces), and the theorem genuinely fails without that hypothesis.

**Probability and statistics — the payoff this chapter was built for.** The Radon–Nikodym derivative is the most-used measure-theoretic object in the field, under several names:

- **Density.** A continuous random variable's probability density function is $\frac{d\mathbb{P}}{d(\text{Lebesgue})}$; a discrete one's probability mass function is $\frac{d\mathbb{P}}{d(\text{counting})}$. Radon–Nikodym unifies "density" and "mass function" as one object — the derivative of the law $\mathbb{P}$ with respect to a chosen reference measure.
- **Likelihood ratio.** $\frac{d\mathbb{P}_1}{d\mathbb{P}_0}$ is *the* likelihood ratio: the optimal test statistic in the Neyman–Pearson lemma, the weight in importance sampling, and the discrete shadow of the change-of-measure (Girsanov) that reweights one stochastic process into another.
- **Conditional expectation.** $\mathbb{E}[X \mid \mathcal{G}]$ is *defined* as a Radon–Nikodym derivative: the map $A \mapsto \int_A X \, d\mathbb{P}$ is a measure on the sub-$\sigma$-algebra $\mathcal{G}$, absolutely continuous with respect to $\mathbb{P}|_{\mathcal{G}}$, and its density is the conditional expectation. The entire theory of martingales and filtering stands on this single application of the theorem just proved.

### 8.5 Capstone: the dual of $L^p$

We can now close the loop left open in §7.4 and prove that $(L^p)^* = L^q$. Take a bounded linear functional $F$ on $L^p$, with $\mu$ finite for simplicity. Define $\nu(A) := F(\mathbf{1}_A)$. Countable additivity of $\nu$ follows from continuity of $F$ (a disjoint union's indicator is the $L^p$-limit of partial unions), so $\nu$ is a signed measure; and if $\mu(A) = 0$ then $\mathbf{1}_A = 0$ in $L^p$, so $\nu(A) = F(0) = 0$ — that is, $\nu \ll \mu$. **Radon–Nikodym** then supplies a density $g$ with $F(\mathbf{1}_A) = \nu(A) = \int_A g \, d\mu = \int \mathbf{1}_A\, g\, d\mu$. By linearity this extends from indicators to simple functions and, by density and the boundedness of $F$, to all of $L^p$: $F(f) = \int f g \, d\mu$. A further estimate (the same maneuver as Hölder's sharpness) shows $g \in L^q$ with $\|g\|_q = \|F\|$. So every functional is integration against a $g \in L^q$, exactly as claimed. The Radon–Nikodym derivative is once again the object that represents an abstract functional concretely as a density.

**Where this goes next.** We set out to build an integral that survives limits, and we have it — together with the spaces it makes complete ($L^p$), the theorem that lets double integrals factor (Fubini), and the derivative of one measure by another (Radon–Nikodym) that turns "has a density" into a theorem. Each thread continues into a further subject. The completeness of $L^p$ and $L^2$ opens into *functional analysis* — bounded operators, spectra, and the geometry of Banach and Hilbert spaces — the natural sequel. The probability dictionary we kept running becomes the foundation of *martingales and stochastic processes*, with conditional expectation (a Radon–Nikodym derivative) at its center. The differentiation theory and $L^p$ spaces feed into *Sobolev spaces* and the modern theory of *PDE*. Measure theory does not solve those subjects; it gives them an integral robust enough to build on. That robustness — limits passing through integrals, spaces closing up under limits, densities existing when they should — is the whole of what we constructed, and it is enough to carry you into all of them.

---

## Appendix: Named Theorem Statements

A reference list of the load-bearing results, statements only. Definitions are deliberately omitted; they are earned in the text.

**Continuity from below.** If $A_n \uparrow A$ then $\mu(A_n) \to \mu(A)$.

**Continuity from above.** If $A_n \downarrow A$ and $\mu(A_1) < \infty$, then $\mu(A_n) \to \mu(A)$.

**Carathéodory's theorem.** For any outer measure $\mu^*$, the Carathéodory-measurable sets form a $\sigma$-algebra on which $\mu^*$ restricts to a complete measure.

**Dynkin $\pi$–$\lambda$ (uniqueness of measures).** Two measures agreeing on a $\pi$-system, and $\sigma$-finite along an exhausting sequence drawn from it, agree on the generated $\sigma$-algebra. (Hence a law is determined by its CDF, and the product measure is unique.)

**Regularity of Lebesgue measure.** For measurable $E$, $m(E) = \inf\{m(U) : U \supseteq E \text{ open}\} = \sup\{m(K) : K \subseteq E \text{ compact}\}$; equivalently, $E$ is measurable iff it is almost open.

**Existence of a non-measurable set.** There is no translation-invariant countably additive measure on all subsets of $\mathbb{R}$ normalized by $m([0,1]) = 1$ (witnessed by the Vitali set).

**Closure under limits.** Suprema, infima, $\limsup$, $\liminf$, and pointwise limits of measurable functions are measurable.

**Simple approximation.** Every measurable $f \ge 0$ is the pointwise limit of an increasing sequence of nonnegative simple functions (uniformly if $f$ is bounded).

**Monotone Convergence Theorem.** If $0 \le f_n \uparrow f$ then $\int f_n \to \int f$.

**Fatou's Lemma.** If $f_n \ge 0$ then $\int \liminf_n f_n \le \liminf_n \int f_n$.

**Dominated Convergence Theorem.** If $f_n \to f$ a.e. and $|f_n| \le g$ with $g$ integrable, then $f$ is integrable and $\int f_n \to \int f$ (and $\int |f_n - f| \to 0$).

**Markov's inequality.** $\mu(\{|f| \ge \lambda\}) \le \tfrac1\lambda \int |f| \, d\mu$.

**Change of variables (pushforward).** For measurable $f$ and $g \ge 0$ (or $g \in L^1(f_*\mu)$), $\int g \, d(f_*\mu) = \int (g \circ f)\, d\mu$. In probability: $\mathbb{E}[g(X)] = \int g \, d\mathbb{P}_X = \int g(x) f_X(x)\, dx$ (LOTUS), where $\mathbb{P}_X = X_*\mathbb{P}$ is the law of $X$.

**Egorov's theorem.** On a finite measure space, a.e. convergence implies almost uniform convergence.

**Subsequence theorem.** Convergence in measure implies a.e. convergence along a subsequence.

**Borel–Cantelli lemmas.** If $\sum_n \mu(A_n) < \infty$ then $\mu(\limsup_n A_n) = 0$. If the $A_n$ are independent and $\sum_n \mathbb{P}(A_n) = \infty$ then $\mathbb{P}(\limsup_n A_n) = 1$.

**Vitali convergence theorem.** On a finite measure space, with $f_n \to f$ in measure, $f_n \to f$ in $L^1$ if and only if $\{f_n\}$ is uniformly integrable. (DCT is the special case "dominated $\Rightarrow$ uniformly integrable".)

**Tonelli's theorem.** For $\sigma$-finite $\mu, \nu$ and measurable $f \ge 0$, the double integral equals either iterated integral.

**Fubini's theorem.** For $\sigma$-finite $\mu, \nu$ and integrable $f$, the double integral equals either iterated integral, with the inner integrals finite a.e.

**Kolmogorov extension theorem.** A consistent family of finite-dimensional distributions extends uniquely to a measure on the product space — the existence theorem for stochastic processes.

**Hölder's inequality.** For conjugate $p, q$, $\int |fg| \le \|f\|_p \|g\|_q$.

**Minkowski's inequality.** $\|f + g\|_p \le \|f\|_p + \|g\|_p$.

**Riesz–Fischer theorem.** $L^p$ is complete for $1 \le p \le \infty$; $L^2$ is a Hilbert space.

**Duality of $L^p$.** For $1 \le p < \infty$ (with $\sigma$-finiteness at $p=1$), $(L^p)^* = L^q$ isometrically via $g \mapsto (f \mapsto \int fg\, d\mu)$.

**Lebesgue Differentiation Theorem.** For locally integrable $f$ on $\mathbb{R}^n$, the averages of $f$ over $B_r(x)$ converge to $f(x)$ for a.e. $x$.

**Hardy–Littlewood maximal inequality.** $|\{Mf > \lambda\}| \le \tfrac{C_n}{\lambda}\|f\|_1$.

**Jordan / Hahn decomposition.** Every signed measure is uniquely a difference of mutually singular measures, induced by a partition of the space into a positive and a negative set.

**Radon–Nikodym theorem.** For $\sigma$-finite $\mu$ and $\nu \ll \mu$, there is an a.e.-unique $f = \tfrac{d\nu}{d\mu}$ with $\nu(A) = \int_A f \, d\mu$.

**Lebesgue decomposition.** Every $\sigma$-finite $\nu$ splits uniquely as $\nu_a + \nu_s$ with $\nu_a \ll \mu$ and $\nu_s \perp \mu$.
