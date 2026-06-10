# The Agent Stack, From the Metal Up

This course teaches the infrastructure layer of modern AI agents: what a harness is, how tool calling actually works at the token level, how the layers between a GPU and a working agent fit together, and how agents are practically built in mid-2026. It is organized bottom-up — each chapter assumes only the ones before it — because every major confusion in this space (where tools execute, who knows the "proprietary format," what an SDK actually does) is a layer-boundary confusion, and the cure is to build the layers in order. By the end you should be able to (1) reconstruct the entire stack from first principles, (2) read any agent framework's source and know which layer each file belongs to, and (3) choose and assemble the right tools to build a custom agent for your own work.

A note on prior knowledge: this course assumes you understand how models are *trained* (pretraining, SFT, RL) and does not re-teach it. The subject here is everything that happens *after* the weights exist.

---

## Table of Contents

1. **From Tokens to the Wire** — the model as a machine, chat templates, the KV cache, the serving boundary
2. **The Tool Contract** — schemas, descriptions, execution locality, how things fail, and why evals are infrastructure
3. **The Loop** — the irreducible harness, and what "agent" means
4. **Context Engineering** — the window as a scarce resource: compaction, memory, cache discipline
5. **Orchestration** — sub-agents from one type coincidence, and search as graph traversal
6. **The Production Runtime** — streaming, hooks, permissions, telemetry, and the Claude Code case study
7. **MCP: Tools over the Wire** — the problem, the protocol, a server in full, the client plumbing, and where the spec is going
8. **Capstone: The Whole Harness in One File** — Chapters 1–7 compiled into five phases
9. **Skills and the Protocol Shelf** — knowledge vs. tools, equipping a harness, A2A, code-mode
10. **The Stack, Assembled** — one map with every layer placed, including the data/RL-environments supply chain
11. **Building Agents Now** — scope before sourcing, a routing table spanning single-call to vertical scaffold, each agent route with signals/steps/pitfalls, the vertical-scaffold anatomy, and the cross-cutting practices
12. **Working in Loops: The Operator's Layer** — the keystroke→prompt→loop ladder, what loop engineering means, three worked loops (backlog ratchet, autoresearch, scheduled triage), parallel agents (worktrees, agent view), the Claude surfaces (Code, Remote Control, web, Cowork, Dispatch, Managed Agents, Design), personal agents (OpenClaw, Hermes), what-to-use-for-what, and the operator's checklist
- **Coda:** What to Internalize vs. What to Re-Check — the invariants ledger
- **Appendix A:** The High-Leverage Starter Kit — the community-validated skills, MCP servers, hooks, and subagents worth adopting
- **Appendix B:** The State-of-the-Art Harness Checklist
- **Appendix C:** Ecosystem Directory — who provides what

---

## 1. From Tokens to the Wire

Two facts hold up everything later: a language model is a pure function over token sequences, and the bridge from that function to the structured JSON world is plain deterministic code on both ends — a string-assembly step *in*, a parse step *out*. The model lives entirely in token-space; it never sees JSON or HTTP. Most confusion here comes from attributing those bracketing steps to the model.

### 1.1 The model is a pure function

The **model** is a function $f_\theta: \text{tokens}^* \to \Delta(\text{vocab})$ — a token sequence to a distribution over the next token. **Decoding** iterates it: pick a token (by sampling, or argmax — *greedy*), append, repeat until a stop condition. That is all the model does — no memory between calls, no network, no execution. Everything later is plumbing around this function.

Carry one serving fact forward: the **KV cache**. A token's key/value vectors depend only on the prefix, so they're stored and reused; the next token attends against cached state instead of reprocessing the prefix. Hence shared prefixes are nearly free to recompute (→ **prompt caching**) and KV memory is the scarce resource in serving (→ what inference engines fight over).

### 1.2 Into the model: structure becomes tokens

The natural picture is `text → tokenizer → tokens`. But the API input isn't text — it's **structure**: role-tagged messages plus tool schemas, as JSON. So a step sits *before* the tokenizer that flattens structure into one string. That step is the **chat template**: a deterministic string-assembly function (a Jinja/f-string interpolating the parts into a fixed scaffold of delimiters), shipped with open weights and printable via `tokenizer.apply_chat_template(...)`. The input path is two arrows, not one:

```
{system, messages:[...], tools:[...]}   ──chat template──▶   "<|im_start|>system…<tools>{schema}</tools>…"   ──tokenizer──▶   [27, 91, 8948, …]
```

Tokens then come in two kinds *by provenance*. **Control tokens** are reserved ids the template inserts directly (role and tool delimiters); **content tokens** are minted by the tokenizer from text. A correct implementation keeps these separate by encoding content spans with special-token recognition *off* and splicing control ids in at the boundaries — which is what makes the guarantee real: type the literal string `<|im_start|>` and it tokenizes to ordinary subwords, never the reserved id, so your text can't forge a boundary.

This is also what post-training installs. SFT/RL targets are tool-use trajectories rendered through *this same template*, so the delimiter-then-JSON envelope is in the training targets and the model learns to emit it. "Knowing the format" thus reduces to two artifacts agreeing — the template and the weights — trained together. That is the **rendering identity** (*train-time template = serve-time template*), and the takeaway for the next section is simply: **the calling envelope lives in the weights.**

### 1.3 Out of the model: tokens become structure

Server-side a request runs four stages: **validate** the JSON (malformed → 400), **render + encode** to tokens (§1.2), **decode** until a stop condition, **parse** back to a block. The middle two answer "how does a correct tool call happen?", which fuses three independent things:

- **The model proposes.** Every tool — familiar or never-seen — is emitted through the *same* fixed envelope; only the contents differ. The model *recalls* that envelope's syntax from its weights (reinforced by tool-use instructions the template injects into the prompt), while the specific names and schemas arrive separately in the rendered tool section — and the model *in-context-learns* which tool to pick and how to fill its arguments, generalizing the one envelope onto schemas it never trained on. So: syntax = weights + prompt; names/schemas = tool section; selection + arguments = ICL.
- **Constrained decoding (optional, external) enforces.** The server compiles the schema to a grammar — a finite-state machine (FSM), via Outlines/XGrammar — and masks invalid tokens before sampling. It is not the model and not the source of the format — ablate it and a trained model still emits a valid envelope; ablate SFT/RL and it doesn't.
- **Parsing** is the trivial post-hoc step: find the delimiter region, JSON-parse the interior. (*Greedy*, again, is just a selection rule over the distribution — orthogonal to both.)

The parse is also where the response block `{type, id, name, input}` is built: `name` and `input` are read from the JSON the model generated (field names normalized to the API's dialect — the model may have keyed it `arguments`); `type` is inferred from which delimiter fired; `id` is minted by the server. With `stop_reason == "tool_use"`, it returns the block and **stops and waits** — execution is never the server's job (Chapter 2).

### 1.4 Three formats and the SDK

Everything you touch is one of three formats; keeping them apart dissolves most remaining confusion:

| layer | what it is | who touches it |
|---|---|---|
| **Token format** | the special-token template the model trained on | only the serving stack / your inference engine |
| **Wire format** | the public JSON dialect of the API | you, over HTTP |
| **Harness-internal** | whatever objects your code uses | you |

You never need the token format. You do need the wire format, and dialects differ — same protocol, three serializations, because each mirrors a lab's own token format (providers do **not** share a training format):

| | Anthropic | OpenAI | Google |
|---|---|---|---|
| tool request arrives as | `tool_use` block | `tool_calls` array (args as a JSON *string*) | `functionCall` part |
| result returns as | `tool_result` block in a `user` message | a `role: "tool"` message | `functionResponse` part |

OpenAI's dialect is the de facto standard most stacks imitate — but that standardization is at the *wire* layer, applied after generation; the tokens the model emits are always its own family's format. The **SDK** (`pip install anthropic`) is then just *objects ↔ JSON ↔ HTTPS*: typed responses, retries, streaming, auth. No token translation, no loop, no execution — the phone line, not the caller (Chapter 3).

One disambiguation to hold for later: this is a *model SDK*, a thin client for one API. The "Agent SDKs" of Chapter 11, like the Claude Agent SDK, are a different species — an entire harness shipped as a library, which *contains* a model SDK the way a car contains a fuel pump.

### 1.5 Reference: the Anthropic Messages object

What actually goes over the wire. **Request** (`POST /v1/messages`):

```json
{
  "model": "claude-sonnet-4-20250514",
  "max_tokens": 1024,
  "system": "optional system prompt",
  "tools": [{"name": "read_file", "description": "...", "input_schema": {}}],
  "messages": [{"role": "user", "content": "What's in main.py?"}]
}
```

**Response** — a `Message`; `content` is a *list of typed blocks*, not a string:

```json
{
  "id": "msg_01abc",
  "type": "message",
  "role": "assistant",
  "model": "claude-sonnet-4-20250514",
  "content": [
    {"type": "text", "text": "Let me read it."},
    {"type": "tool_use", "id": "toolu_01XYZ", "name": "read_file", "input": {"path": "main.py"}}
  ],
  "stop_reason": "tool_use",
  "stop_sequence": null,
  "usage": {
    "input_tokens": 27,
    "output_tokens": 41,
    "cache_creation_input_tokens": 0,
    "cache_read_input_tokens": 0
  }
}
```

To continue, append the assistant message verbatim and add a **user** message carrying the result:

```json
{"role": "user", "content": [
  {"type": "tool_result", "tool_use_id": "toolu_01XYZ", "content": "1\timport ...", "is_error": false}
]}
```

In Python the SDK hands back typed objects:

```python
r = client.messages.create(...)          # -> Message
r.stop_reason                            # "tool_use" | "end_turn" | "max_tokens" | ...
r.usage.input_tokens                     # ints; cache_read_input_tokens billed at ~10%
for b in r.content:                      # TextBlock | ToolUseBlock | ...
    if b.type == "tool_use":
        b.id, b.name, b.input            # the only model-authored fields (§1.3)
```

That `Message` object — `content` blocks, `stop_reason`, `usage` — is the unit the harness loops over in Chapter 3.

---

## 2. The Tool Contract

A model that can only emit text can describe a database query but not run one. The **tool-use protocol** closes that gap, and it rests on one contract object. This chapter defines it precisely, establishes where execution happens (the single most common misconception in the field), and catalogs how it fails.

### 2.1 The Tool object and the triple-equality contract

Define a **tool** as the bundle

$$\text{Tool} = (\textit{name},\ \textit{description},\ \textit{input\_schema},\ \textit{fn})$$

- *name*: identifier the model uses to request it.
- *description*: natural-language text telling the model what the tool does and when to use it. **This is prompt, not documentation** — the model conditions on it directly, and tool quality in production is mostly description quality. Look at any production tool palette and you'll see descriptions written as behavioral instructions: Claude Code's file-edit tool, for instance, spends its description on usage discipline ("`old_str` must match the file content exactly and appear exactly once; view the file immediately before editing") — constraints engineered to prevent the model's known failure modes, not API reference prose.
- *input_schema*: a **JSON Schema** — the widely-used standard (json-schema.org, current draft 2020-12) for describing the valid shape of a JSON value with a fixed keyword vocabulary (`type`, `properties`, `required`, `enum`, …) that ordinary *validators* can typecheck a document against. It is a real, near-universal spec (OpenAPI, config files, IDE settings all use it), not an Anthropic invention. The model was never taught what these keywords mean; it learned the convention from the mountains of JSON Schema in its training data, so it reads your schema in-context and emits an `input` that conforms — generalizing to tools it never saw. (Free-text `description` fields inside are annotations the model reads but validators ignore.)
- *fn*: an ordinary function in *your* process implementing the behavior.

Only the first three are ever transmitted; *fn* never leaves your machine. The contract that makes dispatch work is a **triple equality**: schema property names $=$ function parameter names $=$ keys of the `input` dict the model emits. Hold those three in sync and dispatch is one line: `tool.fn(**block.input)`.

A concrete instance makes the triple equality visible — the schema property, the function parameter, and the key the model will emit are all the single token `path`:

```python
read_file = Tool(
    name="read_file",
    description="Read a UTF-8 text file and return its numbered lines.",
    input_schema={
        "type": "object",
        "properties": {"path": {"type": "string"}},   # ─┐
        "required": ["path"],                          #  ├─ all three say "path"
    },
    fn=lambda path: open(path).read(),                 # ─┘
)
```

When the model later emits `input = {"path": "/src/main.py"}`, dispatch is just `read_file.fn(**input)` — and it works *only* because those three `path`s agree. That agreement is the whole contract; the request→response→result lifecycle around this call is the Chapter 1 picture (§1.3, §1.5), so here we care only about what makes the dispatch line valid. Break the agreement — rename the parameter, misspell the property — and you get the failure modes of §2.3.

### 2.2 The execution-locality theorem

**Tools always execute on the client side. Always.** The provider's involvement ends at parsing the model's emitted tokens into a `tool_use` block; your harness is the only thing in the universe that runs *fn*. If your tool lives on your own remote server, nothing changes — your *fn* is simply `lambda **kw: requests.post("https://your-vps/tool", json=kw).text`, and the model is none the wiser. The architecture you might design from scratch — "serve the model centrally, run tools locally or on whatever server you like" — is exactly the architecture that exists.

This also answers how a model uses a tool it has never seen: **pure in-context generalization**. Post-training taught it the *format* (given schemas X, emit well-formed calls to X) across enough examples that the skill transfers to arbitrary unseen schemas, the same way instruction-following transfers to unseen instructions. The schema and description are the entire interface; no code, capability manifest, or registration is ever transmitted.

> *Tempting to think "tool calling happens on the provider's servers," but the provider only hosts the **decision** (token emission) and the **parsing**; the **execution** is structurally yours. This is why the harness must exist: someone has to actually run the function, and the provider refuses to be that someone.*

### 2.3 The failure taxonomy: structure fails loud, semantics fail silent

Mess up the tool contract and the failure lands in one of three strata, ordered loud to silent — and silent is worst:

**Fail-loud (request validation).** Wrong top-level field names, missing `name`, invalid types → the API rejects with a 400 before tokens are spent. Cheap.

**Fail-at-runtime (contract drift).** Schema says `path`, function says `filepath`. The model emits schema-conformant input; `fn(**input)` throws `TypeError`. A well-built harness catches this and returns it to the model as an error result (Chapter 3) — but the model will retry indefinitely, since *its* output was correct. The cure is structural: **derive the schema from the function** (e.g., generate it from a Pydantic model or typed signature) so drift is unrepresentable. Every serious framework does this; hand-written schemas are a smell.

**Fail-silent (semantics).** Three flavors, none of which any layer checks:
- *JSON Schema ignores unknown keywords.* Typo `"requierd"` and nothing errors anywhere — the constraint silently ceases to exist. A misspelled keyword is treated as a vendor extension, not a mistake.
- *Bad descriptions.* A vague or stale description is load-bearing prompt text; the failure manifests statistically (tool called too rarely, too eagerly, with subtly wrong arguments) and is detectable only by measurement — the thread §2.4 picks up.
- *Model-side stochasticity.* Absent constrained decoding, the model can emit a hallucinated tool name or out-of-enum value; well-formed-but-wrong calls reach your dispatch, which must handle "unknown tool" as a normal case.

The governing principle: everything mechanically checkable is checked at the API boundary and costs you a stack trace; everything meaning-bearing is checked by no one and costs you behavior. Generate the structural parts from code; treat the semantic parts as prompts that need testing.

One forward-pointer, defined now so it never surprises you: tools need not be in-process Python. **MCP (Model Context Protocol)** is the open JSON-RPC standard by which tools live in external processes or remote services and are discovered/invoked uniformly; it gets a full chapter (7). For now it suffices that an MCP tool is still just a (*name, description, schema*) triple from the model's perspective, with *fn* replaced by a protocol call.

### 2.4 Interlude: why evals are infrastructure

The fail-silent stratum forces a conclusion that governs the rest of the course. In ordinary software a type system and test suite make behavior engineerable; for model-driven systems they catch only the loud failures. The semantic ones — a description that fires a tool too eagerly, a phrasing that degrades arguments — throw no exception, only a *shift in a behavior distribution*, and a distribution can only be checked by sampling it. So an **eval suite** (task cases, each with a **verifier** that scores the outcome, plus run traces) is not late-stage QA — it is the type system of stochastic software, the only instrument that says whether a change to a prompt, tool, or model helped or hurt. **The verifier is the missing typechecker**; without one, every tuning decision ahead is anecdote. If you come from training you already own this: the eval suite is the held-out set and verifier design is reward design — and Chapter 10 shows the two converging into one infrastructure. The principle to carry: *nothing is engineerable until it is measurable, and nothing is measurable without a verifier.*

---

## 3. The Loop

Everything so far is a single request-response. An **agent** is what you get when software drives that exchange in a loop toward a goal. This chapter builds the loop, then hardens it — and the hardened loop is the kernel that every production harness elaborates.

### 3.1 The minimal harness

Define the **harness**: the runtime scaffolding around a model — the code that calls the API, executes the tools the model requests, feeds results back, and decides when to stop. Distinguish it from three things it is routinely conflated with: the *model* (the weights), the *framework* (a library of pre-built harness parts, Chapter 11), and the *agent* (the emergent behavior of model + harness + tools pursuing a task). The harness is concrete control-flow code, and its irreducible essence is:

```python
def run(user_input: str) -> str:
    messages = [{"role": "user", "content": user_input}]   # the ENTIRE agent state
    while True:
        r = client.messages.create(model=..., tools=schemas, messages=messages)
        messages.append({"role": "assistant", "content": r.content})
        if r.stop_reason != "tool_use":
            return text_of(r)                               # model chose to finish
        results = [{"type": "tool_result", "tool_use_id": b.id,
                    "content": tool_fns[b.name](**b.input)}
                   for b in r.content if b.type == "tool_use"]
        messages.append({"role": "user", "content": results})
```

Three structural facts to internalize. (1) The model's *entire* response is appended back verbatim — the conversation is append-only. (2) Tool results return as a **user**-role message containing `tool_result` blocks keyed by `tool_use_id`; this pairing is a hard API invariant (every `tool_use` must be answered in the immediately following user message — it will matter again in Chapter 4). (3) Termination is the *model's* choice, signaled by `stop_reason`: the loop is model-directed control flow. That last property is the honest definition of "agent" — *a system where the model decides what happens next* — as opposed to a **workflow**, where your code decides and the model fills in steps. Keep this agent/workflow distinction; it is the central design axis of Chapter 11.

### 3.2 Hardening: errors as messages, budgets everywhere

Two failure modes kill the naive loop: a tool throws (crash), and the model never finishes (infinite loop, infinite bill). The fixes introduce the two ideas that recur at every scale of harness engineering:

**Errors are messages, not exceptions.** Catch every tool failure and return it *to the model* as a tool result flagged `is_error: True`. The model reads the error text and self-corrects. The canonical micro-trace: agent calls `read_file("/src/config.yml")` → `FileNotFoundError` flows back as an error result → agent calls `bash("ls /src")` → sees `config.yaml` → retries with the right name and proceeds. No human, no crash; the error message *was* the debugging information, consumed by the only entity in the loop able to act on it. Failure flows *through* the harness as information rather than *out* of it as a crash. This single pattern is most of why agents feel robust — and it's why error messages are part of tool design: write them to be read by a model (state what went wrong and what to try).

**Budgets and circuit breakers, at every level.** Bound the outer loop (`max_steps`); bound every inner retry mechanism independently. The canonical cautionary tale, from production telemetry made public in the Claude Code source leak (Section 6.4): a context-compression routine silently failing and retrying — up to thousands of times per session, ~250K wasted API calls per day fleet-wide — fixed by a three-strikes cap. The principle generalizes: any retry loop without a breaker can burn unbounded money on a silent failure.

With dispatch made total — unknown tool names and approval denials also returned as error results rather than crashes — the loop is production-shaped:

```python
def dispatch(block) -> dict:
    tool = tools.get(block.name)
    if tool is None:           return err(block.id, f"Unknown tool: {block.name}")
    if not approved(tool, block.input): return err(block.id, "Denied by policy.")
    try:                       return ok(block.id, str(tool.fn(**block.input)))
    except Exception as e:     return err(block.id, f"{type(e).__name__}: {e}")
```

One piece of bookkeeping that pays off for the rest of the book: the loop already has **five distinguishable phases**, worth naming now while each is still a single line of the code above. **ASSEMBLE** — build the messages to send (here: just the raw history). **CALL** — the API request. **EMIT** — surface the model's text (here: the `return`). **DISPATCH** — execute the requested tools (the `dispatch` function). **RECORD** — append results and loop. Everything in Chapters 4 through 7 is an elaboration of this kernel, and every addition will land *inside* one of these five phases without ever changing their shape — context engineering enriches ASSEMBLE, orchestration and MCP hide behind DISPATCH, the production runtime upgrades EMIT and RECORD. Hold the names; the capstone (Chapter 8) reassembles the fully enriched loop in one file.

---

## 4. Context Engineering

The loop's state is one growing list, and the model's context window is finite. **Context engineering** — deciding what tokens enter the window, in what order, and what happens when they don't fit — is the discipline that separates demos from agents that run for hours. The Claude Code leak's analysts converged on calling this the hard problem where the product actually lives.

### 4.1 History is a log; the window is a working set

The naive loop conflates two roles of `messages`: the *record* of everything that happened, and the *working set* sent to the model each step. Production harnesses split them. The record is append-only and durable (it becomes the session log, Chapter 6); the working set is a *rendering* of that record under a token budget. Once you see the split, every technique in this chapter is a working-set policy.

### 4.2 Compaction and the pairing invariant

**Compaction**: when the working set exceeds budget, fork a side-call to the model to summarize the older middle of the conversation, then rebuild the working set as [original task] + [summary message] + [recent tail kept verbatim]. The model summarizes its own transcript; the summary prompt instructs it to preserve decisions, learned facts, and unfinished threads. This is not exotic: Claude Code runs it automatically ("auto-compact") whenever a session approaches the window limit — most users never notice that a second model quietly decided what their session would remember.

One sharp constraint: the **pairing invariant** from Chapter 3 means you cannot cut history at an arbitrary index — slicing between an assistant message's `tool_use` and the following `tool_result` orphans the pair and the API rejects the request. The verbatim tail must start on an assistant-turn boundary.

Compaction has a security shadow: the summarizer typically cannot distinguish instructions the *user* typed from instructions an attacker planted in a *file the agent read* — both are just context. Injected instructions therefore survive compression, laundered into the summary as if they were user intent. This is a structural property of summarization-based context management (the leaked compaction prompt confirmed Claude Code has it too); the mitigation direction is **provenance tracking** — tagging tool-result content as untrusted and preserving the tag through compression — which remains an open engineering frontier.

### 4.3 The system prompt is a build artifact

In toy code the system prompt is a string constant. In production it is *assembled per session* from conditional components: identity, environment snapshot (cwd, git state, OS, date), project memory files, the tools section generated from whatever tools are actually mounted, mode-specific instructions. The leaked Claude Code source showed dozens of such components, some always included, some conditional, some parameterized. Two implications: the harness owns a real template/build system for prompts, and prompt text is *engineered and measured* — internal comments revealed A/B tests of phrasings (hard word-count limits measurably beat "be concise").

### 4.4 Cache discipline

**Mechanism.** Prefix KV-state is reusable (§1.1), but the Messages API is stateless: every call retransmits the full `messages` array, and the SDK does no diffing. Prompt caching changes nothing about transmission — it is a server-side retention-and-billing product. The provider holds a prefix's KV in memory for a retention window (its **TTL**, *time-to-live*) and, when a later request begins with the byte-identical prefix, serves that prefix at ~0.1× input price instead of *prefilling* it — recomputing the prefix's KV from scratch — at 1×. Same bytes on the wire; a fraction of the compute and bill.

**Control surface.** A `cache_control` marker on a content block does not mean "cache this block"; it declares a *cut point* — "retain the KV of the entire prefix from the start of the prompt through this block." The prefix is assembled in fixed order (tools → system → messages), and matching is exact-prefix, so any byte change upstream of a cut point invalidates everything after it. You get up to 4 markers per request, re-declared from scratch on every call: they are JSON annotations, not persistent slots, so nothing accumulates or runs out, and conversation length stays unbounded. A marker's TTL is 5 minutes by default — refreshed for free on every read, so active sessions stay warm — or 1 hour at a higher write price. Pricing: reads 0.1×, writes 1.25× (5m) / 2× (1h). No marker → no retention → full price every call; the flag is the contract, not telemetry.

**Hygiene.** The 4-marker budget exists because a prompt has ~4 stability tiers, and each tier should be its own independently-retained entry so churn in a fast tier never invalidates a slow one:

- *Order stable-first, volatile-last:* tool schemas and system prompt at the head; dates, git status, conversation at the tail. Never mutate the stable region mid-session.
- *Pin the static head* (last tool def, end of system, end of any large injected document) at 1h TTL — written once, then read at 0.1× for the rest of the session. Without a head marker, a single tail miss forces re-prefilling your most expensive content at full price.
- *One moving marker* on the conversation's last block at 5m TTL. The loop is append-only, so each turn the marker advances to the new final block while last turn's stored prefix sits a turn behind (≈2 blocks: the assistant reply plus its tool result) — and a stored prefix that is still a prefix of the current prompt is always a hit. Each turn thus reads the entire prior context at 0.1× and writes only the new *delta* (this turn's new blocks).
- *Stamp the moving marker on a copy* of the history each turn (or strip old markers first); mutating the persistent list scatters stale markers and blows the 4-limit.

Minor constraints: a minimum cacheable segment of ~1024 tokens (model-dependent), and 1h entries must precede 5m entries in the prefix (satisfied automatically by head/tail placement).

```python
from copy import deepcopy

def build_request(messages, tools, system_text):
    return dict(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        # pinned head, 1h: marker on the LAST tool caches ALL tools (prefix semantics)
        tools=[*tools[:-1],
               {**tools[-1], "cache_control": {"type": "ephemeral", "ttl": "1h"}}],
        system=[{"type": "text", "text": system_text,
                 "cache_control": {"type": "ephemeral", "ttl": "1h"}}],
        # moving tail, 5m: stamped on a COPY so markers never accumulate in real history
        messages=_mark_last_block(messages),
    )

def _mark_last_block(messages):
    msgs = deepcopy(messages)
    last = msgs[-1]
    if isinstance(last["content"], str):
        last["content"] = [{"type": "text", "text": last["content"]}]
    last["content"][-1]["cache_control"] = {"type": "ephemeral"}  # default 5m
    return msgs

# per-turn receipt — correct shape from turn 2 onward:
#   usage.cache_read_input_tokens      ≈ all prior context   (0.1x, big)
#   usage.cache_creation_input_tokens  ≈ this turn's delta    (1.25x, small)
#   usage.input_tokens                 ≈ 0   (large ⇒ prefix identity broke)
```

**Receipt.** Verify per turn in `response.usage`: from turn 2 onward the correct shape is `cache_read_input_tokens` ≈ all prior context (big), `cache_creation_input_tokens` ≈ this turn's delta (small), `input_tokens` ≈ 0. A large `input_tokens` means something broke prefix identity — a mutated block, reordered tools, or an expired TTL.

At scale this is actively managed — Claude Code splits its system prompt at an explicit boundary so the organization-invariant half caches across all users — and it composes with orchestration: sub-agents sharing a prefix share its cache. For an agent making hundreds of calls per session, cache discipline is what keeps the per-session cost reasonable. (Token-granular KV manipulation — rollback, fork, resume — is not exposed at the API; that lives below it in the engine: vLLM/SGLang prefix trees, `llama_kv_cache_seq_rm` in llama.cpp.)

### 4.5 Memory: tiered, and consolidated offline

**Memory** is durable state outside the disposable window. The mature pattern is tiered: (1) the in-window working set; (2) session-level state (files the agent wrote, a plan it maintains); (3) long-term files — durable, human-readable project memory (the `CLAUDE.md` pattern: a markdown file of standing instructions and accumulated knowledge, re-inserted into every session's prompt assembly). The agent reads and writes memory through ordinary tools; *history is ephemeral, memory is durable* is the design slogan.

The frontier refinement, visible in unreleased leaked code: **background consolidation** — a scheduled offline process that forks a sub-agent to distill recent session transcripts into long-term memory, like sleep consolidating the day. Claude Code's unshipped "autoDream" implementation shows the engineering texture: a triple gate evaluated cheapest-check-first (≥24 hours since last consolidation, ≥5 sessions accumulated, then a file-based advisory lock — whose modification-time doubles as the last-consolidated timestamp, with rollback on failure). Memory write stops being something the agent does mid-task and becomes infrastructure, with the same boring concurrency engineering as any other daemon.

### 4.6 Retrieval: from pipeline to tool

A note on where **RAG** (retrieval-augmented generation) — the previously dominant pattern during the chatbot era — lives now. Classic RAG was a *pipeline*: split documents into chunks, run each chunk through an embedding model, store the vectors in a database, and at query time embed the question, fetch the top-k nearest chunks, and stuff them into the prompt. One shot, before generation, controlled entirely by application code. In this course's terms: a workflow performing application-controlled context injection.

Picture the canonical customer: a professor with 1,200 textbooks who wants to ask questions across the collection. The RAG-era answer was to pre-process the whole library — chunk every book into ~500-token passages, embed all of them, index the vectors — and answer each question by retrieving the 10 passages whose embeddings sit nearest the question's. It works, but notice what it is: a photocopied stack of *vaguely similar* pages, assembled by a frozen similarity function, with no ability to notice the stack is wrong and look again.

What replaced it as the default is **agentic search**: retrieval as tool calls inside the loop. The same professor's agent now works the way a good grad student works the library — list the shelf (`ls`), grep the index files for "Sobolev embedding," open the two books whose tables of contents look promising, read one chapter, realize the notation points to a third book, and pull that. The mechanics are exactly Chapter 3's loop: each search is a `tool_use`, each result a `tool_result` the model *inspects* before deciding the next probe — multi-turn, hypothesis-driven, self-correcting. Two properties drove the takeover. There is *no index to build, sync, secure, or go stale* — the corpus is consulted live (Claude Code's team tried a vector-DB index and dropped it for grep/glob/read on exactly these grounds; Claude Code today contains no semantic index at all). And once retrieval is a tool call, it is a *learnable policy* — improvable with the same RL machinery as any other agent behavior, which a frozen embedding model is not.

So when does the old machinery still earn its keep? The decision boundary, in practice:

- **Skip the index (agentic search)** when the corpus is lexically searchable and modest in scale — code, filesystems, anything where the query contains anchors grep can grab — especially if it changes often. Simpler, fresher, safer.
- **Build the index (RAG survives)** when queries are *conceptual with no lexical anchor* ("which books discuss compactness arguments like this one?"), when the corpus is too large to crawl in-loop (millions of documents; the professor's 1,200 books are near the line), or when a one-shot lookup must fit a tight latency budget.
- **Production default for serious corpora: hybrid** — lexical and embedding retrieval run together and fused, because each catches what the other misses.

And when you do keep an index, its packaging has changed: the vector store stops being a pipeline stage and becomes **just another tool** — a `search_library(query)` entry in the tool list that the agent calls, inspects, and re-queries like any other. That also means it slots into both of Chapter 7's forms: wrap the index in an MCP server (the vector-database vendors ship exactly these) and any harness can mount it; or expose curated documents as MCP *resources* for the pushed-context form. The agent doesn't know or care that an embedding model sits behind the tool — it's a `fn` like any other.

One adjacent term, defined before use: a **knowledge graph** is a database of *entities and typed relationships* — nodes like "Theorem 4.2" or "Acme Corp," edges like *proves*, *cites*, *supplies* — typically extracted from documents by an LLM pass. **GraphRAG** retrieves by traversing those relations rather than by text similarity ("everything two hops from this entity"). Its modern niche is less about search mechanics than *governance*: a curated, auditable record of what an organization knows — how findings are remembered and vetted, not how an agent hunts — which places it beside §4.5's durable-memory tier rather than beside grep. We won't open it further; for building agents, it's safe to treat as "the curated-memory end of the retrieval spectrum."

The placement rule that falls out: retrieval the *application* controls enters at ASSEMBLE (§3.2); retrieval the *model* controls is one more executor behind DISPATCH. RAG didn't die — it dissolved into two of the loop's five phases, and the capstone builds out both seams. (How the model-driven kind actually searches a large corpus — best-first graph traversal — is a worked application of orchestration; see §5.4.)

---

## 5. Orchestration

Complex tasks exceed one context window and one stream of attention. Multi-agent orchestration requires **no new machinery** — it falls out of a type coincidence in what we already built.

### 5.1 The type coincidence

Look at two signatures from earlier chapters:

$$\textit{Tool.fn} : \text{dict} \to \text{str} \qquad\qquad \textit{Agent.run} : \text{str} \to \text{str}$$

These are compatible: `lambda task: worker_agent.run(task)` is a valid *fn*. Therefore **a sub-agent is just an Agent exposed as a Tool** — wrap a whole agent (its own loop, its own fresh message list, its own restricted toolset) behind a schema `{task: string}`, and an orchestrator agent can delegate to it exactly as it would call a calculator. From the orchestrator-model's perspective the two are *indistinguishable*: it emits `tool_use`, it receives a `tool_result` string. The recursion is invisible at every level, and the harness becomes recursive with zero orchestration engine.

### 5.2 What delegation buys: the context firewall

Trace a delegation: the orchestrator calls `researcher(task="...")`; the worker's inner loop burns 40K tokens of its own window on raw search results; it returns a 300-token distillate; *only the distillate* enters the orchestrator's window. The sub-agent is a **context firewall** — mess stays in the worker, signal reaches the boss. Secondary dividends: workers get restricted toolsets (the researcher cannot write files — a security property), and independent workers can run concurrently (async execution of multiple `tool_use` blocks in one turn).

Coordination between agents is **natural language**: the orchestrator writes the `task` string; the worker reports in prose. The leaked Claude Code internals confirmed production reality matches: its sub-agent system coordinates through prompts, not a state machine or DAG (directed acyclic graph) executor. The inter-agent API is English. The corollary discipline: an orchestrator is only as good as the task descriptions it writes, so production harnesses also give the orchestrator explicit **planning state** — a todo-list tool whose contents persist in context — to keep long horizons coherent.

The canonical production deployment of this whole pattern is Anthropic's multi-agent research system (the engine behind Claude's Research feature, documented in a 2025 engineering write-up): a lead agent decomposes the query, spawns multiple search subagents *in parallel*, each burns its own window on raw sources, and the lead synthesizes their distillates. Reported results capture both sides of the economics: the multi-agent configuration dramatically outperformed a single-agent setup on breadth-first research queries — and consumed roughly an order of magnitude more tokens doing it. Orchestration is not a free lunch; it is a trade of tokens for parallel coverage and context isolation, worth making exactly when task value supports it.

### 5.3 Two load-bearing specializations

**The verification agent.** Nothing in the loop checks the work. The production pattern is an adversarial sub-agent with fresh context whose prompt explicitly enumerates the rationalizations a model reaches for when tempted to skip checks (reading code is not running it; the implementer's own passing tests don't count, because the implementer is an LLM) and instructs it to do the opposite — actually run the build, actually hit the endpoint. Produce → independently verify → only then return. This closes the loop's missing step and is the cheapest large quality win in agent design.

**Heterogeneous model routing.** Nothing requires every loop to use the same model. The economic pattern: expensive model plans and verifies; cheap model executes bulk steps; tiny non-LLM classifiers (next chapter) handle the rest. Sub-agents are the natural seam at which to route.

### 5.4 A worked application: search as graph traversal

Orchestration's first serious payoff is search. The problem: an agent needs to find something in a large corpus — a fact in a knowledge base, the definition of a function in a codebase, the relevant passages across a folder of notes. The right way to think about every such corpus is as a **graph**: nodes (files, pages, entities, documents) joined by edges (links, imports, citations, relations, folder structure). Agentic search is traversal of that graph, and it ties together the loop (Ch. 3), context engineering (Ch. 4), and the sub-agents just built.

**The loop.** A traversal agent is Chapter 3's loop carrying two pieces of state:

```
visited  = nodes already read (and what they contained)
frontier = nodes discovered but not yet read

each turn:  model reads (question + visited) and picks the next probe
            the probe runs (a search / expand / read tool call)
            results update visited and frontier
stop:       when the model judges the question answered, or budget runs out
```

The only real decision is the first line of the turn: of all the nodes on the frontier, which does the agent look at next? Classic search ranks them by embedding similarity to the question. Agentic search lets the model decide instead — and that is the whole point of the approach. Similarity compares a candidate to the *question*; but the right next move usually depends on what you've *already found*. "I've confirmed the config loads from one place; now I need whatever overrides it at runtime" is a judgment about the state of the search, not about the question, and a fixed similarity score can't represent it. The model can, because it reads the path so far before choosing. **Agentic search is best-first graph search where the heuristic is a model that can read.**

**The four tools.** To run that loop over any corpus, the agent needs four capabilities. Supplying them *is* building the agent:

| tool | what it does |
|---|---|
| **Entry** | get onto the graph — find starting nodes from the question |
| **Expand** | from a node, list its edges — the neighbors to consider next |
| **Read** | return the contents of one node |
| **Map** | a cheap overview of the whole graph's shape |

Entry and Map bootstrap the search; Expand and Read drive each step. **Expand** is the one to understand carefully, because it comes in two kinds and the choice governs how good the agent is:

- **Fuzzy expand** *guesses* edges by matching text — searching a name finds the real references plus comments, strings, and coincidences. High recall, some junk the model discards by reading. Available on any corpus.
- **Exact expand** *asks a system that knows the real structure* — a database, a compiler — and gets back the true, complete edge list. No guessing, nothing missed. Available only where such a system exists.

Hold that distinction; it returns when questions have more than one answer.

**The codebase instance.** Code is the best-instrumented graph, so it shows what the four tools look like fully realized. Entry is `grep` for a name or `glob` for a path. Fuzzy Expand is `grep` for a function's name to find its probable callers. Exact Expand is the **Language Server Protocol (LSP)** — the standard behind your editor's "go to definition," a background process that has analyzed the code like a compiler and answers "who calls this?" from real program analysis rather than text matching. Read is opening the file. Map is the file tree, or a **tree-sitter** outline — tree-sitter being a fast parser that turns a file into its syntax tree (a function becomes a labeled node with name, parameters, and body) you then query for a structural skeleton.

For questions whose words aren't in the code — "where do we handle retries?" when the code says `backoff` — a semantic index (§4.6's RAG, as a fallback Entry tool) finds the spot by meaning.

These are the *available* tools, not a stack every agent runs end to end. The live debate is how few you actually need: Anthropic leans on grep alone, Cursor adds a semantic index for ~12% on large repos — a disagreement about the corpus, not the loop.

**When the question has more than one answer.** Everything so far assumed the search can stop at the first good hit. Often it can't:

- **Set-valued questions** — "find every place we validate user input." The answer is a *set*, and a partial set is a wrong answer, because the next step edits all of them. Greedy traversal is dangerous here because it looks successful: it finds one valid site and stops, with no signal that more exist.
- **Exploratory questions** — "what in this knowledge base bears on X?" There is no fixed answer; the value is coverage and the connections surfaced along the way.

Two strategies, and which you reach for depends on the tools you have. **If you have an exact Expand, enumerate** — LSP's find-references returns every caller in one call, complete by construction; this is the moment exact tools repay their setup cost, because completeness is what fuzzy search cannot promise. **Otherwise, fan out over anchors** — and this is where Chapter 5's machinery does the work:

1. Pick several candidate entry points, not one.
2. Launch an explorer from each — its own context window, read-only tools, running independently (the sub-agent of §5.1).
3. Have a lead agent combine the results, looking at the *paths* the explorers took, not only their final answers.

Each choice earns its place. Several anchors mean a bad starting point no longer ruins the search — it returns one weak report among several. Independent explorers give breadth — many frontiers advancing at once instead of one deep walk. And synthesizing paths rather than endpoints is where insight comes from: when two explorers that started in different places keep arriving at the same node, that agreement is evidence no single walk could produce. Fan-out also gives exploratory search a budget knob it otherwise lacks — more anchors, more turns, more parallel probes buy more coverage — and a stopping rule when you can't enumerate: stop when fresh walks stop finding anything new. This is the §5.2 context firewall applied to search (explorers return summaries, not raw findings, so listings and near-misses stay out of the lead's window), and the same shape appears in research systems for knowledge-graph question answering and in production (Claude Code's Explore agents, the multi-agent research system of §5.2), arrived at independently.

**Building one.** Represent the corpus as nodes and edges; give the agent Entry, Expand, Read, and Map tools — and for most graphs you mount existing ones rather than writing them, via MCP (Ch. 7): **ripgrep** for lexical Entry/Expand, **tree-sitter/ast-grep** for structural Map/Expand, an LSP bridge like **Serena** for exact Expand on code. Let the model choose each probe from what it has already seen; prefer exact Expand where it exists; and for set-valued or exploratory questions, fan out across several anchors, synthesize their paths, and stop when new walks stop finding new things.

---

## 6. The Production Runtime

Between a correct loop and a shippable product sits a layer of engineering that the March 2026 Claude Code source leak made fully legible for the first time: 512,000 lines of TypeScript whose consensus reading was that *the harness layer, not the model, is where the product lives*. This chapter compresses that layer — including permissions, which deserve awareness more than depth.

### 6.1 Streaming, steering, sessions

The blocking `run()` of Chapter 3 becomes an **async generator**: the loop *yields* typed events (text deltas, tool-start, tool-result, completion) as they occur. Three product capabilities fall out: live rendering; **steering** — the user interrupts mid-task and injects a correction, requiring the loop to be cancellable between and during steps; and **session persistence** — because the append-only event log (the *record* of §4.1) is serializable, any run can be paused, resumed, branched, or audited. The log is the source of truth; the window is a view.

### 6.2 Hooks

A **hook** is a callback registered at a named lifecycle point — before-model-call, pre-tool, post-tool, on-session-start, on-commit. Hooks are middleware for the loop: logging, guardrails, input mutation, security review, all without touching the loop body. They matter doubly because they are the *user-facing extension seam*: modern harnesses let end users register hooks (e.g., "run the linter after every edit; block the commit if it fails"), making the harness programmable without forking it.

### 6.3 Permissions, compressed

Dangerous tools (shell, file writes, payments) sit behind a **permission gate**. The naive gate is a y/N prompt; the production gate is a *policy engine*: per-tool, per-argument rules (allow `Bash(git status:*)`, deny network commands), default-ask on anything unmatched. The depth hides in one fact: judging whether a shell command matches a rule requires *parsing shell semantics* — Claude Code's bash gate is ~9,700 lines with 22 validators and a tree-sitter AST of every command — and the leak documented the canonical failure mode, a **parser differential**: the validator and bash tokenized carriage returns differently, so a crafted command could pass the rule check while bash executed something else. The transferable lessons, and all you need to retain: permissions inherit the full hardness of language parsing; agent security is adversarial input hardening at *every* boundary (arguments, file contents, compaction — recall §4.2), not just sandboxing; and when in doubt, ask the human.

### 6.4 Telemetry, economics, and the cheapest-tool principle

Production harnesses instrument everything: per-step traces, token/cost accounting per sub-agent, failure-pattern queries over fleet telemetry (it was exactly such a query that caught the 250K-wasted-calls compaction bug of §3.2). Alongside observability sits a design principle the leak made concrete: Claude Code detects user frustration with a *regex* over ~20 phrases — no model call. **Use the cheapest mechanism that solves the problem**; reserve LLM calls for genuine language understanding, and let conventional engineering do everything else. A $0 regex beats a $0.01 model call at equal accuracy, and across a fleet that difference is real money.

### 6.5 The case study, synthesized

The event itself, briefly, because it anchors everything this chapter claims: on March 31, 2026, a debugging artifact (a source map pointing to an unprotected archive) shipped inside Claude Code's npm package, exposing the complete harness — ~512,000 lines of TypeScript across ~1,906 files. Within a day a clean-room Python rewrite of the core ("claw-code") had become one of the fastest-starred repos in GitHub history; within a week every analysis converged on the same reading: *the harness layer, not the model, is where the product lives*. It remains the best public ground truth on what a frontier harness actually contains.

The shipped architecture was exactly Chapters 3–6: a bootstrap, a central message/tool/budget loop, context-entropy management, three-tier memory, ~19 permission-gated sandboxed tools, hooks, natural-language swarm sub-agents, a verification agent, cache-boundary engineering, circuit breakers, regex-grade cheap paths, and a React terminal UI treated as seriously as the loop.

The *unshipped* code mapped the frontier. **KAIROS** is a fully built autonomous daemon mode — webhook triggers, five-minute cron cycles, push notifications — the agent as a persistent background process rather than a REPL you sit at. **ULTRAPLAN** offloads planning to a remote heavyweight-model session for up to half an hour and beams the plan back: heterogeneous routing (§5.3), productized.

Two footnotes keep it honest. Harness sophistication did not guarantee benchmark dominance — Claude Code ranked mid-pack on terminal-bench for some models, so the durable insight is the architecture pattern, not any one implementation. And the deepest moat is **co-design**: Anthropic trains Claude *on* Claude Code's tools and prompts, so harness and model evolve as a matched pair. Hold that for §10.3.

---

## 7. MCP: Tools over the Wire

Every tool so far has lived inside the harness's own process — a Python function the dispatch line calls directly. This chapter crosses the boundaries that in-process tools cannot, and it sits *before* the capstone deliberately: MCP is part of the harness proper, plumbing the loop must ship.

### 7.1 The problem and the architecture

**The problem.** Without a standard, every tool integration is bespoke: a GitHub tool, a Postgres tool, and a Slack tool each hand-wired into every harness — an $M \times N$ matrix of integrations. To see why, grant first that the obvious alternative is real: Chapter 2's `Tool` — schema plus local `fn` — can simply be shipped as a library (`pip install` a toolkit, register the functions), and for one agent in one language that is correct and common. But it binds the tool to the agent's *language*, runs it inside the agent's *process* (inheriting its dependencies, crashes, and security surface), and hands it the agent's *trust* (its credentials and address space). With $M$ harnesses and $N$ providers, every pairing needs its own port, and most never get built. The **Model Context Protocol (MCP)** — released by Anthropic in November 2024, donated to the Linux Foundation's Agentic AI Foundation in December 2025 — is what the package idea becomes when it must cross those three boundaries: the tool becomes a standalone **server** speaking a fixed JSON-RPC protocol; any **client** can connect, discover, and invoke it. Each provider implements once, each harness implements one client: $M + N$.

**The architecture.** Three roles: a **host** (Claude Code, an IDE, your harness) embeds one or more **clients**, each maintaining a connection to one **server**. Servers expose three primitives:

- **Tools** — exactly Chapter 2's (*name, description, input_schema*) triples, listed via `tools/list` and invoked via `tools/call`. From the model's perspective nothing changes; the harness translates MCP listings into the provider's wire dialect and back.
- **Resources** — addressable, readable data (a file, a database row, a log stream) the *host* can pull into context: application-controlled context, where tools are model-invoked action.
- **Prompts** — reusable, parameterized prompt templates the server offers (slash-command-like).

Clients reciprocate with two capabilities of their own: **sampling** (a server may request an LLM completion *through* the client, building agentic behavior without owning a model relationship or API key) and **elicitation** (a server may ask the user a structured question mid-operation). This bidirectionality is what makes MCP a session protocol rather than a tool registry. The rest of the chapter makes each role concrete: the wire format, then a complete server, then the client that connects them.

### 7.2 The wire and a server

**The wire: JSON-RPC.** *RPC* (remote procedure call) means making a function in another process callable by mailing it a message; *JSON-RPC* fixes the message shape and nothing else:

```json
→ {"jsonrpc":"2.0", "id":1, "method":"tools/call",
   "params":{"name":"read_file", "arguments":{"path":"x"}}}
← {"jsonrpc":"2.0", "id":1, "result":{"content":[{"type":"text","text":"…"}]}}
```

`method` names the remote function, `params` carries arguments, `id` is a correlation tag the response echoes (the job `tool_use_id` does in §2.1), and exactly one of `result`/`error` returns. It specifies no transport — the identical bytes ride a stdio pipe or an HTTP POST — which is why MCP chose it: the same reuse-a-boring-standard move as JSON Schema in §2.1.

**A server, in full.** "Server" does not mean datacenter: the default MCP server is a child process your harness spawns, conversing through stdin/stdout. With FastMCP, a complete one:

```python
from fastmcp import FastMCP
mcp = FastMCP("filesystem")

@mcp.tool()
def read_file(path: str, max_lines: int = 200) -> str:
    """Read a UTF-8 text file; returns numbered lines."""   # docstring → description
    with open(path) as f:
        return "".join(f"{i+1}\t{l}" for i, l in enumerate(f.readlines()[:max_lines]))

mcp.run()   # serve JSON-RPC over stdio
```

De-sugared, the library does two things already familiar. The decorator is §2.3's *derive-don't-write*: introspect the signature, build the JSON Schema, pair it with the function. And `run()` is a loop barely longer than its description:

```python
TOOLS = {"read_file": (spec, read_file)}        # built by the decorator

for line in sys.stdin:                          # one JSON-RPC request per line
    req = json.loads(line)
    if req["method"] == "tools/list":
        out = {"tools": [spec for spec, _ in TOOLS.values()]}
    elif req["method"] == "tools/call":
        spec, fn = TOOLS[req["params"]["name"]]
        out = {"content": [{"type": "text",
                            "text": str(fn(**req["params"]["arguments"]))}]}
    print(json.dumps({"jsonrpc": "2.0", "id": req["id"], "result": out}), flush=True)
```

Note the spec's shape — `{"name", "description", "inputSchema"}` — and what the server *doesn't* know: anything about Anthropic, OpenAI, or `tool_use` blocks. A server speaks only **neutral MCP**, ever.

### 7.3 The client: config, four jobs, lifecycle

First, how a harness even knows servers exist: it doesn't, until told. There is no runtime discovery; every MCP-capable harness reads a **config file** at startup — user-edited JSON listing each server as a launch command (local) or a URL (remote). Claude Code's `.mcp.json`:

```json
{
  "mcpServers": {
    "filesystem": {"command": "npx",
                   "args": ["@modelcontextprotocol/server-filesystem", "/home/sam"]},
    "linear":     {"url": "https://mcp.linear.app/mcp"}
  }
}
```

"Adding an MCP server" to any harness means adding an entry here. With that in place, the harness's plumbing — deterministic code, no model involvement anywhere — does four jobs:

1. **Connect.** Per entry: `command` → spawn the server as a subprocess and hold its stdin/stdout pipes; `url` → open an HTTP session.
2. **Handshake + discover.** Send `initialize`, then `tools/list`; collect the neutral specs.
3. **Translate.** Rewrite each spec into *this* provider's dialect (§1.4) — `inputSchema` → `input_schema` for Anthropic; wrapped in `{"type":"function",…}` for OpenAI — and merge into the same `tools=[…]` as every local tool. Mostly a key-rename, since both sides are JSON Schema; the model cannot tell an MCP tool from a local one.
4. **Route.** When a `tool_use` block names an MCP-sourced tool, dispatch sends `tools/call` to the owning server and wraps the reply as a `tool_result`. In the loop's terms (§3.2): an MCP tool is a `Tool` whose `fn` is a JSON-RPC round-trip — one more executor behind the DISPATCH seam, implemented in fifteen lines in the capstone (Ch. 8).

**Lifecycle.** The "MCP client" is not a process — it is a library object *inside* the harness's process, holding a subprocess handle (or HTTP session) plus send/receive methods, created at startup from the config; "calling the client" is just the harness calling its own methods. Local servers are session-scoped: spawned when the harness starts, idle between calls (a process blocked on `stdin` costs nothing), terminated with the session, respawned from config next time. Only remote HTTP servers outlive your sessions, because someone else runs them.

One clarification, stated plainly: everything in this section is **harness plumbing that must exist before any of it works**. A harness without an MCP client — the config reader, the spawner, the translator, the router — simply cannot mount servers, no matter how capable its model. MCP support is a property of the harness, never of the model; when evaluating or building a harness, check for the plumbing before assuming the protocol.

### 7.4 One call end to end, and the boundaries

Three formats, three owners. Consistent with §1.2, *no code ever moves*: only schemas travel toward the model, only arguments travel toward the function.

```
SERVER (neutral MCP)          HARNESS (translator)              PROVIDER (its dialect)
spec: {name, description,
       inputSchema}  ─tools/list─▶ translate ─▶ {…input_schema} ─▶ rendered to the model
                                                                    as schema text (§1.2)
                                   ◀──────── tool_use {name, input}  parsed provider-side
run fn(**arguments) ◀─tools/call── route input to owning server      from trained format (§1.3)
return result ────────────────▶ wrap as tool_result ─▶ next turn
```

Keep the two schema-shaped travelers distinct: the **definition** (name/description/schema) flows *toward the model* so it knows what is callable; the model's **arguments** (`input`) flow *back through the harness to the function*. The schema is never sent to the function; the function never sees anything but arguments. And the per-provider formatting is the harness's job alone — which is exactly why one filesystem server works unchanged under Claude, GPT, and Gemini.

**Transports and cost.** Two transports: **stdio** for local child processes — zero network surface, the personal-tooling default — and **streamable HTTP** with OAuth for remote servers. On cost, the default is self-hosted and free: thousands of open-source servers sit one `npx`/`pip install` away, and the protocol and registry are open. The hosted endpoints SaaS vendors run (Stripe, Atlassian, Linear) gate on your existing product subscription — where a paywall exists, it is the underlying service's, never MCP's.

### 7.5 When to build in-process vs. as a server

Build a tool *in-process* (a framework `@tool`, an Agent SDK custom tool, a plain §2.1 `Tool`) when it is private to one agent, in that agent's language, with light dependencies — simpler wins. Promote it to an *MCP server* the moment a boundary appears: multiple harnesses should share it (language boundary), it carries heavy or conflicting dependencies (process boundary), it holds credentials worth isolating (trust boundary), or you intend to publish it. The asset framing is the point: an in-process tool is a feature of one agent; an MCP server is infrastructure every future harness mounts for free. The two compose — prototype in-process, promote what proves valuable.

**Security posture.** The ease cuts both ways: a server runs with your credentials and your agent executes its outputs, so treat one like an npm package that also holds your API keys — §7.6 takes up the supply-chain problem this created.

> *Tempting to think MCP unified the tool-calling format models are trained on, but it did not and could not — each lab still trains on its own token format (Chapter 1). MCP standardizes the harness↔tool edge; the model↔harness edge remains each provider's own:*
> $$\text{model} \xleftrightarrow{\text{provider's dialect}} \text{harness} \xleftrightarrow{\text{MCP}} \text{tool servers}$$
> *The model never sees MCP at all — by the time schemas reach it, they are provider-format tokens.*

### 7.6 State of the protocol (mid-2026) and where it's going

Adoption crossed the tipping point in 2025: OpenAI (March), Google DeepMind (April), then effectively every IDE and harness; the official registry (launched September 2025) holds ~10,000 server records, with tens of thousands of community servers on GitHub. Governance moved to neutral ground with the Linux Foundation donation. Two spec waves matter for anyone building now:

- **2025-11-25 (current stable):** async **tasks** (long-running tool work with polling semantics), enhanced sampling, elicitation, an extensions system, and hardened OAuth (servers as Resource Servers, mandatory resource indicators).
- **2026-07-28 (release candidate, final due July 2026):** the largest revision since launch — a **stateless protocol core** (dropping the session handshake so remote servers scale behind ordinary load-balanced HTTP), **Tasks** formalized as an extension, **MCP Apps** (servers can ship interactive UI rendered by the host — tools that return interfaces, not just strings), authorization aligned tightly with OAuth/OIDC (OpenID Connect) practice, and a formal deprecation policy. The arc is clear: from a local-first developer protocol toward boring, load-balancer-friendly enterprise infrastructure.

The honest counterweight: MCP's growth created a supply-chain security problem before it created a verification culture — thousands of unaudited servers installed with full agent privileges, real incidents of exposed credential-bearing endpoints at scale, and a registry that does not yet capture trust metadata (audits, signing, SLAs are on the roadmap). Treat MCP servers exactly as you treat npm packages, with the added twist that they hold *your* credentials and your agent executes *their* outputs. Tool results are untrusted input (recall §4.2 and §6.3); that posture is non-negotiable.

---

## 8. Capstone: The Whole Harness in One File

Everything in Chapters 1–7 lands in one of the **five phases of a single turn** named back in §3.2 — executed in order, every iteration of the loop:

```
ASSEMBLE ──▶ CALL ──▶ EMIT ──▶ DISPATCH ──▶ RECORD ──▶ (loop)
```

Each phase is a *seam*: future capabilities slot into a phase without touching the loop. A new context source (RAG, new memory tier) is another Assembler input; a new tool kind (MCP server, sub-agent, code-mode sandbox) is another executor behind Dispatch; a new guardrail is another hook. The loop body never changes — that is the future-proofing.

```python
import json, subprocess, anthropic
from subprocess import PIPE
from copy import deepcopy
from dataclasses import dataclass, field
from typing import Callable

# ───────────────────────── TOOL LAYER (Ch. 2) ─────────────────────────
@dataclass
class Tool:
    name: str
    description: str                      # §2.1: prompt, not documentation
    input_schema: dict                    # §2.1: JSON Schema (standard keywords)
    fn: Callable[..., str]                # §2.2: executes HERE, never provider-side
    requires_approval: bool = False       # §6.3: gate flag

    def spec(self):                       # what is SENT (fn stays home, §2.1)
        return {"name": self.name, "description": self.description,
                "input_schema": self.input_schema}

# §5.1: a sub-agent IS a tool — the type coincidence (run: str→str fits fn).
# Same seam absorbs MCP tools (fn = JSON-RPC call) and code-mode sandboxes.
def as_tool(agent, name, description) -> Tool:
    return Tool(name, description,
                {"type": "object", "properties": {"task": {"type": "string"}},
                 "required": ["task"]},
                fn=lambda task: agent.run_to_completion(task))   # context firewall §5.2

# ──────────────── MCP PLUMBING (Ch. 7): tools over a wire ────────────────
class McpClient:                          # §7.3: a library object, not a process
    def __init__(self, command, *args):   # one config entry, in code
        self.p = subprocess.Popen([command, *args], stdin=PIPE, stdout=PIPE, text=True)
        self.n = 0
    def rpc(self, method, params):        # §7.2: JSON-RPC over stdio pipes
        self.n += 1
        self.p.stdin.write(json.dumps({"jsonrpc": "2.0", "id": self.n,
                                       "method": method, "params": params}) + "\n")
        self.p.stdin.flush()
        return json.loads(self.p.stdout.readline())["result"]
    def tools(self) -> list[Tool]:        # §7.3: discover → translate → same Tool type
        def make_fn(name):                # fn = a JSON-RPC round-trip (DISPATCH seam)
            return lambda **args: self.rpc("tools/call",
                {"name": name, "arguments": args})["content"][0]["text"]
        return [Tool(t["name"], t["description"], t["inputSchema"], make_fn(t["name"]))
                for t in self.rpc("tools/list", {})["tools"]]

# ─────────────────────── POLICY & HOOKS (Ch. 6) ───────────────────────
class PermissionPolicy:                   # §6.3: rule-shaped, default-ask
    def __init__(self, approver=None): self.approver = approver
    def allows(self, tool: Tool, args: dict) -> bool:
        if not tool.requires_approval: return True
        return bool(self.approver and self.approver(tool.name, args))

class Hooks:                              # §6.2: middleware seam for the loop
    def __init__(self): self.registry = {}     # event -> [callbacks]
    def on(self, event, cb): self.registry.setdefault(event, []).append(cb)
    def fire(self, event, **kw):
        for cb in self.registry.get(event, []): cb(**kw)

# ───────────────────── CONTEXT ASSEMBLY (Ch. 4) ─────────────────────
class ContextAssembler:
    """§4.1: the LOG is the durable record; this renders the WORKING SET."""
    def __init__(self, client, budget_tokens=120_000, keep_recent=6):
        self.client, self.budget, self.keep = client, budget_tokens, keep_recent

    def system_prompt(self, memory_files: list[str]) -> list[dict]:
        # §4.3 build artifact: stable identity first, memory next, volatile last
        head = "You are a careful agent. Verify work before declaring done."
        body = head + "\n\n" + "\n".join(memory_files)        # §4.5 durable tier
        # §9.1: skills' names+descriptions inject here too (progressive
        # disclosure); bodies are read later via file tools, scripts run via bash
        return [{"type": "text", "text": body,
                 "cache_control": {"type": "ephemeral", "ttl": "1h"}}]  # §4.4 pinned head

    def working_set(self, log: list[dict]) -> list[dict]:
        msgs = log
        if self._tokens(msgs) > self.budget:                  # §4.2 compaction
            cut = max(1, len(msgs) - self.keep)
            while cut > 1 and msgs[cut]["role"] != "assistant":
                cut -= 1                                      # §4.2 pairing invariant
            summary = self._summarize(msgs[1:cut])            # model summarizes itself
            msgs = [msgs[0],
                    {"role": "user", "content": f"[Summary of earlier work]\n{summary}"},
                    *msgs[cut:]]
        out = deepcopy(msgs)                                  # §4.4: stamp a COPY
        blocks = out[-1]["content"]
        if isinstance(blocks, str):
            out[-1]["content"] = blocks = [{"type": "text", "text": blocks}]
        blocks[-1]["cache_control"] = {"type": "ephemeral"}   # §4.4 moving tail, 5m
        return out

    def _tokens(self, msgs):  # provider count endpoint in production
        return sum(len(str(m)) for m in msgs) // 4
    def _summarize(self, middle):
        r = self.client.messages.create(model="claude-haiku-4-5-20251001",  # §5.3 cheap-model routing
            max_tokens=800, messages=[{"role": "user", "content":
            "Summarize: decisions, learned facts, unfinished threads.\n" + str(middle)}])
        return "".join(b.text for b in r.content if b.type == "text")

# ─────────────────────────── THE HARNESS ───────────────────────────
class Agent:
    def __init__(self, tools, memory_files=(), model="claude-sonnet-4-20250514",
                 max_steps=40, policy=None, hooks=None):
        self.client = anthropic.Anthropic()                   # §1.4 SDK: phone line only
        self.tools = {t.name: t for t in tools}
        self.model, self.max_steps = model, max_steps
        self.policy = policy or PermissionPolicy()
        self.hooks  = hooks  or Hooks()
        self.assembler = ContextAssembler(self.client)
        self.memory_files = list(memory_files)
        self.log: list[dict] = []                             # §4.1/§6.1 source of truth
        self.telemetry = {"steps": 0, "cost_blocks": []}      # §6.4

    # §6.1: the loop is a GENERATOR — streaming, steering, interruption
    def run(self, task: str):
        self.log.append({"role": "user", "content": task})
        consecutive_failures = 0                              # §3.2 circuit breaker
        for _ in range(self.max_steps):                       # §3.2 outer budget
            # ── ASSEMBLE (Ch. 4) ──
            system = self.assembler.system_prompt(self.memory_files)
            messages = self.assembler.working_set(self.log)
            # ── CALL (Ch. 1) ──
            self.hooks.fire("before_model", messages=messages)        # §6.2
            r = self.client.messages.create(model=self.model, max_tokens=4096,
                    system=system, tools=[t.spec() for t in self.tools.values()],
                    messages=messages)
            self.log.append({"role": "assistant", "content": r.content})
            self._receipt(r.usage)                            # §4.4/§6.4 cache receipt
            # ── EMIT (Ch. 6) ──
            for b in r.content:
                if b.type == "text": yield ("text", b.text)   # caller renders / can interrupt
            if r.stop_reason != "tool_use":                   # §1.5/§3.1 model chose to stop
                return
            # ── DISPATCH (Ch. 2, 3, 5, 6) ──
            results = [self._dispatch(b) for b in r.content if b.type == "tool_use"]
            ok = not all(res.get("is_error") for res in results)
            consecutive_failures = 0 if ok else consecutive_failures + 1
            if consecutive_failures >= 3:                     # §3.2 three-strikes breaker
                yield ("halt", "circuit breaker: repeated tool failure"); return
            # ── RECORD (Ch. 4, 6) ──
            self.log.append({"role": "user", "content": results})
            self.telemetry["steps"] += 1
        yield ("halt", "max_steps reached")

    def _dispatch(self, block) -> dict:                       # §3.2 dispatch is TOTAL
        err = lambda msg: {"type": "tool_result", "tool_use_id": block.id,
                           "content": msg, "is_error": True}  # §3.2 errors are messages
        tool = self.tools.get(block.name)
        if tool is None:                       return err(f"Unknown tool: {block.name}")
        if not self.policy.allows(tool, block.input): return err("Denied by policy.")  # §6.3
        self.hooks.fire("before_tool", tool=tool, args=block.input)   # §6.2
        try:
            out = str(tool.fn(**block.input))                 # §2.1 triple equality
        except Exception as e:
            return err(f"{type(e).__name__}: {e} — check arguments and retry.")
        self.hooks.fire("after_tool", tool=tool, result=out)
        # §4.2 provenance: tool output is UNTRUSTED input, tagged as such
        return {"type": "tool_result", "tool_use_id": block.id,
                "content": f"<untrusted_tool_output>\n{out}\n</untrusted_tool_output>"}

    def _receipt(self, u):                                    # §4.4 Receipt, per turn
        self.telemetry["cost_blocks"].append(
            {"read": u.cache_read_input_tokens, "wrote": u.cache_creation_input_tokens,
             "uncached": u.input_tokens})                     # large 'uncached' ⇒ prefix broke

    def run_to_completion(self, task: str) -> str:            # blocking facade for §5.1
        return "".join(t for kind, t in self.run(task) if kind == "text")

    def save(self, path):                                     # §6.1 session persistence
        json.dump(self.log, open(path, "w"), default=str)

# ───────────── OUTSIDE THE LOOP: composition & evals ─────────────
worker  = Agent(tools=[Tool("read_file", "Read a UTF-8 file; returns numbered lines.",
                  {"type": "object", "properties": {"path": {"type": "string"}},
                   "required": ["path"]},
                  fn=lambda path: open(path).read()),
                  *McpClient("npx", "@modelcontextprotocol/server-filesystem")
                       .tools()])              # §7.3: local + MCP, indistinguishable
verifier = Agent(tools=[], memory_files=["Re-run checks yourself; the implementer's "
                  "word does not count (it is an LLM)."])      # §5.3 fresh-context critic
lead = Agent(
    tools=[as_tool(worker,   "worker",   "Delegate a file task; returns a summary."),
           as_tool(verifier, "verifier", "Independently verify finished work.")],
    memory_files=open("CLAUDE.md").read().splitlines(),        # §4.5 durable memory
    policy=PermissionPolicy(approver=lambda name, args:
           input(f"approve {name}({args})? [y/N] ") == "y"),   # §6.3 human-in-the-loop
)
lead.hooks.on("after_tool", lambda tool, result:
              print(f"[trace] {tool.name} -> {len(result)}B")) # §6.2 + §6.4 telemetry

def eval_suite(agent_factory, cases):                          # §2.4: OUTSIDE the loop
    return sum(case["verify"](agent_factory().run_to_completion(case["task"]))
               for case in cases) / len(cases)                 # the missing typechecker
```

**ASSEMBLE** is where the durable log becomes the working set: the system prompt is built (not hard-coded) from identity plus memory files (§4.3, §4.5), compaction fires only when over budget and only at a pairing-safe boundary (§4.2), and the two cache markers — pinned 1h head, moving 5m tail stamped on a copy — implement the whole of §4.4's hygiene. Any future context source (retrieval (§4.6), new memory tiers, environment snapshots) is a new input to this phase. Skills slot here too: their names and descriptions are injected at assembly (progressive disclosure, §9.1), while their bodies and bundled scripts are consumed later through the ordinary file-read and bash tools — knowledge enters through ASSEMBLE, never through the tool list.

**CALL** is the only line that touches the wire, and it shows the SDK doing exactly its §1.4 job — objects in, `Message` out — with the receipt check immediately auditing `usage` against §4.4's expected shape.

**EMIT** makes the loop a generator: text streams up as events, the caller can stop iterating (interruption) or inject a new task (steering), and nothing about the loop body had to know (§6.1).

**DISPATCH** is the seam that earns the future-proofing claim: local functions, sub-agents (`as_tool` — the §5.1 type coincidence), MCP servers (`McpClient.tools()` — all of Chapter 7's plumbing collapsed into fifteen lines), and code-mode sandboxes are all just different `fn`s behind the same total dispatch, which converts every failure into a model-readable message (§3.2), gates dangerous calls through policy (§6.3), fires hooks around execution (§6.2), and tags output as untrusted provenance (§4.2).

**RECORD** appends to the append-only log — the single source of truth that makes sessions saveable and resumable (§6.1) — and increments telemetry, with the consecutive-failure circuit breaker (§3.2) standing between a stuck tool and an unbounded bill.

Two things deliberately live **outside** the loop, and that placement is itself the lesson: the *eval suite* (§2.4) wraps the whole agent and scores end-to-end outcomes — it is the typechecker for everything above, not a phase within it — and *background memory consolidation* (§4.5) runs on a schedule between sessions, not within turns. What is *not* here also matters: production adds async/parallel dispatch, AST-level command parsing in the policy (§6.3), real token counting, retry-with-backoff in CALL, and A/B-measured prompt text (§6.4) — but every one of those is an upgrade *inside* a phase, never a change to the five-phase shape. The shape is the harness.

---

## 9. Skills and the Protocol Shelf

Chapters 2–8 built — and then compiled — one agent's vertical stack, with MCP as its tools-over-a-wire plumbing. This chapter widens to the rest of the horizontal layer: the open standards for knowledge and inter-agent reach. Together with MCP, this layer is where the most consequential standardization of the decade is happening — the protocols are becoming the stable ground while models and harnesses churn above and below.

### 9.1 Agent Skills: the knowledge standard

MCP standardizes *connectivity*; **Agent Skills** standardize *procedural knowledge*. A skill is a folder containing a `SKILL.md` — YAML frontmatter (`name`, plus a `description` tuned to tell the agent *when* the skill applies) over a markdown body of instructions — optionally bundling scripts, reference docs, and assets.

The load-bearing clarification: **a skill is not a tool and never enters the tool list.** No schema, no dispatch entry, no JSON-RPC. Skills ride entirely on tools the harness already has: the agent *reads* `SKILL.md` with its file-read tool, and bundled scripts *run through its bash tool* — a skills-capable harness therefore requires both. The clean division: **MCP extends what an agent can *do*; skills extend what it *knows*.** The first is tool plumbing (the capstone's DISPATCH seam); the second is context (its ASSEMBLE phase).

Equipping a harness is correspondingly minimal — four ingredients: (1) a **directory convention** to scan (per-project, per-user, plugin folders — the skills-equivalent of MCP's config file); (2) a **frontmatter parser**; (3) **injection of names + descriptions into the system prompt** at assembly — roughly 30–100 tokens per skill, so dozens of skills cost less context than one activated body; (4) the **file-read and bash tools** for activation and execution, plus ideally a permission gate, since a skill is instructions your agent will follow and code it may run. That is the entire stack — a far lower bar than MCP's client, which is much of why the format spread so fast.

The mechanism is **progressive disclosure**, in three stages: *Discovery* (startup: names and descriptions only), *Activation* (task matches: the agent reads the full body just-in-time), *Execution* (follow the instructions; run scripts and read referenced files as needed). Bundled context is effectively unbounded because it is paid for only on use. A skill is, precisely, *prompt engineering packaged as a portable, discoverable artifact* — institutional knowledge ("how we write postmortems," "how to fill this PDF correctly") that survives across sessions and tools.

The standardization event was unusually fast: Anthropic shipped skills in October 2025, published the open spec (agentskills.io) on December 18, 2025, and within ninety days the format was read by 30+ tools across competing vendors — OpenAI's Codex, Google's Gemini CLI, VS Code/Copilot, Cursor, JetBrains — with marketplaces in the tens of thousands and total public skills estimated in the hundreds of thousands by early 2026. Concrete instances calibrate the genre: Anthropic's document-creation skills (pptx/docx/pdf folders teaching the library quirks of professional file output), a meta-level `skill-creator` skill that builds other skills, and — the highest-leverage private genre — personal procedural skills encoding *your* formats: how your meeting notes are structured, how your reports are voiced. The strategic read is the MCP playbook again: open the interoperability layer so competition moves to model quality. The security read is also the same, sharpened: early surveys found a meaningful fraction of community skills carrying vulnerabilities — curate skills like packages, because that is what they are.

### 9.2 The wider shelf

**A2A (Agent-to-Agent).** A Google-originated, now Linux-Foundation-governed protocol for *agents* discovering and messaging other agents across organizational boundaries — capability cards, task lifecycle — with IBM's older ACP (Agent Communication Protocol) effort merged in. It is the inter-*company* analog of Chapter 5's sub-agents. Real and growing, but a layer above where most builders operate today: watch it, don't wait for it.

**Code-mode / programmatic tool use.** Instead of one round-trip per tool call, the model writes a *script* that calls many tools (often via MCP) inside a sandbox — collapsing N round-trips into one. The motivating arithmetic, from Anthropic's own engineering write-up: loading every MCP tool definition upfront and routing every intermediate result through the context can consume windows on definitions alone; presenting tools as a code API with on-demand discovery cut one workflow's overhead from ~150K tokens to ~2K — roughly a 98% reduction. It reframes tools as an API surface for generated code, and is rapidly becoming a first-class alternative to block-by-block calling.

**Training-side standards.** Gym-style packaging of agent environments (OpenEnv; Harbor's task format) is converging with eval infrastructure — Chapter 10 picks this up.

The forward-looking summary of the layer: **MCP for connections, Skills for knowledge, A2A for reach** — open standards under neutral governance, all converging on one bet: the durable substrate of the agent economy is protocols, not any particular model or harness.

## 10. The Stack, Assembled

Chapters 1–9 built the middle of the stack and took both ends on faith. At the bottom, Chapter 1 black-boxed everything beneath the API as "the provider's serving stack" — an assumption this chapter now peels back: how do weights actually become an endpoint, and by what routes do you reach one? At the top, nothing has yet said how a finished agent is *judged* — what measurement looks like once everything Chapters 3–8 constructed is running. This is the bookends chapter: a brief dive under the hood, then a climb above the harness to the evaluation layer, placing along the way the dozen names that have appeared without a home (vLLM, Bedrock, Together, LiteLLM, Harbor). With both ends closed, the full map assembles (§10.5) — and Chapter 11 can turn to the only question left: how to actually build on this stack.

### 10.1 Below the API: inference engines

Chapter 1 attributed the serving-side work — applying the chat template, detecting and parsing tool-call tokens, constrained decoding — to "the provider's serving stack" and left it a black box. That box is an **inference engine**: the software that loads a model's weights onto GPUs and exposes them as an HTTP endpoint. Run one yourself on open weights and you become a provider — your machine now serves the same OpenAI-compatible API surface that Together or Fireworks sells, and everything in Chapters 2–8 proceeds against it unchanged. That is the sense in which an engine "turns a machine into an API."

Beyond Chapter 1's template/parse/constrain duties, engines own the *economics* of serving, which is its own engineering field: **continuous batching** (interleaving many concurrent requests through the GPU rather than running them one at a time) and KV-cache management — **PagedAttention**, the signature idea of vLLM, applies virtual-memory paging to attention state so cache memory fragments don't strand GPU capacity. The names to know: **vLLM** (the open-source default), **SGLang** (its main peer, strong prefix caching), **TensorRT-LLM** (NVIDIA's maximum-performance lane), and **llama.cpp/Ollama** at laptop scale.

### 10.2 Above the engines: four routes to a model

A harness needs an endpoint; there are exactly four ways to get one, differing in *who runs the engine and whose weights it serves*:

1. **Frontier lab APIs** — the labs' own endpoints (api.anthropic.com), proprietary weights on their internal serving stacks. The default.
2. **Hyperscaler resale** — the *same* proprietary models hosted inside AWS Bedrock / Google Vertex / Azure Foundry: cloud-native auth, billing, and compliance for organizations already living there. Same wire dialect; in the SDK, a one-line client-class swap (`AnthropicBedrock`).
3. **Open-weight inference providers** — Together, Fireworks, Groq, Cerebras, DeepInfra, Baseten: companies running §10.1's engines (customized, or custom silicon in Groq's case) over open weights, behind OpenAI-compatible endpoints. This is the engine layer wrapped in a business.
4. **Your own box** — an engine you run yourself, for control or research.

Spanning all four are **dialect shims and routers**. **LiteLLM** is a Python library (with an optional proxy-server mode) that wraps every provider's model SDK behind one OpenAI-format interface: you call `litellm.completion(model="anthropic/claude-…", messages=…, tools=…)`, and it rewrites the request into that provider's dialect on the way out and normalizes the response on the way back — one client, N providers, zero hand-written adapters. **OpenRouter** is the same idea as a hosted service: one API key and endpoint, routing to hundreds of models. Both buy breadth at the cost of lowest-common-denominator access to provider-specific features like fine-grained cache control. The disambiguation of this chapter's two most-confused names, now stated with both halves defined: *LiteLLM is a client-side translator — one client speaking to many providers' APIs; vLLM is server-side serving software — run it and your own machine becomes one of those providers.*

### 10.3 Coupling and measurement

Two principles govern how the layers interact.

**Syntax is portable; performance is coupled.** Any model swaps into any harness at the wire level (Chapter 1's dialects are thin). But models differ *behaviorally* — tool-calling eagerness, persistence, response to prompt phrasing — and serious harnesses are tuned to their model's habits, while frontier labs train the model on the harness's own tools and prompts (co-design, §6.5). The harness×model pair, not either alone, is the unit of capability.

**Therefore measurement needs its own infrastructure.** This is §2.4's principle at fleet scale — the verifier-as-typechecker, industrialized. **Harbor** (from the terminal-bench team) is the emblematic piece: a framework that runs any agent harness inside containerized task environments at scale — thousands of parallel sandboxes via cloud providers — scores outcomes with per-task verifiers, and exports the same machinery for **RL rollouts**. One command does it: `harbor run --dataset terminal-bench@2.0 --agent claude-code --model ...` boots the containers, drops the named harness into each task, and scores the results. (Note the deliberate double meaning: Harbor calls itself a harness too — the *evaluation* harness wrapping the *agent* harness, one level up.)

Because capability lives in a coupled pair, there are exactly **three ways to design the experiment**, each controlling one factor to measure the other:

1. **Fixed harness, vary the model.** Plug each model into the same deliberately minimal, model-agnostic scaffold — this is what **Terminus 2** exists for: a single tool (a headless terminal driven by bash commands), any frontier or open model drops in unchanged, and the harness-tuning confound vanishes. This regime measures *models*.
2. **Fixed model, vary the harness.** Hold the model constant and swap the scaffold code — the "meta-harness" regime, isolating how much the control strategy itself contributes. This regime measures *harnesses*.
3. **Harness + model as shipped.** Evaluate the packages people actually use — Claude Code, Codex CLI, OpenHands — both factors entangled by design. This regime measures *products*, and it is the leaderboard's default unit.

One closing convergence for anyone with RL ambitions: an eval framework that produces (trajectory, reward) pairs at scale *is* an RL environment generator. Evaluation and training infrastructure have become the same object.

### 10.4 The supply chain the convergence implies

The (environment, verifier) object of §10.3 is now a *product*, and an industry has formed to sell it. This is the **training-data and RL-environments supply chain**: the companies that sell frontier labs the human expertise, graded tasks, and interactive environments their post-training consumes.

Two kinds of player are converging on it. The chatbot era's data-labeling giants are pivoting from annotation into **RL environments** — simulated task worlds with verifiers and reward signals: Scale AI (the ~$29B archetype), Surge (reportedly past $1B in annual revenue serving every major lab), Mercor (expert marketplace), and Snorkel (programmatic-supervision lineage). Racing them are environment pure-plays: Mechanize, and Prime Intellect, whose open Environments Hub and `verifiers` library aim to be the Hugging Face of the category. The demand side is real — labs have reportedly discussed environment budgets north of $1B per year.

The map thus closes into a loop: harnesses generate trajectories → eval infrastructure scores them → the supply chain industrializes the environments → the resulting models go back into harnesses. If you work on RL, this is the layer where the agent stack and the training stack are now the same stack.

### 10.5 The map

Every layer of the course, assembled — read it bottom-up, the order it was built:

```
EVALUATION / RL LAYER        Harbor, terminal-bench, custom evals (§10.3)
  measures ↓ and generates rollouts from ↓     ← fed by the supply chain (§10.4)
─────────────────────────────────────────────────────────────────
AGENT HARNESS (Ch. 3–8)      the loop · context engineering · permissions
                             orchestration · hooks · sessions · telemetry
  speaks MCP (Ch. 7) / Skills (Ch. 9) ←→ tool servers, skill folders, other agents
  speaks provider dialect (Ch. 1) ↓ via:
─────────────────────────────────────────────────────────────────
MODEL ACCESS (§10.2)         native SDK (anthropic, openai)
                             │ or LiteLLM / OpenRouter (dialect shims/routers)
─────────────────────────────────────────────────────────────────
SERVING ENDPOINT (§10.2)     frontier lab API (api.anthropic.com)
                             │ hyperscaler resale (Bedrock / Vertex / Azure)
                             │ open-weight host (Together, Groq, your box)
                                └─ running an INFERENCE ENGINE (§10.1):
                                   chat template · token↔JSON parsing ·
                                   constrained decoding · KV management
─────────────────────────────────────────────────────────────────
MODEL (Ch. 1)                f_θ : tokens → distribution over tokens
```

---

## 11. Building Agents Now

Everything above is load-bearing context for one practical question: **it is mid-2026 — how do you actually build an agent?** The honest answer is a decision procedure, not a framework recommendation. There are a handful of routes, ordered roughly by how much you build yourself; the skill is matching the route to the problem, and the most common error — by a wide margin — is choosing a heavier route than the problem needs. The chapter walks the routes from lightest to heaviest, then covers the practices common to all of them.

### 11.0 First decide scope, then sourcing

Two questions, in order. They are different questions, and most failed projects lose on the first one before any vendor is chosen.

**Scope: what control structure does the task even need?** Place it on the spectrum from *one call* to *workflow* to *agent*.

- **A single model call** handles more than people expect: classify this ticket, extract these fields, draft this reply, summarize this document. No loop, no tools, no orchestration — just a prompt and a structured output. If one well-built call with a good prompt solves it, you are done; everything below is overkill. A surprising share of "AI features" are exactly this and nothing more.
- **A workflow** is the right shape when the steps are knowable in advance — fetch, transform, summarize, send — but there's more than one of them. Your code owns the control flow and calls the model only for the steps that need language. Workflows are cheaper, debuggable, and predictable. A large fraction of "agent" projects are workflows wearing a costume, and demoting them is usually an upgrade.
- **A true agent** — model-directed control flow, the Chapter 3 loop — is for tasks where the path is genuinely unknowable upfront: open-ended debugging, research, multi-step operations over messy environments where the next step depends on what the last one returned. This is the only case that needs the loop, and it is the expensive case.

Anthropic's builder guidance has been consistent since 2024: use the simplest control structure that solves the problem, and add autonomy only when the task demands it.

**Sourcing: given the scope, who supplies the machinery?** This is what the routes answer. Once you know you need a workflow or an agent, the routes run lightest to heaviest, and the discipline is to take the lightest one that works:

| # | Route | What you build | Effort to build | Where the value/leverage is |
|---|---|---|---|---|
| 0 | **A single model call** | A prompt and a structured-output schema | Trivial | Most "AI features" are just this; everything below is overkill until it isn't |
| — | **A workflow** | Code that owns control flow, calling the model for the language steps | Low | Cheap, predictable, debuggable; the right home for knowable-in-advance steps |
| 1 | **Configure a general agent** | A config: memory file, skills, MCP servers, hooks | Lowest agent option — hours to days | You inherit a frontier harness for free; spend effort on knowledge, not plumbing |
| 2 | **Harness as a library** (Agent SDK) | Your tools + prompts + policy; harness inherited | Low–medium | The agent runs inside *your* product/pipeline; you write only the delta |
| 3 | **Orchestration framework** | An explicit graph/state machine of steps | Medium | Auditability, durability, model-agnosticism for complex workflows |
| 4 | **Raw loop** | Chapter 3 from scratch | High (and you re-earn Ch. 4–6) | Total control of every token; research and learning |
| 5 | **Vertical scaffold** | A whole domain-specialized product | Highest — a company | The domain layers (data, integrations, evals) are the moat |
| 6 | **Buy** | Nothing; you subscribe | None | Speed, when the capability isn't yours to differentiate on |

The first two rows (Route 0 and the workflow) are the *scope* tiers from above, included so the table is the whole spectrum in one place; Routes 1–6 are the *sourcing* options for when scope has settled on "agent." 

The table gives a default, not a verdict — a hard latency budget, a cost ceiling, or your team's existing skills can justify overriding it. Just make the override a decision, not a drift. Route 5 is the odd one out: it is less a route than an industry, and if you're building one, its *internals* recurse back through this same table (usually landing on 2 or 4). Routes 1, 2, 3, and 4 each get a "when you need it / how to start / what to avoid" treatment below; Routes 5 and 6 get the strategic version.

### 11.1 Route 1 — Don't build: configure a general agent

The most underrated option. General-purpose harnesses (Claude Code being the archetype; Codex CLI, Gemini CLI, and OpenHands in the same family) are programmable platforms, and the protocol layer of Chapter 7 is their configuration language. A "custom agent" is often just a memory file (`CLAUDE.md`) carrying standing instructions (§4.5), a set of skills encoding your procedures (§9.1), MCP servers mounting your data and actions (§7.1), hooks enforcing guardrails (§6.2), and declarative sub-agent definitions (§5.1). You inherit a frontier harness — compaction, cache discipline, permissions, verification patterns — for free, and co-design (§10.3) means the model is literally trained to perform well inside it. This route has the best capability-per-effort curve in the industry.

*Signals you're on this route:* the work is yours or your team's own (not embedded in a shipped product); a human is in the loop; you're automating *your* procedures rather than building someone else's feature.

*How to start* — add capability in this order, each step a response to an observed friction rather than a guess:

1. **Write the `CLAUDE.md` first**, and use the agent bare for a week before adding anything else. It reads like a role brief: *"You are an expert sales-operations agent. Your responsibilities include drafting follow-ups, updating the CRM, and flagging at-risk deals. Your context: we sell to mid-market FinTech; our tone is direct; never quote a price without manager approval."* You'll find most of what you thought you'd need to build, you don't.
2. **Add skills** (§9.1) for the procedures you repeat — the moment you've explained the same multi-step process twice, encode it once.
3. **Add MCP servers** (§7.1) for the data and actions you keep pasting in or doing by hand — the CRM, the calendar, the internal API.
4. **Add hooks** (§6.2) for the mistakes you keep catching — a guardrail is cheapest to add right after the error it prevents.

The progression is the point: you climb from a bare harness to a custom agent without writing harness code, and each rung is justified by a friction you actually hit.

*What to avoid:* building a custom harness because the general one is "almost right" — the gap is usually closable with a skill or a hook. The genuine graduation signal is narrow and specific: **you need the agent embedded in your own product or pipeline, running headless** (no human present), **multi-tenant** (serving many isolated users from one deployment, each of whose data and sessions must never bleed into another's), or behind a custom interface. Short of that, configure; don't build. And note the natural growth path: a Route-1 configuration is not a dead end but a *prototype of a Route-2 agent*. The `CLAUDE.md`, skills, and MCP servers you accrete here are exactly the inputs an Agent SDK consumes — so when you do hit the graduation signal, you don't restart, you lift the same config into a Route-2 harness and add only the embedding-in-your-product delta. Build at the lightest route that works; let it graduate when a real constraint forces it.

**Case study: Karpathy's autoresearch (March 2026).** The cleanest public demonstration of this route's ceiling. The project — an agent autonomously running ML experiments overnight on a single GPU — contains *no harness code at all*: its instructions are literally "spin up your Claude/Codex or whatever you want in this repo." The repo is three files: a fixed data-prep/eval module, the one training file the agent may edit, and `program.md` — the agent's standing instructions, which Karpathy calls "essentially a super lightweight skill" and which the *human* iterates as the project's real source code. Each experiment trains for a fixed 5-minute budget, scored by one metric (validation bits-per-byte); the agent keeps improvements and reverts regressions via git. Through this course's lenses: a rented Route-1 harness + a skill + a hand-built *verifiable environment* (fixed budget, scalar reward, constrained action space, git as the ratchet). All the engineering went into the metric and the constraints; none into the loop. That allocation is the lesson.

### 11.2 Route 2 — Harness as a library: the Agent SDK

When you do need the agent inside your own process, the current default is an **Agent SDK** — the production harness shipped as a library. Pin the naming collision first, because "SDK" does two jobs in this book. The *model SDK* of §1.4 (`anthropic`) is a thin API client: objects ↔ JSON ↔ HTTPS, no loop, no tools. An *Agent SDK* (the **Claude Agent SDK**, Python/TypeScript — renamed from "Claude Code SDK" in September 2025 to signal it isn't only for coding) is Chapters 3–8 as a library: the loop, a built-in tool suite (file read/write/edit, bash, glob/grep, web), context management and compaction, sessions, hooks, permissions, sub-agents, and first-class MCP and skills support, with a model SDK buried inside it as its CALL phase. You write the *delta* — your tools, your prompts, your policy — and inherit the harness engineering.

*Signals you're on this route:* the agent ships inside your product; it runs headless or scheduled; it's multi-tenant; you need a custom UI over it. Anything where "open a terminal and run Claude Code" is not an acceptable answer.

*How to start:* register your custom tools as in-process MCP servers — a decorated function with a typed signature, schema derived automatically (§2.3). Start with the built-in tools plus two or three of your own; resist adding more until evals show a gap. Wire a permission callback and a cost/step breaker before you wire anything clever. Treat the SDK's defaults (its compaction, its system prompt scaffolding) as good until measured otherwise.

*What to avoid:* re-implementing what the SDK already does because you want to "understand it" (understand it by reading Chapter 8, not by shipping a reimplementation); over-tooling the agent on day one; and forgetting that **a product built on the SDK cannot bill end-users through their consumer subscriptions** — products use API-key or cloud billing. Two more operational facts current as of June 2026: subscription plans meter Agent SDK usage against a dedicated monthly credit pool separate from interactive use (effective June 15, 2026); and Anthropic offers **Managed Agents** (April 2026) — the same harness as a hosted REST API where Anthropic runs the loop, sandbox, and session log, for teams that want the agent without operating the infrastructure. Elsewhere: OpenAI's Agents SDK (primitives: agents, handoffs, guardrails; plus AgentKit) and Google's ADK (Vertex-integrated). Pick the native SDK of the model family you've committed to — deepest integration, least code.

### 11.3 Route 3 — Orchestration frameworks: when you want the structure explicit

Routes 1 and 2 hand control flow to the model inside a loop. A framework is what you reach for when you want the control flow to be *explicit and inspectable* — written down as a graph of steps you can see, test, pause, and resume — rather than emergent from the model's choices. This is the right trade when the task is more *workflow* than open-ended agent, when failures must be auditable, or when you cannot tie yourself to one model vendor. The cost is an abstraction layer whose source you will eventually need to read. The five with real production gravity in mid-2026, each stated as *what it is and the problem it solves*:

- **LangGraph** — you describe the agent as a state machine: nodes are steps, edges are transitions, and the framework checkpoints state at each node. The problem it solves is **durability and auditability**: a long workflow can pause for human approval, survive a crash and resume from the last checkpoint, and be inspected step by step afterward. This is why it shows up in regulated enterprises (banks, large platforms) where "what exactly did the agent do, and can it resume?" is a requirement.
- **Pydantic AI** — a thin, type-first layer for teams already living in typed Python. The problem it solves is **trust at the boundaries**: tool inputs and the agent's final output are validated against Python type schemas, so a malformed result fails loudly at the edge instead of corrupting something downstream. It's the FastAPI sensibility applied to agents — reach for it when the agent is one component inside a typed service.
- **CrewAI** — you define a small team of role-labeled agents ("researcher," "writer," "reviewer") that hand work to each other. The problem it solves is **fast prototyping of multi-agent setups**: it's the quickest way to stand up a "team of agents" and see if the shape works, at the cost of less control than a hand-built orchestrator.
- **Microsoft Agent Framework** — Microsoft's two earlier efforts (AutoGen and Semantic Kernel) merged into one. The problem it solves is **being inside the Microsoft enterprise stack**: if your shop is .NET and Azure, this is the lane with the deepest integration and the institutional support to match.
- **smolagents** — a minimal framework built around the *code-mode* idea (§9.2): instead of emitting one tool call at a time, the model writes a short program that calls several tools at once. The problem it solves is **tool-call overhead** for tool-heavy tasks, in as little framework as possible.

*Signals you're on this route:* you find yourself drawing the agent's logic as a flowchart and wanting the code to match the flowchart; auditors or regulators will ask what happened; resumability after a crash is a real requirement; or model-agnosticism is non-negotiable.

*How to start and what to avoid:* prototype the graph with the smallest framework that fits, and write down the state that flows between nodes before writing the nodes. The common pitfall is reaching for a framework's heavy machinery (multi-agent graphs, elaborate routing) for a task that was a workflow or a Route-1 config all along — the framework's expressiveness invites overbuilding. With MCP as the tool layer, switching frameworks later is cheaper than it used to be (connectors port), so don't agonize over the choice; agonize over whether you need one at all.

### 11.4 Route 4 — The raw loop: when you must own every token

Hand-rolling Chapter 3 is rare in production and common in two specific places. Be precise about why, because "just write the loop" is romantic advice that wastes weeks when misapplied.

The decisive question is: **do you need to control, observe, or modify the loop's internals themselves** — not just the agent's tools and prompts, but the mechanics of context assembly, the sampling, the token stream? If yes, every higher route is in your way, because their entire value proposition is *hiding* those internals. The concrete cases:

- **Research.** If you are building an RL environment, studying harness behavior, or measuring how a model uses context, the loop is your *experimental apparatus*. You need to log every token entering the context, intervene between turns, swap the compaction strategy, inject controlled perturbations — things an SDK actively prevents. Karpathy's autoresearch could rent a harness because it was experimenting *one level up*, on the environment; if you are experimenting on the harness itself, you must own it.
- **Hard deployment constraints.** An environment too locked-down for the SDK's dependencies, an exotic runtime, an air-gapped box — sometimes the 40-line loop and a model SDK are the only things that fit.
- **Learning.** Everyone serious should write the loop once. It permanently demystifies the field: after you've built ASSEMBLE → CALL → EMIT → DISPATCH → RECORD by hand, every framework and SDK becomes legible as "someone's opinionated packaging of these five phases." This is a one-time investment, not a production stance.

*What to avoid:* hand-rolling for production because it feels more "real." You will reimplement compaction, cache discipline, permissions, and session persistence — Chapters 4 through 6 — and getting them right is months of work the SDK already did. The honest test: if you cannot name the specific internal you need to control, you do not need this route. Build the loop once to learn; reach for Route 1 or 2 to ship.

### 11.5 Route 5 — The vertical scaffold: when the harness *is* the company

The largest commercial expression of this whole course is a category of its own: companies whose entire product is a **proprietary, domain-specific harness** — a scaffold so fused to one profession's work that a general agent cannot compete inside it. A few reference points across domains: Harvey in law (~$195M ARR by end-2025, valued around $11B), Abridge turning patient-visit audio into clinical notes wired into hospital records, Sierra resolving customer-service conversations and priced per *outcome* rather than per seat, Cursor and Devin in code, Lovable generating whole applications. These are not the thin "GPT wrappers" the term once implied; they are the entire SOTA checklist of Appendix B, specialized to a domain.

The instructive thing for a builder is not the list but the **anatomy** — the layers that turn a commodity loop into a defensible product, which double as the moat analysis:

1. **Domain tools and integration depth** — the agent speaks the systems of record the profession already lives in (legal document management, hospital electronic health records, CRM backends). Years of unglamorous integration work a horizontal agent can't shortcut.
2. **Proprietary context** — retrieval over data competitors don't have, compounding with use: each case, each encounter, each matter improves the next. The data flywheel, consistently rated the category's most durable moat.
3. **Workflow encoding** — the multi-step professional procedure (intake → research → draft → cite-check → review) built as explicit orchestration, deliberately on the *workflow* end of §11.0 where the domain punishes improvisation.
4. **Eval and the last mile** — these markets pay for the gap between a 90% demo and 99%+ reliability, closed with domain eval suites, verification agents, and human-escalation design. The last mile *is* the product.
5. **Trust and compliance machinery** — audit trails, permissioning, regulatory posture; in law, medicine, and finance a sales prerequisite before it is an engineering one.
6. **Embedded distribution and outcome pricing** — the agent lives where the work happens and increasingly charges per resolved ticket or generated work-product, which only a scaffold confident in its eval numbers can afford.

**A worked example, deliberately silly, to show the layers fitting together.** Imagine **TaxidermyOS**, the agent platform for taxidermy studios. (The point of an absurd niche is that the *structure* is what generalizes, not the domain.) How it would use every control structure in this chapter:

- A **single call** drafts the customer-facing description of a finished mount from a few bullet points. No loop needed; it's one prompt.
- A **workflow** runs intake: photograph → species-identification model call → generate a standard care-and-pricing sheet → email the customer. Fixed steps, model only at the language-and-vision points.
- A **true agent** (the hard part) handles a restoration quote on a damaged heirloom mount: it must inspect photos, search the studio's history of similar restorations, reason about which techniques apply, and assemble a plan — an unknowable path, so it gets the loop.
- The **domain layers** are what make it a company rather than a prompt: an **MCP server** into the studio-management software (layer 1), a proprietary **retrieval** corpus of past mounts and what techniques worked (layer 2), the quoting and compliance procedure (wildlife-permit law is real) encoded as **skills and workflows** (layers 3, 5), an **eval suite** of historical jobs with known-good outcomes gating every change (layer 4), and per-mount **outcome pricing** wired into the studio's POS (layer 6).

Notice that TaxidermyOS isn't built on *one* route — it spans the whole table internally. The mount-description feature is **Route 0** (a single call); intake is a **workflow**; the restoration-quote agent is embedded in the product, headless and multi-tenant, so it's a **Route-2** Agent SDK deployment — and a mature scaffold may grow its own **orchestration layer** (Route 3) to make the quoting workflow auditable for the wildlife-permit compliance it needs, or even drop to a **raw loop** (Route 4) for the one component where it must control every token. That is the recursion the routing table promised: a Route-5 company is not a route but a *portfolio* of the lighter routes, chosen per component. TaxidermyOS is funny; the anatomy is not. Strip the taxidermy and it is exactly how Harvey, Abridge, and Sierra are built. The strategic tension every such company lives with is the **scaffolding half-life**: each frontier model release absorbs some of the *generic* scaffold (the planning tricks, the format coaxing, the error-recovery prompting), so value engineered against *model weakness* depreciates on someone else's release schedule. A moat built from prompt cleverness gets erased for free by the next model; a moat built from the layers a better model does *not* erase — integrations, proprietary data, workflow encoding, eval suites, distribution — does not, and the design goal is for model upgrades to make the product better rather than redundant. So for a builder, the question "where do agent startups actually live" has a clear answer: not in the loop, which is commodity, but in layers 1–6, which are domain knowledge wearing infrastructure.

### 11.6 Route 6 — Buy outright

For non-differentiating needs, the calculus completes: subscribe to a vertical scaffold (Route 5 from the buy side) or a hosted enterprise platform. The build-vs-buy line in 2026: build when the agent embodies *your* proprietary process or data advantage — when you could be the Route-5 company for your niche — and buy when it doesn't. Most capabilities most companies need are someone else's Route 5; paying for them is not defeat, it's focus.

### 11.7 What separates working agents from demos

The routes are about *sourcing* the machinery. These practices are about making whatever you sourced actually work, and they hold regardless of route. A demo proves the happy path exists; these are what close the distance to something you can depend on.

**Design tools for the model, not for engineers.** The agent-computer interface is as load-bearing as the model. Prefer few, orthogonal, clearly-described tools over many overlapping ones; name parameters unambiguously (`user_id`, not `user`); and write tool *error messages to be read by the model* — state what went wrong and what to try next, because that text is the model's only feedback channel (§3.2). Tool-output token efficiency is a real design axis: a tool that dumps 5,000 tokens of JSON when the model needs three fields is a bug. Anthropic's own guidance is to optimize tools empirically — have the model use them, watch where it stumbles, fix the interface.

**Write the system prompt as a spec, and treat it as measurable.** Not vibes — a stated contract of what the agent does, with what tools, under what constraints (§4.3). Because prompt phrasing shifts behavior in ways no type system catches, the only way to change it responsibly is to measure the change.

**Build evals from day one.** A dozen end-to-end task cases, each with a verifier, run on every change. This is §2.4's principle made routine: without a verifier you are tuning by anecdote, and every prompt or tool tweak is a coin flip you can't read. Use **probe-based evaluation** for the failures that don't show up in short tests — after a compaction or retrieval step, ask a targeted question that requires the specific information that should have survived; a wrong answer localizes the bug to context management rather than reasoning. This is the single practice that most separates teams that ship reliable agents from teams that demo well and then stall.

**Budget, gate, and sandbox.** Cost and step circuit breakers everywhere (§3.2); permission-gate the irreversible actions and sandbox execution (§6.3); treat every tool result, retrieved document, and skill as untrusted input that could carry an injection. The blast radius of an autonomous loop is your responsibility, not the model's.

**Mind the economics as a first-class concern.** Cache-friendly context ordering (§4.4), cheap-model routing for bulk steps (§5.3), code-mode for tool-heavy sequences (§9.2), and the cheapest-tool principle (§6.4). At hundreds of calls per session these are not micro-optimizations; they decide whether the per-task cost is sustainable.

**Let the log be the source of truth.** The append-only session transcript is three assets at once: your live debugging substrate, your eval seed corpus (real failures become test cases), and eventually your RL data (§10.4). Instrument it from the start; you cannot reconstruct it later.

The throughline: the model supplies intelligence, but reliability is supplied by the harness around it — the tools, the prompt, the evals, the guardrails. That is why two teams with identical model access ship agents of wildly different quality, and it is the same lesson the field rediscovered in Chapter 12's productivity data.

### 11.8 Chapter summary

Building an agent in 2026 is mostly *choosing how much of Chapters 3–8 to inherit rather than rewrite*, then spending your originality on the parts that encode what only you know. The scope question comes first — single call, workflow, or agent — and demoting an over-scoped project is usually a win. The sourcing question comes second, and the routes run lightest to heaviest: configure a general agent, embed an Agent SDK, reach for a framework when you need explicit and auditable structure, hand-roll only when you must own the loop's internals, and recognize the vertical scaffold as a company-sized version of everything here. Across all of them, the moat is never the loop — it's the tools, the data, the workflow encoding, and the evals, the parts that *get better when the model gets better*. The next chapter turns from building agents to working with them: once you can build or configure an agent, how do the most productive people actually operate, day to day, when the unit of work is no longer the prompt but the loop?

---

## 12. Working in Loops: The Operator's Layer

Chapter 11 was about building agents. This chapter is about *working*, given that agents exist — the practices the strongest operators have converged on by mid-2026, the products they use, and where each fits in the picture the rest of the book built.

Start with the sobriety check, because it frames everything. A February 2026 NBER survey of roughly 6,000 executives found 89% of firms reporting zero measurable productivity change from AI, while Anthropic's own coding-trends report says multi-agent setups don't make sense for about 95% of tasks. Yet a small set of operators report large, real gains. The difference is not model access — everyone has the same models. It is the infrastructure and habits around the model. This chapter is that layer.

### 12.1 The abstraction ladder: keystroke → prompt → loop

The clearest statement of the shift comes from two people at the center of it. Boris Cherny, who runs Claude Code, describes his own progression: he used to write code with autocomplete; then he ran several Claude sessions in parallel and his "coding" was prompting each one; now, in his words, he no longer prompts Claude directly — he writes *loops* that prompt Claude and decide what to do, and his job is to write the loops. Andrej Karpathy (who in 2026 joined Anthropic's pretraining team — explicitly to use Claude to make Claude better) describes the same flip from the research side: since December 2025 he writes almost no code by hand, instead "expressing his will" to several coding agents at once, each taking roughly twenty minutes on a well-scoped task while he reviews and redirects.

Peter Steinberger (the creator of OpenClaw, which §12.6 returns to) says the same thing as an instruction: *you shouldn't be prompting coding agents anymore — you should be designing loops that prompt your agents.* The unit of human work moved up a level: from the keystroke, to the prompt, to the loop — the same move as assembly to C to Python. Most people are still at the prompt level (and feel modern running two agents at once). The frontier is the level above: you stop being the thing that prompts and build the thing that prompts. In this book's terms, that is Chapter 3's loop run one level higher, with agents where tools used to be. Karpathy's framing of the bottleneck: in the GPU era an idle GPU was wasted capital; now idle *tokens* mean you are the bottleneck — you are not delegating fast enough. The skill being learned is parallelizing your judgment, not your typing.

### 12.2 What a loop is, and why it replaces prompting

Be precise about what "loop" means here, because it is more than a `while` statement. In the old workflow you wrote a prompt, read the reply, and wrote the next prompt — *you* were the control system, carrying the work from one step to the next, and the work stopped the moment you walked away. A loop is **a small system that does that carrying for you**: it finds the next piece of work, hands it to an agent, checks the result, records what's done, and decides what to do next — and you let *it* poke the agent instead of you. Addy Osmani's definition is the crisp one: loop engineering is replacing yourself as the person who prompts the agent, and designing the system that prompts it instead — a recursive goal where you state a purpose and the agent iterates until it's met. That is the literal sense in which people mean "I don't prompt anymore": they still author intent, but they author it once, as a *system and a success condition*, rather than as a stream of individual turns.

The two things a prompt-and-reply cycle keeps in your head are *what to do next* and *whether the last step was good enough*. A loop works precisely by moving both out of your head and into artifacts it can read: a **plan file** (or a queue, a backlog, a metric) says what to do next, and a **verifier** (tests, a score, acceptance criteria) says whether the last step passed. Once both are external, the human is no longer required between steps — which is the whole point.

The simplest possible instance is Geoffrey Huntley's **Ralph loop**, one line of bash, useful as the "hello world" of the idea:

```bash
while :; do cat PROMPT.md | claude -p ; done
```

`claude -p` runs Claude Code once, non-interactively; the `while` feeds it `PROMPT.md` forever. It works for the §4.1 reason: **progress lives in files and git, not in the context window.** Each pass starts with fresh context, reads the repository's current state and the plan file, advances one step, and commits — so the next pass sees that commit as its new baseline. State is on disk; the loop remembers nothing.

But Ralph is the *floor*, not the frontier, and conflating the two is the mistake. What Cherny and Steinberger are actually describing adds three things Ralph lacks: it is **multi-agent** (the loop dispatches several agents, not one), **scheduled** (it runs on a timer or trigger, not on your keypress — Ralph assumes your terminal stays open; the 2026 version assumes it doesn't), and **durable** (state in git, crash recovery, survives restarts). The honest framing comes from the people doing it: even Steinberger, who coined "stop prompting," posted a **$20,000-a-day token bill** and called unwatched overnight loops "the ultimate token burn machine," and the balanced practice most converge on keeps a human decision step in the cycle — fully removing yourself tends to produce slop. So the leverage point moved from prompt design to loop design, but "design the loop" includes designing where you stay in it.

### 12.3 Three loops worth studying

Three concrete loops, from simplest to most capable. They are the same machine — find work, do it, verify, checkpoint, repeat — at increasing levels of autonomy.

**1. The Ralph-style backlog loop (the simplest useful loop).** Point Ralph at a feature backlog. `PROMPT.md` says, roughly: "Read `IMPLEMENTATION_PLAN.md`, pick the highest-priority unfinished task, implement it, run the test suite; if the tests pass, check the task off and commit; if they fail, fix and retry." The `while` loop runs that against a fresh agent each pass. The *test suite* is the verifier and the *plan file's checkboxes* are the state — the two things you moved out of your head in §12.2. Practitioners have shipped real products running this overnight; its one failure mode is a weak verifier — if "done" isn't checked by something outside the model, the agent marks tasks complete that aren't. Reach for it when success is a list of tasks that each have a pass/fail test.

**2. Karpathy's autoresearch (the metric ratchet).** The clearest worked example — three files, no orchestration code. The repo:

- `prepare.py` — downloads the data, trains the tokenizer, and defines the scoring function (`evaluate_bpb`, validation bits-per-byte). **Immutable**: neither human nor agent ever edits it, so every experiment is measured against the identical yardstick.
- `train.py` — the model, optimizer, and training loop. **The only file the agent may edit** — architecture, hyperparameters, batch size, all fair game.
- `program.md` — the instructions, which Karpathy calls "essentially a super lightweight skill."

There is no `run.py`. The README says to "spin up your Claude/Codex or whatever you want in this repo" — *the coding agent is the loop*. You point an agent at the repo and tell it to read `program.md`, which spells out the protocol: create a branch `autoresearch/<tag>`, read the in-scope files, then repeat — edit `train.py` with one hypothesis, run a fixed **5-minute** training pass with output piped to a log, read back `val_bpb`, `git commit` if the score improved (that commit becomes the new baseline) or `git reset --hard` if it didn't, and on a crash read the last 50 lines of the log, attempt a fix, and retry. The git branch *is* the ratchet — a linear history where every commit is a verified improvement. Pointed at nanochat, a codebase Karpathy had already hand-tuned over years, it ran ~700 experiments over two days and found ~20 stacking improvements while he slept. Every design choice earns its place: one editable file keeps diffs reviewable, a fixed time budget makes experiments comparable, a single scalar metric removes ambiguity about "better," and keep-or-revert via git makes failure free. The pattern transfers to anything with an automatic score — search ranking, classification, even iteratively improving a `SKILL.md` against an eval. Reach for it when success is a number.

**3. The scheduled triage loop (the Osmani/Steinberger pattern — the frontier shape).** The first two are single-agent ratchets you kick off and watch. The version Steinberger and Osmani mean by "stop prompting" goes further: a loop that *finds its own work*, runs on a schedule, and dispatches multiple sub-agents — and it is assembled from pieces that now ship inside Claude Code and Codex rather than hand-written bash. The canonical shape, as Osmani describes his own:

1. **A scheduled automation wakes the loop** (a cron/Routine, not your keypress) and does discovery + triage — scans the inboxes that define "work" (new issues, failing CI, a backlog, alerts) and decides what is actionable. Triage is kept cheap; nothing heavier spawns unless the state says there's real work.
2. **For each actionable item, it opens an isolated git worktree** (§12.4) so parallel work never collides.
3. **An implementer sub-agent drafts the change** in that worktree; **a verifier sub-agent reviews it** against the project's skills and tests (the §5.3 maker/checker split).
4. **Connectors act on the result** — open the PR, update the ticket — via MCP (Chapter 7).
5. **A state file is the spine**: it records what was tried, what passed, what's still open, so tomorrow's run resumes where today's stopped (the durability Ralph lacked).
6. **A human gate** routes anything risky or ambiguous to your inbox with full context, while allowlisted-safe actions proceed.

You designed that once; you prompted none of its steps — that is Steinberger's point made literal, and because the pieces are the same across tools, the same design runs in Codex or Claude Code. Note what the human gate encodes: the loop does not delete you, it *relocates* you — from typing every step to deciding the few that need a decision. The sober coda is the same one its own advocates give: Steinberger, who coined the slogan, also posted a $20,000/day token bill, and most practitioners keep that human decision step precisely because skipping it produces slop. Reach for this shape when the work arrives continuously and the win is being always-on rather than fast on one task.

The honest limit on all three: they are **greedy** — each step must beat the last, so none can take a deliberate step backward to set up a larger gain, and none invents a novel direction. Karpathy is blunt that agents' raw ideas are mostly mediocre; the productivity comes from the ratchet running many cheap, verified attempts, not from brilliance per step. Loops grind a well-specified objective; they do not have the idea.

### 12.4 Running several agents at once



A single interactive session is capped by its context window and by your attention. To go wider you run several agents in parallel, which needs two things most people meet for the first time here — so, plainly:

**Git worktrees** are the piece people most often misunderstand, so to be exact about how they differ from ordinary branching: normally one git repository has *one* working directory, and `git checkout` rewrites that one directory's files to whatever branch you switch to — you can only have one branch's files on disk at a time. A worktree is a **second physical folder on your filesystem**, checked out to a different branch, sharing the same underlying `.git` history. `git worktree add ../proj-billing feat/billing` gives you a real second directory `proj-billing/` you can `ls` and edit while `proj-auth/` still sits beside it untouched — each with its own files, its own `node_modules`, its own running server. This is not a new branching scheme; it's the same branches, given **separate directories on disk**. Solo humans rarely need it (switching branches in one folder is fine).

It became essential now for one reason: two agents editing the *same* folder overwrite each other's files — the second write silently wins. Worktrees give each agent its own folder, so parallel agents have parallel *filesystems*, not just parallel branches. (Git even refuses to check out the same branch in two worktrees, to prevent exactly this collision.)

**Agent view** is Claude Code's dashboard for supervising background sessions (shipped May 2026). Run `claude agents`, or press the left arrow from any session, and you get one screen listing every background session — what each is doing, whether it needs your input, its last output — and you can reply inline or attach to one fully. You push a running session into the background with `/bg`, or start one already detached with `claude --bg "<task>"`. It exists because running several sessions used to mean juggling terminal tabs and a tmux grid by hand; this is the official command center for it.

With those two, the field's rule for *how* to split work:

- **Independent tasks → background agents in agent view.** Three unrelated jobs dispatched as three background sessions, each in its own worktree, reviewed as each finishes.
- **Repeatable jobs → subagents.** A reusable agent config in YAML (fixed model, prompt, toolset) for work you run constantly — code review against your style guide, test generation.
- **Coupled tasks → agent teams.** Several sessions coordinating through a shared task list with claiming and quality gates, for work with real dependencies.

Two limits keep it honest. The reliable ceiling in mid-2026 is roughly four to eight concurrent worktrees per person; past that the bottleneck is *your review capacity*, not the agents, so the thing to improve there is verification (tests, a validator agent), not more parallelism. And cost is linear — ten agents burn quota ten times faster. Parallelism is a purchase.

### 12.5 Where the work runs: the Claude surfaces

The recurring 2026 confusion is *which tool runs where*. The split that matters is **where the agent actually executes** and **what your phone is doing**, because there are two different remote stories that get conflated.

**Claude Code** is the coding agent — terminal, IDE, or desktop app, executing on your machine by default. There are two ways to reach it remotely, and they are not the same thing:

- **Remote Control** (Feb 2026): in a running local session, run `/rc` to get a QR code, scan it with the Claude phone app, and your phone becomes a *window into the session still running on your laptop*. Execution stays local — same files, same MCP servers, same project — and only the conversation routes through Anthropic's relay (an outbound HTTPS connection, no inbound port opened, so it works behind any firewall). The laptop must stay awake. This is how you steer Claude Code from your phone.
- **Claude Code on the web** (claude.ai/code): a genuinely different mode where the session runs on Anthropic's **cloud VMs against a fresh clone of your repo**, with no machine of yours involved — it survives your laptop sleeping. The tradeoff: it's a blank slate (no local database, cache, or config) and cannot touch your local files; it syncs with your code only through your git remote, like any clone.

**Claude Cowork** is the same agent loop for non-developers ("Claude Code without the code"), living only inside the Claude desktop app and running in a local sandbox (an isolated Linux VM on your Mac). It is not cloud-hosted and has no web equivalent: the app must be open and the machine awake. Its remote story is **Dispatch** (March 2026, research preview) — the Cowork analogue of Remote Control. You pair the phone app to your desktop Cowork session via QR code; you text a task, your *desktop* does the work, the result returns to your phone. So, directly: you do not use Dispatch for Claude Code — Dispatch is for Cowork, Remote Control is for Claude Code. (Both are previews; Dispatch in particular is reported around 50/50 reliability today.)

**Claude Managed Agents** (April 2026) is the genuinely hosted tier and the answer to "I want an agent that runs with no machine of mine involved at all": the Chapter 11 Route-2 harness as a service, where Anthropic runs the loop, sandbox, and session log behind a REST API, triggered on a schedule or event. Its May 2026 additions are this book's patterns shipped as product: **dreaming** (a scheduled pass that reviews past sessions and curates memory — §4.5 consolidation, productized) and **multi-agent orchestration** (a lead delegating to specialists on a shared filesystem — Chapter 5, productized).

**Claude Design** (Anthropic Labs, April 2026, research preview) is a different kind of surface — not an autonomous loop but a visual *canvas* for front-end work. You describe a UI, prototype, deck, or marketing page; it generates real runnable HTML/CSS/JS (not a mockup), and you refine it through chat, inline comments, and generated adjustment sliders. Two things make it more than a prompt-to-mockup toy: it can read a linked repo to extract your actual components, tokens, and styling so output matches your design system, and it exports to Claude Code (as well as Canva, PDF, PPTX, HTML) — so the canvas is the *exploration* front end and Code is where the generated bundle goes to become production code. The honest limit is that it is front-end only: no backend, database, auth, or server logic. Note it is distinct from the `frontend-design` *skill* of Appendix A — the skill makes any harness produce better-looking UI from the terminal; Claude Design is a whole visual workspace for people who'd rather not start in a terminal at all.

So, your two phone scenarios concretely. **Mac awake at home:** start a Claude Code session, run `/rc`, drive it from your phone all day — it executes on the Mac, you approve and redirect from the couch; for non-code work, the same shape via Cowork + Dispatch. **Nothing of yours running:** use Claude Code on the web — a cloud VM works a repo clone, and you start, steer, and end it from the browser or phone app with no laptop involved, accepting that it can't see your local working tree. The one architectural fact under all the consumer surfaces: Code-local, Cowork, and Dispatch all run *on your machine, under your identity, using your accounts* — the agent is an extension of you. Managed Agents and Code-on-web are where execution leaves your machine. The whole arc points away from the **REPL** (the classic type-it/read-it interactive prompt) toward the agent as a persistent process with triggers — the unshipped **KAIROS** daemon mode the leak revealed (§6.5).

### 12.6 Personal agents: OpenClaw and Hermes in the taxonomy

Outside the Claude surfaces, the breakout 2026 story is **persistent personal agents** — self-hosted processes you run on your own machine or a cheap always-on server, reachable from the chat apps you already use. Each is a clean, open instance of this entire course, so placing it precisely answers both "what actually is this?" and "what does it give me that Cowork doesn't?"

#### OpenClaw — the agentic loop as an open daemon

OpenClaw is the phenomenon (the viral Clawdbot → Moltbot → OpenClaw lineage, 230K+ GitHub stars; its steward, Peter Steinberger, is the same "stop prompting, write loops" voice from §12.1). The first thing to get right is its place in Chapter 11's taxonomy: OpenClaw is **its own harness**, not a configuration of someone else's, so it is a framework/raw-loop hybrid (Routes 3–4), **not** a configured general agent (Route 1). It runs its own loop and brings its own everything.

Its architecture is five components, and they map one-to-one onto this book:

- **Gateway** — a long-running daemon that accepts messages from any channel (Slack, WhatsApp, Telegram, Discord, SMS, webhooks) and routes them in. It does no reasoning; it is the ingress/egress surface. This is the piece a chat-only model has no equivalent of.
- **Brain** — its own agentic loop: compile a system prompt with the available tools, call the model, parse the tool calls, execute them, repeat until done. This is Chapter 3's loop — the **ReAct** pattern of interleaving reasoning with tool actions.
- **Memory** — context persisted in local markdown files (§4.1/§4.5), so it remembers across sessions and restarts.
- **Skills** — plug-in tools and procedures (Chapters 2 and 9), with a large community marketplace.
- **Heartbeat** — a scheduler that wakes the agent on timers and events rather than waiting for you to type — the trigger/daemon idea, and what makes it "always on."

It is model-agnostic — bring a key for Claude, GPT, or a local model via Ollama/vLLM (the routes-to-a-model of §10.2) — and it can even delegate its turn to a CLI harness like Claude Code or Codex instead of running its own Brain. That a viral hobbyist project independently arrived at exactly this book's components is strong evidence the components are real.

#### Hermes — the same daemon, plus a self-improvement loop

Hermes Agent (Nous Research; open-source, MIT) shares OpenClaw's whole shape — persistent daemon, model-agnostic, own loop — and earns its own section because its one addition is this course's frontier idea made concrete: a genuine **self-improvement loop in artifact space**. Two mechanisms produce it:

- **Three-tier memory** — a short-term working context, a persistent store, and a structured long-term layer — so it carries materially more across sessions than flat markdown notes.
- **A self-authored, curated skill library** — after completing tasks, Hermes *writes its own skills* (§9.1) into a growing library, and a background **curator** process tracks which skills actually get used and periodically spawns an auxiliary model to review, prune, and refine them.

That second mechanism is §9.1 skills plus §4.5 dreaming, closed into an autonomous loop — the agent authoring and grooming its own procedures over time. The clean one-line placement: where OpenClaw is "the agentic loop as an open, model-agnostic daemon," Hermes is "that, plus the autoresearch ratchet (§12.3) pointed at its own skill set." The two sober caveats from §12.5 apply in full: this is *artifact-space* improvement (the prompt-and-skill substrate compounds; the weights never change — real but bounded), and a self-authored, self-curated skill library is also a self-curated *attack surface*.

#### What these offer that Cowork doesn't — and what Cowork offers back

These are not strictly better or worse than Claude Cowork; they sit at a different point on the control/convenience trade. What the open personal agents give you:

- **Always-on, event-driven presence.** Cowork runs while its desktop app is open; OpenClaw/Hermes run as daemons on a server you can leave on, waking on schedules and inbound messages — a true persistent assistant, not a session you open.
- **Your messaging apps as the interface.** They meet you in Telegram, WhatsApp, Discord, or SMS, so the agent is reachable from anywhere without a Claude surface in front of you.
- **Model-agnosticism and local models.** Point them at any provider or a fully local model via Ollama/vLLM — useful for cost control, for data that can't leave your machine, or for avoiding single-vendor lock-in.
- **Total configurability and a self-host privacy posture.** Open source, every layer editable, all state in files you own — and with Hermes, a system that visibly adapts to you over time.

What Cowork gives back, and why it remains the right default for most people: Anthropic's harness with its compaction, cache discipline, and verification patterns built in; a real sandbox (an isolated VM) and a coherent permission model; computer-use that drives real desktop apps; and the fact that it is maintained and secured by a vendor rather than by you. The open agents' freedom is exactly their cost: an exec tool plus your credentials plus a community skill marketplace is the §6.3/§7.6/§9.1 attack surface assembled in one place, and you own the blast radius. Same anatomy across all three; different trust model and different owner of the risk. Choose the open daemons when always-on presence, your own chat channels, local models, or full control are the point; choose Cowork when you want the same capability with the sharp edges handled for you.

### 12.7 So what do you actually use, for what?

Concrete guidance, mapped to task:

- **A coding task you'll supervise:** Claude Code, interactive, one session. The default. Reach for parallelism only when you have several independent tasks queued.
- **Several independent coding tasks:** dispatch them as background sessions in agent view, one git worktree each; review as each finishes. This is the "four PRs by lunch" pattern, and review is your real ceiling.
- **A long autonomous objective with a clear metric:** a loop — Ralph for grinding a groomed backlog, an autoresearch-style ratchet for anything with an honest score. Define "done" as a verifier before you start it.
- **Non-coding desktop knowledge work** (decks, spreadsheets, research across your files): Cowork.
- **Designing or prototyping a front end** (a UI, landing page, dashboard, or deck you want to *see* and iterate visually): Claude Design — explore on the canvas, then export the bundle to Claude Code to wire up the real application.
- **Steering work from your phone while away from your desk:** Remote Control for a Claude Code session, Dispatch for a Cowork session — both keep executing on your awake machine; or Claude Code on the web if you want it on a cloud VM with no machine of yours involved.
- **An agent that must run with no machine of yours involved** (scheduled, triggered, hosted): Managed Agents, or a self-hosted OpenClaw on a cheap always-on server.
- **A personal always-on assistant wired to your messaging apps:** OpenClaw (or Hermes if you want the self-improving-skills bet), with eyes open about security.

And the way to actually get more productive, distilled from how Karpathy and Cherny describe their own days: move up the ladder deliberately. Stop hand-writing what an agent can do; write the prompt. Stop re-prompting what you've prompted twice; write the skill or the loop. Stop watching one agent when you have several independent tasks; dispatch them and review. The constraint that should bother you is an idle queue — work you could have delegated and didn't.

### 12.8 The operator's checklist

The practices that separate the operators with real gains from the 89% with none:

1. **Encode anything you've typed twice.** A standing instruction belongs in a memory file, a procedure in a skill (§9.1), a backlog in a plan file. The work you stop retyping is the work the loop can do without you.
2. **Keep state in files and git, not in a long session.** Fresh context each iteration beats a degrading one, and commits are your checkpoint and your resume point.
3. **Define "done" outside the model.** Tests, a verifier, acceptance criteria — a loop with no external score is the single most common way autonomous runs fail (§2.4).
4. **Plan before edits on anything non-trivial:** investigation → written plan → your review → execution. The cheapest steering happens before any file changes.
5. **Parallelize with isolation, and respect the ceiling.** One git worktree per concurrent task; treat four-to-eight parallel streams as the limit, and when you hit it, invest in verification (tests, validator agents), not more agents — past that point review is the bottleneck, not the model.
6. **Control the blast radius.** Permission-gate irreversible actions and sandbox execution (§6.3); treat every tool result, document, and skill as untrusted input; and know where your agent runs and under whose identity — local-and-yours (Code, Cowork) versus hosted (Managed Agents) is a real security distinction, not a packaging one.
7. **Watch the meter.** Parallelism multiplies spend linearly, and unwatched loops are how the $20k/day bills happen — cost and step breakers apply to your wallet (§3.2), and cheap-model routing plus cache-friendly context (§4.4, §6.4) keeps the per-task cost sustainable.
8. **Build the parts that get better when the model gets better.** The durable assets here — plan files, skills, verifiers, memory, the integrations you wire once — are exactly the ones each model upgrade makes *more* valuable, because a stronger model uses the same scaffolding better. Spend your effort there and let the rungs below you speed up on their own.

## Conclusion

We started at the bottom — a model is a pure function from a string to a string — and climbed one forced step at a time. Structure had to be flattened to tokens and parsed back, so tools needed a contract. A single call couldn't carry a task, so the contract went inside a loop. The loop's window filled, so context had to be engineered. One agent wasn't enough, so the loop learned to call itself. None of it shipped reliably, so a production runtime grew around it. Tools outgrew one process, so a protocol standardized the edge. And once an agent existed, the question became how to *build* one and how to *work* with one — which turned out to be the same question asked at two altitudes: how much of the machine do you inherit, and how far up do you move your own attention.

The thing to carry out of all of it: the model is the smallest part. The intelligence is rented and improving on someone else's schedule; what you build is everything around it — the tools, the context discipline, the verifiers, the guardrails, the encoded procedures. That scaffolding is simultaneously the source of an agent's reliability, the location of its moat, and the part that *appreciates* when the model improves, because a stronger model uses the same structure better. Two engineers with identical model access ship wildly different agents, and the difference is entirely in that layer.

So the practical posture the book argues for is the same at every scale: inherit aggressively, spend your originality narrowly. Don't rewrite the loop; configure the harness, mount a few good tools, write the procedures only you know, gate the dangerous, measure everything, and move your own work up the ladder from keystroke to prompt to loop as fast as your verifiers let you trust the level below. The names in Chapters 10 through 12 and the appendices will turn over within the year. The shape underneath them — a token function, a while-loop wearing engineering, an interchange standard, and a checker — is what keeps paying.

---

## Coda: What to Internalize vs. What to Re-Check

A book about a field moving this fast has to tell you which of its own sentences to trust in a year. So this closing section sorts everything in these pages into two piles by *half-life*. One pile is the **invariants** — the structural facts that fall out of what a model fundamentally is, which the book has flagged all along by giving each one a name (the rendering identity, the type coincidence, the five-phase turn, and so on). These are the load-bearing layer; if the prose around them ages, they will not, and they are what to actually memorize. The other pile is **everything dated** — product names, prices, rankings, company figures — which is real evidence for June 2026 and stale soon after. Here is the durable pile, collected, with the perishable pile and its decay rates noted at the end so you know what to re-check before relying on it.

The invariants:

1. **The rendering identity** (§1.2) — training-time template = serving-time template; "knowing a format" is weights and a string-formatter agreeing.
2. **The three-format theorem** (§1.4) — token format / wire dialect / harness-internal; nearly every confusion in this domain is a failure to keep them apart.
3. **The triple-equality contract** (§2.1) — schema properties = function parameters = emitted input keys.
4. **The execution-locality theorem** (§2.2) — the provider hosts the decision and the parsing; execution is always, structurally, yours.
5. **Structure fails loud, semantics fail silent** (§2.3) — and therefore:
6. **The verifier is the missing typechecker** (§2.4) — nothing is engineerable until measurable; eval suites are infrastructure, and verifier design is reward design.
7. **Errors are messages; budgets and breakers everywhere** (§3.2) — failure flows through the loop as information, and every retry mechanism gets its own bound.
8. **The log/working-set split and the pairing invariant** (§4.1–4.2) — history is a record, the window is a rendering, and tool_use/tool_result pairs are never severed. History is ephemeral; memory is durable (§4.5).
9. **The type coincidence** (§5.1) — fn : dict→str ≊ run : str→str, so orchestration is recursion, sub-agents are context firewalls, and the inter-agent API is natural language.
10. **The cheapest-tool principle** (§6.4) — reserve model calls for language understanding; let conventional engineering do the rest.
11. **MCP unifies supply, not training** (§7.1) — protocols standardize the harness↔tool edge; each lab's model↔harness edge remains its own.
12. **Syntax is portable; performance is coupled** (§10.3) — the harness×model pair is the unit of capability, which is why co-design is a moat and neutral harnesses exist for measurement.
13. **The scaffolding half-life** (§11.5) — value engineered against model weakness depreciates on someone else's release schedule; data, integrations, workflow encoding, evals, and distribution do not.
14. **The five-phase turn** (§3.2, Ch. 8) — ASSEMBLE → CALL → EMIT → DISPATCH → RECORD; every capability is an upgrade *inside* a phase, never a change to the shape. The phases are seams: new context sources extend ASSEMBLE, new tool kinds hide behind DISPATCH, new guardrails are hooks.

Everything else is weather, with rough decay rates: protocol-state and registry figures (§7.6) — months; SDK billing/metering and product packaging (§11.2) — months; company numbers and valuations (§11.5) — quarters; the ecosystem directory (Appendix C) — a quarter at most; the operator practices and product names of Ch. 12 — the fastest-moving stratum of all, weeks to months; leak-derived implementation details (Ch. 6) — already historical, kept because they are the best public *instances* of the invariants above. Read the numbered list as the course; read the rest as its evidence, dated June 2026.

---

## Appendix A: The High-Leverage Starter Kit (community-validated, June 2026)

Everything elsewhere in this book is principles; this appendix is the short list of specific, *adopted* artifacts the community has converged on, filtered first by adoption and second by relevance. Each entry says what it is, why it earns its place, and which section explains the mechanism. The fast-moving caveat from Appendix C (the ecosystem directory) applies doubly here — names churn; the *patterns* are the durable part.

### A.1 The starting setup, in order

The community's repeated advice is to add capability only when a friction demands it, in roughly this order (this is §11.1's progression made concrete):

1. **A lean `CLAUDE.md`.** The single highest-leverage one-time investment. The discipline that matters is *brevity as a performance requirement*: for each line ask "if I remove this, will the agent make a mistake?" — if not, cut it; if it's context-specific, move it to a skill. A bloated memory file makes instructions *more* likely to be ignored, not less (§4.3, §4.5).
2. **The three-server MCP starter pack** (§7) — see C.3.
3. **A few skills** for your recurring procedures — see C.2.
4. **Two or three hooks** for the mistakes you keep catching — see C.4.
5. **Subagents** once one agent's context or your review load is the ceiling — see C.5.

The meta-point everyone independently reports: the biggest leverage is almost never the community marketplace — it's the handful of skills, servers, and hooks *you* write for your own stack and your own repeated work. The marketplace is a starting template; your own taste, encoded, is the moat (§9.1, §11.5).

### A.2 Skills worth knowing

- **`obra/superpowers`** — the most-adopted community skill collection (≈41K GitHub stars), frequently ranked first. It encodes a full disciplined-engineer workflow: brainstorm → spec → plan → TDD → subagent review → merge. Worth studying as a reference for how a serious multi-step skill is structured even if you don't adopt it wholesale.
- **Anthropic's `frontend-design`** — among the single most-installed skills (110K+ weekly installs across Claude Code, Codex, Gemini CLI). It makes generated UI look intentional rather than templated; pair it with a stricter design-system check when consistency matters more than flair.
- **`skill-creator` / a skill-writing meta-skill** — the leverage multiplier: a skill that helps you write good `SKILL.md` files (tight routing description, deterministic scripts for deterministic work, one job per skill). If you anticipate more than ~5 recurring workflows, build or adopt this early so all your skills share a standard.
- **The autoresearch pattern as a skill** (§12.3) — Karpathy's `program.md` is, in his own words, "essentially a super lightweight skill," and the community immediately generalized it: a skill that runs the *edit → measure → keep-or-revert* ratchet against any scorable target (an eval, an SEO audit, a benchmark). The highest-leverage *personal* version is the one this book has modeled throughout — a skill that encodes a procedure only you do (your meeting-notes format, your report voice, your course-construction method), converting your taste into infrastructure.

What makes a skill good, distilled from the most-adopted ones: a description that reads like a routing rule (specific enough to fire at the right moment), deterministic code for deterministic steps, a lean body with detail in companion files loaded on demand, one job per skill, and concrete worked examples over abstract rules.

### A.3 MCP servers worth mounting

The repeated three-server starter pack, which the community says covers ~80% of coding workflows:

- **Context7** — the most popular MCP server by a wide margin (≈54K stars, ~890K weekly npm installs). It injects *current, version-specific* library documentation into context, so the model writes against the actual API rather than whatever version it memorized in training — frequently cited as the single biggest accuracy improvement for AI coding. The clearest instance of §4.6's "pulled context."
- **Playwright MCP** (Microsoft) — the #2 server. Browser automation via *accessibility snapshots* rather than screenshots, which is far more token-efficient (the §2.1 lesson: design tool output for the model). It lets an agent actually open your app, click, and verify behavior — closing the verification loop (§2.4) for anything with a UI.
- **GitHub MCP** — repo, PR, and issue operations without leaving the agent. The action surface for the §12 loops.

The discipline that matters more than the list: **3–6 servers beats 15.** Each mounted server burns ~2,000–5,000 tokens on schema injection alone (§7.3) and adds tool-name collisions, so add a server only when you find yourself *describing* a system instead of *acting* on it. And the §7.6 security posture is not optional here: vendor-maintained servers (GitHub, Playwright, Figma, Stripe, Linear, Sentry, Supabase) are lowest-risk; community servers should be version-pinned and source-audited; "curl this and pipe to bash" is a supply-chain incident, not an install. Scope OAuth narrowly (`repo:read`, not `repo`).

### A.4 Hooks worth setting

Hooks are the deterministic floor under a probabilistic agent: they run *every time*, regardless of what the model decides (§6.2). The community's most-used patterns, and the two everyone starts with are the first two:

- **PostToolUse auto-format/lint** — match `Write|Edit|MultiEdit`, run your formatter/linter after every file change. The agent never "forgets" to format because it isn't asked to.
- **PreToolUse safety gate** — match `Bash`, block destructive commands (`rm -rf`, force-push, `DROP TABLE`) by exiting non-zero. This is §6.3's permission gate as guaranteed code rather than hoped-for compliance, and it's the most powerful hook because it can *deny*.
- **Auto-test runner** — run the test suite after changes so the agent gets immediate pass/fail feedback (a verifier wired into the loop, §2.4).
- **Stop / SubagentStop validation** — fire a check when the agent (or a subagent) declares done, to enforce "not done until tests are green."

Keep it to ~3–5 hooks; past 8–10, consolidate related checks into one script. The handler types in ascending cost: `command` (a shell script, milliseconds — use this for almost everything), `prompt` (a one-shot model judgment), `agent` (a subagent that can read files and verify complex conditions). Reach for the cheap one first.

### A.5 Subagents and the control stack

Subagents (§5.1) are defined as small markdown/YAML files giving a worker its own prompt, restricted toolset, model, and even attached skills. The two patterns with the most adoption:

- **A `code-reviewer` subagent** — fresh context, read-only tools, invoked after changes; the §5.3 maker/checker split, and consistently reported as the cheapest large quality win.
- **An `explore` subagent** — read-only search that returns summaries, keeping search noise out of the lead's context (the §5.4 traversal firewall).

The pattern these add up to — the phrase the community settled on — is the **control stack**: project rules (`CLAUDE.md`) + reusable skills + bounded subagents + deterministic tools (hooks, scripts) wrapped around the model. That stack, not any single clever prompt, is what separates teams shipping reliable agents from teams demoing well and stalling — the same conclusion §11.7 and §12.8 reach from the practice side.

### A.6 The one-line summary

Write a lean `CLAUDE.md`; mount Context7 + Playwright + GitHub; encode your own repeated procedures as skills; gate the dangerous and format-the-output with hooks; add a reviewer subagent; and spend your real effort on the artifacts only you can write. Everything in this appendix will have new names in a year — but "a thin always-on rules file, a few well-scoped tools, deterministic guardrails, and a checker" is the shape that keeps paying.

---

## Appendix B: The State-of-the-Art Harness Checklist

Ordered by build sequence; each tier presumes the previous. (Cross-references point into the course; the capstone chapter (Ch. 8) is Tiers 0–5 of this checklist rendered as one annotated file.)

**Tier 0 — The loop (Ch. 3)**
1. Model client (SDK over the wire dialect); message list as state
2. The agentic while-loop: call → dispatch tool_use → append tool_result → repeat
3. Stop-condition handling (`end_turn` / `tool_use` / `max_tokens`)

**Tier 1 — Robustness (Ch. 3)**
4. Tool abstraction binding schema + implementation; schemas derived from signatures, never hand-written
5. Errors as `is_error` tool results — failure flows through, not out
6. Step budgets on the outer loop; independent circuit breakers on every inner retry mechanism (compaction, network, sub-agents)
7. Input validation inside every tool — the model's arguments are untrusted

**Tier 2 — Context engineering (Ch. 4)**
8. Log/working-set separation; token counting against an explicit budget
9. Compaction respecting the tool_use/tool_result pairing invariant
10. System prompt as a conditional per-session build artifact
11. Prompt-cache architecture: stable-prefix ordering, explicit cache boundaries, cache-break detection
12. Tiered memory (window / session / durable files), reinserted at prompt assembly
13. Background memory consolidation (scheduled, gated, locked)
14. Provenance awareness: tool-result content treated as untrusted through summarization

**Tier 3 — Safety & permissions (Ch. 6.3)**
15. Permission gates on dangerous tools; human-in-the-loop defaults
16. Rule-based, per-argument permission policies
17. Deep parsing (AST-level) of commands before execution; default-ask on no-match
18. Per-tool sandboxing (filesystem scoping, network egress control)
19. Adversarial input hardening at every boundary (beware parser differentials)

**Tier 4 — Orchestration (Ch. 5)**
20. Agent-as-tool recursion; fresh-context workers with restricted toolsets (context firewall)
21. Explicit planning state (agent-maintained todo list)
22. Natural-language inter-agent coordination
23. Parallel sub-agents, with shared prompt-cache prefixes for cost
24. Dedicated verification/critic agent: fresh context, anti-rationalization prompt, runs the checks
25. Heterogeneous model routing (plan with the expensive model, execute with the cheap one)

**Tier 5 — Production runtime (Ch. 6)**
26. Async-generator loop emitting typed events; streaming; interruptible/steerable
27. Session persistence: serializable, resumable, branchable run logs
28. Hooks at every lifecycle point, exposed to end users
29. MCP client (multiple transports) for out-of-process tools; skills loading with progressive disclosure
30. Non-LLM machinery wherever it suffices (regex, heuristics, static checks)
31. Observability: per-step traces, per-sub-agent token/cost accounting, fleet-level failure queries
32. Empirically tested prompt text (A/B at scale)
33. Rendering/UX as first-class engineering

**Tier 6 — Frontier (Ch. 6.5, §9.2)**
34. Daemon/autonomous mode: webhook triggers, schedules, push notification — agent as persistent process
35. Background planning offload to a stronger remote model
36. Code-mode / programmatic tool use in a sandbox (N tool calls per round trip)
37. Fleet controls: remote managed settings, feature flags, staged rollouts of harness behavior

---

---

## Appendix C: Ecosystem Directory (validated June 2026)

Organized by layer of the §10.5 map, bottom-up. One line each: what it is, what you actually get from it.

### Inference engines (turn weights into an endpoint)
- **vLLM** — the dominant open-source serving engine; PagedAttention KV management, continuous batching, OpenAI-compatible endpoint with tool-call parsing and constrained decoding. You get: high-throughput self-hosting of open models.
- **SGLang** — vLLM's main peer; RadixAttention prefix caching, strong structured-output performance; common in research serving (used to serve open models in many 2026 papers).
- **TensorRT-LLM** — NVIDIA's optimized engine; maximum performance on NVIDIA hardware at the cost of build complexity.
- **llama.cpp / Ollama** — CPU/consumer-GPU inference; Ollama wraps it in a one-command local model manager. You get: local models on a laptop.
- **Outlines / XGrammar** — constrained-decoding libraries (schema → FSM → logit masks) embedded inside the engines above.

### Model providers (frontier APIs)
- **Anthropic** — Claude models via the Messages API; tool use, prompt caching with explicit cache_control, batch API; the Claude Agent SDK and Claude Code sit above it.
- **OpenAI** — GPT models via Chat Completions and the Responses API (its agent-oriented successor: hosted tools, server-side state); the de facto wire-format standard.
- **Google** — Gemini via AI Studio / Vertex; long-context emphasis; ADK as its agent layer.
- (Also serving frontier-class open or proprietary models via API: **Meta** (Llama, open weights), **DeepSeek**, **Mistral**, **xAI**, **Alibaba/Qwen**, **Moonshot/Kimi** — the open-weight side feeds the inference-provider tier below.)

### Hyperscaler resale (same frontier models, cloud-native plumbing)
- **AWS Bedrock** — Claude, Llama, Mistral et al. under AWS IAM/billing/compliance; Anthropic SDK ships an `AnthropicBedrock` client.
- **Google Vertex AI** — Gemini plus partner models (incl. Claude) inside GCP; `AnthropicVertex` client.
- **Azure AI Foundry** — OpenAI models (and now others) inside Azure's enterprise envelope.
You get from all three: the model you wanted, with the cloud auth/compliance your org requires.

### Open-weight inference providers (hosted serving of open models)
- **Together AI, Fireworks AI, DeepInfra, Baseten** — fast hosted endpoints for open-weight models, OpenAI-compatible; fine-tuning and dedicated deployments at the higher tiers.
- **Groq, Cerebras** — custom silicon (LPU / wafer-scale) for extreme token throughput; the speed tier.
- **Modal, Replicate, RunPod** — serverless GPU compute where you bring the model/code; the flexibility tier (Modal doubles as agent-sandbox infrastructure).

### Routing and dialect shims (one client, many backends)
- **LiteLLM** — open-source library + proxy gateway translating ~every provider into the OpenAI dialect; adds routing, fallbacks, spend tracking. You get: multi-provider harnesses without N dialect adapters.
- **OpenRouter** — hosted marketplace/router over hundreds of models behind one OpenAI-compatible API key. You get: model breadth with zero account sprawl.

### Protocols and standards (the interchange layer, Ch. 7)
- **MCP** (Linux Foundation / Agentic AI Foundation) — tool/resource/prompt connectivity between harnesses and servers; official registry at registry.modelcontextprotocol.io; spec 2025-11-25 stable, 2026-07-28 RC (stateless core, MCP Apps, Tasks).
- **Agent Skills** (open spec, agentskills.io) — portable SKILL.md procedural-knowledge packages; 30+ adopting tools; marketplaces: skills.sh, ClawHub, the anthropics/skills repo.
- **A2A** (Linux Foundation) — inter-agent discovery/messaging across organizations (ACP merged in).
- **MCP registries/directories** — official registry, Smithery, PulseMCP, mcp.so: discovery layers over the server ecosystem (trust/verification still maturing — audit before installing).

### Agent SDKs (provider-native harness libraries, Ch. 11.2)
- **Claude Agent SDK** (Anthropic; Python/TS) — Claude Code's harness as a library: loop, built-in tools, compaction, sessions, hooks, subagents, MCP + skills; separate subscription metering since June 15, 2026. **Claude Managed Agents** (April 2026) — the same, hosted as a REST API.
- **OpenAI Agents SDK** (+ **AgentKit**) — lightweight primitives (agents, handoffs, guardrails, tracing) over OpenAI models and hosted tools; successor to Swarm.
- **Google ADK** — multi-language agent kit, Vertex-native, A2A-aligned.
- **Microsoft Agent Framework** — AutoGen + Semantic Kernel merged; .NET/Python, Azure-integrated; interops with the Claude Agent SDK.

### Independent frameworks (model-agnostic harness libraries, Ch. 11.3)
- **LangGraph** (LangChain) — explicit state-graph workflows; checkpointing, durable execution, HITL; the enterprise production default; LangChain proper remains the broad integration library.
- **Pydantic AI** — type-first thin agent layer; validated structured outputs; Logfire/OTel-native observability.
- **CrewAI** — role-based multi-agent crews; fastest prototyping; commercial enterprise tier.
- **smolagents** (Hugging Face) — minimal code-agents (model writes Python to act); LiteLLM-backed model agnosticism.
- **LlamaIndex** — retrieval/data-framework lineage, now with agent workflows; strongest where the problem is document-heavy.
- **Mastra** — the TypeScript-native agent framework of choice.
- **Letta** — stateful agents with first-class memory management (MemGPT lineage).
- **DSPy** — prompt/program optimization as compilation; adjacent but increasingly used to tune agent components.

### General agent products (Route 1 platforms, Ch. 11.1)
- **Claude Code** (Anthropic) — the archetypal harness-as-product: terminal/IDE agent, programmable via CLAUDE.md, skills, MCP, hooks, subagents; the case study of Ch. 6.
- **Codex CLI / Codex** (OpenAI), **Gemini CLI** (Google) — the sibling offerings; both read Agent Skills.
- **Cursor, Windsurf** — IDE-embedded agentic editors.
- **OpenHands** (open source), **OpenCode**, **Cline** — open harnesses; OpenHands doubles as a research baseline.
- **Hermes Agent** (Nous Research) — open-source persistent agent with an artifact-space learning loop: self-authored skills plus a background curator pass (§12.5).
- **OpenClaw** — the viral open personal-agent framework (case study in §12.5) (≈230K GitHub stars by early 2026) with its own skill marketplace; capability-rich, security-incident-prone — a live lesson in Ch. 7.6's trust problem.
- **Devin** (Cognition) — the managed autonomous-engineer product line.

### Sandboxing & execution infrastructure (where agent code runs)
- **E2B** — cloud sandboxes purpose-built for agent code execution.
- **Daytona, Runloop** — managed dev-environment/sandbox fleets (Harbor's default cloud backends).
- **Modal** — serverless compute frequently used as agent execution substrate.
- **Docker** — still the substrate of most local eval/task environments.

### Evaluation, observability, RL infrastructure (Ch. 10.3)
- **Harbor** (+ **terminal-bench**) — containerized agent evaluation at scale and RL rollout generation; runs Claude Code, Codex CLI, OpenHands, Terminus 2, etc.
- **LangSmith** (LangChain) — tracing/eval platform, framework-agnostic in principle, deepest with LangGraph.
- **Langfuse** — open-source LLM observability (traces, evals, prompt management).
- **Braintrust** — eval-first development platform popular with product teams.
- **W&B Weave** — Weights & Biases' LLM tracing/eval line, natural for ML-research-adjacent teams.
- **Arize Phoenix** — open-source tracing/eval with OTel alignment.
- **OpenEnv** (Meta/Hugging Face) — Gym-style packaging standard for RL environments; the training-side counterpart to Harbor's eval-side format.

### Memory services (durable state as a service)
- **Letta** (also above), **Zep**, **Mem0** — managed memory layers (extraction, consolidation, retrieval) pluggable into any harness; the buy-side of Ch. 4.5.

### Training data & RL environments (the supply chain of §10.4)
- **Scale AI** — the data-labeling archetype of the chatbot era (~$29B benchmark valuation; deep Meta entanglement since 2025); now selling environment expertise alongside annotation.
- **Surge AI** — the quiet leader in frontier human data (reportedly >$1B annual revenue across the major labs), with a dedicated RL-environments org.
- **Mercor** — expert-marketplace model (~$10B valuation); domain-specific environments for coding, healthcare, law.
- **Snorkel AI** — programmatic/weak-supervision lineage (Stanford Hazy/AI Lab roots), pivoted to expert data, evals, and environment services.
- **Handshake, Turing, Invisible, Micro1** — the expert-staffing and eval-operations tier that scales task creation.
- **Mechanize, Prime Intellect** — environment pure-plays; Prime Intellect's open Environments Hub + `verifiers` library + prime-rl aim to be the open-source standard for the category.
- **HUD** — computer-use gyms and agent benchmarking.

### GPU clouds (beneath the inference engines)
- **CoreWeave, Lambda, Nebius, Crusoe** — the neocloud tier renting the H100s/GB200s everything above runs on; **SF Compute** as the spot-market layer.

### Retrieval infrastructure (§4.6; under the memory layer)
- **Pinecone, Weaviate, Qdrant, Chroma, Milvus, Turbopuffer** — vector databases for embedding search.
- **Cohere (Embed/Rerank), Voyage, Jina** — embedding and reranking model providers.

### Web access for agents
- **Exa, Tavily, Serper, Brave Search API** — search APIs built for LLM consumption (structured results, agent-friendly pricing).
- **Firecrawl** — web scraping to clean markdown at scale.
- **Browserbase, Browser Use, Steel** — headless-browser infrastructure for computer-use agents.

### Tool integration & agent auth
- **Composio, Arcade.dev** — hundreds of pre-built, auth-managed tool integrations exposed to any harness (solving OAuth-for-agents); **Zapier MCP** and **Pipedream** as the workflow-platform equivalents.

### Agent security & guardrails
- **Lakera, Prompt Security** — prompt-injection/jailbreak defense; **Guardrails AI**, **NVIDIA NeMo Guardrails** — open policy/validation layers; an emerging **MCP gateway** category (policy/audit proxies in front of tool servers) responding to the trust gap of §7.6.

### No-code & workflow agent builders
- **n8n** — the breakout open workflow-automation platform of the agent era; **Zapier Agents, Dify, Lindy, Gumloop, Flowise** — the spectrum from automation to hosted agent builders. Route 5½: between configure and buy.

### Enterprise agent platforms & vertical scaffolds (Ch. 11.5)
- Platforms: **Microsoft Copilot Studio, Salesforce Agentforce, ServiceNow AI Agents, Google Agentspace, AWS Bedrock AgentCore, Glean, Writer** — agents inside the enterprise systems of record.
- Vertical scaffolds (the §11.5 category, by domain): **Harvey, Legora, EvenUp** (legal); **Abridge, OpenEvidence, Hippocratic AI** (healthcare); **Hebbia, Rogo** (finance); **Sierra, Decagon, Intercom Fin** (customer service); **Cursor, Cognition/Devin, Factory** (software engineering); **Lovable, Replit Agent, Bolt, v0** (app generation); **Clay, Nooks** (go-to-market).

### Voice & realtime agents
- **ElevenLabs** (the default speech backend), **Vapi, Retell, LiveKit** (voice-agent orchestration/realtime infra), **Deepgram, Cartesia** (STT/TTS models) — a parallel harness ecosystem where the loop is latency-dominated and interruption-handling replaces streaming text.

### Post-training platforms
- **Tinker** (Thinking Machines' fine-tuning API), **Together/Fireworks fine-tuning**, **OpenPipe, Predibase** — hosted post-training; **Unsloth, Axolotl** — the open-source toolchain. The product-shaped edge of the §10.4 supply chain.


---

*Compiled and revised June 2026. The protocol layer (MCP spec revisions, skills adoption, framework rankings) is the fastest-moving stratum — re-verify before load-bearing decisions.*
