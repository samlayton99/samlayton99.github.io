# Python Dataclasses

A self-contained explainer on `@dataclass` — what it actually does, how
instantiation works, and the handful of footguns and design choices
around defaults, inheritance, and customization. Lens: dataclasses are a
codegen tool on top of plain classes, so the semantics all reduce to
"what Python would do anyway."

## Index
1. Mental model: schema → generated class
2. Class attributes vs instance attributes
3. Instantiation and defaults
    3.1 Positional ordering constraint
4. The mutable default footgun
    4.1 Definition-time vs call-time
    4.2 `field(default_factory=...)` as the fix
5. Customizing fields beyond defaults
    5.1 Other `field()` parameters
    5.2 `ClassVar` and `InitVar`
    5.3 `__post_init__`
6. Inheritance
7. Design choices
    7.1 Nested dataclasses
    7.2 When not to use a dataclass

## 1. Mental model: schema → generated class

`@dataclass` is a decorator that runs once at class-definition time. It
reads the class body's annotations (`name: type` lines), treats them as
a schema, and synthesizes `__init__`, `__repr__`, `__eq__`, and friends
as real method source code compiled via `exec`. After it runs, the
result is a perfectly ordinary Python class. There is no runtime magic
beyond the code that was generated up-front.

The decorator takes optional arguments: `frozen=True` (immutable
instances), `slots=True` (no per-instance `__dict__`, faster + lower
memory), `kw_only=True` (all fields keyword-only), `order=True`
(generate `<`, `<=`, etc.), `eq=False` (skip `__eq__`).

## 2. Class attributes vs instance attributes

Crucial foundation, because dataclass syntax lives in the class body and
looks like class attributes at first glance.

```python
class Dog:
    species = "Canis familiaris"   # class attribute — one copy, shared
    def __init__(self, name):
        self.name = name            # instance attribute — one per object
```

Attribute lookup on `rex.species` checks `rex.__dict__` first, then
falls back to `type(rex).__dict__`. Assigning `rex.species = "x"`
creates a new instance attribute that shadows the class attribute —
it does **not** modify the class. Instance attributes live on the
instance; class attributes live on the class.

A dataclass field `x: int = 0` stores `0` as a class attribute, and the
generated `__init__` copies it onto `self` for each instance. For
immutables this is fine. For mutables it is a disaster (see §4).

## 3. Instantiation and defaults

Each annotated line in the class body becomes a parameter of the
generated `__init__`, in source order:

```python
@dataclass
class User:
    name: str              # required
    age: int               # required
    email: str = ""        # optional
    is_admin: bool = False # optional

User("Sam", 28)                    # positional
User("Sam", 28, is_admin=True)     # skip email via keyword
User(name="Sam", age=28)           # all keyword
```

### 3.1 Positional ordering constraint

Required fields must precede fields with defaults — same rule as
function arguments. `kw_only=True` lifts this entirely, since keyword
arguments have no positional order to violate. Reach for it whenever a
class has more than ~3 fields or participates in inheritance.

## 4. The mutable default footgun

The one non-obvious thing about dataclasses. Python 3.11+ detects and
errors on the common forms of this bug, but understanding *why* it's a
bug is what lets the rules stick.

### 4.1 Definition-time vs call-time

Two — and only two — moments in Python where code runs:

| Context | When it runs |
|---|---|
| `def` or `class` statement (header, decorators, defaults, body) | Once, at definition time |
| Function body | Every time the function is called |

A class body — including any `= value` expression on its lines —
executes **once**, when the `class` statement is first evaluated. It
does not re-run on each `ClassName()` call. So `items: list = []` would
evaluate `[]` once, produce one list object, and hand that *same list*
to every instance via the generated `__init__`'s default argument. All
instances would then mutate a shared list. (This is exactly the same
mechanism as the classic `def f(x=[])` footgun.)

*Tempting to think the default is re-evaluated per instantiation, but
it isn't — defaults are captured once at definition time. The
`self.x = x` assignment in `__init__` runs per call, but the default
value being assigned is the same object every time.*

### 4.2 `field(default_factory=...)` as the fix

`field(default_factory=list)` tells the generated `__init__` to call
`list()` — producing a fresh object — whenever the caller omits the
argument. The factory runs per call, not per class definition.

```python
@dataclass
class Cart:
    items: list[str] = field(default_factory=list)
```

Rule: **mutable default → `field(default_factory=...)`. Immutable
default or no default → plain syntax.** Sharing `0` or `"hello"` or
`()` across instances is harmless because they can't be mutated in
place.

## 5. Customizing fields beyond defaults

### 5.1 Other `field()` parameters

Beyond `default_factory`, `field()` accepts:

- `repr=False` — hide from `__repr__` (passwords, large tensors).
- `compare=False` — exclude from `__eq__` and ordering (timestamps,
  caches that shouldn't affect identity).
- `init=False` — not a constructor argument; initialized elsewhere
  (typically `__post_init__`).
- `kw_only=True` — per-field keyword-only, useful when mixing.

### 5.2 `ClassVar` and `InitVar`

By default every annotated name becomes a per-instance field. Two
annotations opt out:

- `ClassVar[T]` — "this is a shared class attribute, not a field."
  Skipped entirely by the decorator.
- `InitVar[T]` — "constructor parameter, but don't store it on the
  instance." The value is passed to `__post_init__` and then discarded.

```python
@dataclass
class Model:
    version: ClassVar[str] = "1.0"           # shared, not a field
    name: str
    raw_config: InitVar[dict | None] = None  # passed to __post_init__

    def __post_init__(self, raw_config):
        if raw_config: ...
```

### 5.3 `__post_init__`

Runs at the end of the generated `__init__`. Standard home for
validation and derived fields:

```python
@dataclass
class Rectangle:
    width: float
    height: float
    area: float = field(init=False)

    def __post_init__(self):
        if self.width < 0 or self.height < 0:
            raise ValueError("dimensions must be non-negative")
        self.area = self.width * self.height
```

## 6. Inheritance

Parent fields come first in the generated `__init__`, then child
fields. The ordering constraint from §3.1 spans the combined field
list, which creates a sharp edge:

```python
@dataclass
class Animal:
    name: str
    age: int = 0     # has default

@dataclass
class Dog(Animal):
    breed: str       # ERROR: required field after optional
```

Fix with `kw_only=True` on both (removes positional ordering) or give
`breed` a default. Children can override a parent field by
re-declaring it with the same name. If both parent and child define
`__post_init__`, the child should call `super().__post_init__()`.

## 7. Design choices

### 7.1 Nested dataclasses

Defining one dataclass inside another (e.g. `Process1.State` holding
fields shared by all states of `Process1`) is legal and gives you
namespacing plus a signal of tight coupling. It is rarely worth it in
production code: modules already namespace, nested classes can be
awkward for imports, pickling, and reuse, and Python doesn't have a
strong nesting tradition. Common in textbooks because it keeps each
example self-contained on the page; flatten when you port it.

### 7.2 When not to use a dataclass

Dataclasses are deliberately thin — they generate boilerplate and
stop. Reach for something else when:

- You need real validation, coercion, or JSON schemas → **Pydantic**.
- You need per-field converters, validators, and more ergonomics →
  **attrs**.
- The object is a bundle of behavior that happens to hold state —
  write a plain class. Rule of thumb: methods that are pure functions
  of the fields are fine on a dataclass; methods with side effects
  (network, I/O, long-lived state) belong elsewhere.

Reasonable defaults for new dataclasses: `@dataclass(frozen=True,
slots=True, kw_only=True)`. Drop `frozen` only when you actually need
mutation; drop `kw_only` only for 1–2 field value objects where
positional calls are obviously fine.
