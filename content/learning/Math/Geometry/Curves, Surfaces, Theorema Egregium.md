# Curves, Surfaces, Theorema Egregium

A two-hour introduction to classical differential geometry, built from first principles and aimed at a mathematician with strong analysis but no prior geometry. The arc runs from the simplest possible geometric object (a curve) to one of the most surprising theorems in 19th-century mathematics (Gauss's Theorema Egregium). The point of the destination is not just the theorem itself but the conceptual rupture it forces: *curvature is a property of a space, not of how that space sits inside another one.* That rupture is the seed of Riemannian geometry, general relativity, and every modern use of "manifold."

**Notation note.** Derivatives of curves and moving frames are written with dots: $\dot\alpha$ means $d\alpha/dt$ (or $d\alpha/ds$ when the curve is parameterized by arc length), $\ddot\alpha$ means the second derivative, and similarly for $\dot T$, $\dot N$, $\dot B$, $\dot\theta$. Partial derivatives of surfaces are written with subscripts: $\mathbf{x}_u = \partial \mathbf{x}/\partial u$, $\mathbf{x}_{uv} = \partial^2 \mathbf{x}/\partial u \partial v$, etc.

---

## Table of Contents

1. **Plane Curves**
   1.1 What is a curve?
   1.2 Arc-length parameterization
   1.3 Curvature

2. **Space Curves**
   2.1 The Frenet frame
   2.2 Torsion and the Frenet–Serret formulas
   2.3 The fundamental theorem of curves
   2.4 *Exercise 1*

3. **Surfaces: Intrinsic vs. Extrinsic**
   3.1 Parameterized surfaces and tangent planes
   3.2 The first fundamental form
   3.3 The Gauss map and the second fundamental form
   3.4 Principal, mean, and Gaussian curvature
   3.5 *Exercise 2*

4. **Theorema Egregium**
   4.1 The shock
   4.2 Why no flat map of the Earth exists
   4.3 The birth of intrinsic geometry
   4.4 *Exercise 3*

5. **Questions to Turn Over**

---

## 1. Plane Curves

We begin with the simplest geometric object whose shape changes from point to point: a curve in the plane. Everything in the course — frames, curvature, fundamental forms, Gauss's theorem — is an elaboration on ideas that first appear here in their cleanest form.

### 1.1 What is a curve?

A **parameterized curve** in $\mathbb{R}^n$ is a smooth map $\alpha: I \to \mathbb{R}^n$, where $I \subset \mathbb{R}$ is an open interval. "Smooth" means $C^\infty$ — infinitely differentiable. Think of $t \in I$ as time; $\alpha(t)$ is the position at time $t$.

The **velocity vector** at $t$ is $\dot\alpha(t) \in \mathbb{R}^n$. We call $\alpha$ **regular** if $\dot\alpha(t) \neq 0$ for all $t$. Regularity is the condition that the curve has a well-defined direction at every point. A curve that stops and reverses (like $\alpha(t) = (t^2, 0)$ at $t=0$) is not regular, and at the stopping point there's no sensible tangent direction.

One subtle point: the same geometric object — the same set of points traced out in the same order — can be parameterized in infinitely many ways. $\alpha(t) = (\cos t, \sin t)$ and $\beta(t) = (\cos 2t, \sin 2t)$ both trace the unit circle, but at different speeds. Geometry shouldn't care about the speed; it should only care about the *shape*. So whenever we want to talk about properties of the curve itself, we'd like a canonical parameterization — one that strips the speed away. That's the next section.

### 1.2 Arc-length parameterization

Given a regular curve $\alpha: I \to \mathbb{R}^n$, pick $t_0 \in I$ and define

$$s(t) = \int_{t_0}^t |\dot\alpha(u)| \, du.$$

This $s(t)$ is the **arc length** from the base point $t_0$ to $t$ — the actual distance you've traveled along the curve. Because $\alpha$ is regular, $\dot s(t) = |\dot\alpha(t)| > 0$, so $s$ is strictly increasing, hence invertible. We can reparameterize the curve by $s$: write $\tilde\alpha(s) = \alpha(t(s))$.

Now differentiate. By the chain rule,

$$\frac{d\tilde\alpha}{ds}(s) = \dot\alpha(t(s)) \cdot \frac{dt}{ds}(s) = \frac{\dot\alpha(t(s))}{|\dot\alpha(t(s))|}.$$

So $\left|\frac{d\tilde\alpha}{ds}\right| = 1$ for all $s$. A curve parameterized by arc length moves at unit speed.

From here on, when a curve is parameterized by arc length we'll drop the tilde and just write $\alpha(s)$, reserving $s$ for arc length. The unit tangent is $T(s) := \dot\alpha(s)$, and $|T(s)| = 1$ identically.

Two points worth pausing on. First, arc-length parameterization exists for any regular curve, but it's often inconvenient to compute — the integral for $s(t)$ is usually non-elementary. It's a theoretical tool: we prove things in arc-length parameterization to strip away irrelevant speed, then translate results back to arbitrary parameterizations when needed. Second, because $T \cdot T = 1$, differentiating gives $2 T \cdot \dot T = 0$, so $\dot T(s)$ is always perpendicular to $T(s)$. This orthogonality is the hinge on which everything turns.

### 1.3 Curvature

Now we can finally define the central object of the course. For an arc-length-parameterized plane curve $\alpha(s)$, the **curvature** is

$$\kappa(s) := |\dot T(s)| = |\ddot\alpha(s)|.$$

What does this measure? Because $T(s)$ is a unit vector in the plane, we can write $T(s) = (\cos\theta(s), \sin\theta(s))$ for some angle function $\theta(s)$. Then

$$\dot T(s) = \dot\theta(s) \cdot (-\sin\theta(s), \cos\theta(s)),$$

so $|\dot T(s)| = |\dot\theta(s)|$. Curvature is **the rate of change of the direction of the tangent, per unit length of curve**.

This geometric meaning is the only one you need to internalize. A straight line never turns, so $\kappa \equiv 0$. A circle of radius $R$ turns at a constant rate — you sweep out one full $2\pi$ radians over a circumference of $2\pi R$, so $\kappa \equiv 1/R$. Small circle, large curvature; large circle, small curvature. A line is a circle of infinite radius.

> *Tempting to think of curvature as how "bent" the curve looks, as judged by the eye. But the eye conflates two things: how fast the direction changes, and how fast you're moving along. Curvature is the former only — it's normalized by arc length precisely to factor out speed. This is why arc-length parameterization matters: it is the parameterization in which "how bent" and "how fast the tangent rotates" become the same thing.*

For **plane** curves specifically, we can upgrade $\kappa$ to a *signed* quantity by fixing an orientation. Let $N(s)$ be $T(s)$ rotated $90°$ counterclockwise. Then we can write $\dot T(s) = \kappa(s) N(s)$, where $\kappa$ is now a signed real number: positive when the curve turns left, negative when it turns right. The signed curvature is $\kappa = \dot\theta$ with no absolute values.

This is already enough geometry to do something useful — the signed curvature determines a plane curve up to a rigid motion of the plane. Give me a smooth function $\kappa: I \to \mathbb{R}$, and I can reconstruct a curve with that curvature, unique up to where you place and orient it. But to state this cleanly in higher dimensions we need more structure, which is what Chapter 2 builds.

---

## 2. Space Curves

In the plane there is essentially one direction to turn (left or right, captured by the sign of $\kappa$). In $\mathbb{R}^3$ there are two independent directions perpendicular to the tangent, so the curve has an extra degree of freedom: it can twist out of any plane. Capturing that twist requires a moving frame.

### 2.1 The Frenet frame

Let $\alpha: I \to \mathbb{R}^3$ be an arc-length-parameterized space curve. Assume $\kappa(s) = |\ddot\alpha(s)| \neq 0$ for all $s$ (so the curve is genuinely curving, nowhere straight). Define:

$$T(s) := \dot\alpha(s), \qquad N(s) := \frac{\dot T(s)}{\kappa(s)}, \qquad B(s) := T(s) \times N(s).$$

- $T$ is the **unit tangent**.
- $N$ is the **principal normal**. It is a unit vector (because $|\dot T| = \kappa$, so dividing by $\kappa$ normalizes it), and it is perpendicular to $T$ (because $\dot T$ is). $N$ points in the direction the curve is turning.
- $B$ is the **binormal**. It is a unit vector perpendicular to both $T$ and $N$, chosen so that $(T, N, B)$ forms a right-handed orthonormal frame.

At every point of the curve, $(T, N, B)$ is an orthonormal basis of $\mathbb{R}^3$ adapted to the curve's local geometry. The plane spanned by $T$ and $N$ is called the **osculating plane** — it's the plane the curve most nearly lies in, locally. $B$ is the normal to that plane.

### 2.2 Torsion and the Frenet–Serret formulas

We now have a frame that rides along the curve. How does it evolve? We already know $\dot T = \kappa N$. What about $\dot N$ and $\dot B$?

Start with $B$. Since $|B| = 1$ always, $\dot B \perp B$. Also $B = T \times N$, so $\dot B = \dot T \times N + T \times \dot N = \kappa N \times N + T \times \dot N = T \times \dot N$, meaning $\dot B \perp T$. So $\dot B$ is perpendicular to both $B$ and $T$, which forces $\dot B$ to be parallel to $N$. Define the **torsion** $\tau(s)$ by

$$\dot B(s) = -\tau(s) N(s).$$

The minus sign is a convention that makes the formulas below symmetric. Torsion is the rate at which the osculating plane rotates as you move along the curve — geometrically, how fast the curve lifts out of its current plane.

Finally, $N = B \times T$, so $\dot N = \dot B \times T + B \times \dot T = -\tau N \times T + \kappa B \times N = \tau B - \kappa T$. Collecting:

$$\boxed{\begin{aligned} \dot T &= \phantom{-}\kappa N \\ \dot N &= -\kappa T + \tau B \\ \dot B &= \phantom{-\kappa T \,\,} -\tau N \end{aligned}}$$

These are the **Frenet–Serret formulas**. They say that the rate of change of the Frenet frame, written in the frame itself, is given by the skew-symmetric matrix

$$\begin{pmatrix} 0 & \kappa & 0 \\ -\kappa & 0 & \tau \\ 0 & -\tau & 0 \end{pmatrix}.$$

Skew-symmetry is not an accident — it's forced by the fact that $(T, N, B)$ stays orthonormal, so the rate at which it changes must be an infinitesimal rotation.

### 2.3 The fundamental theorem of curves

Here is the payoff of all this setup. 

**Theorem (Fundamental theorem of space curves).** *Let $\kappa: I \to (0, \infty)$ and $\tau: I \to \mathbb{R}$ be smooth functions. Then there exists a smooth arc-length-parameterized curve $\alpha: I \to \mathbb{R}^3$ whose curvature and torsion are $\kappa$ and $\tau$. This curve is unique up to a rigid motion of $\mathbb{R}^3$ (i.e., a rotation and translation).*

Proof sketch: the Frenet–Serret formulas are a linear ODE system for the frame $(T, N, B)$ given $\kappa$ and $\tau$. By Picard–Lindelöf, given initial frame data at some point, there's a unique solution. Then $\alpha(s)$ is recovered by integrating $T$.

This is a striking result. A space curve is a function from $\mathbb{R}$ into $\mathbb{R}^3$ — three coordinates worth of information. Up to the six-dimensional group of rigid motions, though, the curve is fully specified by just two scalar functions: $\kappa(s)$ and $\tau(s)$. Those two numbers, recorded along the curve, carry the entire geometry.

This pattern — local scalar invariants determining global shape modulo symmetry — is the first instance of an idea we will now try to extend to surfaces. It will break in an interesting way, and the way it breaks is what makes differential geometry a subject rather than a collection of formulas.

### 2.4 Exercise 1

The **circular helix** is the curve $\alpha(t) = (a\cos t, a\sin t, bt)$ with $a > 0$ and $b \in \mathbb{R}$.

(a) Reparameterize by arc length.
(b) Compute $T(s)$, $N(s)$, $B(s)$, $\kappa(s)$, $\tau(s)$.
(c) Notice that $\kappa$ and $\tau$ are both *constant*. What does the fundamental theorem say about curves with constant positive curvature and constant torsion? What do you get in the degenerate cases $b = 0$ and $a = 0$?

---

## 3. Surfaces: Intrinsic vs. Extrinsic

We now step up one dimension. A curve has one internal degree of freedom (you can only move forward or backward along it); a surface has two. This extra dimension opens up a distinction that did not exist for curves — a distinction between geometry you can measure *within* the surface and geometry you can only see *from outside*.

### 3.1 Parameterized surfaces and tangent planes

A **parameterized surface** is a smooth map

$$\mathbf{x}: U \to \mathbb{R}^3, \qquad U \subset \mathbb{R}^2 \text{ open},$$

written $\mathbf{x}(u, v)$. We require **regularity**: $\mathbf{x}_u \times \mathbf{x}_v \neq 0$ everywhere, where $\mathbf{x}_u = \partial \mathbf{x}/\partial u$ and $\mathbf{x}_v = \partial \mathbf{x}/\partial v$. Regularity is the 2D analogue of the regularity condition on curves — it guarantees that $\mathbf{x}_u$ and $\mathbf{x}_v$ are linearly independent, so they span a genuine 2-dimensional plane at each point.

At a point $p = \mathbf{x}(u_0, v_0)$, the **tangent plane** $T_p S$ is the plane through $p$ spanned by $\mathbf{x}_u(u_0, v_0)$ and $\mathbf{x}_v(u_0, v_0)$. Tangent vectors at $p$ are exactly the velocity vectors at $p$ of curves lying in the surface.

The **unit normal** at $p$ is

$$\mathbf{n}(u,v) := \frac{\mathbf{x}_u \times \mathbf{x}_v}{|\mathbf{x}_u \times \mathbf{x}_v|}.$$

### 3.2 The first fundamental form

This is where the intrinsic/extrinsic distinction is born.

An inhabitant of the surface — say, a very small ant that cannot see up into $\mathbb{R}^3$ — can still measure things. They can measure lengths of paths, angles between intersecting paths, areas of regions. How? All such measurements reduce to computing $\langle v, w \rangle$ for tangent vectors $v, w$. And because the surface sits in $\mathbb{R}^3$ with its standard inner product, that product restricts to the tangent plane.

The **first fundamental form** at $p$ is just that restriction: the inner product $\mathrm{I}_p$ on $T_p S$ inherited from $\mathbb{R}^3$. In coordinates, if $v = a \mathbf{x}_u + b \mathbf{x}_v$ and $w = c \mathbf{x}_u + d \mathbf{x}_v$, then

$$\mathrm{I}_p(v, w) = \begin{pmatrix} a & b \end{pmatrix} \begin{pmatrix} E & F \\ F & G \end{pmatrix} \begin{pmatrix} c \\ d \end{pmatrix}$$

where

$$E = \mathbf{x}_u \cdot \mathbf{x}_u, \quad F = \mathbf{x}_u \cdot \mathbf{x}_v, \quad G = \mathbf{x}_v \cdot \mathbf{x}_v.$$

Often written compactly as $ds^2 = E \, du^2 + 2F \, du\, dv + G \, dv^2$.

Anything an inhabitant of the surface can measure — the length of a path $\gamma$, the angle at which two paths cross, the area enclosed by a loop — is a function of $E$, $F$, $G$ alone. For example, the length of a curve $\gamma(t) = \mathbf{x}(u(t), v(t))$ on the surface is

$$L(\gamma) = \int \sqrt{E \, \dot u^2 + 2F \, \dot u \dot v + G \, \dot v^2} \; dt.$$

Everything computable from $E, F, G$ and their derivatives is called **intrinsic**. A property is intrinsic if it is preserved by any map between surfaces that preserves the first fundamental form — what we call an **isometry**.

**Example.** The plane, parameterized as $\mathbf{x}(u,v) = (u, v, 0)$, has $E = G = 1$, $F = 0$.

**Example.** The cylinder of radius $R$, parameterized as $\mathbf{x}(u, v) = (R\cos u, R\sin u, v)$, has $\mathbf{x}_u = (-R\sin u, R\cos u, 0)$ and $\mathbf{x}_v = (0, 0, 1)$, so $E = R^2$, $F = 0$, $G = 1$. Rescaling $u \to Ru$ makes this look exactly like the plane. So the cylinder is **locally isometric** to the plane — you can roll a sheet of paper into a cylinder without distortion. Distances measured on the cylinder agree with distances measured on the flat sheet. Intrinsically, the cylinder *is* a flat piece of plane.

This example is strange. Every visual instinct says the cylinder is curved and the plane is flat. Hold onto that dissonance — it's the puzzle Theorema Egregium resolves.

### 3.3 The Gauss map and the second fundamental form

The first fundamental form captures intrinsic geometry — what the ant can see. To capture the extrinsic geometry — how the surface sits and bends in ambient $\mathbb{R}^3$ — we need the normal direction.

The **Gauss map** is

$$N: S \to S^2, \qquad p \mapsto \mathbf{n}(p).$$

It sends each point of the surface to its unit normal, viewed as a point on the unit sphere. Flat surfaces have constant Gauss map (the normal never changes). Highly curved surfaces have rapidly varying Gauss maps.

Because $N$ is a map from the surface to the sphere, its differential at $p$ is a linear map

$$dN_p: T_p S \to T_{N(p)} S^2.$$

Now $T_{N(p)} S^2$ consists of vectors perpendicular to $N(p)$ — which is exactly $T_p S$ itself (since the tangent plane to $S$ at $p$ is by definition perpendicular to $\mathbf{n}(p) = N(p)$). So $dN_p$ can be viewed as a linear map

$$dN_p: T_p S \to T_p S.$$

The **shape operator** (or Weingarten map) is $W_p := -dN_p$. The minus sign is a convention that makes curvature positive for outward-bulging surfaces like spheres.

The **second fundamental form** at $p$ is the symmetric bilinear form

$$\mathrm{II}_p(v, w) := \langle W_p(v), w \rangle = -\langle dN_p(v), w \rangle.$$

In coordinates, defining

$$e = \mathbf{x}_{uu} \cdot \mathbf{n}, \quad f = \mathbf{x}_{uv} \cdot \mathbf{n}, \quad g = \mathbf{x}_{vv} \cdot \mathbf{n},$$

the matrix of $\mathrm{II}$ in the basis $\{\mathbf{x}_u, \mathbf{x}_v\}$ is $\begin{pmatrix} e & f \\ f & g \end{pmatrix}$.

What does $\mathrm{II}$ measure? Geometrically: if you move along the surface in direction $v$, the second fundamental form $\mathrm{II}(v, v)$ tells you the component of acceleration in the normal direction — i.e., how fast the surface bends away from its tangent plane as you move in direction $v$. It is *extrinsic*: it involves $\mathbf{n}$, which is a vector in the ambient space, and can't be defined by the ant.

### 3.4 Principal, mean, and Gaussian curvature

The shape operator $W_p: T_p S \to T_p S$ is self-adjoint with respect to the first fundamental form (this is a small but important computation). So it has two real eigenvalues $\kappa_1, \kappa_2$ and orthogonal eigenvectors. These eigenvalues are the **principal curvatures** at $p$; the corresponding eigendirections are the **principal directions**.

Geometrically: at each point, among all directions you could walk away from $p$, there is one where the surface bends most steeply (principal curvature $\kappa_1$) and one where it bends least steeply ($\kappa_2$). Walking in other directions gives intermediate bending, following a clean formula in $\kappa_1, \kappa_2$ and angle (Euler's theorem, which we won't need).

From the principal curvatures we build two scalar invariants:

$$H := \frac{\kappa_1 + \kappa_2}{2} \quad \text{(mean curvature)},$$

$$K := \kappa_1 \kappa_2 \quad \text{(Gaussian curvature)}.$$

$H$ is half the trace of $W_p$; $K$ is the determinant of $W_p$. Both are defined extrinsically — we built them out of the Gauss map, which knows about $\mathbb{R}^3$.

**Examples.**
- Plane: $\mathbf{n}$ is constant, so $dN = 0$, hence $\kappa_1 = \kappa_2 = 0$, so $H = K = 0$.
- Sphere of radius $R$: $\mathbf{n}(p) = p/R$ (for a sphere centered at the origin), so $N$ is essentially the identity, scaled. One finds $\kappa_1 = \kappa_2 = 1/R$, hence $H = 1/R$ and $K = 1/R^2$. Note $K > 0$ — the sphere bends the same way in every direction.
- Saddle (like $z = x^2 - y^2$ at the origin): the surface bends upward in one direction and downward in the perpendicular direction, so $\kappa_1 > 0$ and $\kappa_2 < 0$, giving $K < 0$.
- Cylinder of radius $R$: bends with curvature $1/R$ around the cylinder, but is straight along its axis. So $\kappa_1 = 1/R$, $\kappa_2 = 0$, hence $H = 1/(2R)$ but $K = 0$.

That last example is the one to remember.

### 3.5 Exercise 2

Take the sphere of radius $R$, parameterized by $\mathbf{x}(\theta, \phi) = (R\sin\theta \cos\phi, R\sin\theta \sin\phi, R\cos\theta)$, with $\theta \in (0, \pi)$ and $\phi \in (0, 2\pi)$.

(a) Compute the first fundamental form — i.e., compute $E$, $F$, $G$.
(b) Use the first fundamental form to compute the length of a circle of constant latitude $\theta = \theta_0$ (so $\phi$ varies from $0$ to $2\pi$). Check it matches your geometric intuition for the circumference of that circle.
(c) The ant on the sphere notices that as they walk around circles of different latitudes, the circumference is not simply $2\pi$ times the distance from the pole. Without ever looking up out of the surface, can they tell from this fact alone that the sphere is not flat? What would the answer be on the plane?

---

## 4. Theorema Egregium

Everything in the course has been aimed at this one theorem. It was proved by Gauss in 1827, and his own name for it — *Theorema Egregium*, the "remarkable theorem" — betrays his surprise at his own result. You should try to feel the same surprise.

### 4.1 The shock

Recall what we have built:

- The **first fundamental form** $E, F, G$ is *intrinsic*. An ant on the surface can measure it.
- The **second fundamental form** $e, f, g$, and therefore the shape operator, the principal curvatures, the mean curvature $H$, and the Gaussian curvature $K = \kappa_1 \kappa_2$ are all *extrinsic*. Their definitions all invoke the unit normal $\mathbf{n}$, which the ant cannot see.

That is what the definitions say. Now the theorem:

**Theorema Egregium (Gauss, 1827).** *The Gaussian curvature $K$ is intrinsic. It can be computed from $E$, $F$, $G$ and their partial derivatives alone.*

The explicit formula for $K$ in terms of $E, F, G$ and their derivatives is ugly — a page-long combination known as the *Brioschi formula* — and we won't write it down. What matters is the qualitative claim: $K$ was *defined* using data (the Gauss map, the ambient normal) that the surface-dwelling ant has no access to. Yet the theorem says: that ant can, by surveying only lengths and angles on the surface, compute $K$ exactly.

The mean curvature $H$, by contrast, is genuinely extrinsic. Plane and cylinder have different $H$ (zero vs $1/(2R)$), but as we saw in §3.2 they have the same first fundamental form locally. So $H$ cannot be intrinsic. Only the *product* of the principal curvatures sneaks through the intrinsic filter; the individual curvatures and their sum do not.

Why is this a shock? Because $K$ was built from extrinsic data, and there was no reason to expect it to depend only on intrinsic data. The second fundamental form was defined to capture what the first fundamental form misses — and it does, mostly. But $\det(W)$ is secretly computable from $E, F, G$ alone. That is remarkable and not at all a priori obvious.

### 4.2 Why no flat map of the Earth exists

Here is an immediate consequence, and one you've lived with all your life without knowing it had a proof.

Suppose $f: S_1 \to S_2$ is a local isometry — a map that preserves the first fundamental form. Then by Theorema Egregium, $K_{S_1}(p) = K_{S_2}(f(p))$ for every $p$.

Apply this to the sphere of radius $R$ and the plane. The sphere has $K = 1/R^2 > 0$. The plane has $K = 0$. They don't agree. Therefore **no neighborhood of the sphere can be mapped isometrically to any neighborhood of the plane.** Period.

This is why every flat map of the Earth distorts something — distances, or areas, or angles, or some combination. Mercator, Peters, Robinson, every projection ever devised: they all lie, because there's no truth-preserving option. The sphere cannot be unrolled onto paper.

Meanwhile the *cylinder* has $K = 0$ everywhere, same as the plane. And indeed a cylinder *can* be unrolled onto paper — every sheet of rolled-up wrapping paper is a cylinder laid flat. Theorema Egregium is the exact reason one is possible and the other is not. The visual cue "the cylinder looks curved" is misleading; the cylinder is extrinsically curved (it bends in the ambient space) but intrinsically flat (distances along it agree with distances on a plane). The sphere is curved both ways.

### 4.3 The birth of intrinsic geometry

Now for the larger conceptual payoff. Gauss's theorem says $K$ is intrinsic. But $K$ was defined in a way that required the surface to sit inside $\mathbb{R}^3$. The theorem says: the *definition* needed $\mathbb{R}^3$, but the *quantity defined* did not.

So why not define $K$ intrinsically from the start, using only $E, F, G$? And if that works — if we can talk about curvature of a surface without ever embedding it in $\mathbb{R}^3$ — then why not go further? Why not imagine a "surface" that isn't given as a subset of any ambient space at all, just as a set equipped with a first fundamental form? A thing you can measure on but not look down on from above?

That is the idea of a **Riemannian manifold**. A set of points with a way to measure lengths and angles at each point (a *metric*), no ambient space required. Curvature is defined from the metric alone — the right generalization of Gaussian curvature, in dimensions greater than two, is the *Riemann curvature tensor*, and it is defined entirely in terms of the metric and its derivatives, in the spirit of the Brioschi formula.

Without Theorema Egregium, it would not be obvious that any of this makes sense. Why should a notion of curvature that relies on an embedding survive when you take the embedding away? Theorema Egregium is the proof of concept: here is a quantity that *looked* embedding-dependent but *wasn't*. Once you know that, you know the program is viable — intrinsic geometry exists.

Everything downstream in differential geometry is built on this move. Riemannian geometry, the theory of geodesics, parallel transport, connections, the curvature tensor, Einstein's field equations (spacetime as a curved 4-manifold with no ambient space), manifold optimization, statistical manifolds in information geometry. All of it starts from "you don't need the ambient space."

### 4.4 Exercise 3

Show directly that the cylinder has Gaussian curvature $K = 0$ everywhere.

(a) Compute $K$ *extrinsically*, using the Gauss map. Parameterize the cylinder as $\mathbf{x}(u, v) = (R\cos u, R\sin u, v)$, compute $\mathbf{n}$, compute $dN$, and find the eigenvalues.
(b) Observe (with no further computation) that Theorema Egregium *predicts* $K = 0$ given the first fundamental form $E = R^2, F = 0, G = 1$. Why? Compare to the plane.
(c) Now the conceptual question: the cylinder obviously *looks* curved. What, exactly, is the discrepancy between your visual impression of "curvature" and the quantity $K$? Which notion of curvature captures the visual one?

---

## 5. Questions to Turn Over

A few open-ended questions to chew on between sections, or after finishing:

1. **What is a straight line on a sphere?** The ant wants to walk in a straight line. Locally, "straight" should mean no turning — accelerating in the normal direction doesn't count against you, because the ant can't help moving along the surface. So straight-on-the-surface means: the acceleration vector has no tangential component. These curves are called **geodesics**. What are the geodesics on the sphere? On the cylinder? On the plane? Does the fundamental theorem of curves have an analogue for geodesics on surfaces?

2. **If $K$ is intrinsic, is $K$ topological?** Gaussian curvature is a pointwise function, but its *integral* over a closed surface turns out to be a topological invariant — the Gauss–Bonnet theorem says $\int_S K \, dA = 2\pi \chi(S)$ where $\chi$ is the Euler characteristic. A sphere has $\chi = 2$, a torus has $\chi = 0$. Reconcile: how can something intrinsic and pointwise, when integrated, become something that only depends on the number of handles?

3. **Curvature without an ambient space.** Imagine you're handed a set of points $M$ and, at each point, a rule for computing inner products of "tangent vectors" — but no embedding into any $\mathbb{R}^n$, and no picture. Can you still ask whether $M$ is curved? If yes, what does "curved" mean in this setting, and what would a proof look like? (This question is the doorway to Riemannian geometry — and, after a few more years of graduate coursework, to general relativity, where $M$ is spacetime and there is no ambient anything.)

4. **Why did Gauss find this remarkable, and not just interesting?** The prevailing view before Gauss was that geometry was inseparable from the ambient space — Euclid's geometry was the geometry of physical space, and shapes lived *in* it. The Theorema Egregium is a first, subtle crack in that picture: the curvature of a surface is about the surface, not about the space it lives in. Forty years later Riemann generalized this to arbitrary dimensions. Sixty years after Riemann, Einstein used Riemann's framework to say that gravity *is* the curvature of spacetime. Can you trace the conceptual line from "the cylinder has $K = 0$" to "spacetime is curved"? What is the minimum thing Gauss had to establish for that line to be possible?
