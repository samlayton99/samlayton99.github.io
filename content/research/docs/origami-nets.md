# Origami Nets: Neural Networks Inspired by Geometric Folding

*Sam Layton, with Dallin Stewart and Jeddy Bennett.*

## The idea in one paragraph

A linear layer spends $O(n \times m)$ parameters multiplying its input by a dense matrix. Origami Nets replace some of that machinery with a **fold layer**: a learnable geometric operation that reflects part of the data space across a hyperplane, the way a sheet of paper is folded across a crease. A fold costs $O(n)$ parameters — one normal vector — and composing a few folds can carve out decision boundaries that would otherwise require far wider, far more expensive layers. The inspiration is the Fold-and-Cut Theorem: any straight-line drawing can be cut from one sheet with a single scissor cut, provided you fold cleverly first. We ask the network to fold cleverly first.

## The fold layer

Let $x \in \mathbb{R}^n$ be an input and let $n_\theta \in \mathbb{R}^n$ be a learnable normal vector defining the hyperplane $H = \{x : \langle x, n_\theta \rangle = 0\}$. The hard fold reflects everything on one side of $H$ across it:

$$
\mathrm{fold}(x) =
\begin{cases}
x - 2 \dfrac{\langle x, n_\theta \rangle}{\lVert n_\theta \rVert^2} \, n_\theta & \text{if } \langle x, n_\theta \rangle < 0 \\[2ex]
x & \text{otherwise.}
\end{cases}
$$

Geometrically: points already on the "kept" side stay put; points on the far side are mirrored onto it. The data space gets folded in half, and structure that was linearly inseparable can become separable after a handful of creases.

The hard fold's indicator function has a gradient problem at the crease, so we use three variants:

- **Hard fold** — the sharp boundary above. Cleanest geometry, worst gradients.
- **Leaky fold** — lets a fraction of gradient flow through the unfolded region, in the spirit of leaky ReLU.
- **Soft fold** — replaces the indicator with a sigmoid gate $\sigma(\beta \langle x, n_\theta \rangle)$, giving a smooth transition across the fold with temperature $\beta$.

## Why this should work

A composition of $k$ folds applied before a small linear head can represent piecewise-linear boundaries whose description as a single dense network is much larger. Each fold doubles the number of regions of the input space that get mapped on top of each other, so expressivity grows quickly in depth while parameters grow only linearly: $k$ folds cost $kn$ parameters, against $n \times m$ for one dense layer.

The trade is that folds are *measure-preserving reflections* rather than general linear maps — they reshape geometry without rescaling it. In practice we interleave folds with small linear layers, using folds for separation and the linear layers for the final read-out.

## Results

Across our benchmark datasets, fold-based architectures:

- match or exceed equivalent MLPs while reducing parameter count by up to **90%**,
- reduce inference time correspondingly (fewer parameters, fewer FLOPs),
- give interpretable intermediate representations — each crease is a hyperplane you can plot,
- transfer well to reinforcement learning policies, where small fast networks matter.

## Where this is going

Current work is on the optimization side: fold layers have a rougher loss landscape than dense layers, and the soft fold's temperature $\beta$ trades trainability against geometric crispness. The interesting open questions are how many folds a given boundary complexity actually requires, and whether fold placement can be initialized from the data's geometry rather than learned from scratch.

The code, experiments, and all three fold variants are in the [repository](https://github.com/samlayton99/Origami-Nets).
