# Intro to Topology

This course builds topology from its foundations, starting with the concrete notion of openness in metric spaces and ending at the definition of a topological manifold. The organizing principle is that every concept is derived, not stated: we earn the axioms of a topological space by watching them emerge from metric-space proofs, and we earn each subsequent construction by the work it lets us do. Coverage spans Lee's *Introduction to Topological Manifolds* chapters 2–4 and Humpherys/Jarvis/Evans *Foundations of Applied Mathematics* chapter 5, reorganized for first-principles flow. By the end you should be able to read any point-set argument fluently, know when a hypothesis is carrying real weight versus being decorative, and be equipped to move into measure theory, functional analysis, or differential geometry as your work demands.

## Table of Contents

1. **From Metric to Topology**
   1.1 Openness in metric spaces
   1.2 Open sets as unions of balls
   1.3 The preimage criterion for continuity
   1.4 The axioms of a topological space
   1.5 Content vs. apparatus — why the abstraction is justified
   1.6 Equivalent metrics induce the same topology

2. **The Working Vocabulary**
   2.1 Closure and its kin
   2.2 Limit points and the closure/membership distinction
   2.3 Continuity, globally and pointwise
   2.4 Convergence of sequences
   2.5 Homeomorphisms — the topological notion of "same"
   2.6 Where sequences fail

3. **Separation, Bases, Countability**
   3.1 Hausdorff — why distinguishing points is not automatic
   3.2 Bases — specifying a topology without listing every open set
   3.3 First and second countability — when sequences suffice
   3.4 The metric topology, bases, and beyond

4. **Building New Spaces**
   4.1 Subspaces — inheriting a topology
   4.2 Products — preserving component-wise continuity
   4.3 Disjoint unions — assembling from pieces
   4.4 Quotients — collapsing an equivalence
   4.5 Adjunctions — gluing along maps
   4.6 Topological groups — when the symmetry is continuous

5. **Connectedness**
   5.1 What "one piece" means without distance
   5.2 Connected subsets of $\mathbb{R}$ are intervals
   5.3 Paths and path-connectedness
   5.4 Preservation and the intermediate value theorem
   5.5 Components and local connectedness

6. **Compactness**
   6.1 The open cover definition — why this shape
   6.2 Continuous image and the extreme value theorem
   6.3 Heine-Borel
   6.4 Sequential compactness in metric spaces
   6.5 Products
   6.6 Compact + Hausdorff and the closed map lemma
   6.7 Local compactness and paracompactness
   6.8 Proper maps

7. **What Metrics Give That Topology Doesn't**
   7.1 Cauchy sequences and completeness
   7.2 Uniform continuity
   7.3 Completion
   7.4 The contraction mapping theorem
   7.5 The continuous linear extension theorem
   7.6 Topological vs. uniform properties

8. **Manifolds**
   8.1 Locally Euclidean spaces
   8.2 The manifold definition
   8.3 Why Hausdorff and second countability each matter
   8.4 Manifolds with boundary
   8.5 Manifolds from constructions

---

## 1. From Metric to Topology

Topology is the science of openness and continuity stripped of distance. This chapter earns that abstraction: we watch every structural feature of openness emerge from metric-space proofs, identify which features survive the removal of the metric, and arrive at the axioms of a topological space as the minimal residue.

### 1.1 Openness in metric spaces

A *metric space* is a set $M$ equipped with a distance function $d: M \times M \to [0, \infty)$ satisfying (i) $d(x, y) = 0$ iff $x = y$, (ii) $d(x, y) = d(y, x)$, and (iii) $d(x, z) \leq d(x, y) + d(y, z)$. The *open ball* of radius $r > 0$ centered at $p \in M$ is
$$B(p, r) := \{x \in M : d(x, p) < r\}.$$

A subset $U \subseteq M$ is *open* if for every $p \in U$ there exists $r > 0$ with $B(p, r) \subseteq U$. Equivalently: every point of $U$ has some ball around it inside $U$. The whole space $M$ is open (take any $r$); the empty set is open vacuously.

Two structural properties of open sets do most of the work.

**Proposition 1.1.** *Finite intersections of open sets are open.*

*Proof.* Let $U_1, \ldots, U_n$ be open and let $x \in \bigcap_{i=1}^n U_i$. For each $i$, openness gives $r_i > 0$ with $B(x, r_i) \subseteq U_i$. Let $r := \min\{r_1, \ldots, r_n\}$. The minimum of *finitely many* positive reals is positive, so $r > 0$. Then $B(x, r) \subseteq B(x, r_i) \subseteq U_i$ for every $i$, so $B(x, r) \subseteq \bigcap U_i$. $\blacksquare$

The word "finite" is load-bearing. The minimum of finitely many positive reals is positive; the *infimum* of infinitely many positive reals can be zero, and a ball of radius zero is empty.

**Counterexample.** For $n \in \mathbb{N}$, let $U_n = (-1/n, 1/n) \subseteq \mathbb{R}$. Each $U_n$ is open, but
$$\bigcap_{n=1}^{\infty} U_n = \{0\},$$
which is not open in $\mathbb{R}$: any ball $B(0, r) = (-r, r)$ contains points other than $0$. The construction in Proposition 1.1 collapses because $\inf_n (1/n) = 0$.

> *Tempting to think infinite intersections fail only at the proof level, but the theorem itself is false. The axiom's "finite" clause is not bookkeeping; it reflects a real boundary on what openness preserves.*

**Proposition 1.2.** *Arbitrary unions of open sets are open.*

*Proof.* Let $\{U_\alpha\}_{\alpha \in A}$ be any family of open sets, and let $x \in \bigcup U_\alpha$. Pick $\alpha_0$ with $x \in U_{\alpha_0}$. Openness of $U_{\alpha_0}$ gives $r > 0$ with $B(x, r) \subseteq U_{\alpha_0} \subseteq \bigcup U_\alpha$. $\blacksquare$

No finiteness needed: we only need one ball at one point, and any single $U_{\alpha_0}$ supplies it.

### 1.2 Open sets as unions of balls

Every open set in a metric space can be expressed as a union of open balls, and conversely every union of open balls is open. This equivalence compresses the structure of metric-space topology into a single statement.

**Proposition 1.3.** *A subset $A \subseteq M$ is open if and only if it is a union of open balls.*

*Proof.* $(\Rightarrow)$ If $A$ is open, for each $x \in A$ pick $r_x > 0$ with $B(x, r_x) \subseteq A$. Then
$$A = \bigcup_{x \in A} B(x, r_x),$$
because every $x \in A$ is in its own ball, and every ball sits inside $A$.

$(\Leftarrow)$ Open balls are themselves open sets: for any $y \in B(p, r)$, the triangle inequality gives $B(y, r - d(y, p)) \subseteq B(p, r)$. A union of open sets is open by Proposition 1.2. $\blacksquare$

Two facts worth naming: (a) "open ball is open" is itself a theorem — the only place the triangle inequality enters this chapter — and (b) the balls serve as a generating family for all opens. The second observation is the first hint that a metric specifies a topology through its balls.

### 1.3 The preimage criterion for continuity

The standard definition of continuity in metric spaces is the $\varepsilon$–$\delta$ condition: $f: (M_1, d_1) \to (M_2, d_2)$ is continuous at $p$ if
$$\forall \varepsilon > 0, \; \exists \delta > 0 : \; d_1(x, p) < \delta \implies d_2(f(x), f(p)) < \varepsilon.$$
There's a second formulation that looks nothing like this and turns out to be equivalent.

**Theorem 1.4 (Preimage criterion).** *A function $f: M_1 \to M_2$ between metric spaces is continuous on all of $M_1$ if and only if $f^{-1}(V)$ is open in $M_1$ for every open $V \subseteq M_2$.*

*Proof.* $(\Rightarrow)$ Assume $f$ is continuous. Let $V \subseteq M_2$ be open and let $p \in f^{-1}(V)$. Then $f(p) \in V$, and openness of $V$ gives $\varepsilon > 0$ with $B(f(p), \varepsilon) \subseteq V$. Continuity of $f$ at $p$ gives $\delta > 0$ with $f(B(p, \delta)) \subseteq B(f(p), \varepsilon) \subseteq V$, i.e., $B(p, \delta) \subseteq f^{-1}(V)$. So $f^{-1}(V)$ is open.

$(\Leftarrow)$ Conversely, assume preimages of opens are open. Fix $p \in M_1$ and $\varepsilon > 0$. The ball $V := B(f(p), \varepsilon)$ is open in $M_2$, so $f^{-1}(V)$ is open in $M_1$ and contains $p$. Hence some $\delta > 0$ gives $B(p, \delta) \subseteq f^{-1}(V)$, i.e., $d_1(x, p) < \delta \implies f(x) \in V \implies d_2(f(x), f(p)) < \varepsilon$. $\blacksquare$

This is the pivot of the whole subject. The $\varepsilon$–$\delta$ definition and the preimage definition say the same thing, but the preimage version has no numbers in it — only open sets.

Read the $\varepsilon$–$\delta$ condition structurally: for every ball-neighborhood of $f(p)$, there is a ball-neighborhood of $p$ mapping into it. In a metric space, balls generate all opens (Proposition 1.3), so "ball-neighborhood" and "neighborhood" (any open set containing the point — the term we formalize in §1.4) are interchangeable. Thus $\varepsilon$–$\delta$ is equivalent to: for every neighborhood of $f(p)$ there is a neighborhood of $p$ mapping into it — and globally to: preimages of opens are open. The numbers were a way of naming neighborhoods, not part of the content.

### 1.4 The axioms of a topological space

Theorem 1.4 tells us continuity depends only on the open sets, not on the metric that produced them. If we forget the metric and keep only the family of opens, can we still do everything we care about? The axioms of a topological space are the closure properties of that family that the metric proofs actually use.

**Definition.** A *topology* on a set $X$ is a collection $\mathcal{T}$ of subsets of $X$ satisfying:
1. $\emptyset, X \in \mathcal{T}$.
2. $\mathcal{T}$ is closed under finite intersections: if $U_1, \ldots, U_n \in \mathcal{T}$, then $U_1 \cap \cdots \cap U_n \in \mathcal{T}$.
3. $\mathcal{T}$ is closed under arbitrary unions: if $\{U_\alpha\}_{\alpha \in A} \subseteq \mathcal{T}$, then $\bigcup_{\alpha} U_\alpha \in \mathcal{T}$.

A *topological space* is a pair $(X, \mathcal{T})$. Elements of $\mathcal{T}$ are called *open sets*. A *neighborhood* of $p \in X$ is any open set containing $p$.

The three axioms are exactly Propositions 1.1 and 1.2 with the metric scaffolding removed. Axiom (1) is bookkeeping. Axiom (2) reflects the min-of-finitely-many-positive-reals argument. Axiom (3) reflects that unions only need a single ball at a single point.

**Examples.** Fix any set $X$.

- *Discrete topology:* $\mathcal{T}$ is the power set of $X$ — every subset is open. All three axioms trivially hold. Every singleton is a neighborhood of its point.
- *Trivial (indiscrete) topology:* $\mathcal{T} = \{\emptyset, X\}$. Also satisfies the axioms. Points cannot be distinguished by opens; the only neighborhood of any point is $X$.
- *Metric topology:* any metric $d$ on $X$ induces $\mathcal{T}_d = \{U \subseteq X : U \text{ is open in the metric sense}\}$, which is a topology by Propositions 1.1 and 1.2.
- *Cofinite topology on $\mathbb{R}$:* $\mathcal{T} = \{\emptyset\} \cup \{U \subseteq \mathbb{R} : \mathbb{R} \setminus U \text{ is finite}\}$. Check: intersection of finitely many such $U_i$ has complement $\bigcup (\mathbb{R} \setminus U_i)$, a finite union of finite sets, so finite. Arbitrary union of $U_\alpha$ has complement $\bigcap (\mathbb{R} \setminus U_\alpha) \subseteq \mathbb{R} \setminus U_{\alpha_0}$, finite. All axioms hold, so this is a topology.

Observe that the cofinite topology on $\mathbb{R}$ does not come from any metric. It's a topology that exists outside the metric-space world — a first hint that the topological abstraction is strictly more general.

**Exercise.** Verify the three axioms for the cofinite topology on an *arbitrary infinite* set $X$. Then pinpoint where the argument would break if axiom (2) demanded closure under *arbitrary* intersections rather than finite ones — this is the assembly pattern's finite-intersection half showing why it must be finite.

### 1.5 Content vs. apparatus — why the abstraction is justified

The question every student asks at this point: we called the topological condition "continuity," but is it the same thing we meant before? If the ε-δ definition is replaced by the preimage condition and the metric is discarded, have we kept what mattered?

The honest answer has two parts. First, the content of continuity was already open-set-based. Second, the axioms are what the structural theorems actually use.

*First point.* Reread Theorem 1.4. In a metric space, continuity is *equivalent* to the preimage condition. The metric gave us a way to parameterize neighborhoods (by ball radius), but the content — "every neighborhood of $f(p)$ is hit by the image of some neighborhood of $p$" — is purely open-set. The metric was apparatus used to verify the content, not the content itself.

*Second point.* Consider how classical theorems are proved.

*Composition of continuous functions is continuous.* Let $f: X \to Y$ and $g: Y \to Z$ be continuous, and $W \subseteq Z$ open. Then
$$(g \circ f)^{-1}(W) = f^{-1}(g^{-1}(W)).$$
$g^{-1}(W)$ is open by continuity of $g$; $f^{-1}$ of an open is open by continuity of $f$. Done. No axiom is explicitly used; the preimage definition handles it.

*Finitely many continuous conditions can be combined at a point.* Let $f_1, \ldots, f_n: X \to Y$ be continuous at $p$, and let $V_i$ be a neighborhood of $f_i(p)$. Then there is a single neighborhood $U$ of $p$ such that $f_i(U) \subseteq V_i$ for all $i$. Proof: each $U_i := f_i^{-1}(V_i)$ is an open neighborhood of $p$; set $U := U_1 \cap \cdots \cap U_n$, which is open by *axiom (2)*. Every $\varepsilon$–$\delta$ proof that takes "$\delta := \min(\delta_1, \ldots, \delta_n)$" is this lemma in disguise.

*Pointwise continuity implies global continuity.* If for every $p$ and every neighborhood $V$ of $f(p)$ there exists a neighborhood $U_p$ of $p$ with $f(U_p) \subseteq V$, then $f^{-1}(V)$ is open. Proof: $f^{-1}(V) = \bigcup_{p \in f^{-1}(V)} U_p$, open by *axiom (3)*. Local data assembles into a global statement via arbitrary unions.

Each axiom is doing a specific job. Axiom (2) is what lets us combine finitely many local conditions. Axiom (3) is what lets us assemble per-point data into a global open. Axiom (1) is bookkeeping that keeps $\emptyset$ and $X$ in the picture so preimages never leave the topology. Call this two-step rhythm — *intersect finitely many opens to combine local conditions, union arbitrarily many to globalize them* — the **assembly pattern**; it is the engine of nearly every proof in the chapters ahead, and it is worth learning to spot.

The conclusion: every structural theorem about continuity in metric spaces uses only these three closure properties. When we abstract to topological spaces, we keep those properties and lose nothing structural. We do lose the ability to easily *populate* the class of continuous functions with specific examples (no formulas like $\delta = \varepsilon/L$), but any function that was continuous in the metric sense remains continuous in the topological sense, and every theorem about continuity remains true.

> *Tempting to think the generalization is a trick that relabels the concept, but it's the other way around: ε-δ was one specific tool for verifying an open-set condition. The topological definition isolates the content the tool was serving.*

### 1.6 Equivalent metrics induce the same topology

A sanity check before we leave this chapter: if the topology is the real object, two metrics that produce different balls but encode the same pattern of nearness should produce the same topology.

**Definition.** Two metrics $d_1, d_2$ on $M$ are *strongly equivalent* if there exist $c, C > 0$ with $c \cdot d_1(x, y) \leq d_2(x, y) \leq C \cdot d_1(x, y)$ for all $x, y$.

**Proposition 1.5.** *Strongly equivalent metrics induce the same topology.*

*Proof.* Write $\mathcal{T}_i$ for the topology induced by $d_i$, and $B_i(p, r)$ for $d_i$-balls. We show: for every $p$ and $r > 0$, $B_2(p, cr) \subseteq B_1(p, r)$, and $B_1(p, r/C) \subseteq B_2(p, r)$.

For the first: if $d_2(x, p) < cr$, then $c \cdot d_1(x, p) \leq d_2(x, p) < cr$, so $d_1(x, p) < r$.

For the second: if $d_1(x, p) < r/C$, then $d_2(x, p) \leq C \cdot d_1(x, p) < r$.

Now let $U \in \mathcal{T}_1$ and $p \in U$. Get $r > 0$ with $B_1(p, r) \subseteq U$. Then $B_2(p, cr) \subseteq B_1(p, r) \subseteq U$, so $p$ has a $d_2$-ball inside $U$, i.e., $U \in \mathcal{T}_2$. The reverse containment is symmetric. $\blacksquare$

The proof compared *families* of balls, not specific balls. $B_1(p, 1)$ and $B_2(p, 1)$ are in general different sets; the $d_\infty$ unit ball in $\mathbb{R}^2$ is a square while the $d_2$ unit ball is a disk. But each family is nested inside the other via the Lipschitz constants, so each generates the same opens.

**Example.** On $\mathbb{R}^n$: $d_\infty(x, y) \leq d_2(x, y) \leq d_1(x, y) \leq n \cdot d_\infty(x, y)$. All three metrics are strongly equivalent, and all three induce the standard Euclidean topology. Any analyst can freely swap them when computation benefits.

Strong equivalence is sufficient for same-topology but not necessary. The weaker notion — *topological equivalence* — asks only that for each point $p$ and each radius $r_1$ there exists $r_2$ (possibly depending on $p$) such that $B_2(p, r_2) \subseteq B_1(p, r_1)$, and symmetrically. This captures exactly when the induced topologies agree. Example: $d(x, y) = |x - y|$ and $d'(x, y) = |\arctan(x) - \arctan(y)|$ on $\mathbb{R}$ are topologically equivalent (both induce the standard topology) but not strongly equivalent, because $d$ is unbounded while $d'$ has diameter $\pi$.

---

## 2. The Working Vocabulary

Having earned the axioms, we leave the metric behind. What follows is the vocabulary a topologist uses to speak of any space — how to say a point is arbitrarily close to a set, what a function does to that relationship, what it means for two spaces to be the same. Every notion here is built from opens alone, and every one will reappear later doing load-bearing work.

### 2.1 Closure and its kin

The single most useful move we can make inside a topology is to ask, of a set $A$ and a point $p$, whether $p$ is *arbitrarily close* to $A$ — whether every neighborhood of $p$ intersects $A$. With distance gone, that question is the only sharp version of "closeness" we have left. The set of points satisfying it is the *closure* of $A$, written $\overline{A}$.

This one notion generates the rest of the chapter's vocabulary. A set is *closed* if it contains every point close to it — equivalently, if $A = \overline{A}$. The complement of a closed set is *open*: being in the complement means some neighborhood avoids $A$ entirely, i.e., is not close to $A$. The *interior* of $A$, written $\operatorname{Int}(A)$, is the set of points that are not just in $A$ but *surrounded* by $A$ — points with a whole neighborhood inside. And the points that are close to $A$ without being interior to it form the *boundary* $\partial A = \overline{A} \setminus \operatorname{Int}(A)$ — exactly the points about which $A$ is topologically ambiguous.

Formally, interior and closure are specified by the extremes they pick out of the open and closed families:
$$\operatorname{Int}(A) = \bigcup \{U \in \mathcal{T} : U \subseteq A\}, \qquad \overline{A} = \bigcap \{F : F \text{ closed}, \, A \subseteq F\}.$$
Both exist and are well-defined: the interior is open because an arbitrary union of opens is open (axiom 3); the closure is closed because, by de Morgan, an intersection of closeds is the complement of a union of opens. Notice which axiom does the work — (3), always.

The characterization that makes closure usable in practice: $p \in \overline{A}$ iff every neighborhood of $p$ meets $A$. This matches the "arbitrarily close" intuition. Proof: if every neighborhood of $p$ meets $A$, then $p$ lies in no open set disjoint from $A$, so $p$ is not in $X \setminus \overline{A}$ (which is the largest such open); hence $p \in \overline{A}$. Conversely, if some neighborhood $U$ of $p$ misses $A$, then $X \setminus U$ is closed and contains $A$, so $\overline{A} \subseteq X \setminus U$ and $p \notin \overline{A}$.

**Example.** In $\mathbb{R}$ with the standard topology, take $A = [0, 1)$. Every point of $(0, 1)$ has a ball inside $A$, so $\operatorname{Int}(A) = (0, 1)$. The point $0$ is in $A$ but has no ball inside, so it's not interior. The point $1$ is not in $A$, but every interval around it meets $A$, so it's in the closure: $\overline{A} = [0, 1]$. The boundary $\{0, 1\}$ is the set of points about which $A$ is genuinely indeterminate.

Two dualities pay for themselves quickly. Closed sets, being complements of opens, satisfy the dual axioms: $\emptyset$ and $X$ are closed, arbitrary intersections of closed sets are closed, finite unions are closed — (1)–(3) run through de Morgan. And the defining equations $A^\circ = A \iff A$ open and $\overline{A} = A \iff A$ closed let us move between formulations as convenient.

### 2.2 Limit points and the closure/membership distinction

The closure of $A$ contains both the points of $A$ itself and the points $A$ "reaches toward." It's worth separating these, because different proofs care about different pieces.

A point $p$ is a *limit point* of $A$ if every neighborhood of $p$ contains a point of $A$ *other than* $p$. Call the set of limit points $A'$. The qualifier "other than $p$" is what distinguishes a limit point from an arbitrary member of the closure: it requires $p$ to be genuinely *approached* by $A$, not just a lone inhabitant.

**Proposition 2.1.** *$\overline{A} = A \cup A'$.*

*Proof.* ($\supseteq$) Limit points are in $\overline{A}$ by the characterization in §2.1, and $A \subseteq \overline{A}$ trivially. ($\subseteq$) Suppose $p \in \overline{A} \setminus A'$. Being in the closure means every neighborhood of $p$ meets $A$. Not being a limit point means some neighborhood meets $A$ only at $p$. Reconciling: that neighborhood meets $A$, so $p \in A$. $\blacksquare$

The two cases $p \in A$ and $p \in A'$ are not mutually exclusive — most "closure" points of interest are both. They diverge for isolated points.

**Isolated points and the discrete world.** In the discrete topology on any set $X$, every singleton $\{p\}$ is open. So $\{p\}$ is itself a neighborhood of $p$ meeting $A$ only at $p$ — no point is ever a limit point, and $\overline{A} = A$ for every $A$. Every set is closed, every set is open. The discrete topology's peculiar everything-is-clopen structure comes precisely from the inability to approach any point: closeness trivializes.

### 2.3 Continuity, globally and pointwise

Continuity in §1.3 was defined globally — preimages of opens are open. In practice we often want the pointwise statement, both because it matches the $\varepsilon$–$\delta$ intuition and because some arguments build continuity locally and assemble.

*$f: X \to Y$ is continuous at $p \in X$* if for every neighborhood $V$ of $f(p)$ there exists a neighborhood $U$ of $p$ with $f(U) \subseteq V$. This is the open-set rephrasing of the $\varepsilon$–$\delta$ definition: "every neighborhood of $f(p)$ is hit by the image of some neighborhood of $p$."

**Theorem 2.2.** *$f$ is continuous iff $f$ is continuous at every point of $X$.*

*Proof.* ($\Rightarrow$) If $f$ is continuous and $V \ni f(p)$ is a neighborhood, then $U := f^{-1}(V)$ is an open neighborhood of $p$ with $f(U) \subseteq V$. ($\Leftarrow$) Let $V \subseteq Y$ be open. For each $p \in f^{-1}(V)$, $V$ is a neighborhood of $f(p)$, so there exists a neighborhood $U_p$ of $p$ with $f(U_p) \subseteq V$, i.e., $U_p \subseteq f^{-1}(V)$. Then $f^{-1}(V) = \bigcup_p U_p$, open by axiom (3). $\blacksquare$

The second direction is where axiom (3) earns its keep — it's what lets per-point data assemble into a global open set. This is the assembly pattern (§1.5) again, and it will keep reappearing.

Two corollaries are immediate and indispensable. Composition of continuous maps is continuous, because $(g \circ f)^{-1}(W) = f^{-1}(g^{-1}(W))$. And continuity has an equivalent formulation in the language of closed sets: $f$ is continuous iff $f^{-1}(F)$ is closed for every closed $F$ (take complements). There is a third, in the language of closures, which makes a good exercise.

**Exercise.** Show that $f: X \to Y$ is continuous iff $f(\overline{A}) \subseteq \overline{f(A)}$ for every $A \subseteq X$. *(Forward: if $f$ is continuous, $f^{-1}(\overline{f(A)})$ is closed and contains $A$, hence contains $\overline{A}$. Reverse: apply the hypothesis to $A = f^{-1}(F)$ for closed $F$.)* All three formulations measure the same thing — preservation of topological nearness — from different angles.

### 2.4 Convergence of sequences

The sequence-theoretic language of limits translates cleanly once we replace "within $\varepsilon$ of $p$" with "in some neighborhood of $p$." A sequence $(x_n)$ in $X$ *converges* to $p$ — written $x_n \to p$ — if every neighborhood of $p$ eventually contains $x_n$: for each neighborhood $U$ of $p$ there exists $N$ with $x_n \in U$ for all $n \geq N$.

In a metric space with the metric topology, this reduces to the usual definition because the balls $B(p, \varepsilon)$ form a neighborhood basis at $p$ (§3.2). So the topological definition is a genuine generalization, not a reinterpretation.

The essential connection to continuity: continuous functions preserve sequential limits.

**Proposition 2.5.** *If $f: X \to Y$ is continuous and $x_n \to p$ in $X$, then $f(x_n) \to f(p)$ in $Y$.*

*Proof.* Let $V$ be a neighborhood of $f(p)$. Continuity gives a neighborhood $U$ of $p$ with $f(U) \subseteq V$. Convergence gives $N$ with $x_n \in U$ for $n \geq N$. Then $f(x_n) \in V$ for $n \geq N$. $\blacksquare$

What does *not* hold in general topological spaces is the converse. "Sequentially continuous implies continuous" is true in metric spaces but fails without some form of countability — we'll see a concrete failure in §2.6. This turns out to matter: much of classical analysis assumes sequences are enough to characterize topological phenomena, and when the assumption breaks, so do the proofs.

### 2.5 Homeomorphisms — the topological notion of "same"

What does it mean for two topological spaces to be the same? Not equal as sets — $\mathbb{R}$ and $(-1, 1)$ are different sets of real numbers — but indistinguishable from a topological standpoint, so that any theorem about one is a theorem about the other. We need a notion of isomorphism for topological spaces.

The move is the usual one: a structure-preserving bijection whose inverse is also structure-preserving. Here the structure is the collection of open sets, and preserving it means continuity. A *homeomorphism* is a bijection $f: X \to Y$ such that both $f$ and $f^{-1}$ are continuous. When such an $f$ exists, $X$ and $Y$ are *homeomorphic*, written $X \cong Y$.

The two continuity requirements are genuinely separate, and the second is where trouble hides. $f$ continuous says preimages of opens are open; $f^{-1}$ continuous says preimages of opens under $f^{-1}$ are open, which is the same as saying $f$ *sends* opens to opens — that $f$ is an *open map*. A continuous bijection can fail to be an open map.

**Example.** Let $X = [0, 2\pi)$ with its subspace topology from $\mathbb{R}$, and let $Y = S^1 \subseteq \mathbb{R}^2$. The map $f(t) = (\cos t, \sin t)$ is a continuous bijection. But the neighborhood $[0, 1)$ of $0$ in $X$ is open in $X$, and its image is a half-open arc in $S^1$ that is *not* open in $S^1$ (the point $(1, 0)$ has no circle-neighborhood in the image). So $f^{-1}$ is not continuous. $X$ and $Y$ are topologically distinct despite the continuous bijection.

A property preserved by homeomorphism is a *topological property*. Openness of a subset, connectedness, compactness, Hausdorffness, dimension-as-a-manifold — all topological. Specific distances, angles, volumes — not. The right mental image for a homeomorphism is a continuous deformation that can stretch and bend but cannot tear, glue, or collapse.

### 2.6 Where sequences fail

In a metric space, convergence of sequences characterizes everything interesting: a set is closed iff it contains all limits of sequences from it; a function is continuous iff it preserves sequential limits. In a general topological space, both statements can fail — and it's worth seeing why, because the failure points directly at what countability axioms (§3.3) buy us.

**Example (cocountable topology).** Let $X$ be an uncountable set with the topology in which $U$ is open iff $U = \emptyset$ or $X \setminus U$ is countable. Consider any sequence $(x_n)$ and any point $p$. Claim: $x_n \to p$ iff $x_n = p$ for all sufficiently large $n$. The reverse direction is trivial. For the forward direction, the set $U := X \setminus \{x_n : x_n \neq p\}$ is a neighborhood of $p$ (its complement is countable), and $x_n \in U$ means $x_n = p$. So the only convergent sequences are eventually constant.

This collapses sequential continuity. Every function $f: X \to Y$ on this space is trivially sequentially continuous — if $x_n \to p$, then $x_n$ is eventually $p$, and $f(x_n)$ is eventually $f(p)$. But most functions are far from continuous in the preimage sense; in fact, identity from $(X, \text{cocountable})$ to $(X, \text{discrete})$ is sequentially continuous but not continuous.

The moral: sequences see the topology through a tiny countable window, and when the topology has enough room around each point to avoid that window (uncountably many "directions of approach"), sequences don't notice what's really happening. The fix is to require topologies that *do* have a countable local window at each point — first countability, defined in §3.3. Metric spaces are first countable, which is why the failure is invisible there. The more general machinery that handles every topological space cleanly is nets and filters; we won't develop it, since almost every space met in applied work is first countable.

---

## 3. Separation, Bases, Countability

Three adjectives we commonly attach to topological spaces: *Hausdorff* (points can be distinguished), *generated by a basis* (the topology has a compact presentation), and *first-* or *second-countable* (the topology's size is controlled). Each one rules out a specific pathology and buys a specific piece of the metric-space intuition back.

### 3.1 Hausdorff — why distinguishing points is not automatic

In the indiscrete topology on $\{a, b\}$, the only open sets are $\emptyset$ and $\{a, b\}$. Every neighborhood of $a$ is also a neighborhood of $b$. A sequence that is constantly $a$ converges to $a$ — and also to $b$, because every neighborhood of $b$ (namely the whole space) contains the sequence. Limits aren't unique. Continuity can't distinguish the two points. The topology is perfectly valid as a topology, but it fails to deliver the most basic thing we'd want: that $a$ and $b$ are topologically different.

This kind of failure is exactly what separation axioms rule out. The baseline condition is that any two distinct points $p, q \in X$ can be surrounded by disjoint neighborhoods — we call a topological space satisfying this property *Hausdorff* (also known as $T_2$, reflecting its position in a broader separation hierarchy that we won't need). Formally: $X$ is Hausdorff if for every $p \neq q$ in $X$, there exist disjoint open sets $U \ni p$ and $V \ni q$.

Two consequences matter immediately. First, in a Hausdorff space limits are unique: if $x_n \to p$ and $x_n \to q$ with $p \neq q$, pick disjoint neighborhoods $U \ni p$, $V \ni q$, and use $x_n$ eventually in $U$ and eventually in $V$ to contradict $U \cap V = \emptyset$. Second, singletons are closed: fixing $p$ and any $q \neq p$, Hausdorff gives a neighborhood of $q$ disjoint from $\{p\}$, so $X \setminus \{p\}$ is a union of neighborhoods, hence open. In a non-Hausdorff space, points can "bleed" into each other; the two propositions above are exactly the failures the indiscrete example exhibits.

Metric spaces are Hausdorff for an obvious reason: if $p \neq q$, then $r := d(p, q)/2 > 0$, and the balls $B(p, r)$ and $B(q, r)$ are disjoint by the triangle inequality (any $x$ in both would give $d(p, q) \leq d(p, x) + d(x, q) < 2r = d(p, q)$). So metric spaces automatically satisfy every reasonable separation requirement, and most of the weird non-Hausdorff behavior appears only when you start gluing spaces by quotients (§4.4) or considering topologies specified directly by open-set families rather than through a metric.

The converse fails: not every Hausdorff space comes from a metric. Hausdorffness plus additional structural conditions (regularity and second countability — see Urysohn's metrization theorem) is what it takes to recover a metric; mere Hausdorffness is much weaker. We'll use Hausdorffness throughout the course as the assumption that makes "points are distinguishable" a usable hypothesis, without worrying about metrizability.

**Exercise.** Show that every finite subset of a Hausdorff space is closed. Then check that the cofinite topology on an infinite set already makes finite sets closed *without* being Hausdorff — so "finite sets are closed" is strictly weaker than Hausdorff, and you have located exactly the gap between them.

### 3.2 Bases — specifying a topology without listing every open set

Writing down an entire topology is impractical: a typical topology on an infinite space has uncountably many opens. We want to specify a topology by a smaller generating family — some collection $\mathcal{B}$ of "basic" opens such that every open is a union of basic ones. The metric example is already in hand: every open in a metric space is a union of open balls (§1.2), and the balls are a much smaller family than all opens. The question is what conditions on $\mathcal{B}$ make this work for an arbitrary topology.

A collection $\mathcal{B} \subseteq \mathcal{P}(X)$ is a *basis* if (i) every point of $X$ lies in some $B \in \mathcal{B}$, and (ii) whenever $B_1, B_2 \in \mathcal{B}$ and $x \in B_1 \cap B_2$, there exists $B_3 \in \mathcal{B}$ with $x \in B_3 \subseteq B_1 \cap B_2$. Given such a $\mathcal{B}$, define the *generated topology* by: $U \in \mathcal{T}_\mathcal{B}$ iff for every $x \in U$ some $B \in \mathcal{B}$ has $x \in B \subseteq U$. Equivalently, $\mathcal{T}_\mathcal{B}$ is the collection of arbitrary unions of basis elements.

Why these two axioms and not others? Because they are precisely what's needed for the generated $\mathcal{T}_\mathcal{B}$ to be a topology. Condition (i) gives $X \in \mathcal{T}_\mathcal{B}$. The empty set is in $\mathcal{T}_\mathcal{B}$ vacuously. Arbitrary unions are handled by construction: the per-point condition is preserved by taking unions. The one nontrivial check is finite intersections. If $x \in U_1 \cap U_2$ and each $U_i$ has a basis element around $x$ inside it, say $B_i \ni x$ with $B_i \subseteq U_i$, then condition (ii) produces a single $B_3$ with $x \in B_3 \subseteq B_1 \cap B_2 \subseteq U_1 \cap U_2$. That's the min-of-finitely-many-positives argument from §1.1 reappearing in abstract form, and it's exactly what condition (ii) is engineered to provide.

In a metric space, the open balls $\{B(p, r) : p \in M, r > 0\}$ form a basis. Condition (i) is trivial; condition (ii) is because $B(p_1, r_1) \cap B(p_2, r_2)$ is itself open (intersection of opens), and any point inside has a ball around it. The basis generates the metric topology — this is just Proposition 1.3 re-read through the definition.

A more striking example on $\mathbb{R}^n$: take only the balls with rational centers and rational radii. This is a *countable* basis generating the standard topology. That a basis can be so much smaller than the topology it generates is a clue that some topologies come with size bounds the full topology hides. We'll pick this up in §3.3.

A weaker companion is a *subbasis*: a collection $\mathcal{S}$ whose finite intersections form a basis. Given any $\mathcal{S}$ covering $X$, taking all finite intersections yields a collection satisfying the basis axioms (finite intersections of finite intersections are finite intersections), and the generated topology is the smallest topology containing $\mathcal{S}$. Subbases are useful when a natural minimal family doesn't quite close under intersections — for instance, when specifying product topologies (§4.2).

Finally, for local work: a *neighborhood basis at $p$* is a family $\mathcal{B}_p$ of neighborhoods of $p$ such that every neighborhood of $p$ contains some $B \in \mathcal{B}_p$. In a metric space, $\{B(p, 1/n) : n \in \mathbb{N}\}$ is a countable neighborhood basis at every $p$. This observation is the whole content of the next subsection.

### 3.3 First and second countability — when sequences suffice

§2.6 left us with a puzzle: in metric spaces, sequences characterize closure and continuity; in general topological spaces, they don't. The obstruction was the cocountable topology, where every point has "too many directions of approach" for any countable sequence to detect. The fix is to bound how many local directions a topology is allowed to have.

$X$ is *first countable* if every point has a countable neighborhood basis. $X$ is *second countable* if the entire topology has a countable basis. Second-countable implies first-countable: restrict a countable global basis to those elements containing $p$. The converse fails — the discrete topology on an uncountable set is first-countable (each $\{p\}$ is a one-element basis at $p$) but not second-countable (any basis must contain every singleton).

Every metric space is first countable, with $\{B(p, 1/n) : n \in \mathbb{N}\}$ as the countable neighborhood basis at $p$: any neighborhood of $p$ contains some $B(p, r)$, and $1/n < r$ for large $n$. This is why sequences were enough for metric spaces all along.

**Proposition 3.6.** *In a first-countable space, sequences suffice:*
1. *$p \in \overline{A}$ iff some sequence in $A$ converges to $p$.*
2. *$f$ is continuous iff $x_n \to p$ implies $f(x_n) \to f(p)$.*

*Proof of (1).* ($\Rightarrow$) Let $\{U_n\}$ be a countable neighborhood basis at $p$, and WLOG assume it's nested: $U_1 \supseteq U_2 \supseteq \cdots$ (replace $U_n$ by $U_1 \cap \cdots \cap U_n$, open by axiom (2)). For each $n$, pick $x_n \in U_n \cap A$, nonempty because $p \in \overline{A}$. For any neighborhood $V$ of $p$, some $U_N \subseteq V$, so $x_n \in V$ for $n \geq N$. Hence $x_n \to p$. ($\Leftarrow$) If $x_n \in A$ and $x_n \to p$, every neighborhood of $p$ eventually contains $x_n$, hence meets $A$, so $p \in \overline{A}$.

*Proof of (2).* ($\Rightarrow$) Proposition 2.5. ($\Leftarrow$) Contrapositive. Suppose $f$ is not continuous at $p$: some neighborhood $V$ of $f(p)$ has $f^{-1}(V)$ not a neighborhood of $p$. Using the nested countable basis $\{U_n\}$ at $p$, pick $x_n \in U_n \setminus f^{-1}(V)$ (nonempty because $U_n \not\subseteq f^{-1}(V)$). Then $x_n \to p$ but $f(x_n) \notin V$, so $f(x_n) \not\to f(p)$. $\blacksquare$

The critical construction is the *nested* basis. It lets us extract a single witnessing sequence from countably many nested neighborhoods, the same move as the $\{B(p, 1/n)\}$ trick in a metric space. Without countability, there's no enumerated set of neighborhoods to march through, and the construction fails — exactly the way the cocountable example in §2.6 fails.

Second countability is a stronger condition and buys more. On $\mathbb{R}^n$ the countable basis of rational-centered rational-radius balls (§3.2) makes it second-countable. Second-countability will become essential in the manifold definition (Chapter 8), where it's the condition that excludes pathological "too-big" spaces like the long line.

### 3.4 The metric topology, bases, and beyond

Pull the last three subsections together. A metric $d$ specifies a topology through its open balls; the balls form a basis; the topology is the one generated. Two metrics produce the same topology precisely when each metric's balls can be nested inside the other's — which is §1.6's topological equivalence condition. Strong equivalence is a sufficient uniform version; the general criterion is that around each point, each metric's basis refines the other's.

What this framing reveals is that *basis* is the natural knob for specifying a topology. Different bases yield different topologies on the same underlying set: some come from metrics, others don't. The cofinite topology on $\mathbb{R}$ (§1.4) uses basis elements of the form $\mathbb{R} \setminus F$ for $F$ finite, and is not metrizable. Topologies coming from subbases in §4 (product and subspace) are also most naturally described at the basis level.

The axioms of a topological space, viewed against this backdrop, are *consistency rules* for what happens after you pick a basis. Everything that matters downstream — continuity, convergence, compactness — gets computed through the generated family of opens.

---

## 4. Building New Spaces

Once we have topological spaces, we want systematic ways to make more. The constructions in this chapter — subspaces, products, coproducts, quotients, adjunctions, group actions — each answer the same underlying question: *given spaces we already understand, how do we build a new space whose topology supports the continuity relationships we need?* Every construction is characterized by how continuous functions in or out of the new space behave, and in each case the topology on the new space is chosen to make the characterization work.

The pattern that organizes every section: state the continuity-preservation problem, ask what topology on the new space forces the desired equivalence, derive the topology from that constraint. The *characteristic property* stops being a consequence we prove after the fact and becomes the construction's reason for existing.

### 4.1 Subspaces — inheriting a topology

Given a topological space $X$ and a subset $S \subseteq X$, we want to make $S$ into a topological space in its own right. The natural constraint: the inclusion map $\iota: S \hookrightarrow X$ should be continuous, and we shouldn't impose any extra structure beyond what that requires. In other words, we want the *coarsest* topology on $S$ making $\iota$ continuous.

What does $\iota$ continuous demand? For every open $U \subseteq X$, the preimage $\iota^{-1}(U) = U \cap S$ must be open in $S$. So every intersection $U \cap S$ with $U \in \mathcal{T}_X$ must be open. Declare exactly these intersections to be open:
$$\mathcal{T}_S := \{U \cap S : U \in \mathcal{T}_X\}.$$
This is the *subspace topology*. The axioms are inherited mechanically from $\mathcal{T}_X$: $\emptyset = \emptyset \cap S$ and $S = X \cap S$; intersections and unions pass through the intersection-with-$S$ operation unchanged.

The coarseness is what gives the construction its characteristic property. For any topological space $Y$ and function $f: Y \to S$:
$$f \text{ is continuous} \iff \iota \circ f: Y \to X \text{ is continuous}.$$
The forward direction is composition of continuous maps. For the reverse, suppose $\iota \circ f$ is continuous and let $V \subseteq S$ be open. By the definition of $\mathcal{T}_S$, there's $U \subseteq X$ open with $V = U \cap S$. Then $f^{-1}(V) = f^{-1}(U \cap S) = (\iota \circ f)^{-1}(U)$, which is open in $Y$ by the hypothesis.

This property is the subspace topology's job description: it reduces continuity-into-$S$ to continuity-into-$X$, so we can verify continuity in whichever environment is easier. Importantly, openness in $S$ is a subspace fact, not an $X$-fact: a set $V \subseteq S$ can be open in $S$ without being open in $X$. For instance $[0, 1/2) \subseteq [0, 1]$ is open in the subspace topology of $[0, 1] \subseteq \mathbb{R}$ (it's $(-1, 1/2) \cap [0, 1]$) but not open in $\mathbb{R}$.

A related notion packages this cleanly. A continuous injective map $f: X \to Y$ is a *topological embedding* if it is a homeomorphism onto its image $f(X)$, equipped with the subspace topology from $Y$. Embeddings are the right notion of "realizing $X$ inside $Y$ as a subspace" — they guarantee that the topology $f$ induces on $f(X)$ agrees with the one $f(X)$ inherits from $Y$. Continuity plus injectivity is not enough: the circle-unrolling map $[0, 2\pi) \to S^1$ from §2.5 is continuous and injective but fails to be an embedding, because the image topology and subspace topology disagree.

### 4.2 Products — preserving component-wise continuity

For Euclidean space, we know what continuity of $f: Y \to \mathbb{R}^n$ means in components: $f = (f_1, \ldots, f_n)$ is continuous iff each $f_i$ is. Read as a definition rather than a theorem, this statement has no distances in it, only projections. If we want the same characterization to hold for any product $X_1 \times \cdots \times X_n$ of topological spaces, we need a topology on the product engineered to make continuity factor through the projections $\pi_i: X_1 \times \cdots \times X_n \to X_i$.

The minimal requirement: every $\pi_i$ must be continuous. That forces the preimages $\pi_i^{-1}(U_i) = X_1 \times \cdots \times U_i \times \cdots \times X_n$ — "slabs" for open $U_i \subseteq X_i$ — to be open in the product. Finite intersections of slabs produce *rectangles* $U_1 \times \cdots \times U_n$, which must also be open. Declare the rectangles a basis and take the generated topology: this is the coarsest topology making every projection continuous, and it is the *product topology*.

The rectangles form a basis with no further work. They cover the product (take each $U_i = X_i$), and intersections of rectangles are rectangles (component-wise). So the generated topology is exactly the arbitrary unions of rectangles.

The payoff is the characterization that motivated the construction: $f: Y \to X_1 \times \cdots \times X_n$ is continuous iff each $\pi_i \circ f$ is continuous. One direction is composition of continuous maps. For the other, suppose each $\pi_i \circ f$ is continuous and take a basic rectangle $U_1 \times \cdots \times U_n$ in the product. Write it as the finite intersection of slabs $\bigcap_i \pi_i^{-1}(U_i)$; then
$$f^{-1}\left(\bigcap_i \pi_i^{-1}(U_i)\right) = \bigcap_i f^{-1}(\pi_i^{-1}(U_i)) = \bigcap_i (\pi_i \circ f)^{-1}(U_i),$$
a finite intersection of opens, hence open. Since every open in the product is a union of basic rectangles, $f^{-1}$ of every open is open.

Specializing to $\mathbb{R}^n = \mathbb{R} \times \cdots \times \mathbb{R}$ recovers the component-continuity fact and also shows that the product topology on $\mathbb{R}^n$ coincides with the metric topology: every Euclidean ball contains a rectangle around any interior point, and every rectangle contains a ball.

One subtlety surfaces for infinite index sets. For a family $\{X_\alpha\}_{\alpha \in A}$ with $A$ infinite, taking "rectangles $\prod_\alpha U_\alpha$ with every $U_\alpha$ open" as the basis yields the *box topology* — but this turns out to be too fine: the characteristic property fails for infinite products. The correct choice requires $U_\alpha = X_\alpha$ for all but finitely many $\alpha$, giving back "each projection is continuous" as the sole defining constraint. The resulting (coarser) product topology is the right one; the box topology is an alternative that behaves worse.

### 4.3 Disjoint unions — assembling from pieces

The subspace and product constructions build new spaces *from inside* an existing one or *across* a collection. The disjoint union goes the other way: take a family of spaces with no relationship, and treat them as a single space in which the pieces don't interact. The continuity-preservation question dualizes: instead of asking when a map *into* the new space is continuous, we ask when a map *out* of it is.

Given $\{X_\alpha\}_{\alpha \in A}$, form the set of tagged pairs
$$\coprod_\alpha X_\alpha := \{(\alpha, x) : \alpha \in A, \, x \in X_\alpha\},$$
and declare $U$ open iff $U \cap X_\alpha$ is open in $X_\alpha$ for every $\alpha$. This makes each inclusion $X_\alpha \hookrightarrow \coprod_\alpha X_\alpha$ continuous, and it's the finest topology with that property.

The characteristic property matches: a function $f: \coprod_\alpha X_\alpha \to Y$ is continuous iff its restriction to each $X_\alpha$ is continuous. Proof is immediate from the definition: $f^{-1}(V)$ is open iff $f^{-1}(V) \cap X_\alpha$ is open in $X_\alpha$ for every $\alpha$, which is the same as continuity of each $f|_{X_\alpha}$.

Disjoint unions are the formal bookkeeping for "consider this collection of spaces as one." They don't produce interesting spaces on their own — the resulting space is never connected unless there's only one piece — but they are the natural input to gluing constructions (§4.5), where we start from a disjoint union and then identify points across the pieces.

### 4.4 Quotients — collapsing an equivalence

Quotients are the main source of interesting topological spaces. Circles, tori, projective spaces, and almost every non-trivial manifold in Chapter 8 arise as quotients of simpler ambient spaces. The construction: start with a topological space $X$ and an equivalence relation $\sim$, and glue each equivalence class to a single point. The quotient set $X/{\sim}$ is the collection of classes; the *quotient map* $q: X \to X/{\sim}$ sends each point to its class.

The continuity-preservation question, again dualized. We want the quotient space to be characterized by: *a function $f: X/{\sim} \to Y$ is continuous iff $f \circ q: X \to Y$ is continuous.* That is, maps out of the quotient are exactly the maps on $X$ that respect the equivalence.

What topology on $X/{\sim}$ forces this? $f$ continuous means $f^{-1}(V)$ is open for open $V$; this pulls back to $(f \circ q)^{-1}(V) = q^{-1}(f^{-1}(V))$ open in $X$. So "open in $X/{\sim}$" must agree with "preimage under $q$ is open in $X$." Define
$$\mathcal{T}_{X/{\sim}} := \{U \subseteq X/{\sim} : q^{-1}(U) \text{ is open in } X\}.$$
A class is open iff the union of all its constituent points is open in $X$. This is a topology because $q^{-1}$ commutes with unions and intersections, so the axioms pass through.

The characterization is now immediate by the construction. And it has a cleaner practical rephrasing: *any continuous $\tilde f: X \to Y$ satisfying $x \sim x' \implies \tilde f(x) = \tilde f(x')$ descends to a unique continuous map $X/{\sim} \to Y$.* To give a continuous function out of a quotient, you give a continuous function on the original that respects the equivalence. This is the tool that makes quotients useful in practice.

**Example: the circle from the interval.** Let $X = [0, 1]$ and identify $0 \sim 1$. Define $f: [0, 1] \to S^1$ by $f(t) = (\cos 2\pi t, \sin 2\pi t)$. This is continuous and respects the equivalence (it sends both $0$ and $1$ to $(1, 0)$), so it descends to a continuous bijection $\tilde f: [0, 1]/{\sim} \to S^1$. A later theorem (the closed map lemma, §6.6) promotes any continuous bijection from a compact space to a Hausdorff space into a homeomorphism; here $[0, 1]/{\sim}$ is compact (continuous image of the compact $[0, 1]$) and $S^1$ is Hausdorff, so $\tilde f$ is a homeomorphism. The interval modulo its endpoints is the circle — a fact the quotient construction makes precise.

**Exercise.** Straight from the definition of $\mathcal{T}_{X/\sim}$, verify the characteristic property: a map $f: X/{\sim} \to Y$ is continuous iff $f \circ q$ is continuous. (This is the whole content of the section in one line — once you see that $f^{-1}(V)$ open *means* $q^{-1}(f^{-1}(V))$ open by definition, there is nothing left to prove.)

**Example: projective spaces.** Identifying each nonzero $x \in \mathbb{R}^{n+1}$ with all its nonzero scalar multiples $\lambda x$ produces $\mathbb{RP}^n$, whose points are lines through the origin. Equivalently, $\mathbb{RP}^n = S^n/{\sim}$ with $x \sim -x$. Complex projective space $\mathbb{CP}^n$ is the analogous construction on $\mathbb{C}^{n+1} \setminus \{0\}$.

More abstractly, a *quotient map* is any continuous surjection $q: X \to Y$ such that $Y$ has the topology induced by the "preimage is open" rule. Every quotient by an equivalence relation is a quotient map; the abstract notion is useful because surjections that aren't quotient maps can fail to pass continuity through, while quotient maps (by definition) do.

### 4.5 Adjunctions — gluing along maps

Adjunctions combine the two previous constructions. Start with a disjoint union, then use a quotient to glue pieces together. The gluing is controlled by a map between subsets.

Concretely: let $X$ and $Y$ be topological spaces, let $A \subseteq Y$ be a subspace, and let $h: A \to X$ be continuous. The *adjunction space* $X \cup_h Y$ is the quotient of $X \sqcup Y$ by the equivalence relation that identifies each $a \in A$ with $h(a) \in X$. Start with the two spaces side-by-side; for each point in the "attachment region" $A \subseteq Y$, glue it to its image under $h$.

**Example: attaching a cell.** Take $X$ any topological space, $Y = D^n$ the closed unit ball in $\mathbb{R}^n$, $A = S^{n-1} = \partial D^n$ its boundary, and $h: S^{n-1} \to X$ any continuous map. The adjunction $X \cup_h D^n$ glues the boundary of an $n$-cell into $X$ along $h$. Building up from a point by iteratively attaching cells of increasing dimension produces a *CW complex* — the principal way geometric topology constructs examples. For instance, $S^n$ is a point with an $n$-cell attached via the constant map on $S^{n-1}$.

**Example: wedge sum.** A lighter case: pick base points $x_0 \in X$, $y_0 \in Y$, take $A = \{y_0\}$ and $h$ the constant map sending $y_0$ to $x_0$. The adjunction identifies these two points, yielding the *wedge sum* $X \vee Y$. For pointed spaces, $X \vee Y$ is the coproduct in the category of pointed topological spaces. The space $S^1 \vee S^1$ — a figure-eight — has a fundamental group that is free on two generators, a foundational fact of algebraic topology.

Adjunction spaces sit at the intersection of combinatorics (the attaching data) and topology (the resulting space). They are the mechanism by which simple pieces assemble into the geometrically rich examples that populate the subject.

### 4.6 Topological groups — when the symmetry is continuous

Unlike the five constructions above, this one isn't fixed by a universal property — it's a compatibility condition between two structures a space already carries, included here because group actions are the main source of the manifolds in Chapter 8.

$\mathbb{R}$ under addition has both algebraic structure (a group operation) and topological structure (the standard topology). Addition $\mathbb{R} \times \mathbb{R} \to \mathbb{R}$ is a continuous map when the domain carries the product topology, and inversion $x \mapsto -x$ is continuous. That coincidence is the template.

A *topological group* is a group $G$ equipped with a topology such that multiplication $G \times G \to G$ and inversion $G \to G$ are continuous (using the product topology on $G \times G$). The definition doesn't privilege either structure — it says the two structures must be compatible.

Examples are everywhere. $(\mathbb{R}, +)$ and $(\mathbb{R}_{>0}, \times)$ are topological groups. $GL_n(\mathbb{R})$ — invertible real $n \times n$ matrices under multiplication — is a topological group, topologized as an open subset of $\mathbb{R}^{n^2}$. Its subgroups $O(n)$, $SO(n)$, $U(n)$ are the classical matrix groups. And $S^1 = \{z \in \mathbb{C} : |z| = 1\}$ is a topological group under complex multiplication, naturally the circle with its standard topology.

A *continuous action* of a topological group $G$ on a space $X$ is a continuous map $G \times X \to X$ satisfying the usual action axioms. The *orbit space* $X/G$ is the quotient of $X$ by the equivalence relation $x \sim g \cdot x$. This is a major source of interesting quotients: whenever a group acts nicely on a space, you can take the quotient to produce a new space encoding the "quotient by symmetry."

**Example.** $\mathbb{Z}$ acts on $\mathbb{R}$ by translation: $n \cdot x = x + n$. The orbit space $\mathbb{R}/\mathbb{Z}$ is homeomorphic to $S^1$, since the quotient identifies $x$ and $x + n$ for all $n \in \mathbb{Z}$, collapsing $\mathbb{R}$ onto a circle. More generally $\mathbb{R}^n/\mathbb{Z}^n \cong T^n$, the $n$-torus.

**Example.** $\mathbb{Z}/2 = \{\pm 1\}$ acts on $S^n$ by $\pm 1 \cdot x = \pm x$ (the antipodal action). The orbit space is $\mathbb{RP}^n$ — consistent with the §4.4 description of projective space as $S^n/(x \sim -x)$.

Group actions formalize the intuition "take a big space and mod out by a symmetry to get a smaller one that preserves only symmetry-invariant information." They are the natural source of the manifolds we'll meet in Chapter 8.

---

## 5. Connectedness

Up to this point we've been building vocabulary and constructions. The rest of the course is about *properties* — topological features that distinguish well-behaved spaces from pathological ones, and that combine with the vocabulary to prove classical theorems. Connectedness is the first such property: the topological formalization of "one piece."

### 5.1 What "one piece" means without distance

The intuitive idea of connectedness is visual: can the space be split into two parts separated by a gap? In a metric space this could be made precise by requiring positive distance between the parts, but distance is what we gave up in the abstraction. The open-set version has to capture "separated" using only opens.

The right formulation is that the space cannot be written as a disjoint union of two non-empty open sets. If $X = U \sqcup V$ with $U, V$ open, nonempty, and disjoint, then each of $U$ and $V$ is the complement of the other, so each is simultaneously open and closed (*clopen*). Neither side is close to the other in the sense of §2.1: the closure of $U$ is contained in $U$ (since $V^c = U$ is closed and contains $U$). That's the precise statement of "two pieces, topologically separated."

$X$ is *connected* if no such decomposition exists — equivalently, if the only clopen subsets of $X$ are $\emptyset$ and $X$ itself. A subset $S \subseteq X$ is connected if it is connected as a subspace. The connectedness of $S$ is a statement about $S$'s subspace topology, not directly about how $S$ sits in $X$; but in practice we always use subspace-openness computed from $X$'s opens.

**Non-example.** $X = [0, 1] \cup [2, 3] \subseteq \mathbb{R}$ is not connected. Both $[0, 1]$ and $[2, 3]$ are open in the subspace topology (each equals $X$ intersected with an open interval in $\mathbb{R}$), they're disjoint, and they cover. The gap at $(1, 2)$ is visible to the subspace topology.

**Example.** Any space with the indiscrete topology is trivially connected — the only opens are $\emptyset$ and $X$, and the first is not a valid piece of any $U \sqcup V$ decomposition. This is a weak but consistent example: connectedness is a property the indiscrete topology has for want of any nontrivial open to use as a splitting witness.

### 5.2 Connected subsets of $\mathbb{R}$ are intervals

The simplest non-trivial connectedness theorem characterizes the connected subsets of the real line. The statement is intuitive: a subset of $\mathbb{R}$ is connected iff it is an *interval* — a subset with no "holes" — where interval includes singletons, open/closed/half-open intervals, rays, and all of $\mathbb{R}$. Both directions of the proof illuminate the geometry.

**Theorem 5.1.** *A subset $S \subseteq \mathbb{R}$ is connected iff it is an interval.*

*Proof.* ($\Rightarrow$) Suppose $S$ is connected and pick $a, b \in S$ with $a < b$. We show $[a, b] \subseteq S$. Suppose some $c \in (a, b)$ satisfies $c \notin S$. Then $U := S \cap (-\infty, c)$ and $V := S \cap (c, \infty)$ are both open in $S$, disjoint, nonempty ($a \in U$, $b \in V$), and cover $S$ (because $c \notin S$). That disconnects $S$, contradicting connectedness. So every $c$ between two points of $S$ is in $S$, which is exactly the interval condition.

($\Leftarrow$) Let $S$ be an interval and suppose for contradiction that $S = U \sqcup V$ with $U, V$ open in $S$, nonempty, disjoint. Pick $a \in U$, $b \in V$ with $a < b$ (relabel if needed). Set
$$c := \sup\{x \in U : x \leq b\}.$$
This supremum exists by the completeness of $\mathbb{R}$, and $a \leq c \leq b$, so $c \in S$ (intervals contain all real numbers between their elements). Either $c \in U$ or $c \in V$. If $c \in U$: since $U$ is open in $S$, some $[c, c+\varepsilon) \cap S \subseteq U$, and $c < b$ (because $b \in V$), so this contradicts $c$ being the supremum. If $c \in V$: some $(c-\varepsilon, c] \cap S \subseteq V$, so every element of $U$ below $b$ is $\leq c - \varepsilon$, again contradicting $c$ being the sup. $\blacksquare$

The forward direction is topological; the reverse is where the completeness of $\mathbb{R}$ enters essentially. That connectedness of intervals is a distinctly real-line fact — not shared by $\mathbb{Q}$ — is what makes the intermediate value theorem a theorem rather than a tautology.

**Non-example.** $\mathbb{Q}$ is not connected: $U = \mathbb{Q} \cap (-\infty, \sqrt{2})$ and $V = \mathbb{Q} \cap (\sqrt{2}, \infty)$ disconnect it. The "gap" at $\sqrt{2}$, invisible from within $\mathbb{Q}$, does what the sup argument couldn't — it provides an explicit separator and avoids any appeal to completeness.

### 5.3 Paths and path-connectedness

An alternative notion of "one piece" is that any two points can be joined by a continuous curve. A *path* from $a$ to $b$ in $X$ is a continuous map $\gamma: [0, 1] \to X$ with $\gamma(0) = a$, $\gamma(1) = b$. $X$ is *path-connected* if any two points are joined by a path.

Path-connectedness is in general stronger than connectedness, and the two coincide in practice for most familiar spaces but diverge on some exotic ones. The easy direction:

**Proposition 5.2.** *Path-connected implies connected.*

*Proof.* Suppose $X = U \sqcup V$ is a disconnection and pick $a \in U$, $b \in V$ joined by a path $\gamma$. Then $\gamma^{-1}(U) \sqcup \gamma^{-1}(V)$ disconnects $[0, 1]$ — open by continuity of $\gamma$, nonempty ($0 \in \gamma^{-1}(U)$, $1 \in \gamma^{-1}(V)$), disjoint, and covering. This contradicts Theorem 5.1. $\blacksquare$

For $\mathbb{R}^n$ these notions coincide trivially: any two points are joined by the straight line segment between them, so $\mathbb{R}^n$ is path-connected, hence connected. The same holds for any convex subset and for open subsets of $\mathbb{R}^n$ (these are locally path-connected, so the two notions match).

The classical counterexample where they diverge is worth seeing once.

**Topologist's sine curve.** Let
$$T := \{(x, \sin(1/x)) : x \in (0, 1]\} \cup \{(0, y) : y \in [-1, 1]\} \subseteq \mathbb{R}^2,$$
the graph of $\sin(1/x)$ plus the vertical segment at $x = 0$. $T$ is connected: the graph part is a continuous image of $(0, 1]$ and is connected; the vertical segment is in the closure of the graph (as $x \to 0^+$ the oscillations sweep out $[-1, 1]$ repeatedly); and the closure of a connected set is connected. But $T$ is not path-connected: a continuous path from a graph point to a segment point would have to traverse infinitely many oscillations in finite parameter time, which is impossible in a continuous map.

This example, modest as it is, keeps showing up as a test for topological claims that seem to require path-connectedness but might only need connectedness, or vice versa. In applied work (on open subsets of Euclidean space or on manifolds) the two notions collapse.

### 5.4 Preservation and the intermediate value theorem

Connectedness's most important structural property is that continuous maps respect it.

**Proposition 5.3.** *Continuous image of a connected space is connected.*

*Proof.* Let $f: X \to Y$ be continuous and surjective with $X$ connected, and suppose $Y = U \sqcup V$ disconnects $Y$. Then $f^{-1}(U) \sqcup f^{-1}(V)$ disconnects $X$: open by continuity, disjoint as preimages of disjoint sets, covering since $U \cup V = Y$, and nonempty because $f$ is surjective onto nonempty $U, V$. This contradicts $X$ connected. $\blacksquare$

Classical theorems now fall out for free.

**Theorem 5.4 (Intermediate value theorem).** *Let $f: [a, b] \to \mathbb{R}$ be continuous, and let $y$ lie between $f(a)$ and $f(b)$. Then $f(c) = y$ for some $c \in [a, b]$.*

*Proof.* $[a, b]$ is connected (Theorem 5.1). Its image under $f$ is connected in $\mathbb{R}$ (Proposition 5.3), hence an interval. An interval containing $f(a)$ and $f(b)$ contains every value between. $\blacksquare$

The IVT is now not a theorem about the real line, but a corollary of connectedness-preservation combined with the interval theorem. This is characteristic of the topological viewpoint: deep classical results become transparent once the right invariant is identified.

A bonus consequence: a continuous $f: [0, 1] \to [0, 1]$ has a fixed point. Define $g(x) = f(x) - x$; then $g(0) \geq 0$ and $g(1) \leq 0$, so IVT gives $g(c) = 0$, i.e., $f(c) = c$. (This is Brouwer's theorem in one dimension. The higher-dimensional analogue requires algebraic topology — a hint that connectedness alone isn't enough to detect what happens in $\mathbb{R}^n$ for $n \geq 2$.)

### 5.5 Components and local connectedness

Non-connected spaces break into maximal connected pieces. On $X$, define $x \sim y$ iff some connected subset contains both; this is an equivalence relation (reflexivity and symmetry are trivial; transitivity uses that unions of connected sets sharing a point are connected). The equivalence classes are the *connected components* of $X$ — each a maximal connected subset.

Components partition $X$, and each is closed, because the closure of a connected set is connected (any disconnection of $\overline{C}$ would restrict to a disconnection of $C$). Components need not be open, though: in $\mathbb{Q}$, the subspace topology has singletons as components (by the disconnection argument in §5.2), and singletons aren't open in $\mathbb{Q}$.

The condition that rules out this failure is local. $X$ is *locally connected* if every point has a neighborhood basis of connected open sets — informally, if "locally the space looks connected." In a locally connected space, components are open (each component, near any of its points, contains a small connected neighborhood, so it contains an open neighborhood of every point, hence is open). $\mathbb{R}^n$ is locally connected; $\mathbb{Q}$ is not.

Local and global connectedness are independent. The topologist's sine curve is connected but not locally connected: the vertical segment has no connected neighborhood basis, because any small ball around it contains separated arcs of the oscillating part. And conversely, a space can have lots of small connected neighborhoods without being globally connected — a disjoint union of two disks is locally connected but not connected. The two notions answer different questions: "does the space break into pieces?" versus "is the space locally like a nice piece?"

**Exercise.** Show that the connected components of $\mathbb{Q}$ (as a subspace of $\mathbb{R}$) are exactly the singletons. Conclude that $\mathbb{Q}$ is not homeomorphic to any interval — using only that "image of connected is connected" is a topological invariant, with no appeal to countability.

---

## 6. Compactness

The second structural property, and the more powerful one. Connectedness says "one piece"; compactness says "finite in the limit" — a kind of topological smallness that lets infinitary processes be replaced by finite ones. This chapter builds the definition from its combinatorial shape, proves the theorems that make compactness useful, and introduces the refinements needed for manifold theory.

### 6.1 The open cover definition — why this shape

Compactness has a definition that looks strange at first glance, and the strangeness is worth confronting. Closed and bounded subsets of $\mathbb{R}^n$ are the paradigm — every calculus student knows a continuous function on a closed bounded interval has a maximum. But "closed and bounded" uses the metric, and it's known to fail as a characterization in general metric spaces (the closed unit ball of $\ell^2$ is closed and bounded but doesn't have the properties we want). We need a topological condition that captures the same finiteness without requiring a metric.

The idea: whatever finiteness compact sets have, it should be visible in how they can be *covered*. An *open cover* of $X$ is a family $\{U_\alpha\}_{\alpha \in A}$ with $\bigcup_\alpha U_\alpha = X$. A *subcover* is a subcollection that still covers. And the compactness condition is:

$X$ is *compact* if every open cover of $X$ has a finite subcover.

Why this shape? Read it as: no matter how you try to spread $X$ out across an infinite collection of opens, finitely many already suffice. This is a direct topological analog of "bounded" — $X$ cannot be so large that finitely many opens miss it. It's also, less obviously, a topological analog of "closed": non-closed sets escape their own closures, and that escape is detectable by a cover that pinches toward the escape point. We'll see both aspects in §6.3.

For subsets: $K \subseteq X$ is compact if every cover of $K$ by opens in $X$ has a finite subcover, or equivalently if $K$ is compact as a subspace. The two definitions agree.

**Example.** Any finite space is compact — a cover can be reduced by picking one open containing each of the finitely many points.

**Example.** $\mathbb{R}$ is not compact. The cover $\{(-n, n) : n \in \mathbb{N}\}$ has no finite subcover: any finite subcollection has a largest $n$, covering only $(-n, n)$ and missing everything beyond.

**Example.** $(0, 1]$ is not compact. The cover $\{(1/n, 2) : n \in \mathbb{N}\}$ covers $(0, 1]$, but no finite subcollection reaches arbitrarily close to $0$.

These non-examples are instructive: the first escapes to infinity, the second escapes to a missing boundary point. Compactness rules out both routes. Closedness prevents escape to a missing boundary (the cover pinching toward $0$ works precisely because $0 \notin (0, 1]$); boundedness prevents escape to infinity. The open cover definition collapses both into a single statement.

### 6.2 Continuous image and the extreme value theorem

The reason compactness is worth the effort is that continuous maps preserve it, and this preservation lets us import compactness conclusions across continuous maps.

**Proposition 6.1.** *Continuous image of a compact space is compact.*

*Proof.* Let $f: X \to Y$ be continuous with $X$ compact, and let $\{V_\alpha\}$ be an open cover of $f(X)$. Then $\{f^{-1}(V_\alpha)\}$ is an open cover of $X$ (continuity + covering), so finitely many $f^{-1}(V_{\alpha_1}), \ldots, f^{-1}(V_{\alpha_n})$ suffice. Their images $V_{\alpha_1}, \ldots, V_{\alpha_n}$ cover $f(X)$. $\blacksquare$

This single proposition is responsible for most of compactness's practical leverage. Its most immediate consequence is the classical extreme value theorem.

**Theorem 6.2 (Extreme value theorem).** *A continuous real-valued function on a nonempty compact space achieves a maximum and minimum.*

*Proof.* Let $f: X \to \mathbb{R}$ be continuous with $X$ compact and nonempty. Then $f(X) \subseteq \mathbb{R}$ is compact by Proposition 6.1, and we'll show in §6.3 that compact subsets of $\mathbb{R}$ are closed and bounded. Being bounded, $f(X)$ has a supremum and infimum in $\mathbb{R}$; being closed, it contains them. $\blacksquare$

EVT is an enormous theorem whose proof is now two lines plus the Heine-Borel characterization of compact subsets of $\mathbb{R}$. The pattern of "apply the right topological invariant and the classical theorem collapses" is the same one we saw with IVT and connectedness.

### 6.3 Heine-Borel

In a general metric space, "compact" and "closed and bounded" are not equivalent. In Euclidean space, they are, and that equivalence — the Heine-Borel theorem — is the link between the topological definition and the calculus student's intuition.

One direction works in any metric space.

**Proposition 6.3.** *A compact subset of a metric space is closed and bounded.*

*Proof (closed).* Let $K$ be compact in $M$ and let $p \in M \setminus K$. For each $q \in K$, set $r_q := d(p, q)/2 > 0$, giving disjoint balls $B(p, r_q) \cap B(q, r_q) = \emptyset$. The family $\{B(q, r_q) : q \in K\}$ covers $K$; by compactness, finitely many suffice: $B(q_1, r_{q_1}), \ldots, B(q_n, r_{q_n})$. Set $r := \min\{r_{q_1}, \ldots, r_{q_n}\} > 0$. Then $B(p, r)$ avoids $\bigcup_i B(q_i, r_{q_i}) \supseteq K$, so $B(p, r) \subseteq M \setminus K$ and $p$ has a neighborhood in the complement. Hence $M \setminus K$ is open.

*Proof (bounded).* Fix any $p \in M$. The cover $\{B(p, n) : n \in \mathbb{N}\}$ of $M$ restricts to a cover of $K$; a finite subcover has a largest $n$, and this $n$ bounds the $d$-distance from $p$ of every point of $K$. $\blacksquare$

The reverse direction is what fails in general but holds in $\mathbb{R}^n$. The classical proof has two ingredients: closed boxes are compact (a bisection argument using the nested interval property), and closed subsets of compact sets are compact.

**Theorem 6.4 (Heine-Borel).** *A subset of $\mathbb{R}^n$ is compact iff it is closed and bounded.*

Forward: Proposition 6.3. Reverse: a bounded set sits inside some closed box $B = [a_1, b_1] \times \cdots \times [a_n, b_n]$; closed subsets of compact sets are compact (below); and closed boxes are compact. The bisection argument for compactness of $[a, b] \subseteq \mathbb{R}$: suppose $\{U_\alpha\}$ is an open cover of $[a, b]$ with no finite subcover. Bisect; at least one half also lacks a finite subcover — call it $B_1$. Bisect $B_1$; one half has no finite subcover — call it $B_2$. Continuing, $B_n$ has length $(b-a)/2^n$. By nested intervals there's $c \in \bigcap B_n$; $c$ lies in some $U_\alpha$; $U_\alpha$ contains an $\varepsilon$-ball around $c$; for $n$ large $B_n$ sits inside that ball; so $\{U_\alpha\}$ is a finite (single-set) subcover of $B_n$, contradiction. The argument iterates dimensionwise for $\mathbb{R}^n$.

**Warning.** Heine-Borel is a statement about $\mathbb{R}^n$. "Closed and bounded implies compact" fails in general. The standard counterexample is $\ell^2$: the closed unit ball is bounded and closed, but the sequence of standard basis vectors $e_1, e_2, \ldots$ satisfies $\|e_i - e_j\| = \sqrt{2}$ for $i \neq j$ and has no convergent subsequence, so the ball is not sequentially compact. In the infinite-dimensional setting, compact sets have to be "small" in a way that boundedness doesn't capture — total boundedness, defined via finite $\varepsilon$-covers, is the correct substitute.

### 6.4 Sequential compactness in metric spaces

A parallel finiteness condition uses sequences instead of open covers. $X$ is *sequentially compact* if every sequence in $X$ has a convergent subsequence. In $\mathbb{R}^n$ this is the familiar Bolzano-Weierstrass property.

In general topological spaces, compactness and sequential compactness are independent — neither implies the other — for essentially the same reasons sequences fail to characterize topological phenomena in general (§2.6). But in metric spaces, which are first-countable, the two conditions align.

**Theorem 6.5.** *In a metric space, compact and sequentially compact are equivalent.*

The proof is the content of several chapters in analysis textbooks, but the structure is worth sketching.

*Compact implies sequentially compact.* Let $(x_n)$ be a sequence in a compact metric space $M$. A point $p$ is a *subsequential limit* of $(x_n)$ iff every neighborhood of $p$ contains infinitely many $x_n$. If such a $p$ exists, choose $x_{n_k} \in B(p, 1/k)$ recursively to build a subsequence converging to $p$. If no such $p$ exists, every point of $M$ has a neighborhood containing only finitely many terms; finitely many of these neighborhoods cover $M$ by compactness; in total, only finitely many terms of $(x_n)$ can fit — a contradiction if $(x_n)$ is an infinite sequence.

*Sequentially compact implies compact.* This direction is harder and uses two lemmas. A space is *totally bounded* if for every $\varepsilon > 0$ finitely many $\varepsilon$-balls cover. Sequentially compact metric spaces are totally bounded: if they weren't, we could construct a sequence with no convergent subsequence by picking points at pairwise distance $> \varepsilon$. The *Lebesgue number lemma* says that for any open cover of a sequentially compact metric space, there exists $\delta > 0$ such that every ball of radius $\delta$ sits inside some cover element. Combining: a finite cover by $\delta$-balls refines to a finite subcover of the original.

A useful reformulation: in a metric space, compact ≡ complete + totally bounded. This expresses compactness as a combination of the topological "can't escape to missing boundary points" (completeness, §7.1) and a size bound stronger than boundedness. For $\mathbb{R}^n$, total boundedness reduces to boundedness (finite-dimensionality is doing the work), and closed subsets of $\mathbb{R}^n$ are complete — recovering Heine-Borel from the general statement.

### 6.5 Products

Compactness passes to products, and the technical heart of the proof is the *tube lemma*. If $X$ and $Y$ are compact, then $X \times Y$ (with the product topology from §4.2) is compact. The proof is the essential technical step for extending compactness across constructions.

**Theorem 6.6.** *If $X$ and $Y$ are compact, so is $X \times Y$.*

*Proof sketch.* Let $\{W_\alpha\}$ be an open cover of $X \times Y$. For each $(x, y)$, pick an $\alpha$ with $(x, y) \in W_\alpha$ and a basic rectangle $U \times V \subseteq W_\alpha$ around $(x, y)$. Fix $x$; the "slice" $\{x\} \times Y$ is homeomorphic to $Y$, hence compact, and is covered by finitely many rectangles $U_1 \times V_1, \ldots, U_k \times V_k$ each inside some $W_\alpha$. Set $U_x := U_1 \cap \cdots \cap U_k$, open and containing $x$. The "tube" $U_x \times Y$ is covered by finitely many $W_\alpha$, because $(z, y) \in U_x \times Y$ has $z \in$ some $U_i$, and $(z, y)$ sits in the corresponding rectangle. Now $\{U_x : x \in X\}$ covers $X$; finitely many $U_{x_1}, \ldots, U_{x_m}$ suffice by compactness of $X$. The union of the corresponding tubes $U_{x_1} \times Y, \ldots, U_{x_m} \times Y$ covers $X \times Y$ using finitely many $W_\alpha$ total. $\blacksquare$

The key step — "a compact tube can be covered by finitely many opens, uniformly in a neighborhood of $x$" — is the *tube lemma*, the core computation that drives the whole argument. Induction extends the statement to finite products of compact spaces. The infinite-product case (*Tychonoff's theorem*) is true but requires the axiom of choice and lives at a deeper level of set theory.

### 6.6 Compact + Hausdorff and the closed map lemma

A space that is both compact and Hausdorff behaves remarkably well. Several statements that fail in general become automatic.

First, compact subsets of Hausdorff spaces are closed. In a metric space this was proved via balls in §6.3; the general argument uses only Hausdorffness.

**Proposition 6.7.** *In a Hausdorff space $X$, compact subsets are closed.*

*Proof.* Let $K \subseteq X$ compact and $p \notin K$. For each $q \in K$, Hausdorff gives disjoint open $U_q \ni q$, $V_q \ni p$. The family $\{U_q\}$ covers $K$, so finitely many $U_{q_1}, \ldots, U_{q_n}$ suffice. The intersection $\bigcap_{i=1}^n V_{q_i}$ is an open neighborhood of $p$ (finite intersection of opens — the assembly pattern, finite-intersection half) disjoint from $\bigcup_i U_{q_i} \supseteq K$. Hence $p$ has an open neighborhood in $X \setminus K$, and $X \setminus K$ is open. $\blacksquare$

Second, closed subsets of compact spaces are compact: any open cover of a closed subset $K \subseteq X$, together with $X \setminus K$, covers $X$; a finite subcover restricts to a finite subcover of $K$. Combined with Proposition 6.7, this gives the closed-subset-of-compact-Hausdorff trade rule: closed subsets inherit compactness, and compact subsets are closed.

The payoff combines the two: continuous maps from compact to Hausdorff are *closed maps* (send closed sets to closed sets). This turns out to be the principal tool for promoting continuous bijections to homeomorphisms, which is why we've been promising it since Chapter 4.

**Theorem 6.9 (Closed map lemma).** *A continuous map $f: X \to Y$ from a compact space to a Hausdorff space is closed. If $f$ is bijective, it is a homeomorphism.*

*Proof.* Let $C \subseteq X$ be closed. Then $C$ is compact (closed subset of compact), so $f(C)$ is compact (Proposition 6.1), hence closed in the Hausdorff space $Y$ (Proposition 6.7). That's $f$ closed. For the bijective case: $f^{-1}: Y \to X$ is continuous iff $(f^{-1})^{-1}(C) = f(C)$ is closed for every closed $C \subseteq X$, which we just showed. $\blacksquare$

The closed map lemma is what makes quotient constructions like $[0, 1]/{\sim} \cong S^1$ (§4.4) work: a continuous bijection from the compact quotient to the Hausdorff target is automatically a homeomorphism, so we don't need to check that the inverse is continuous directly. This pattern recurs constantly — set up a quotient, find a continuous bijection to a candidate target space, apply the lemma.

**Exercise.** Both hypotheses of the closed map lemma are load-bearing. Find a continuous bijection that is *not* a homeomorphism when the domain is not compact (try $[0, 2\pi) \to S^1$, $t \mapsto (\cos t, \sin t)$), and explain which step of the proof fails.

### 6.7 Local compactness and paracompactness

The chapter's central results are now in hand; the remaining two sections shift to a faster register, naming the refinements we will need for manifolds in Chapter 8 rather than developing tools we lean on heavily here. Two refinements of compactness matter for manifold theory, where global compactness is often too strong but a local or partition-of-unity version is still available.

$X$ is *locally compact* if every point has a compact neighborhood — equivalently, an open set $U$ with $\overline{U}$ compact. $\mathbb{R}^n$ is locally compact (every point has a closed Euclidean ball around it, compact by Heine-Borel). Infinite-dimensional Banach spaces are not locally compact: the unit ball is not compact, and no compact neighborhood exists around any point. Local compactness is exactly the "compact at small scales" condition that makes many noncompact manifolds tractable.

Paracompactness is a more subtle condition that controls cover refinements. A cover $\{U_\alpha\}$ is *locally finite* if every point has a neighborhood meeting only finitely many $U_\alpha$. A *refinement* of $\{V_\beta\}$ is another cover $\{U_\alpha\}$ such that each $U_\alpha$ sits inside some $V_\beta$. $X$ is *paracompact* if every open cover has a locally finite open refinement.

Why care? Paracompactness is what supports *partitions of unity*, the tool that lets you stitch together local data into global objects — Riemannian metrics, differential forms, integrals. Without paracompactness, local constructions can fail to extend globally. The theorem we rely on without proof: every metrizable space is paracompact (Stone's theorem), and every second-countable Hausdorff locally compact space is paracompact. Manifolds as we define them in Chapter 8 — Hausdorff, second countable, locally Euclidean — are automatically paracompact and thus automatically support partitions of unity.

### 6.8 Proper maps

Continuous maps on noncompact spaces can still have a useful compactness property: pulling back compact sets. A continuous map $f: X \to Y$ is *proper* if $f^{-1}(K)$ is compact for every compact $K \subseteq Y$.

The intuition is "$f$ doesn't escape to infinity along a fixed target." For maps between locally compact Hausdorff spaces, proper maps are precisely the closed maps with compact fibers. And for real-valued functions on $\mathbb{R}^n$, proper means $|f(x)| \to \infty$ as $|x| \to \infty$ — the classical growth condition.

Proper maps behave well under composition, and proper embeddings are the right notion of "submanifold that doesn't run out to infinity inside the larger space." In analysis on noncompact spaces they are the setting where behavior at infinity is controlled and compactification arguments go through. In this course, they are the technical tool that would let us extend compactness-based arguments to manifolds that aren't themselves compact.

---

## 7. What Metrics Give That Topology Doesn't

Up to this point we've systematically removed the metric, showing that most of classical analysis only needed the topology. This chapter is about what we gave up. Completeness, uniform continuity, Cauchy-ness, contractions, uniform extension — all genuinely metric phenomena, all invisible to the topological lens. Two metrics that induce the same topology can disagree on which sequences are Cauchy, on whether the space is complete, on whether a function is uniformly continuous. The organizing question: *what do metrics see that the topology doesn't?* The chapter has two halves: §§7.1, 7.2, and 7.6 isolate the phenomena topology cannot detect, and §§7.3–7.5 show what the extra structure buys once you have it. This is the one chapter that points outward — toward analysis and functional analysis — rather than onward to manifolds.

### 7.1 Cauchy sequences and completeness

Convergence of a sequence $(x_n)$ to a limit $p$ can be stated using only neighborhoods: every neighborhood of $p$ eventually contains $x_n$. That made it topological. But there's a parallel notion that looks similar and isn't.

A sequence $(x_n)$ in a metric space is *Cauchy* if for every $\varepsilon > 0$ there exists $N$ with $d(x_n, x_m) < \varepsilon$ for all $n, m \geq N$. The condition compares *two moving points* $x_n$ and $x_m$, with no reference to any putative limit. This is the move that makes Cauchy-ness non-topological. To rephrase "$x_n \to p$" without a metric, we used neighborhoods of $p$; to rephrase "$(x_n)$ is Cauchy" without a metric, we'd need to compare two moving points without a reference point — and the topology doesn't give us a tool for that. Neighborhoods surround a point. There's no neighborhood relation between $x_n$ and $x_m$ in a topology.

A metric space is *complete* if every Cauchy sequence converges. In a complete space, every sequence whose terms get pairwise close actually has a limit — the sequence doesn't "try to converge to a point that isn't there." Completeness is the guarantee that lets Cauchy sequences stand in for convergent ones.

$\mathbb{R}$ is complete (via the supremum axiom: a Cauchy sequence is bounded, has monotone subsequences by the subsequence-construction, and those have limits by the monotone convergence theorem, which the sequence inherits). $\mathbb{Q}$ is not: the decimal expansion of $\sqrt{2}$ is Cauchy in $\mathbb{Q}$ but has no rational limit. $(0, 1)$ with the standard metric is not complete: $1/n$ is Cauchy but doesn't converge in $(0, 1)$.

That last example is diagnostic. $\mathbb{R}$ and $(0, 1)$ are homeomorphic — scaled $\arctan$ is a homeomorphism — so they share every topological property. But $\mathbb{R}$ is complete under the standard metric and $(0, 1)$ is not. So completeness is not a topological property. Two metrics that induce the same topology can disagree on which Cauchy sequences there are and whether they converge. The asymmetry illustrated: $(0, 1)$ under its induced metric is "missing the endpoints" that its Cauchy sequences want, while $\mathbb{R}$ has room to receive every Cauchy limit.

**Exercise.** Show that a Cauchy sequence with a convergent subsequence converges (to the same limit). This is the small lemma behind "compact metric spaces are complete": once a subsequence lands somewhere, the Cauchy condition drags the whole tail along with it.

### 7.2 Uniform continuity

Continuity asks that for each $p$ and each $\varepsilon > 0$ there's a $\delta > 0$ making $f$ well-behaved near $p$ — but the $\delta$ is allowed to depend on $p$. *Uniform continuity* asks for a single $\delta$ working everywhere simultaneously.

$f: M_1 \to M_2$ is *uniformly continuous* if for every $\varepsilon > 0$ there exists $\delta > 0$ with $d_1(x, y) < \delta \implies d_2(f(x), f(y)) < \varepsilon$ for all $x, y$ simultaneously. The universal quantifier on the pair $(x, y)$ is what makes this a statement about the whole domain rather than a collection of local statements.

Like Cauchy-ness, uniform continuity compares pairs of moving points rather than points to neighborhoods. It is not a topological property. And like completeness, it is sensitive to replacement of the metric by a topologically equivalent but uniformly different one: $\arctan: \mathbb{R} \to (-\pi/2, \pi/2)$ is a homeomorphism, but uniform continuity is destroyed when we transport the image metric back to $\mathbb{R}$.

**Example.** $f(x) = x^2$ on $\mathbb{R}$ is continuous but not uniformly continuous. For any candidate $\delta$, the difference $|f(x + \delta) - f(x)| = |2\delta x + \delta^2|$ grows without bound as $x \to \infty$.

**Example.** $f(x) = 1/x$ on $(0, 1]$ is continuous but not uniformly continuous, by a similar escape at $x \to 0^+$.

Uniform continuity does, however, become automatic on compact domains.

**Proposition 7.2.** *A continuous function on a compact metric space is uniformly continuous.*

*Proof sketch.* Given $\varepsilon > 0$, continuity gives each $x$ a radius $\delta_x > 0$ such that $f$ maps $B(x, \delta_x)$ into a ball of radius $\varepsilon/2$ around $f(x)$. The balls $B(x, \delta_x/2)$ cover; compactness gives finitely many $x_1, \ldots, x_n$ whose half-balls cover $M_1$. Set $\delta := \min_i \delta_{x_i}/2$. Given any $x, y$ with $d(x, y) < \delta$, $x$ lies in some $B(x_i, \delta_{x_i}/2)$, and $y$ is within $\delta \leq \delta_{x_i}/2$ of $x$, so $y \in B(x_i, \delta_{x_i})$; both $f(x), f(y)$ are within $\varepsilon/2$ of $f(x_i)$, hence within $\varepsilon$ of each other. $\blacksquare$

The proof is another instance of the "combine finitely many local witnesses into a global one" pattern, made possible by compactness.

### 7.3 Completion

A metric space that fails to be complete can always be enlarged to a complete one. The construction is fundamental: it's the same move that builds $\mathbb{R}$ from $\mathbb{Q}$ and $L^2$ from continuous functions.

**Theorem 7.3.** *Every metric space $(M, d)$ has a completion: a complete metric space $(\hat M, \hat d)$ with an isometric embedding $\iota: M \hookrightarrow \hat M$ whose image is dense. The completion is unique up to isometry.*

The construction makes the idea precise. Let $\hat M$ be the set of equivalence classes of Cauchy sequences in $M$, under the relation $(x_n) \sim (y_n) \iff d(x_n, y_n) \to 0$. Define
$$\hat d([x_n], [y_n]) := \lim_{n \to \infty} d(x_n, y_n),$$
a limit that exists because $(d(x_n, y_n))$ is a Cauchy sequence in the complete space $\mathbb{R}$. The embedding $\iota: M \to \hat M$ sends $x \mapsto [x, x, x, \ldots]$. Verification that $\hat M$ is complete and $\iota(M)$ is dense is a routine exercise in chasing Cauchy sequences through the definitions.

**Example.** The completion of $\mathbb{Q}$ under the standard metric is $\mathbb{R}$. Every real number is represented by the equivalence class of any Cauchy sequence of rationals converging to it — which is exactly how one rigorously constructs $\mathbb{R}$.

**Example.** The completion of $C([0, 1])$ under the $L^2$ norm is $L^2([0, 1])$, the space of square-integrable functions. This is the *defining move* of functional analysis: complete the nice function space (continuous functions) to get a Banach or Hilbert space where compactness and convergence arguments can be carried out. The price is that elements of the completion are no longer genuine functions — they are equivalence classes of Cauchy sequences of functions, which one then identifies with measurable classes.

### 7.4 The contraction mapping theorem

Completeness is the machinery that makes fixed-point iteration work. A *contraction* on $M$ is a self-map $f: M \to M$ with $d(f(x), f(y)) \leq k \cdot d(x, y)$ for some constant $k \in [0, 1)$. Contractions shrink distances by a definite factor. The fixed-point theorem says a contraction on a complete space has a unique fixed point, found by iteration.

**Theorem 7.4 (Banach fixed-point theorem).** *Let $(M, d)$ be a nonempty complete metric space and $f: M \to M$ a contraction with factor $k \in [0, 1)$. Then $f$ has a unique fixed point $p$. For any $x_0 \in M$ the iteration $x_{n+1} := f(x_n)$ converges to $p$, with error bound $d(x_n, p) \leq \tfrac{k^n}{1-k} d(x_1, x_0)$.*

*Proof.* Uniqueness: if $f(p) = p$ and $f(q) = q$, then $d(p, q) = d(f(p), f(q)) \leq k \cdot d(p, q)$, forcing $d(p, q) = 0$.

Existence: fix $x_0$ and iterate. The contraction property gives $d(x_{n+1}, x_n) \leq k^n d(x_1, x_0)$ by induction. For $m > n$, the triangle inequality and geometric series estimate
$$d(x_m, x_n) \leq \sum_{i=n}^{m-1} d(x_{i+1}, x_i) \leq \sum_{i=n}^{m-1} k^i d(x_1, x_0) \leq \frac{k^n}{1-k} d(x_1, x_0),$$
which goes to $0$ as $n \to \infty$. So $(x_n)$ is Cauchy. By completeness, $x_n \to p$ for some $p$. Contractions are automatically continuous (in fact Lipschitz), so $f(p) = \lim f(x_n) = \lim x_{n+1} = p$. The error bound is what we just estimated. $\blacksquare$

Completeness is doing the essential work. Without it, the Cauchy sequence $(x_n)$ would have no guaranteed limit in $M$. Contraction on an incomplete space can iterate without reaching a fixed point — for example, $f(x) = x/2$ on $(0, 1)$ is a contraction with no fixed point in $(0, 1)$.

The applications of this theorem are vast: Picard-Lindelöf for ODE existence, Newton's method convergence, Markov chain stationarity, the implicit function theorem, every optimization method whose contraction factor admits a bound. In each case the space is complete, the map is a contraction, and iteration provably converges.

### 7.5 The continuous linear extension theorem

A second theorem that uses completeness in a structural way: how to extend a bounded linear operator from a dense subspace to the whole space. The setting is normed-linear — vector spaces with a norm-compatible metric — but the content is the same as contractions. Completeness receives Cauchy sequences and turns them into limits.

**Theorem 7.5 (Continuous linear extension).** *Let $X$ be a normed space, $Y$ a Banach space (complete normed space), $S \subseteq X$ a dense subspace, and $T: S \to Y$ a bounded linear operator. Then $T$ extends uniquely to a bounded linear $\tilde T: X \to Y$ with $\|\tilde T\| = \|T\|$.*

*Sketch.* For $x \in X$, choose $s_n \in S$ with $s_n \to x$ (possible by density). The image sequence $(T s_n)$ is Cauchy in $Y$: $\|T s_n - T s_m\| \leq \|T\| \cdot \|s_n - s_m\|$, and $(s_n)$ is Cauchy because it's convergent. Completeness of $Y$ gives a limit, which we define to be $\tilde T x$. Verify that the limit doesn't depend on the choice of $(s_n)$, that $\tilde T$ is linear, and that $\|\tilde T\| = \|T\|$. All of these follow from the continuity and linearity of $T$ on $S$.

The pattern: define $T$ on a tractable dense subset, verify boundedness there, and let the theorem extend to the whole space. This is the route to the Lebesgue integral (define on step functions, extend), the Fourier transform on $L^2$ (define on Schwartz functions, extend), and much of Hilbert space theory. Each application is a Cauchy-sequence-plus-completeness argument wrapped in the right linear algebra.

### 7.6 Topological vs. uniform properties

Take stock. Topological properties of a metric space — what is preserved under homeomorphism — include: which sets are open, which are compact, which are connected, whether the space is Hausdorff. *Uniform properties* — preserved under uniformly continuous bijections with uniformly continuous inverses — include additionally: which sequences are Cauchy, whether the space is complete, whether a function is uniformly continuous, whether a set is totally bounded.

A structure strictly between topological spaces and metric spaces — enough to capture Cauchy-ness without committing to a specific distance — is called a *uniform space*. Metric spaces are a special case. We won't develop uniform spaces formally; the relevant point is that completeness, uniform continuity, and Cauchy-ness live at this intermediate level — more structure than topology, less than a specific metric.

Practically: when working with metric spaces, separate topological reasoning from uniform reasoning by noticing which properties each step uses. "Image of compact is compact" is topological. "Limit of a Cauchy sequence exists" is uniform. "Continuous on compact is uniformly continuous" is a bridge — a topological hypothesis forcing a uniform conclusion. Most "convergence of algorithm" arguments are uniform; most "image of connected is connected" arguments are topological. Knowing which applies is half of knowing what a theorem actually requires.

---

## 8. Manifolds

A topological manifold is a space that locally looks like $\mathbb{R}^n$ but globally can be something else — a sphere, a torus, a genus-$g$ surface, the configuration space of a robot arm, a Lie group. The definition is short, but every clause earns its place: Hausdorff excludes one class of pathology, second countability excludes another, locally Euclidean supplies the fundamental shape. Everything in the course so far will appear in verifying that standard examples actually satisfy the conditions.

### 8.1 Locally Euclidean spaces

Start with the shape condition, ignoring separation and size. What does it mean for a space to look locally like $\mathbb{R}^n$? Every point should have a neighborhood that's topologically indistinguishable from an open piece of Euclidean space.

$M$ is *locally Euclidean of dimension $n$* if every point $p \in M$ has an open neighborhood $U$ homeomorphic to an open subset of $\mathbb{R}^n$. A homeomorphism $\varphi: U \to \varphi(U) \subseteq \mathbb{R}^n$ is a *coordinate chart*. The inverse $\varphi^{-1}$ is a parameterization of the patch $U$ by points of Euclidean space.

The sphere is the standard example. $S^n \subseteq \mathbb{R}^{n+1}$ is locally Euclidean of dimension $n$ via two charts: stereographic projection from the north pole takes $S^n \setminus \{\text{north}\}$ homeomorphically to $\mathbb{R}^n$, and stereographic projection from the south pole covers the other half. Two charts suffice to cover $S^n$, showing that a manifold's chart structure can be a small finite collection rather than requiring one chart per point.

**Exercise.** The locally Euclidean condition is the interesting part of "$S^n$ is a manifold," but the other two clauses still need checking. Verify that $S^n$, as a subspace of $\mathbb{R}^{n+1}$, is Hausdorff and second countable — and note that both are inherited from $\mathbb{R}^{n+1}$ for free, which is why subspaces of Euclidean space are the easy manifolds.

The torus is another clean case. $T^2 = S^1 \times S^1$ has neighborhoods that are products of arc-neighborhoods — each arc neighborhood is homeomorphic to an interval, so the product is homeomorphic to $\mathbb{R}^2$. More generally $T^n = (S^1)^n$ is locally Euclidean of dimension $n$.

A nontrivial issue: is the dimension $n$ well-defined? Could the same space be locally Euclidean of two different dimensions? The answer is no — *invariance of dimension* says $\mathbb{R}^m \not\cong \mathbb{R}^n$ for $m \neq n$ — but the proof requires algebraic topology (Brouwer's invariance of domain, or a local homology calculation). We take this as a fact, and treat the dimension of a locally Euclidean space as well-defined.

### 8.2 The manifold definition

Locally Euclidean by itself is not enough. Two pathological examples in §8.3 show concrete spaces that are locally Euclidean but misbehave in ways that block differential and integral calculus. The fix is to add two topological hypotheses that each rule out one pathology.

A *topological manifold of dimension $n$* (or $n$-*manifold*) is a topological space $M$ that is Hausdorff, second countable, and locally Euclidean of dimension $n$. The unadorned word "manifold" usually means topological manifold (smooth and other refinements come later).

**Examples.**
- $\mathbb{R}^n$ itself: one chart, the identity.
- $S^n$: two charts via stereographic projection.
- Any open subset of a manifold.
- The torus $T^n = (S^1)^n$: product of manifolds, dimension $n$.
- Real projective space $\mathbb{RP}^n$ and complex projective space $\mathbb{CP}^n$: quotients of $S^n$ and $\mathbb{C}^{n+1} \setminus \{0\}$ respectively.
- $GL_n(\mathbb{R})$: an open subset of $\mathbb{R}^{n^2}$, hence a manifold of dimension $n^2$. Its subgroups $O(n)$ and $SO(n)$ are submanifolds of dimension $n(n-1)/2$.

**Non-example.** The "figure eight" $\{(x, y) : y^2 = x^2(x^2 - 1)\} \cup \{(0, 0)\}$ in $\mathbb{R}^2$ is locally Euclidean everywhere *except* at the crossing point $(0, 0)$. Any small neighborhood of the crossing looks like two intersecting arcs — remove the crossing point and four components fall apart. No neighborhood of the crossing is homeomorphic to $\mathbb{R}^1$ (which has two "sides") or $\mathbb{R}^2$ (which has one "side"). So the figure eight fails the shape condition.

### 8.3 Why Hausdorff and second countability each matter

The two topological hypotheses in the definition aren't decorative — each rules out a specific pathological construction that the shape condition alone allows.

**The line with two origins.** Take two copies of $\mathbb{R}$ and glue them along $\mathbb{R} \setminus \{0\}$. The result has two distinct "origin" points $0_1$ and $0_2$, each with neighborhoods homeomorphic to $\mathbb{R}$ (any open interval through $0_i$ is a chart). So the space is locally Euclidean of dimension $1$. But $0_1$ and $0_2$ cannot be separated by disjoint open sets: any neighborhood of $0_1$ contains all of $(-\varepsilon, \varepsilon) \setminus \{0\}$ for small $\varepsilon$, which intersects every neighborhood of $0_2$. The space is not Hausdorff.

Hausdorffness is what forces distinct points of $M$ to be topologically distinguishable. Without it: limits of sequences aren't unique, compact subsets need not be closed, continuous images don't behave as expected. Ruling out the line-with-two-origins is one specific instance, but the failure propagates into everything the course has proved using Hausdorffness as a hypothesis.

**The long line.** Too elaborate to define precisely here, but the informal picture is: take uncountably many copies of $[0, 1)$ and glue them end-to-end in ordinal fashion, so the resulting space is locally Euclidean of dimension $1$, Hausdorff, and looks like a very long half-line. It fails to be second countable: it contains uncountably many disjoint open intervals that no countable basis could distinguish.

Second countability ensures that the manifold is "small enough" to support countable atlases, partitions of unity, integration theory, and Riemannian metrics. A non-second-countable manifold is too big for these global constructions to fit. Ruling out the long line is, again, the specific instance; the general content is that partitions of unity, which are essential for doing calculus globally, exist precisely when the space is paracompact, and second countability plus Hausdorffness plus local compactness (which comes from locally Euclidean) imply paracompactness via the theorem cited in §6.7.

The three conditions — Hausdorff, second countable, locally Euclidean — are genuinely independent. Each rules out a different kind of failure, and dropping any one enlarges the class to include spaces that most of the theory wasn't designed for.

### 8.4 Manifolds with boundary

Many spaces we care about — the closed disk, the closed interval, a surface-with-edge — locally look like Euclidean space only in the interior. At the boundary, they locally look like a half-space. The definition generalizes cleanly.

Write $\mathbb{H}^n := \{(x_1, \ldots, x_n) \in \mathbb{R}^n : x_n \geq 0\}$ for the *closed upper half-space*. A *topological manifold with boundary* of dimension $n$ is a Hausdorff second-countable space $M$ such that every point has a neighborhood homeomorphic to an open subset of $\mathbb{H}^n$.

Points of $M$ that map into $\{x_n > 0\}$ under some chart are *interior points* — they have a genuine $\mathbb{R}^n$-neighborhood, i.e., a chart into the interior $\{x_n > 0\}$ of $\mathbb{H}^n$. Points mapped onto the boundary $\{x_n = 0\}$ are *boundary points*, and the set $\partial M$ of boundary points is itself a manifold (without boundary) of dimension $n-1$. The interior $M \setminus \partial M$ is an $n$-manifold without boundary.

**Examples.**
- The closed interval $[0, 1]$: a 1-manifold with $\partial [0, 1] = \{0, 1\}$.
- The closed disk $D^n$: an $n$-manifold with $\partial D^n = S^{n-1}$.
- The Möbius band: a 2-manifold whose boundary is homeomorphic to $S^1$ (a single loop, despite the band having "one side").

The distinction between "manifold" and "manifold with boundary" is conventional: "manifold" alone means without boundary, and "manifold with boundary" is the broader class (every manifold is a manifold with empty boundary). The hypothesis in many theorems is "manifold with boundary," with the without-boundary case as a corollary.

### 8.5 Manifolds from constructions

The constructions of Chapter 4 preserve (or produce) manifolds under appropriate conditions, which is why the chapter could be postponed until we had them all.

*Products.* If $M$ and $N$ are manifolds of dimensions $m$ and $n$, then $M \times N$ is a manifold of dimension $m + n$. Charts on the product come from products of charts: if $\varphi_M: U_M \to \mathbb{R}^m$ and $\varphi_N: U_N \to \mathbb{R}^n$ are charts, their product $\varphi_M \times \varphi_N: U_M \times U_N \to \mathbb{R}^m \times \mathbb{R}^n = \mathbb{R}^{m+n}$ is a chart. Hausdorffness and second countability are inherited from the factors.

*Open subsets.* An open subset of an $n$-manifold is an $n$-manifold — inherits everything.

*Quotients by free proper group actions.* If a discrete group $G$ acts on a manifold $M$ such that the action is *free* (no nonidentity element fixes any point) and *properly discontinuous* (the preimage of any compact set is compact), then the orbit space $M/G$ is a manifold of the same dimension. Local charts descend from charts on $M$ that avoid the action. Examples: $\mathbb{R}^n / \mathbb{Z}^n = T^n$ (the translation action); $S^n / (\pm 1) = \mathbb{RP}^n$ (the antipodal action).

*Connected sum.* Given two $n$-manifolds $M_1, M_2$, remove a small open ball from each and glue the resulting boundary spheres. The result $M_1 \# M_2$ is an $n$-manifold, a key operation in the classification of surfaces.

*Adjunctions along boundaries.* If $M_1, M_2$ are $n$-manifolds with boundary and $h: \partial M_1 \to \partial M_2$ is a homeomorphism, $M_1 \cup_h M_2$ is an $n$-manifold (without boundary).

These operations generate most of the manifolds met in practice. Beyond this point, a manifold can support additional structure — smooth structure (allowing calculus), Riemannian structure (allowing geometry), and all the machinery of differential geometry — but that's the next course. Topology gets us as far as the shape; smoothness and geometry take it from there.

---

## Appendix: Key Theorem Statements

A compact reference for the named theorems proved in the course. Definitions are not listed — they are earned through the prose and shouldn't be excerpted.

- *Preimage criterion (Theorem 1.4).* $f: M_1 \to M_2$ between metric spaces is continuous iff $f^{-1}(V)$ is open in $M_1$ for every open $V \subseteq M_2$.
- *Strongly equivalent metrics (Proposition 1.5).* Strongly equivalent metrics induce the same topology.
- *Closure via neighborhoods (§2.1).* $p \in \overline{A}$ iff every neighborhood of $p$ meets $A$.
- *First-countable spaces, sequences suffice (Proposition 3.6).* In a first-countable space, closure and continuity are characterized by sequences.
- *Connected subsets of $\mathbb{R}$ (Theorem 5.1).* $S \subseteq \mathbb{R}$ is connected iff $S$ is an interval.
- *Connectedness preservation (Proposition 5.3).* Continuous image of a connected space is connected.
- *Intermediate value theorem (Theorem 5.4).* Continuous $f: [a, b] \to \mathbb{R}$ attains every value between $f(a)$ and $f(b)$.
- *Compactness preservation (Proposition 6.1).* Continuous image of a compact space is compact.
- *Extreme value theorem (Theorem 6.2).* A continuous real-valued function on a nonempty compact space attains its maximum and minimum.
- *Heine-Borel (Theorem 6.4).* $K \subseteq \mathbb{R}^n$ is compact iff $K$ is closed and bounded.
- *Sequential vs. cover compactness (Theorem 6.5).* In metric spaces, compact and sequentially compact are equivalent.
- *Tube lemma / finite products (Theorem 6.6).* Finite products of compact spaces are compact.
- *Closed subsets of compact are compact (§6.6).* Closed subsets of a compact space are compact.
- *Compact subsets of Hausdorff are closed (Proposition 6.7).* Compact subsets of a Hausdorff space are closed.
- *Closed map lemma (Theorem 6.9).* A continuous map from a compact space to a Hausdorff space is closed; bijective versions are homeomorphisms.
- *Compact implies uniform continuity (Proposition 7.2).* A continuous function on a compact metric space is uniformly continuous.
- *Metric completion (Theorem 7.3).* Every metric space has a completion, unique up to isometry.
- *Banach fixed-point (Theorem 7.4).* A contraction on a complete nonempty metric space has a unique fixed point, found by iteration, with geometric error bound.
- *Continuous linear extension (Theorem 7.5).* A bounded linear operator from a dense subspace of a normed space into a Banach space extends uniquely, preserving norm.
- *Invariance of dimension (§8.1, stated without proof).* $\mathbb{R}^m \not\cong \mathbb{R}^n$ for $m \neq n$.
