var e={model:`claude-opus-5-6`,seconds:897,tools:49,outputTokens:66040,steps:[{at:0,kind:`ask`,text:"自転車に乗るペリカンの 3D モデルを作って。足はちゃんとペダルに、翼はハンドルに届いているように。\nギャラリーに飾るサンプルなので、見た人が「すごい」と思う出来を目指して。\n\n作業環境:\n- 作業フォルダは /work 。このフォルダの外のファイルは読み書きしない\n- 3D モデリングの CLI `sculta-3d` が入っている。作業フォルダで `npx --no-install sculta-3d` で動く。使い方は `sculta-3d --help`、`sculta-3d spec`、node_modules/sculta-3d/AGENTS.md にある\n- スクリプトは v1.sculta、v2.sculta のように、作り直すたびに新しい番号で保存する。前の版は上書きしない\n- 画像に描画して自分の目で確かめ、納得できるまで直す\n- 最終版は `eval --strict` に通り、ビルドが 3 秒以内に終わること (ブラウザでも動かすため)\n- 終わったら、最終版のファイル名と、工夫した所、残っている気になる点を短く報告して"},{at:2,kind:`tool`,tool:`Bash`,note:`List work folder and read the tool guide`,input:`cd /work && ls -la && cat node_modules/sculta-3d/AGENTS.md && npx --no-install sculta-3d --help`,output:`total 4
drwxr-xr-x 4 user wheel 128 12月 29 13:35 .
drwxr-xr-x 9 user wheel 288 12月 29 13:35 ..
drwxr-xr-x 4 user wheel 128 12月 29 13:35 node_modules
-rw-r--r-- 1 user wheel  33 12月 29 13:35 package.json
# Using Sculta with AI Agents

Sculta is a ~1.7 MB native (~0.8 MB WASM) pure-Rust headless 3D polyhedral modeling engine built so any LLM or coding agent can create, inspect, and export watertight 3D models in milliseconds with minimal token overhead.

---

## 1. Connect via MCP (\`sculta-mcp\`) — Recommended

\`sculta-mcp\` is a stateful stdio JSON-RPC 2.0 server with **4 tools** totaling **~1,000 \`o200k\` tokens** (including the compact \`Sculta-Pipe\` syntax spec and advertised topic ops), with full Native ↔ WASM parity, automatic zero-token-when-clean lint on \`eval\`, and optional \`--log <path>\` / \`SCULTA_MCP_LOG\` JSONL session journaling.

Build the binary once:
\`\`\`bash
cargo build --release
\`\`\`

Add to your MCP client config (Claude Code, Cursor, Codex, Antigravity, etc.) — either zero-install via npm (\`sculta-3d\`) or pointing directly at the compiled native binary:
\`\`\`json
{
  "mcpServers": {
    "sculta": {
      "command": "npx",
      "args": ["-y", "-p", "sculta-3d", "sculta-mcp", "--root", "/path/to/project"]
    }
  }
}
\`\`\`

> Also see [\`docs/agent-setup.md\`](docs/agent-setup.md) for an agent-driven interactive setup runbook and [\`skills/sculta/SKILL.md\`](skills/sculta/SKILL.md) for a compact, drop-in Agent Skill file ready for LLM skill loaders.

### Exposed Tools
| Tool | Purpose |
|---|---|
| \`eval\` | Execute transactional \`Sculta-Pipe\` code (\`strict: true\` auto-rolls back any non-manifold result); scalar variables persist across 
... (10,968 文字を省略) ...
     Emit 3-view orthographic blueprint SVG (combine with --scene for full assembly)
  --unit, -u UNIT       Model unit: m|cm|mm|um|in|ft (default: m)
  --strict/--no-strict  Enforce watertight manifold geometry and reject perturbed Boolean results (default: --strict)
  --critique            Run deterministic craftsmanship lint & assembly contact checks
  --profile PROFILE     Lint threshold profile: general|mechanical|print|visual (default: general)
  --json                Emit machine-readable JSON observation to stdout

EXAMPLES:
  sculta eval --scene --out scene.glb --render preview.png scene.sculta
  sculta spec --topic patterns # also: deform, curves, uv, remesh, scene, stdlib, limits

EXIT CODES:
  0  Success
  1  Script, I/O, or export error
  2  Invalid CLI usage or flag
  3  Strict manifold/invariant check failed`},{at:3,kind:`tool`,tool:`Bash`,note:`Print the modeling language spec`,input:`cd /work && npx --no-install sculta-3d spec`,output:`Sculta-Pipe (Z-up, watertight, default m; scalars persist; # comment, // floor-div):
name = expr | op (multi-line |; _tmp local; del("name"); def f(a=1)=expr; a if c else b; [e for i in range(n) if c], [e for i in xs], [e for (x,z) in pairs]; mesh lists union; [..]+[..]; add/cut/union([..]); len/sum; math +-*/ // % < <= > >= == != and or not sqrt sin cos tan asin acos atan atan2 abs pi; "+" joins str+num; last exports, pass --scene/scene=true for all).
Prims (at=(x,y,z)|[...], z0=Z, rot=(rx,ry,rz)):
box(sx,sy,sz) cyl(r,h,segs=32,axis=z) cone(r0,r1,h,segs=32) sphere(r,segs=32,rings=) icosphere(r,subdiv=1) ellipsoid(rx,ry,rz) capsule(r,h) torus(R,r,segs=32,rings=) pipe(r_out,r_in,h)
revolve([(r,z),...],segs=32) extrude2d([(x,y),...],d0,d1,holes=,plane="xy"|"xz"|"yz") loft([(z,[(x,y),...]),...],t=0) sheet([[(x,y,z),...],...],t=0.02,closed=false) gear(z,m=,h=,bore=)
arc_tube(center=,rx=,rz=,start=-90,end=90,r=) tube([(x,y,z),...],r=) thread(r0,r1,pitch,turns) text3d("T",height=,depth=)
Ops (| or op(m,...); add/cut take at=):
add(b,at=) cut(b,at=) intersect(b) mirror(x|y|z) array(n,step) radial(n,r=,axis=z) shell(t,open_top=true) subsurf(levels=1,crease=false)
bevel(edges,w,segs=1) [vertical|top_rim|bottom_rim|outer_rim|sharp|seam|between(a,b)|all] extrude(faces,d) inset(faces,amt,depth=0) [top|bottom|sides|all]
move(x,y,z) rot(rx,ry,rz) scale(sx,sy,sz) align(x|y|z,min|center|max,val) on(base) align_z0(z)
mat(name,color=(r,g,b[,a]),metallic=0,roughness=0.5,alpha=1,emissive=(r,g,b),transmission=0,double_sided=false) color(r,g,b[,a]) smooth(angle=35) flat() group(path) inst(p,at=,rot=,group=) units("mm") [m|cm|mm|um|in|ft] clearance(a,b) section(part,z) features(part)
Limits: 4096 stmts, 200k faces/part, 512 range/at/batch, 8192 comp, 16/2048 macro, 256 array (64 overlap); inst() for copies.
Topics: patterns(multi-part hero props,visual refinement) deform(solidify,deform,map_surface,smooth_add/cut) curves(bezier,nurbs,sweep,rect2d/fillet2d/cut2d) uv(unwrap,tangents,decimate,vcolor) remesh(remesh,repair,bisect,load) scene(group,inst,assert,swing_clear) stdlib(cbore,heatset,snap,gusset,hinge,d_shaft,oring) limits`},{at:8,kind:`tool`,tool:`Bash`,note:`Read the spec topics`,input:`cd /work && for t in patterns deform curves uv remesh scene limits; do echo "=== $t"; npx --no-install sculta-3d spec --topic $t; done; ls node_modules node_modules/sculta-3d node_modules/sculta-3d/*/ | head -80`,output:`=== patterns
Sculta-Pipe // Modeling Patterns for Complex Multi-Part & Organic/Mechanical Props:
1. Silhouette-first contoured bodies: build side/plan profiles with \`fillet2d([(x,z,r),...], segs=6)\` + \`extrude2d(..., -w/2, w/2, plane="xz")\` (and \`plane="yz"\` for end profiles, or \`intersect()\` two orthogonal profiles for sculpted grips/cases/ergonomic shells) instead of stacking raw boxes.
2. Conformal curved-surface detailing: wrap/project flat detail meshes (knurling, checkering, ribs, bezels, \`text3d\`, vents) onto curved bodies with \`detail | map_surface(target, mode="project"|"wrap"|"radial", offset=-0.2)\` (negative \`offset\` embeds cleanly for \`add\`/\`cut\`).
3. Functional decomposition & material separation: split real-world assemblies into named sub-parts (body, moving/trim hardware, translucent glass/lenses, fasteners) with distinct \`mat(name, color=, metallic=, roughness=)\` finishes and \`group("sub/part")\` hierarchy; use \`inst(proto, at=[...], rot=[...])\` for repeated screws/pins/ticks.
4. Clean parametric reuse: define reusable \`def\` macros, use inline \`a if cond else b\` and nested/filtered comprehensions \`[e for i in range(nx) for j in range(ny) if cond]\` for checker grids, serrations, and radial patterns; keep helpers prefixed with \`_\`.
5. 2–3 pass visual refinement (targeted patches): render \`--strict --critique --profile visual --scene --view quad --size 1024\`, inspect the PNG visually, and patch only the lines that need better proportions, bevels, contacts, or secondary/tertiary detail (do not rewrite the whole file). If \`--critique\` prints no \`lint[...]\` lines, lint is already clean (\`0\` findings) — skip any separate \`sculta l
... (7,993 文字を省略) ...
phere\` rings 3..48
- Imports (\`load\`/\`load_scene\`): 32 MB file size, 200,000 faces, 4,096 instances, 16,384 node visits; MCP frame limit 16 MiB
node_modules:
sculta-3d

node_modules/sculta-3d:
AGENTS.md
bin
docs
grammar
lib
LICENSE
llms.txt
package.json
README.md
skills
wasm

node_modules/sculta-3d/bin/:
blend-bridge.mjs
sculta-mcp.mjs
sculta.mjs

node_modules/sculta-3d/docs/:
agent-setup.md
AUTORESEARCH_HILLCLIMB.md
explanation
EXTENDED_BENCHMARK_REPORT.md
how-to
PHASE1_ARCHITECTURE_AUDIT.md
PHASE1_BASELINE_REPORT.md
PHASE2_LANGUAGE_ABLATION.md
README.md
reference
showcase.html
tutorials
VERIFICATION_REPORT.md

node_modules/sculta-3d/grammar/:
sculta_pipe.gbnf

node_modules/sculta-3d/lib/:
edge.mjs
index.d.ts
index.mjs
wasm.d.ts
workerd.mjs

node_modules/sculta-3d/skills/:
sculta

node_modules/sculta-3d/wasm/:
sculta.wasm`},{at:32,kind:`tool`,tool:`Bash`,note:`Look through the tool's reference docs`,input:`cd /work && cat node_modules/sculta-3d/skills/sculta/SKILL.md | head -150; ls -R node_modules/sculta-3d/docs/reference node_modules/sculta-3d/docs/how-to node_modules/sculta-3d/docs/tutorials; wc -c node_modules/sculta-3d/docs/reference/*; grep -rn "sweep(" node_modules/sculta-3d/docs --include=*.md | cut -c1-300 | head -20`,output:'---\nname: sculta\ndescription: Create, modify, inspect, convert, render, and export watertight 3D polyhedral models in milliseconds using Sculta (a ~1.7 MB native / ~0.8 MB WASM pure-Rust headless 3D modeling engine). Use whenever a task involves 3D mesh/CAD generation, mechanical parts, gears, enclosures, brackets, threads, lofts, pipes, booleans, 20-format 3D/2D conversion, .glb/analytic B-Rep .step/.3mf/.stl/.obj/.blend export, 4-view .png studio previews, or dimensioned .svg engineering blueprints.\n---\n\n# Sculta — Headless 3D Modeling Skill\n\nPure-Rust headless 3D modeling engine (~1.7 MB native / ~0.8 MB WASM). Evaluates `Sculta-Pipe` into strict, watertight solid geometry in milliseconds with zero GPU. For multi-engine pipelines (rendering, rigging, retopo), route through the goal planner (`achieve`); for standalone CAD, call Sculta directly.\n\n## 1. Interface & On-Demand Reference\n\n- **MCP (preferred):** `sculta-mcp --root <project-dir>` or `npx -y -p sculta-3d sculta-mcp --root <project-dir>` (`eval`, `inspect`, `tx`, `export`; optional `--log <path>` / `SCULTA_MCP_LOG` JSONL journal; `--root` / `SCULTA_MCP_ROOT` confines file I/O). `tools/list` already embeds the compact `Sculta-Pipe` reference. Load advanced topics only when needed: `inspect({ topic: "patterns"|"deform"|"curves"|"uv"|"remesh"|"scene"|"stdlib"|"limits" })` or MCP `resources/read` (`sculta://spec/...`).\n- **CLI:** `sculta spec`, `sculta spec --topic <name>`, `sculta spec --gbnf`, `sculta lint --json <file>`, `sculta ledger <session.jsonl>`, `sculta convert <in> -o <out>`, or single-shot:\n  ```bash\n  sculta eval --strict --critique --profile visual --scene --out scene\n... (6,492 文字を省略) ...\nnk = extrude2d(_crank_profile, -2.5, 2.5, plane="xz")\n  | move(-48, 0, h)\n  | mat("satin_chrome", color=(0.78, 0.80, 0.82), metallic=0.92, roughness=0.22)\n```\nRender and verify together: `sculta eval --strict --critique --profile visual --scene --render camera.png --view quad --size 1024 --out camera.glb camera.sculta`.\nnode_modules/sculta-3d/docs/how-to:\nconnect-ai-agents.md\ndeploy-http-server.md\nembed-wasm-js.md\ntransparent-glb-materials.md\nunits-and-mesh-processing.md\n\nnode_modules/sculta-3d/docs/reference:\napis.md\ncli.md\nlanguage-and-formats.md\n\nnode_modules/sculta-3d/docs/tutorials:\nfirst-part.md\n12193 node_modules/sculta-3d/docs/reference/apis.md\n14567 node_modules/sculta-3d/docs/reference/cli.md\n31969 node_modules/sculta-3d/docs/reference/language-and-formats.md\n58729 total\n(eval):1: no matches found: --include=*.md'},{at:37,kind:`tool`,tool:`Bash`,note:`Test axis conventions, sweep orientation and blend speed`,input:`cd /work && mkdir -p test && cat > test/a.sculta <<'EOF'
ax = box(6,0.2,0.2,at=(3,0,0)) | mat("r",color=(1,0,0))
ay = box(0.2,4,0.2,at=(0,2,0)) | mat("g",color=(0,1,0))
az = box(0.2,0.2,3,at=(0,0,1.5)) | mat("b",color=(0,0,1))
sw = sweep(rect2d(1,0.2), [(0,3,0),(2,3,0),(4,3,1),(5,3,3)], scales=[1,1,0.5,0.1], up=(0,0,1)) | mat("y",color=(1,1,0))
rr = box(2,0.4,0.1, at=(0,0,0)) | move(1,0,0) | rot(0,-90,90) | move(-3,0,0) | mat("m",color=(1,0,1))
_p = box(2,0.4,0.1, at=(1,0,0)) | mat("c",color=(0,1,1))
q = inst(_p, at=[(-5,0,0)], rot=[(0,-90,90)])
EOF
npx --no-install sculta-3d eval --strict --scene --render test/a.png --view quad --size 1024 test/a.sculta
cat > test/b.sculta <<'EOF'
body = ellipsoid(3.2,2.1,2.3) | rot(0,-35,0) | smooth_add(sweep(circle2d(1,segs=24), bezier([(1.5,0,1.5),(3.5,0,2.5),(1,0,5),(2.6,0,7)],segs=24), scales=[1.4,0.8,0.6,0.7]), 1.0, voxel_size=0.12)
EOF
time npx --no-install sculta-3d eval --strict --scene --render test/b.png --view quad --size 800 test/b.sculta`,output:`OK [27.46ms] parts=5 insts=1
- ax: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=0.240 bbox=[0.00,-0.10,-0.10]..[6.00,0.10,0.10] size=[6.00,0.20,0.20]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- ay: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=0.160 bbox=[-0.10,0.00,-0.10]..[0.10,4.00,0.10] size=[0.20,4.00,0.20]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- az: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=0.120 bbox=[-0.10,-0.10,0.00]..[0.10,0.10,3.00] size=[0.20,0.20,3.00]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- rr: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=0.080 bbox=[-3.20,-0.05,-0.00]..[-2.80,0.05,2.00] size=[0.40,0.10,2.00]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- sw: V=16 F=14 WT=ok NM=0 B=0 g=0 vol=0.708 bbox=[0.00,2.50,-0.10]..[5.01,3.50,3.00] size=[5.01,1.00,3.10]
  tags: cap_end(1) cap_start(1) sweep(12)
instances: 1 (1 proto: p x1)
diff: +ax (vol=0.240); +ay (vol=0.160); +az (vol=0.120); +rr (vol=0.080); +sw (vol=0.708)
OK [568.93ms] parts=1
- body: V=9356 F=9354 WT=ok NM=0 B=0 g=0 vol=82.322 bbox=[-2.92,-2.10,-2.62]..[3.45,2.10,7.37] size=[6.37,4.19,9.99]
  tags: smooth(9354)
diff: +body (vol=82.322)
npx --no-install sculta-3d eval --strict --scene --render test/b.png --view    1.47s user 0.14s system 142% cpu 1.123 total`},{at:41,kind:`tool`,tool:`Read`,file:`/work/test/a.png`,images:[{image:`01.webp`,size:[720,720]}]},{at:41,kind:`tool`,tool:`Read`,file:`/work/test/b.png`,images:[{image:`02.webp`,size:[720,720]}]},{at:42,kind:`tool`,tool:`Bash`,note:`Read the full language reference`,input:`cd /work && sed -n 1,400p node_modules/sculta-3d/docs/reference/language-and-formats.md | cut -c1-1400`,output:'# Language, units, and formats reference\n\nAuthoritative specification for Sculta\'s two modeling dialects, semantic selectors, progressive topic extensions, unit system, and import/export formats (`v0.6.0`). For the exact live compiled prompt text, run `sculta spec` or `npx sculta-3d spec`.\n\n## Coordinate system and evaluation rules\n\n- **Axes**: Right-handed Z-up internally. `glTF` (`.glb`) export automatically converts to Y-up (`[x, z, -y]`).\n- **Default unit**: `1.0` equals one meter (`Unit::Meter`) unless overridden by `units("...")`, `--unit`, JS `{ unit }`, or HTTP `unit`.\n- **Export target**: The last assigned or modified part exports by default unless a specific `part` or multi-part `scene` export/render (`scene: true` / `--scene` for `.glb`, `.blend`, `.obj`, `.3mf`, `.stl`, `.step`, `.png`, or `.svg`) is requested.\n- **Variables & scope**: Scalar variables persist across stateful `eval` calls (such as MCP sessions) and roll back with `tx`. Mesh variables prefixed with `_` (for example `_tmp = ...`) stay local to the script and do not pollute `scene.parts` or `scene: true` exports. Use `del("name")` to delete a named part from `scene.parts`.\n- **Comments** start with `#` and run to the end of the line in both dialects. Put one on its own line or after a statement such as `base = box(4, 2, 0.4)  # plate`. Sculta-Pipe keeps a quoted `#` as text, uses `//` for floor division and rejects `/* */` comments.\n- **Undo and rollback** apply to the session. A successful edit creates one undo step for the entire `eval_script` call. Read-only queries and checkpoints leave the undo stack unchanged. If a statement fails or violates strict invariants, Sculta restores the previous geometry, scalar variables, units and history. To return to a point within a script, use `checkpoint("x")` before editing and `rollback("x")` to restore it. In Compact, use `ckpt x` and `rb x`.\n...\n(全体で 31.2KB。モデルに渡ったのは先頭だけ)'},{at:129,kind:`tool`,tool:`Bash`,note:`Test instancing math, vertex colors, and fender sweep`,input:`cd /work && sed -n 20,110p node_modules/sculta-3d/docs/reference/language-and-formats.md | cut -c1-1100 | head -c 24000; cat > test/c.sculta <<'EOF'
def deg(a) = a * 180 / pi
def fe(dx,dy,dz,nx,ny,nz) = (deg(atan2(-(ny*dx-nx*dy), nz*(dx*dx+dy*dy) - dz*(nx*dx+ny*dy))), -deg(asin(dz)), deg(atan2(dy,dx)))
_f = sweep([(-0.3,0),(0,-0.03),(0.3,0),(0,0.03)], bezier([(0,0,0),(1,0,0.2),(2,0,0.2),(3,0,0)],segs=10), scales=[0.4,1,1.1,0.9,0.05], up=(0,0,1)) | mat("f",color=(1,1,1),roughness=0.8) | vcolor(axis=x, ramp=[(1.4,(1,1,1)),(1.8,(0.1,0.1,0.12))])
_P = [(i*0.7, 0.0, 0.0, 0.0, 0.0, 1.0) for i in range(6)]
q = inst(_f, at=[(x,y,z) for (x,y,z,a,b,c) in _P], rot=[fe(-0.8,-0.6,0,a,b,c) for (x,y,z,a,b,c) in _P])
fen = sweep([(-0.4,0),(-0.2,0.15),(0.2,0.15),(0.4,0),(0.2,0.1),(-0.2,0.1)], [(3*cos(a*pi/12),3,3*sin(a*pi/12)) for a in range(9)], up=(0,1,0)) | mat("g",color=(0.2,0.7,0.5))
q2 = inst(_f, at=[(0,-3,0)])
q = q | rot(0,0,40)
EOF
npx --no-install sculta-3d eval --strict --scene --out test/c.glb --render test/c.png --view quad --size 1024 test/c.sculta`,error:!0,output:'Exit code 1\n| `Sculta-DSL` (compact) | `compact`, `dsl`, `sculta-dsl`, `b` | Line-oriented imperative statements (`new`, `add`, `sub`, `int`, `bev`, `shl`, `ext`, `ins`, `subdiv`, `mov`, `rot`, `scl`, `z0`, `mir`, `del`, `ckpt`, `rb`, `undo`, `units`). | Built-in EBNF (`spec --dialect compact`) |\n\n## Expression maths\n\nEvery expression in `Sculta-Pipe` can use these, inside `at=[...]` comprehensions as well as in scalar assignments.\n\n| Name | Meaning | Error |\n| --- | --- | --- |\n| `a // b` | Floor division has the same precedence as `*`, `/` and `%`. For example, `-7 // 2` gives `-4`. Start comments with `#`. | Zero divisor or non-finite result |\n| `a % b` | Floored remainder, as in Python: the result has the sign of `b`, so `-1 % 3` is `2`. Binds like `*` and `/`. | `b` is `0` |\n| `floor(x)`, `ceil(x)` | Largest whole number not above `x`, smallest not below it. | - |\n| `round(x)` | Nearest whole number; halves go away from zero (`round(2.5)` is `3`, `round(-2.5)` is `-3`). | - |\n| `min(a, b, ...)`, `max(a, b, ...)` | Smallest or largest of two or more numbers. Bare `min` and `max` are still selector keywords, as in `align(z, min)`. | Fewer than two numbers |\n| `clamp(x, lo, hi)` | `x` held inside `[lo, hi]`. | `lo > hi` |\n| `"tile_" + i` | When either operand is a string, join strings and numbers from left to right. Use parentheses for arithmetic, as in `"tile_" + (i + 1)`. | Invalid operand or more than 16 MiB of combined join results in one evaluation |\n| `len(xs)` | Number of top-level items in a list, or of Unicode scalar values in a string. | `xs` is neither a list nor a string |\n| `sum(xs)` | Total of a list of numbers, added from\n... (7,539 文字を省略) ...\nGLBs\n\n```text\nstand = box(0.3,0.2,0.4, at=(2,0,0.2)) | group("desk/monitor", pivot="base")\nscreen = box(0.8,0.05,0.5, at=(2,0,0.65)) | group("desk/monitor")\n```\n\nEquivalently, assign both parts after creating them with `group("desk/monitor", ["stand", "screen"], pivot="base")`.\nExport with `--scene` to turn the monitor around (2, 0, 0) in a viewer.\nThe last explicit `pivot=` sets the whole path until changed, even if members change.\nOmitting it leaves the setting alone.\n\n- `"origin"` clears the override, restoring the imported frame or the world origin for a plain group.\n- `"center"` and `"base"` use the centre or bottom centre of the world-axis bounding box of all descendant parts and instances at export.\n- `(x, y, z)` sets a world point in model units, for example a door hinge.\nERR: line 1: cannot redefine built-in \'deg\''},{at:132,kind:`tool`,tool:`Bash`,note:`Rerun the instancing test`,input:`cd /work && sed -i '' 1d test/c.sculta && npx --no-install sculta-3d eval --strict --scene --out test/c.glb --render test/c.png --view quad --size 1024 test/c.sculta`,error:!0,output:`Exit code 1
ERR: line 7: pipe into 'rot': expected mesh`},{at:166,kind:`tool`,tool:`Bash`,note:`Write a small local renderer for arbitrary camera angles and test it`,input:`cd /work && sed -i '' '$d' test/c.sculta && npx --no-install sculta-3d eval --strict --scene --out test/c.glb --render test/c.png --view quad --size 1024 test/c.sculta
cat > test/render.mjs <<'EOF'
// node render.mjs in.glb out.png az el [size] [cx cy cz halfwidth]   (Z-up model coordinates)
import fs from 'node:fs'; import zlib from 'node:zlib';
const [,, inp,out,azS,elS,sizeS='1000',cx,cy,cz,hw]=process.argv;
const W=+sizeS,H=W,SS=2,w=W*SS,h=H*SS;
const b=fs.readFileSync(inp);const jl=b.readUInt32LE(12);const g=JSON.parse(b.subarray(20,20+jl));const bin=b.subarray(20+jl+8);
const CT={5121:[Uint8Array,1],5123:[Uint16Array,2],5125:[Uint32Array,4],5126:[Float32Array,4]},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
const acc=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],[T,s]=CT[a.componentType],n=NC[a.type];const o=(v.byteOffset||0)+(a.byteOffset||0);const st=v.byteStride||s*n;const r=new Float64Array(a.count*n);const dv=new DataView(bin.buffer,bin.byteOffset);for(let k=0;k<a.count;k++)for(let c=0;c<n;c++){const p=o+k*st+c*s;let x=s==4?(T==Float32Array?dv.getFloat32(p,true):dv.getUint32(p,true)):s==2?dv.getUint16(p,true):dv.getUint8(p);if(a.normalized)x/=s==2?65535:255;r[k*n+c]=x}return{r,n,c:a.count}};
const mul=(a,b)=>{const r=Array(16).fill(0);for(let c=0;c<4;c++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)r[c*4+i]+=a[k*4+i]*b[c*4+k];return r};
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const loc=n=>{if(n.matrix)return n.matrix;const t=n.translation||[0,0,0],[x,y,z,q]=n.rotation||[0,0,0,1],s=n.scale||[1,1,1];return[(1-2*(y*y+z*z))*s[0],2*(x*y+z*q)*s[0],2*(x*z-y*q)*s[0],0,2*(x*y-z*q)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*q)*s[1],0,2*(x*z+y*q)*s[2],2*(y*z-x*q)*s[2],(1-2*(x*x+y*y))*s[2],0,...t,1]};
const tris=[];let count=0;
const walk=(i,m)=>{const n=g.nodes[i];m=mul(m,loc(n));if(n.mesh!=null)for(const p of g.meshes[n.mesh].primitives){const P=acc(p.attributes.POSITION),N=p.attributes.NORMAL!=null&&acc(p.attributes.NORMAL),C=p.attributes.COLOR_0!=null&&acc(p.attributes.COLOR_0),X=p.indices!=null?acc(p.indices).r:[...Array(P.c).keys()];const M=g.materials?.[p.material]||{};const pb=M.pbrMetallicRoughness||{};const V=[],Q=[];for(let k=0;k<P.c;k++){const[x,y,z]=P.r.subarray(k*3,k*3+3);const f=c=>m[c]*x+m[4+c]*y+m[8+c]*z+m[12+c];V.push([f(0),-f(2),f(1)]);if(N){const[a,d,e]=N.r.subarray(k*3,k*3+3);const h=c=>m[c]*a+m[4+c]*d+m[8+c]*e;const v=[h(0),-h(2),h(1)],l=Math.hypot(...v)||1;Q.push(v.map(q=>q/l))}}
count+=X.length/3;tris.push({V,Q,C,X,col:pb.baseColorFactor||[1,1,1,1],me:pb.metallicFactor??1,ro:pb.roughnessFactor??1,em:(M.emissiveFactor||[0,0,0]).map(e=>e*(M.extensions?.KHR_materials_emissive_strength?.emissiveStrength||1))})}for(const c of n.children||[])walk(c,m)};
for(const r of g.scenes[g.scene||0].nodes)walk(r,I);
const D=Math.PI/180,az=+azS*D,el=+elS*D;const fwd=[-Math.cos(el)*Math.cos(az),-Math.cos(el)*Math.sin(az),-Math.sin(el)];const right=[-Math.sin(az),Math.cos(az),0];const up=[right[1]*fwd[2]-right[2]*fwd[1],right[2]*fwd[0]-right[0]*fwd[2],right[0]*fwd[1]-right[1]*fwd[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mk=(R,U,F,c,s,w,h)=>p=>{const q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]];return[w/2+dot(q,R)/s*w/2,h/2-dot(q,U)/s*w/2,dot(q,F)]};
let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const t of tris)for(const v of t.V)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k])}
let c=[0,1,2].map(k=>(lo[k]+hi[k])/2),s=0;if(cx!=null){c=[+cx,+cy,+cz];s=+hw}else{for(const t of tris)for(const v of t.V){const q=v.map((x,k)=>x-c[k]);s=Math.max(s,Math.abs(dot(q,right)),Math.abs(dot(q,up)))}s*=1.04}
const ras=(proj,w,h,f)=>{for(const t of tris){const S=t.V.map(proj);for(let k=0;k<t.X.length;k+=3){const i=[t.X[k],t.X[k+1],t.X[k+2]],[A,B,C]=i.map(j=>S[j]);const ar=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(!ar)continue;const x0=Math.max(0,Math.ceil(Math.min(A[0],B[0],C[0]))),x1=Math.min(w-1,Math.floor(Math.max(A[0],B[0],C[0]))),y0=Math.max(0,Math.ceil(Math.min(A[1],B[1],C[1]))),y1=Math.min(h-1,Math.floor(Math.max(A[1],B[1],C[1])));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((B[0]-x)*(C[1]-y)-(B[1]-y)*(C[0]-x))/ar,v=((C[0]-x)*(A[1]-y)-(C[1]-y)*(A[0]-x))/ar,q=1-u-v;if(u<0||v<0||q<0)continue;f(y*w+x,u*A[2]+v*B[2]+q*C[2],t,i,u,v,q)}}}};
// key light shadow map
const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const L=nrm([right[0]*-.5-fwd[0]*.55,right[1]*-.5-fwd[1]*.55,.95]);const LF=L.map(x=>-x),LR=nrm(cross(LF,[0,0,1])),LU=cross(LR,LF);const SN=1800;const cc=[0,1,2].map(k=>(lo[k]+hi[k])/2),sr=Math.hypot(...[0,1,2].map(k=>hi[k]-lo[k]))/2;const lp=mk(LR,LU,LF,cc,sr,SN,SN);const sm=new Float32Array(SN*SN).fill(1e9);ras(lp,SN,SN,(i,z)=>{if(z<sm[i])sm[i]=z});
const zb=new Float32Array(w*h).fill(1e9),px=new Float32Array(w*h*3);for(let i=0;i<w*h;i++){const y=(i/w|0)/h;px.set([.80-.12*y,.86-.10*y,.90-.08*y],i*3)}
const dec=x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;
ras(mk(right,up,fwd,c,s,w,h),w,h,(i,z,t,j,u,v,q)=>{if(z>=zb[i])return;zb[i]=z;const lerp=(a)=>[0,1,2].map(k=>u*a[j[0]][k]+v*a[j[1]][k]+q*a[j[2]][k]);let n=t.Q.length?nrm(lerp(t.Q)):[0,0,1];if(dot(n,fwd)>0.15)n=n.map(x=>-x);const p=lerp(t.V);let col=t.col.slice(0,3);if(t.C){const m=t.C.n;col=col.map((x,k)=>x*(u*t.C.r[j[0]*m+k]+v*t.C.r[j[1]*m+k]+q*t.C.r[j[2]*m+k]))}
const lq=lp(p);let sh=0;for(const[dx,dy]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]]){const X=Math.round(lq[0])+dx,Y=Math.round(lq[1])+dy;if(!(X>=0&&Y>=0&&X<SN&&Y<SN)||sm[Y*SN+X]>lq[2]-.07)sh+=.2}
const d=Math.max(0,dot(n,L))*sh,hf=nrm(L.map((x,k)=>x-fwd[k])),sp=Math.max(0,dot(n,hf))**(2/(t.ro**2*t.ro**2+.002))*(.04+.6*t.me)*(1.2-t.ro)*sh*2;const sky=.5+.5*n[2],fr=Math.max(0,-dot(n,fwd));const env=t.me*(.25+.5*Math.max(0,Math.sin(5*(n[2]+.3*n[0]))))*(1.1-t.ro);
for(let k=0;k<3;k++)px[i*3+k]=dec(Math.min(1,col[k]*((.22+.30*sky+.08*fr)*[.93,.98,1.08][k]*(1-.5*t.me)+env+d*[.95,.9,.82][k])+sp+t.em[k]))});
const raw=Buffer.alloc(H*(W*3+1));for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let k=0;k<3;k++){let a=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++)a+=px[((y*SS+j)*w+x*SS+i)*3+k];raw[y*(W*3+1)+1+x*3+k]=Math.max(0,Math.min(255,a/SS/SS*255))}
const crcT=[...Array(256).keys()].map(n=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});const crc=b=>{let c=~0>>>0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return~c>>>0};const ch=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const x=Buffer.concat([Buffer.from(t),d]),e=Buffer.alloc(4);e.writeUInt32BE(crc(x));return Buffer.concat([l,x,e])};const hd=Buffer.alloc(13);hd.writeUInt32BE(W,0);hd.writeUInt32BE(H,4);hd[8]=8;hd[9]=2;
fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',hd),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))]));console.log('tris',count,'glb',b.length);
EOF
node test/render.mjs test/c.glb test/c2.png -50 25 800`,output:`OK [31.29ms] parts=1 insts=1
- fen: V=54 F=50 WT=ok NM=0 B=0 g=0 vol=0.188 bbox=[-1.65,3.00,-0.05]..[3.40,3.15,3.40] size=[5.05,0.15,3.46]
  tags: cap_end(1) cap_start(1) sweep(48)
instances: 1 (1 proto: f x1)
diff: +fen (vol=0.188)
tris 188 glb 9220`},{at:169,kind:`tool`,tool:`Read`,file:`/work/test/c2.png`,images:[{image:`03.webp`,size:[720,720]}]},{at:171,kind:`tool`,tool:`Bash`,note:`Check how instance sets are named`,input:`cd /work && sed -i '' '/^q2/d' test/c.sculta && npx --no-install sculta-3d eval --strict --scene --out test/c.glb --render test/c.png --view quad --size 1024 test/c.sculta; node test/render.mjs test/c.glb test/c2.png -50 25 800; grep -n "inst(" -r node_modules/sculta-3d/docs/ | cut -c1-400 | head`,output:"OK [29.60ms] parts=1 insts=6\n- fen: V=54 F=50 WT=ok NM=0 B=0 g=0 vol=0.188 bbox=[-1.65,3.00,-0.05]..[3.40,3.15,3.40] size=[5.05,0.15,3.46]\n  tags: cap_end(1) cap_start(1) sweep(48)\ninstances: 6 (1 proto: f x6)\ndiff: +fen (vol=0.188)\ntris 608 glb 9896\nnode_modules/sculta-3d/docs/reference/language-and-formats.md:211:| Node hierarchy, world transforms & `EXT_mesh_gpu_instancing` | Baked to world coordinates | Re-emitted per named part/instance | `load()` merges visual primitives into one part. `read_glb_parts()` splits them by visual node and skips `UCX_*` collision and `*_LOD1+` helper nodes. `load_scene()` keeps named ancestors as a `group()`"},{at:250,kind:`tool`,tool:`Bash`,note:`Write the bicycle portion of version 1 and render it`,input:`cd /work && cat > v1.sculta <<'EOF'
# Pelican on a bicycle.  +X = riding direction, +Y = left, Z up.  1 unit = about 10 cm
# ---------------------------------------------------------------- helpers
# rotation that sends local +X to unit vector d and local +Z toward n
def aim(dx,dy,dz,nx=0,ny=0,nz=1) = (deg(atan2(-(ny*dx-nx*dy), nz*(dx*dx+dy*dy) - dz*(nx*dx+ny*dy))), -deg(asin(clamp(dz,-1,1))), deg(atan2(dy,dx)))
def bz3(a,b,c,d,t) = (1-t)*(1-t)*(1-t)*a + 3*(1-t)*(1-t)*t*b + 3*(1-t)*t*t*c + t*t*t*d

# ---------------------------------------------------------------- key points
R = 3.0
rax = -4.7
fax = 4.9
bbx = -0.6
bbz = 2.7
crank = 1.3
ca = -25 * pi / 180
gx = 2.25
gy = 2.46
gz = 9.0

# ---------------------------------------------------------------- wheels
_tyre = torus(R-0.24, 0.24, segs=72, rings=14) | rot(90,0,0) | mat("tyre", color=(0.93,0.88,0.76), roughness=0.85)
_tread = revolve([(R-0.09,-0.13),(R+0.02,-0.08),(R+0.02,0.08),(R-0.09,0.13),(R-0.09,-0.13)], segs=72) | rot(90,0,0) | mat("tread", color=(0.16,0.15,0.15), roughness=0.9)
_rim = revolve([(2.36,-0.10),(2.46,-0.17),(2.58,-0.17),(2.58,0.17),(2.46,0.17),(2.36,0.10),(2.36,-0.10)], segs=72) | rot(90,0,0) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
_hub = revolve([(0,-0.42),(0.10,-0.42),(0.10,-0.32),(0.27,-0.31),(0.27,-0.25),(0.13,-0.2),(0.13,0.2),(0.27,0.25),(0.27,0.31),(0.10,0.32),(0.10,0.42),(0,0.42)], segs=24) | rot(90,0,0) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
_spa = tube([(0.05,0.28,0.24),(2.40,0.03,0.42)], r=0.018, segs=6) | mat("spoke", color=(0.80,0.82,0.84), metallic=0.9, roughness=0.25)
_spb = tube([(0.05,-0.28,-0.24),(2.40,-0.03,-0.42)], r=0.018, segs=6) | mat("spoke", color=(0.80,0.82,0.84), metallic=0.9, roughness=0.25)
_axles = [(rax,0,R),(fax,0,R)]
tyres = inst(_tyre, at=_axles, name="tyre")
treads = inst(_tread, at=_axles, name="tread")
rims = inst(_rim, at=_axles, name="rim")
hubs = inst(_hub, at=_axles, name="hub")
sa = inst(_spa, at=[(rax if i < 16 else fax, 0, R) for i in range(32)], rot=[(0,22.5*i,0) for i in range(32)], name="spoke_l")
sb = inst(_spb, at=[(rax if i < 16 else fax, 0, R) for i in range(32)], rot=[(0,22.5*i+11,0) for i in range(32)], name="spoke_r")

# ---------------------------------------------------------------- frame
def fender(x,a0,a1) = sweep([(-0.40,0.13),(-0.34,0.02),(-0.2,-0.07),(0,-0.10),(0.2,-0.07),(0.34,0.02),(0.40,0.13),(0.33,0.08),(0.19,0),(0,-0.03),(-0.19,0),(-0.33,0.08)], [(x+3.28*cos((a0+(a1-a0)*i/30)*pi/180), 0, R+3.28*sin((a0+(a1-a0)*i/30)*pi/180)) for i in range(31)], up=(0,1,0))
fender_r = fender(rax, 20, 195) | mat("mint", color=(0.24,0.70,0.62), metallic=0.15, roughness=0.28)
fender_f = fender(fax, 45, 190) | mat("mint", color=(0.24,0.70,0.62), metallic=0.15, roughness=0.28)
_ft = tube([(bbx,0,bbz),(-2.05,0,6.0)], r=0.17, segs=20)
_dt = tube(bezier([(3.62,0,7.05),(2.4,0,5.4),(1.0,0,3.6),(bbx,0,bbz)], segs=20), r=0.2, segs=20)
_tt = tube(bezier([(3.45,0,7.6),(2.2,0,6.1),(0.6,0,5.2),(-1.75,0,5.35)], segs=20), r=0.15, segs=20)
_ht = tube([(3.75,0,6.72),(3.28,0,8.12)], r=0.25, segs=24)
_bs = cyl(0.3, 0.75, segs=24, axis=y, at=(bbx,0,bbz))
frame = _ft | add([_dt,_tt,_ht,_bs]) | mat("mint", color=(0.24,0.70,0.62), metallic=0.15, roughness=0.28)
_cs = tube(bezier([(bbx,0.2,bbz),(-1.4,0.42,bbz+0.03),(-2.6,0.46,2.85),(rax,0.44,R)], segs=12), r=0.09, segs=12)
_ss = tube(bezier([(-1.9,0.12,5.7),(-2.3,0.42,5.3),(-3.2,0.46,4.5),(rax,0.44,R)], segs=12), r=0.08, segs=12)
_fk = tube(bezier([(3.78,0.12,6.62),(3.95,0.46,6.4),(4.55,0.46,4.0),(fax,0.44,R)], segs=16), r=0.11, segs=14)
stays_l = [_cs,_ss,_fk] | mat("mint", color=(0.24,0.70,0.62), metallic=0.15, roughness=0.28)
stays_r = [_cs,_ss,_fk] | mirror(y) | mat("mint", color=(0.24,0.70,0.62), metallic=0.15, roughness=0.28)
lugs = tube([(3.79,0,6.60),(3.72,0,6.80)], r=0.31, segs=24) | add([tube([(3.32,0,8.0),(3.25,0,8.2)], r=0.31, segs=24), tube([(3.25,0,8.15),(3.12,0,8.7)], r=0.13, segs=16), tube([(-1.98,0,5.85),(-2.05,0,6.02)], r=0.22, segs=20), tube([(-2.0,0,5.9),(-2.22,0,6.45)], r=0.11, segs=16)]) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)

# ---------------------------------------------------------------- drivetrain
cry = -0.5
_ring = gear(40, module=0.05, h=0.07, bore=0.72) | add(box(1.6,0.16,0.07), at=[(0,0,0)]) | add([box(1.6,0.16,0.07) | rot(0,0,60), box(1.6,0.16,0.07) | rot(0,0,120), cyl(0.28,0.08)])
chainring = _ring | rot(90,0,0) | move(bbx,cry,bbz) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
cog = gear(16, module=0.05, h=0.07, bore=0.1) | rot(90,0,0) | move(rax,cry,R) | mat("steel", color=(0.5,0.5,0.52), metallic=0.9, roughness=0.35)
_dist = sqrt((bbx-rax)*(bbx-rax)+(R-bbz)*(R-bbz))
_link = box(0.17,0.09,0.10) | mat("chain", color=(0.35,0.33,0.32), metallic=0.85, roughness=0.4)
def cx(r,a) = r*cos(a)
_tilt = atan2(R-bbz, rax-bbx)
_top = [(rax+(bbx-rax)*i/26, cry, R+0.42+(bbz+1.02-R-0.42)*i/26) for i in range(27)]
_bot = [(rax+(bbx-rax)*i/26, cry, R-0.42+(bbz-1.02-R+0.42)*i/26) for i in range(27)]
chain_t = inst(_link, at=_top, rot=[(0,-4.2,0) for i in range(27)], name="chain_t")
chain_b = inst(_link, at=_bot, rot=[(0,12.4,0) for i in range(27)], name="chain_b")
chain_f = inst(_link, at=[(bbx+1.02*cos((90-i*10)*pi/180),cry,bbz+1.02*sin((90-i*10)*pi/180)) for i in range(1,18)], rot=[(0,i*10,0) for i in range(1,18)], name="chain_f")
chain_r = inst(_link, at=[(rax+0.42*cos((90+i*22)*pi/180),cry,R+0.42*sin((90+i*22)*pi/180)) for i in range(1,8)], rot=[(0,-i*22,0) for i in range(1,8)], name="chain_r")
prx = bbx + crank*cos(ca)
prz = bbz + crank*sin(ca)
plx = bbx - crank*cos(ca)
plz = bbz - crank*sin(ca)
crank_r = tube([(bbx,-0.72,bbz),(prx,-0.76,prz)], r=0.11, segs=16) | add([sphere(0.2,segs=16,at=(bbx,-0.72,bbz)), cyl(0.09,1.3,segs=14,axis=y,at=(prx,-1.3,prz)), cyl(0.12,0.8,segs=16,axis=y,at=(bbx,-0.4,bbz))]) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
crank_l = tube([(bbx,0.72,bbz),(plx,0.76,plz)], r=0.11, segs=16) | add([sphere(0.2,segs=16,at=(bbx,0.72,bbz)), cyl(0.09,1.3,segs=14,axis=y,at=(plx,1.3,plz)), cyl(0.12,0.8,segs=16,axis=y,at=(bbx,0.4,bbz))]) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
_pedal = box(0.62,0.95,0.2) | bevel(all,0.05,segs=2) | cut(box(0.7,0.05,0.06), at=[(0,-0.3+0.15*i,0.1) for i in range(5)]) | mat("rubber", color=(0.13,0.13,0.14), roughness=0.8)
pedals = inst(_pedal, at=[(prx,-1.4,prz),(plx,1.4,plz)], rot=[(0,8,0),(0,14,0)], name="pedal")

# ---------------------------------------------------------------- saddle
saddle = extrude2d(fillet2d([(-0.75,-0.16,0.16),(-0.75,0.16,0.16),(-2.0,0.38,0.8),(-2.7,1.05,0.4),(-3.55,0.95,0.4),(-3.55,-0.95,0.4),(-2.7,-1.05,0.4),(-2.0,-0.38,0.8)],segs=6), 6.42, 6.82) | bevel(top_rim,0.14,segs=4) | mat("leather", color=(0.50,0.26,0.12), roughness=0.5)
_spring = tube([(0.17*cos(i*pi/6),0.17*sin(i*pi/6),0.0092*i) for i in range(49)], r=0.035, segs=8) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
springs = inst(_spring, at=[(-3.05,0.55,6.0),(-3.05,-0.55,6.0)], name="spring")
rails = tube([(-1.1,0,6.44),(-1.6,0.12,6.2),(-2.3,0.2,6.15),(-3.05,0.55,5.98)], r=0.05, segs=10) | add(tube([(-1.1,0,6.44),(-1.6,-0.12,6.2),(-2.3,-0.2,6.15),(-3.05,-0.55,5.98)], r=0.05, segs=10)) | add(cyl(0.16,0.55,segs=16,axis=y,at=(-2.16,0,6.2))) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)

# ---------------------------------------------------------------- handlebar
_bar = tube(bezier([(3.15,0,8.65),(4.1,0.5,8.5),(4.0,2.3,9.35),(2.75,2.42,9.06)],segs=20) + [(1.75,2.5,8.94)], r=0.085, segs=14)
bar_l = _bar | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
bar_r = _bar | mirror(y) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
_grip = tube([(2.8,2.416,9.066),(1.72,2.503,8.936)], r=0.14, segs=16)
grips = _grip | add(_grip | mirror(y)) | mat("leather", color=(0.50,0.26,0.12), roughness=0.5)
bell = sphere(0.24,segs=24,at=(3.62,-0.9,9.05)) | cut(box(1,1,0.5,at=(3.62,-0.9,8.72))) | mat("brass", color=(0.90,0.70,0.30), metallic=0.95, roughness=0.2)
lamp = revolve([(0,0),(0.16,0.02),(0.30,0.18),(0.34,0.42),(0.38,0.44),(0.38,0.5),(0,0.5)],segs=32) | rot(0,90,0) | move(4.2,0,6.95) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
lens = ellipsoid(0.10,0.33,0.33,at=(4.7,0,6.95)) | mat("lamp", color=(1.0,0.93,0.65), roughness=0.15, emissive=(1.0,0.85,0.45), emissive_strength=0.8)
lamp_arm = tube([(3.72,0,6.9),(4.3,0,6.95)], r=0.08, segs=10) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
tail_lamp = ellipsoid(0.12,0.2,0.2,at=(rax-3.42,0,R+0.7)) | mat("tail_lamp", color=(0.85,0.08,0.06), roughness=0.2, emissive=(0.7,0.03,0.02))

# ---------------------------------------------------------------- basket + catch
def sq(a,p,q) = pow(pow(abs(cos(a)/p),4)+pow(abs(sin(a)/q),4),-0.25)
def weave(z,k,s) = tube([((sq(2*pi*i/56,0.95*s,1.3*s)+0.05*(1-2*((i+k)%2)))*cos(2*pi*i/56), (sq(2*pi*i/56,0.95*s,1.3*s)+0.05*(1-2*((i+k)%2)))*sin(2*pi*i/56), z) for i in range(56)], r=0.065, segs=8, closed=true)
_bk = [weave(0.13*k, k, 0.82+0.018*k) for k in range(11)]
basket = _bk | move(5.0,0,7.25) | mat("wicker", color=(0.74,0.52,0.28), roughness=0.75)
EOF
time npx --no-install sculta-3d eval --strict --scene --out test/v1.glb v1.sculta | grep -v tags && node test/render.mjs test/v1.glb test/v1a.png -60 15 1200`,output:`OK [272.06ms] parts=21 insts=154
- bar_l: V=308 F=296 WT=ok NM=0 B=0 g=0 vol=0.094 bbox=[1.74,-0.07,8.55]..[3.87,2.58,9.20] size=[2.13,2.66,0.66]
- bar_r: V=608 F=942 WT=ok NM=0 B=0 g=0 vol=0.186 bbox=[1.74,-2.58,8.55]..[3.87,2.58,9.20] size=[2.13,5.17,0.66]
- basket: V=4928 F=9856 WT=ok NM=0 B=0 g=11 vol=1.187 bbox=[3.91,-1.43,7.19]..[6.09,1.43,8.62] size=[2.18,2.86,1.43]
- bell: V=217 F=430 WT=ok NM=0 B=0 g=0 vol=0.042 bbox=[3.38,-1.14,8.97]..[3.86,-0.66,9.29] size=[0.48,0.48,0.32]
- chainring: V=1686 F=3048 WT=ok NM=0 B=0 g=6 vol=0.153 bbox=[-1.65,-0.54,1.65]..[0.45,-0.46,3.75] size=[2.10,0.08,2.10]
- cog: V=448 F=672 WT=ok NM=0 B=0 g=1 vol=0.032 bbox=[-5.15,-0.54,2.55]..[-4.25,-0.46,3.45] size=[0.90,0.07,0.90]
- crank_l: V=292 F=580 WT=ok NM=0 B=0 g=0 vol=0.127 bbox=[-1.87,0.00,2.50]..[-0.40,1.95,3.35] size=[1.47,1.95,0.85]
- crank_r: V=292 F=580 WT=ok NM=0 B=0 g=0 vol=0.127 bbox=[-0.80,-1.95,2.05]..[0.67,0.00,2.90] size=[1.47,1.95,0.85]
- fender_f: V=372 F=362 WT=ok NM=0 B=0 g=0 vol=0.433 bbox=[1.22,-0.10,2.38]..[7.49,0.13,6.68] size=[6.27,0.23,4.30]
- fender_r: V=372 F=362 WT=ok NM=0 B=0 g=0 vol=0.523 bbox=[-8.38,-0.10,2.07]..[-1.25,0.13,6.68] size=[7.13,0.23,4.61]
- frame: V=1013 F=2026 WT=ok NM=0 B=0 g=1 vol=1.863 bbox=[-2.21,-0.38,2.40]..[3.99,0.38,8.20] size=[6.19,0.75,5.80]
- grips: V=64 F=120 WT=ok NM=0 B=0 g=0 vol=0.131 bbox=[1.70,-2.64,8.80]..[2.82,2.64,9.20] size=[1.12,5.29,0.41]
- lamp: V=162 F=192 WT=ok NM=0 B=0 g=0 vol=0.140 bbox=[4.20,-0.38,6.57]..[4.70,0.38,7.33] size=[0.50,0.76,0.76]
- lamp_arm: V=20 F=12 WT=ok NM=0 B=0 g=0 vol=0.011 bbox=[3.71,-0.08,6.82]..[4.31,0.08,7.03] size=[0.59,0.15,0.21]
- lens: V=482 F=512 WT
... (357 文字を省略) ...
0 vol=1.298 bbox=[-3.55,-1.03,6.42]..[-0.75,1.03,6.82] size=[2.80,2.06,0.40]
- stays_l: V=560 F=1007 WT=ok NM=0 B=0 g=0 vol=0.315 bbox=[-4.76,0.04,2.61]..[5.00,0.56,6.70] size=[9.76,0.52,4.09]
- stays_r: V=1120 F=2014 WT=ok NM=0 B=0 g=0 vol=0.630 bbox=[-4.76,-0.56,2.61]..[5.00,0.56,6.70] size=[9.76,1.11,4.09]
- tail_lamp: V=482 F=512 WT=ok NM=0 B=0 g=0 vol=0.020 bbox=[-8.24,-0.20,3.50]..[-8.00,0.20,3.90] size=[0.24,0.40,0.40]
instances: 154 (12 protos: chain_b x27, chain_f x17, chain_r x7, chain_t x27, hub x2, pedal x2, rim x2, spoke_l x32, spoke_r x32, spring x2, tread x2, tyre x2)
diff: +21 parts
WARN: line 76 ('saddle'): bevel: width=0.14 clamped to 0.1247 to fit edge geometry
npx --no-install sculta-3d eval --strict --scene --out test/v1.glb v1.sculta  1.15s user 0.15s system 174% cpu 0.747 total
tris 40224 glb 1319936`},{at:260,kind:`tool`,tool:`Bash`,note:`Fix fender orientation and duplicate mirrored parts, then render`,input:`cd /work && python3 - <<'EOF'
import re
s=open('v1.sculta').read()
s=s.replace("[(-0.40,0.13),(-0.34,0.02),(-0.2,-0.07),(0,-0.10),(0.2,-0.07),(0.34,0.02),(0.40,0.13),(0.33,0.08),(0.19,0),(0,-0.03),(-0.19,0),(-0.33,0.08)]","[(-0.13,-0.40),(-0.02,-0.34),(0.07,-0.2),(0.10,0),(0.07,0.2),(-0.02,0.34),(-0.13,0.40),(-0.08,0.33),(0,0.19),(0.03,0),(0,-0.19),(-0.08,-0.33)]")
s=re.sub(r"stays_l = .*\\n","",s); s=s.replace("stays_r =","stays =")
s=re.sub(r"bar_l = .*\\n","",s); s=s.replace("bar_r =","bar =")
s=s.replace("grips = _grip | add(_grip | mirror(y))","grips = _grip | mirror(y)")
open('v1.sculta','w').write(s)
EOF
npx --no-install sculta-3d eval --strict --scene --out test/v1.glb v1.sculta | grep -E "OK|WARN|ERR|fender" ; node test/render.mjs test/v1.glb test/v1a.png -60 15 1200`,output:`OK [251.81ms] parts=19 insts=154
- fender_f: V=372 F=362 WT=ok NM=0 B=0 g=0 vol=0.431 bbox=[1.49,-0.40,2.41]..[7.31,0.40,6.41] size=[5.82,0.80,4.00]
- fender_r: V=372 F=362 WT=ok NM=0 B=0 g=0 vol=0.520 bbox=[-8.11,-0.40,2.12]..[-1.50,0.40,6.41] size=[6.61,0.80,4.29]
WARN: line 75 ('saddle'): bevel: width=0.14 clamped to 0.1247 to fit edge geometry
tris 38500 glb 1267452`},{at:261,kind:`tool`,tool:`Read`,file:`/work/test/v1a.png`,images:[{image:`04.webp`,size:[720,720]}]},{at:334,kind:`tool`,tool:`Bash`,note:`Add the pelican to version 1 and render`,input:`cd /work && python3 - <<'EOF'
import re
s=open('v1.sculta').read()
s=s.replace("| move(4.2,0,6.95)","| move(6.0,0,6.62)").replace("at=(4.7,0,6.95))","at=(6.5,0,6.62))").replace("lamp_arm = tube([(3.72,0,6.9),(4.3,0,6.95)], r=0.08, segs=10)","lamp_arm = tube([(6.15,0,6.0),(6.2,0,6.45)], r=0.09, segs=12) | add([tube([(fax,0.44,R),(7.3,0.38,5.25)],r=0.03,segs=8), tube([(fax,-0.44,R),(7.3,-0.38,5.25)],r=0.03,segs=8), tube([(fax,0.44,R),(1.6,0.38,2.55)],r=0.03,segs=8), tube([(fax,-0.44,R),(1.6,-0.38,2.55)],r=0.03,segs=8), tube([(rax,0.5,R),(-8.0,0.38,2.35)],r=0.03,segs=8), tube([(rax,-0.5,R),(-8.0,-0.38,2.35)],r=0.03,segs=8)])")
s+='''
# ================================================================ pelican
_white = 0
# ---------------------------------------------------------------- body, neck and head are one blended skin
bx = -1.6
bz = 8.75
tau = 32*pi/180
ra = 3.0
rb = 1.9
rc = 2.05
_neck = sweep(circle2d(1,segs=28), bezier([(-0.4,0,9.4),(2.7,0,10.4),(-1.0,0,12.6),(1.55,0,14.05)],segs=28), scales=[1.5,1.15,0.72,0.62,0.62,0.7], cap="round")
_head = ellipsoid(1.0,0.76,0.80) | rot(0,12,0) | move(1.7,0,14.15)
body = ellipsoid(ra,rb,rc,) | rot(0,-32,0) | move(bx,0,bz) | smooth_add(_neck | add(_head), 0.8, voxel_size=0.13) | mat("plumage", color=(0.97,0.96,0.93), roughness=0.85)

# ---------------------------------------------------------------- feathers
def plume(l,w,bend,seg=8) = sweep([(-w,0),(-0.55*w,0.022),(0,0.045),(0.55*w,0.022),(w,0),(0,-0.03)], bezier([(0,0,0),(l*0.35,0,bend),(l*0.7,0,bend),(l,0,0)],segs=seg), scales=[0.45,0.9,1.0,1.0,0.75,0.12], up=(0,0,1))
_small = plume(0.95,0.27,0.09) | mat("feather", color=(0.98,0.97,0.94), roughness=0.85)
_c = cos(tau)
_s = sin(tau)
# (local ellipsoid) i = ring from chest to rump, j = around
_ring = [(0.62+0.155*i, (j+0.5*(i%2))*2*pi/22) for i in range(14) for j in range(22)]
_loc = [(ra*cos(u), rb*sin(u)*sin(v), rc*sin(u)*cos(v), cos(u)/ra, sin(u)*sin(v)/rb, sin(u)*cos(v)/rc, -ra*sin(u), rb*cos(u)*sin(v), rc*cos(u)*cos(v)) for (u,v) in _ring]
_nrm = [(x,y,z, a/sqrt(a*a+b*b+c*c), b/sqrt(a*a+b*b+c*c), c/sqrt(a*a+b*b+c*c), d/sqrt(d*d+e*e+f*f), e/sqrt(d*d+e*e+f*f), f/sqrt(d*d+e*e+f*f)) for (x,y,z,a,b,c,d,e,f) in _loc]
_wld = [(bx+_c*x-_s*z, y, bz+_s*x+_c*z, _c*a-_s*c, b, _s*a+_c*c, 0.985*(_c*d-_s*f)+0.17*(_c*a-_s*c), 0.985*e+0.17*b, 0.985*(_s*d+_c*f)+0.17*(_s*a+_c*c)) for (x,y,z,a,b,c,d,e,f) in _nrm]
body_f = inst(_small, at=[(x-0.03*a,y-0.03*b,z-0.03*c) for (x,y,z,a,b,c,d,e,f) in _wld], rot=[aim(d,e,f,a,b,c) for (x,y,z,a,b,c,d,e,f) in _wld], name="body_feather")

# tail fan
_tailf = plume(2.3,0.36,0.12) | mat("feather", color=(0.98,0.97,0.94), roughness=0.85)
tail = inst(_tailf, at=[(-3.7,0.13*i,7.55-0.03*abs(i)) for i in range(-4,5)], rot=[aim(-0.97*cos(i*0.15),0.97*sin(i*0.15),0.1,0.1,0.12*i,1) for i in range(-4,5)], name="tail_feather")

# ---------------------------------------------------------------- wings: arm curve from shoulder to grip
sx = 0.1
sy = 1.45
sz = 9.9
def ax(t) = bz3(sx,1.0,2.4,gx+0.1,t)
def ay(t) = bz3(sy,2.9,3.3,gy,t)
def az(t) = bz3(sz,10.1,9.6,gz+0.12,t)
_armp = [(ax(i/14),ay(i/14),az(i/14)) for i in range(15)]
arms = sweep(circle2d(1,segs=20), _armp, scales=[0.75,0.62,0.45,0.34,0.27], cap="round") | mirror(y) | mat("plumage", color=(0.97,0.96,0.93), roughness=0.85)
# feather direction swings from "straight back" at the shoulder to "down, back and out" at the wrist
def fd(t,s,k) = aim(-cos((8+38*t+k)*pi/180)*cos((6+26*t)*pi/180), s*cos((8+38*t+k)*pi/180)*sin((6+26*t)*pi/180), -sin((8+38*t+k)*pi/180), -0.25, s*(0.9-0.25*t), 0.75-0.2*t)
_prim = plume(3.5,0.30,0.22,10) | mat("primary", color=(1,1,1), roughness=0.7) | vcolor(axis=x, ramp=[(0,(0.97,0.96,0.93)),(1.2,(0.93,0.92,0.90)),(1.75,(0.13,0.13,0.15)),(3.5,(0.07,0.07,0.09))])
_sec = plume(2.7,0.32,0.2,10) | mat("feather", color=(0.98,0.97,0.94), roughness=0.85)
_cov = plume(1.7,0.31,0.15) | mat("feather", color=(0.98,0.97,0.94), roughness=0.85)
_cov2 = plume(1.05,0.29,0.12) | mat("feather", color=(0.98,0.97,0.94), roughness=0.85)
_sd = [(i,s) for s in [-1,1] for i in range(9)]
prim = inst(_prim, at=[(ax(0.55+0.05*i),s*ay(0.55+0.05*i),az(0.55+0.05*i)-0.05) for (i,s) in _sd], rot=[fd(0.55+0.05*i,s,0) for (i,s) in _sd], name="primary")
sec = inst(_sec, at=[(ax(0.06*i),s*ay(0.06*i),az(0.06*i)-0.02) for (i,s) in _sd], rot=[fd(0.06*i,s,0) for (i,s) in _sd], name="secondary")
_sd2 = [(i,s) for s in [-1,1] for i in range(14)]
cov = inst(_cov, at=[(ax(0.07*i),s*(ay(0.07*i)+0.10),az(0.07*i)+0.07) for (i,s) in _sd2], rot=[fd(0.07*i,s,-2) for (i,s) in _sd2], name="covert")
cov2 = inst(_cov2, at=[(ax(0.035+0.07*i)+0.1,s*(ay(0.035+0.07*i)+0.13),az(0.035+0.07*i)+0.17) for (i,s) in _sd2], rot=[fd(0.07*i,s,-4) for (i,s) in _sd2], name="covert_small")
# finger feathers curled around the grip
_fing = sweep([(-0.13,0),(0,0.05),(0.13,0),(0,-0.04)], [(0.24*cos(a*pi/9),0,0.24*sin(a*pi/9)) for a in range(13)], scales=[0.9,1.1,1,0.8,0.3], up=(0,1,0)) | mat("feather", color=(0.98,0.97,0.94), roughness=0.85)
fingers = inst(_fing, at=[(gx-0.32+0.2*i, s*(gy-0.02*i), gz+0.02*i) for s in [-1,1] for i in range(4)], rot=[(0,0,90*s) for s in [-1,1] for i in range(4)], name="finger")

# ---------------------------------------------------------------- legs (two-bone reach from hip to pedal, bird ankles bend backwards)
hx = -0.9
hz = 7.35
La = 2.75
Lb = 2.55
def ankx(px,pz) = hx + (px-hx)*La/(La+Lb) - (hz-pz)/sqrt((px-hx)*(px-hx)+(pz-hz)*(pz-hz)) * sqrt(max(0.01, La*La - pow(((px-hx)*(px-hx)+(pz-hz)*(pz-hz)+La*La-Lb*Lb)/(2*sqrt((px-hx)*(px-hx)+(pz-hz)*(pz-hz))),2)))
def ankz(px,pz) = hz + (pz-hz)*La/(La+Lb) - (px-hx)/sqrt((px-hx)*(px-hx)+(pz-hz)*(pz-hz)) * sqrt(max(0.01, La*La - pow(((px-hx)*(px-hx)+(pz-hz)*(pz-hz)+La*La-Lb*Lb)/(2*sqrt((px-hx)*(px-hx)+(pz-hz)*(pz-hz))),2)))
frx = prx-0.35
frz = prz+0.22
flx = plx-0.35
flz = plz+0.22
rkx = ankx(frx,frz)
rkz = ankz(frx,frz)
lkx = ankx(flx,flz)
lkz = ankz(flx,flz)
def thigh(kx,kz,s) = sweep(circle2d(1,segs=20), [(hx,s*0.95,hz),(hx+(kx-hx)*0.4,s*1.2,hz+(kz-hz)*0.4),(hx+(kx-hx)*0.85,s*1.33,hz+(kz-hz)*0.85)], scales=[0.95,0.72,0.24], cap="round")
thighs = thigh(rkx,rkz,-1) | add(thigh(lkx,lkz,1)) | mat("plumage", color=(0.97,0.96,0.93), roughness=0.85)
def shank(kx,kz,fx,fz,s) = tube([(hx+(kx-hx)*0.7,s*1.29,hz+(kz-hz)*0.7),(kx,s*1.36,kz),(fx,s*1.38,fz)], r=0.13, segs=14) | add([sphere(0.2,segs=18,at=(kx,s*1.36,kz)), sphere(0.17,segs=14,at=(fx,s*1.38,fz))])
shanks = shank(rkx,rkz,frx,frz,-1) | add(shank(lkx,lkz,flx,flz,1)) | mat("leg", color=(0.96,0.48,0.13), roughness=0.5)
_web = extrude2d(fillet2d([(-0.22,-0.13,0.1),(0.95,-0.72,0.08),(0.88,-0.36,0.2),(1.15,0,0.08),(0.88,0.36,0.2),(0.95,0.72,0.08),(-0.22,0.13,0.1)],segs=4), -0.045, 0.045)
_toe = [tube([(0,0,0.06),(0.6,0.42*k-0.02*k,0.09),(1.0,0.72*k,0.03)], r=0.075, segs=10) for k in [-1,1]]
_foot = _web | add(_toe) | add([tube([(0,0,0.06),(0.6,0,0.1),(1.2,0,0.03)], r=0.08, segs=10), tube([(0,0,0.05),(-0.4,0,0.02)], r=0.07, segs=10)]) | mat("leg", color=(0.96,0.48,0.13), roughness=0.5)
feet = inst(_foot, at=[(frx,-1.38,frz-0.08),(flx,1.38,flz-0.08)], rot=[(0,8,0),(0,14,0)], name="foot")

# ---------------------------------------------------------------- beak and pouch
tilt = 15
_ub = sweep(fillet2d([(-0.44,-0.10,0.05),(0.44,-0.10,0.05),(0.26,0.12,0.1),(0,0.24,0.1),(-0.26,0.12,0.1)],segs=4), bezier([(1.9,0,14.15),(3.8,0,13.75),(5.6,0,13.15),(7.25,0,12.8)],segs=24), scales=[1.35,1.05,0.78,0.7,0.78,0.6], up=(0,0,1), cap="round")
_nail = sweep(ellipse2d(0.26,0.13,segs=16), bezier([(6.9,0,12.92),(7.4,0,12.85),(7.55,0,12.6),(7.42,0,12.32)],segs=10), scales=[1,1,0.7,0.2], up=(0,0,1))
beak = _ub | mat("beak", color=(1,1,1), roughness=0.4) | vcolor(axis=x, ramp=[(2.0,(0.98,0.62,0.30)),(4.5,(0.99,0.76,0.30)),(7.2,(0.96,0.50,0.22))])
nail = _nail | mat("nail", color=(0.90,0.33,0.14), roughness=0.4)
def pw(u) = 0.56*pow(1-u,0.7)+0.17
def pd(u) = 0.16 + 1.35*pow(sin(pi*pow(u,0.62)),1.3)*(1-0.35*u)
_pouch = loft([(5.05*i/20, [((pd(i/20)*sin(2*pi*j/28) if j<14 else 0.05*sin(2*pi*j/28)), pw(i/20)*cos(2*pi*j/28)*(1 if j>13 else 1+0.22*sin(2*pi*j/28)*sin(pi*i/20))) for j in range(28)]) for i in range(21)])
pouch = _pouch | rot(0,90+tilt,0) | move(2.15,0,13.98) | mat("pouch", color=(1,1,1), roughness=0.45) | vcolor(axis=z, ramp=[(11.6,(0.97,0.50,0.22)),(12.6,(0.98,0.60,0.24)),(13.9,(0.99,0.72,0.30))])

# ---------------------------------------------------------------- eyes
_skin = ellipsoid(0.36,0.12,0.30)
eye_skin = ellipsoid(0.42,0.12,0.31) | rot(0,15,0) | rot(0,0,14) | move(2.12,-0.66,14.32) | mirror(y) | mat("eye_skin", color=(0.99,0.74,0.42), roughness=0.6)
eyes = sphere(0.19,segs=24,at=(2.12,-0.70,14.36)) | mirror(y) | mat("eye", color=(0.05,0.03,0.03), roughness=0.08)
glint = sphere(0.05,segs=12,at=(2.2,-0.87,14.44)) | mirror(y) | mat("glint", color=(1,1,1), roughness=0.2, emissive=(1,1,1))
# crest
_crest = plume(1.2,0.13,0.16) | mat("feather", color=(0.98,0.97,0.94), roughness=0.85)
crest = inst(_crest, at=[(1.1-0.16*i,0.07*k,14.75-0.17*i) for i in range(4) for k in [-1,0,1]], rot=[aim(-0.9,0.12*k,0.38-0.24*i,0.4,0,1) for i in range(4) for k in [-1,0,1]], name="crest")

# ---------------------------------------------------------------- scarf
_sc = torus(0.80,0.24,segs=36,rings=14) | scale(1,1,1.25) | rot(0,-14,0) | move(0.98,0,10.95)
scarf = _sc | mat("scarf", color=(0.84,0.16,0.17), roughness=0.9)
def tailp(k,l,a,ph) = sweep([(-0.36,-0.03),(0.36,-0.03),(0.36,0.03),(-0.36,0.03)], [(0.25-l*i/24, k*(0.45+0.25*i/24)+0.18*sin(i*0.5+ph), 11.0+a*i/24+0.34*sin(i*0.55+ph)*(0.3+i/24)) for i in range(25)], scales=[0.6,0.9,1.0,1.05], up=(0,0.55*k,1))
scarf_a = tailp(-1,4.4,0.9,0) | mat("scarf", color=(0.84,0.16,0.17), roughness=0.9)
scarf_b = tailp(1,3.7,0.2,1.4) | mat("scarf", color=(0.84,0.16,0.17), roughness=0.9)
'''
s=s.replace("_white = 0\\n","")
open('v1.sculta','w').write(s)
EOF
cat > test/go.sh <<'EOF'
# go.sh vN  -> glb + standard angles
cd "$(dirname "$0")/.."
npx --no-install sculta-3d eval --strict --scene --out test/$1.glb $1.sculta | grep -E "OK|WARN|ERR|WT=[^o]|lint" | cut -c1-300
EOF
zsh test/go.sh v1; node test/render.mjs test/v1.glb test/v1a.png -60 15 1200`,output:`ERR: line 105: sweep(): sweep: the segment from (0.6845139395043733, 0, 10.039406432215744) to (0.7845298833819243, 0, 10.188975947521863) is too short for the miter joints at its ends, so the sweep self-intersects (lengthen it, soften the turn or shrink the cross-section) (usage: sweep(profile2d, path3d, scale_end=1.0, scales=, cap="flat"|"round"|"round_tip", twist=0.0, closed=false, up=))
tris 38500 glb 1267452`},{at:341,kind:`tool`,tool:`Bash`,note:`Soften neck curve and render`,input:`cd /work && sed -i '' 's/(-0.4,0,9.4),(2.7,0,10.4),(-1.0,0,12.6),(1.55,0,14.05)\\],segs=28), scales=\\[1.5,1.15,0.72,0.62,0.62,0.7\\]/(-0.6,0,9.0),(2.6,0,10.6),(-0.7,0,12.4),(1.55,0,14.05)],segs=22), scales=[1.0,0.95,0.78,0.62,0.6,0.66]/' v1.sculta;  zsh test/go.sh v1; node test/render.mjs test/v1.glb test/v1a.png -60 15 1200`,output:`ERR: line 177: sweep(): sweep: turn at (7.46384, 0, 12.4832) flips the upright frame relative to up=(0, 0, 1) (usage: sweep(profile2d, path3d, scale_end=1.0, scales=, cap="flat"|"round"|"round_tip", twist=0.0, closed=false, up=))
tris 38500 glb 1267452`},{at:348,kind:`tool`,tool:`Bash`,note:`Fix beak tip frame and render`,input:`cd /work && sed -i '' '/^_nail/s/up=(0,0,1)/up=(1,0,1)/' v1.sculta;  zsh test/go.sh v1; node test/render.mjs test/v1.glb test/v1a.png -60 15 1200`,output:`OK [830.33ms] parts=32 insts=585
- glint: V=268 F=288 WT=ok NM=0 B=0 g=0 vol=9.83e-4 bbox=[2.15,-0.92,14.39]..[2.25,0.92,14.49] size=[0.10,1.84,0.10]
WARN: line 75 ('saddle'): bevel: width=0.14 clamped to 0.1247 to fit edge geometry
tris 113030 glb 1976468`},{at:359,kind:`tool`,tool:`Read`,file:`/work/test/v1a.png`,images:[{image:`05.webp`,size:[720,720]}]},{at:368,kind:`tool`,tool:`Bash`,note:`Adjust exposure and render four other angles`,input:`cd /work && sed -i '' 's/px\\[i\\*3+k\\]=dec(Math.min(1,/px[i*3+k]=dec(Math.min(1,.80*/; s/+sp+t.em\\[k\\]))/)+sp+t.em[k]))/; s/\\.80\\*col\\[k\\]\\*(/.80*(col[k]*(/' test/render.mjs && grep -c "0*(col" test/render.mjs
R="node test/render.mjs test/v1.glb"; eval $R test/f.png 0 5 700; eval $R test/b.png 160 20 700; eval $R test/l.png 90 5 700; eval $R test/t.png -60 70 700
cat > test/tile.mjs <<'EOF'
// tile 4 same-size PNGs (made by render.mjs) into 2x2
import fs from 'node:fs';import zlib from 'node:zlib';import{execFileSync}from'node:child_process';
EOF
rm test/tile.mjs; which magick sips ffmpeg`,output:`1
tris 113030 glb 1976468
tris 113030 glb 1976468
tris 113030 glb 1976468
tris 113030 glb 1976468
/opt/homebrew/bin/magick
/usr/bin/sips
/opt/homebrew/bin/ffmpeg`},{at:381,kind:`tool`,tool:`Bash`,note:`Make a contact sheet of four angles`,input:`cd /work && cat > test/sheet.sh <<'EOF'
# sheet.sh name : 4 angles in one image
cd "$(dirname "$0")"
for a in "f 0 5" "b 160 22" "l 90 4" "t -60 65"; do set -- \${=a}; node render.mjs $N.glb _$1.png $2 $3 800 >/dev/null & done; wait
magick montage _f.png _b.png _l.png _t.png -tile 2x2 -geometry +2+2 \${N}_sheet.png
EOF
N=v1 zsh test/sheet.sh; ls test`,output:`montage: unable to read font \`' @ error/annotate.c/RenderFreetype/1660.
_b.png
_f.png
_l.png
_t.png
a.png
a.sculta
b.png
b.sculta
c.glb
c.png
c.sculta
c2.png
f.png
go.sh
l.png
render.mjs
sheet.sh
t.png
v1_sheet.png
v1.glb
v1a.png`},{at:382,kind:`tool`,tool:`Read`,file:`/work/test/v1_sheet.png`,images:[{image:`06.webp`,size:[720,720]}]},{at:465,kind:`tool`,tool:`Bash`,note:`Create version 2 with refined plumage, scarf, fish and display base`,input:`cd /work && python3 - <<'EOF'
import re
s=open('v1.sculta').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b)
def line(prefix,new):
    global s
    m=re.search(r'^'+re.escape(prefix)+r'.*\\n',s,re.M); assert m,prefix
    s=s[:m.start()]+new+('\\n' if new else '')+s[m.end():]
# body
rep("bz = 8.75","bz = 8.9"); rep("hz = 7.35","hz = 7.45"); rep("rc,)","rc)")
line("body =","""body = ellipsoid(ra,rb,rc) | rot(0,-32,0) | move(bx,0,bz) | smooth_add(_neck | add(_head), 0.8, voxel_size=0.13) | mat("plumage", color=(1,1,1), roughness=0.85) | vcolor(axis=z, ramp=[(10.2,(0.96,0.95,0.92)),(11.6,(0.97,0.94,0.86)),(13.4,(0.97,0.95,0.90)),(14.9,(0.97,0.90,0.70))])""")
soft='mat("feather", color=(1,1,1), roughness=0.85) | vcolor(axis=x, ramp=[(0,(0.62,0.64,0.68)),(%s,(0.86,0.86,0.86)),(%s,(0.99,0.98,0.95))])'
w='mat("feather", color=(0.98,0.97,0.94), roughness=0.85)'
for name,l in (("_small",.95),("_tailf",2.3),("_sec",2.7),("_cov",1.7),("_cov2",1.05)):
    m=re.search(r'^'+name+r' = .*$',s,re.M); new=m.group(0).replace(w,soft%(round(l*.4,2),round(l*.75,2))); assert new!=m.group(0); s=s.replace(m.group(0),new)
rep("[(0.62+0.155*i, (j+0.5*(i%2))*2*pi/22) for i in range(14)","[(0.32+0.148*i, (j+0.5*(i%2))*2*pi/22) for i in range(17)")
# wing leading edge
rep("# finger feathers","""# small feathers wrapping the leading edge of the arm
# stage 1: point, tangent T, trailing direction F   stage 2: F made square to T   stage 3: N = T x F
_l1 = [(ax(t),ay(t),az(t), ax(t+0.02)-ax(t-0.02), ay(t+0.02)-ay(t-0.02), az(t+0.02)-az(t-0.02), t) for t in [0.08+0.066*i for i in range(14)]]
_l2 = [(x,y,z, a/sqrt(a*a+b*b+c*c), b/sqrt(a*a+b*b+c*c), c/sqrt(a*a+b*b+c*c), -cos((8+38*t)*pi/180)*cos((6+26*t)*pi/180), cos((8+38*t)*pi/180)*sin((6+26*t)*pi/180), -sin((8+38*t)*pi/180), t) for (x,y,z,a,b,c,t) in _l1]
_l3 = [(x,y,z,a,b,c, f-(f*a+g*b+h*c)*a, g-(f*a+g*b+h*c)*b, h-(f*a+g*b+h*c)*c, sqrt(1-(f*a+g*b+h*c)*(f*a+g*b+h*c)), t) for (x,y,z,a,b,c,f,g,h,t) in _l2]
_l4 = [(x,y,z, f/q, g/q, h/q, (b*h-c*g)/q, (c*f-a*h)/q, (a*g-b*f)/q, 0.72-0.72*t+0.24*t*t, t) for (x,y,z,a,b,c,f,g,h,q,t) in _l3]
# p = angle around the arm measured from the leading edge, k = which way it wraps
_l5 = [(x+r*(-cos(p)*f+k*sin(p)*a), y+r*(-cos(p)*g+k*sin(p)*b), z+r*(-cos(p)*h+k*sin(p)*c), -cos(p)*f+k*sin(p)*a, -cos(p)*g+k*sin(p)*b, -cos(p)*h+k*sin(p)*c, sin(p)*f+k*cos(p)*a, sin(p)*g+k*cos(p)*b, sin(p)*h+k*cos(p)*c) for (x,y,z,f,g,h,a,b,c,r,t) in _l4 for (p,k) in [(0.15,1),(0.65,1),(1.15,1),(0.3,-1),(0.85,-1),(1.35,-1)]]
_mini = plume(0.72,0.23,0.09) | mat("feather", color=(1,1,1), roughness=0.85) | vcolor(axis=x, ramp=[(0,(0.70,0.72,0.75)),(0.3,(0.88,0.88,0.88)),(0.55,(0.99,0.98,0.95))])
lead = inst(_mini, at=[(x-0.03*a,s*(y-0.03*b),z-0.03*c) for s in [-1,1] for (x,y,z,a,b,c,d,e,f) in _l5], rot=[aim(0.99*d+0.14*a,s*(0.99*e+0.14*b),0.99*f+0.14*c,a,s*b,c) for s in [-1,1] for (x,y,z,a,b,c,d,e,f) in _l5], name="lead_feather")
# finger feathers""")
# pouch staged
line("def pw(u)",""); line("def pd(u)","")
line("_pouch =","""_pl = [(5.0*u, 0.56*pow(1-u,0.7)+0.10, 0.10+1.4*pow(sin(pi*pow(u,0.62)),1.3)*(1-0.35*u), 0.22*sin(pi*u)) for u in [i/20 for i in range(21)]]
_pouch = loft([(z, [((d*sin(2*pi*j/28) if j<14 else 0.05*sin(2*pi*j/28)), w*cos(2*pi*j/28)*(1 if j>13 else 1+g*sin(2*pi*j/28))) for j in range(28)]) for (z,w,d,g) in _pl])""")
# eyes
line("_skin =","")
line("eye_skin =","""eye_skin = ellipsoid(0.42,0.10,0.31) | rot(0,15,0) | rot(8,0,-15) | move(2.14,-0.625,14.32) | mirror(y) | mat("eye_skin", color=(0.99,0.70,0.38), roughness=0.6)""")
line("eyes =","""eyes = sphere(0.19,segs=24,at=(2.16,-0.61,14.36)) | mirror(y) | mat("eye", color=(0.05,0.03,0.03), roughness=0.08)""")
line("glint =","""glint = sphere(0.05,segs=12,at=(2.24,-0.765,14.44)) | mirror(y) | mat("glint", color=(1,1,1), roughness=0.2, emissive=(1,1,1))""")
line("_crest =","""_crest = plume(1.05,0.15,0.13) | mat("feather", color=(0.98,0.93,0.78), roughness=0.85)""")
line("crest =","""crest = inst(_crest, at=[(1.25-0.17*i,0.10*k,14.82-0.15*i) for i in range(5) for k in [-1,0,1]], rot=[aim(-0.93,0.16*k,0.30-0.22*i,0.4,0.5*k,1) for i in range(5) for k in [-1,0,1]], name="crest")""")
# scarf
i=s.index("_sc = torus"); s=s[:i]+'''_knit = mat
scarf = [torus(0.72,0.23,segs=40,rings=14) | scale(1,1,1.2) | rot(0,-9,0) | move(0.86,0,11.42), torus(0.68,0.2,segs=40,rings=14) | scale(1,1,1.2) | rot(4,-3,0) | move(0.83,0,11.75), ellipsoid(0.24,0.30,0.30,at=(0.02,-0.1,11.55))] | mat("scarf", color=(0.84,0.14,0.16), roughness=0.9)
def streamer(k,l,rise,ph) = sweep([(-0.38,-0.035),(0.38,-0.035),(0.38,0.035),(-0.38,0.035)], [(0.05-l*i/44, -0.1+k*0.55*i/44+0.2*sin(i*0.26+ph)*i/44, 11.55+rise*i/44+0.36*sin(i*0.30+ph)*(0.15+i/44)) for i in range(45)], scales=[0.4,0.85,1.0,1.05], up=(0,0.45*k,1)) | mat("scarf", color=(1,1,1), roughness=0.9) | vcolor(axis=x, ramp=[(-l+0.10,(0.84,0.14,0.16)),(-l+0.32,(0.84,0.14,0.16)),(-l+0.33,(0.98,0.93,0.82)),(-l+0.62,(0.98,0.93,0.82)),(-l+0.63,(0.84,0.14,0.16)),(-l+0.85,(0.84,0.14,0.16)),(-l+0.86,(0.98,0.93,0.82)),(-l+1.15,(0.98,0.93,0.82)),(-l+1.16,(0.84,0.14,0.16))])
scarf_a = streamer(-1,5.0,0.9,0)
scarf_b = streamer(1,4.1,0.1,2.2)

# ================================================================ catch of the day
_fb = sweep(ellipse2d(0.36,0.2,segs=18), [(0,0,1.9*i/12) for i in range(13)], scales=[0.25,0.75,1,0.95,0.65,0.25], up=(1,0,0), cap="round")
_ff = extrude2d(fillet2d([(-0.08,1.8),(0.08,1.8),(0.42,2.35),(0,2.15),(-0.42,2.35)],r=0.03,segs=3), -0.03, 0.03, plane="xz")
_fd = extrude2d(fillet2d([(0.25,0.7),(0.55,1.2),(0.18,1.35)],r=0.03,segs=3), -0.03, 0.03, plane="xz")
_fe = sphere(0.07,segs=12,at=(0.06,0.13,0.28)) | mirror(y)
_fish = _fb | add([_ff,_fd]) | mat("fish", color=(1,1,1), metallic=0.35, roughness=0.3) | vcolor(axis=x, ramp=[(-0.3,(0.92,0.94,0.95)),(0.0,(0.70,0.80,0.87)),(0.22,(0.25,0.45,0.60)),(0.4,(0.16,0.33,0.48))])
_fish_eye = _fe | mat("eye", color=(0.05,0.03,0.03), roughness=0.08)
_fat = [(4.75,-0.55,7.55),(5.3,0.45,7.5),(4.7,0.5,9.65),(5.45,-0.45,9.45)]
_fro = [(12,-10,20),(-10,14,-35),(-8,190,-60),(10,172,30)]
fish = inst(_fish, at=_fat, rot=_fro, name="fish")
fish_eyes = inst(_fish_eye, at=_fat, rot=_fro, name="fish_eye")
basket_floor = box(1.5,2.0,0.08,at=(5.0,0,7.28)) | add([tube([(3.55,0,7.5),(4.4,0,7.3)],r=0.07,segs=10), tube([(3.4,0,7.95),(4.2,0,8.05)],r=0.07,segs=10)]) | mat("wicker_dark", color=(0.45,0.29,0.15), roughness=0.8)
levers = tube(bezier([(3.15,2.34,9.12),(3.0,2.38,8.75),(2.6,2.44,8.80),(2.0,2.5,8.62)],segs=12), r=0.05, segs=10) | mirror(y) | mat("chrome", color=(0.86,0.87,0.88), metallic=0.95, roughness=0.18)
cables = tube(bezier([(3.2,2.3,9.1),(4.3,1.2,8.3),(3.9,0.4,7.6),(3.85,0.12,6.7)],segs=20), r=0.035, segs=8) | mirror(y) | mat("cable", color=(0.12,0.12,0.13), roughness=0.6)

# ================================================================ display base: a slice of seaside road
plinth = extrude2d(rect2d(19.4,7.6,r=1.3,segs=8), -1.25, -0.25) | bevel(top_rim,0.12,segs=3) | mat("walnut", color=(0.30,0.18,0.11), roughness=0.45)
road = extrude2d(rect2d(18.6,6.8,r=1.0,segs=8), -0.4, 0) | mat("asphalt", color=(0.30,0.32,0.35), roughness=0.95)
_grass = extrude2d(rect2d(18.5,6.7,r=0.95,segs=8), -0.3, 0.16) | intersect(box(20,1.35,2,at=(0,2.72,0)))
grass = _grass | mat("grass", color=(0.42,0.63,0.28), roughness=0.95)
_kerb = box(1.15,0.26,0.4) | bevel(all,0.04,segs=2) | mat("kerb", color=(0.78,0.76,0.71), roughness=0.9)
kerb = inst(_kerb, at=[(-8.4+1.2*i,1.93,0.03) for i in range(15)], name="kerb")
_dash = box(1.7,0.24,0.04) | mat("paint", color=(0.95,0.94,0.88), roughness=0.8)
dash = inst(_dash, at=[(-7.2+2.88*i,-2.2,0.005) for i in range(6)], name="dash")
_blade = [cone(0.05,0,0.62,segs=5,at=(0.1*cos(i*1.26),0.1*sin(i*1.26),0.28)) | rot(-16*sin(i*1.26),16*cos(i*1.26),0) for i in range(5)] | mat("blade", color=(0.36,0.58,0.22), roughness=0.9)
tufts = inst(_blade, at=[(-8.5+17*rand(i,1),2.25+0.95*rand(i,2),0.14) for i in range(70)], rot=[(0,0,360*rand(i,3)) for i in range(70)], name="tuft")
_petals = [ellipsoid(0.13,0.055,0.03) | move(0.14,0,0.62) | rot(0,0,45*i) for i in range(8)] | mat("petal", color=(0.99,0.98,0.95), roughness=0.7)
_core = ellipsoid(0.085,0.085,0.06,at=(0,0,0.64)) | mat("pollen", color=(0.98,0.75,0.15), roughness=0.7)
_fl = [(-8.4+16.8*(i+rand(i,5)*0.8)/16,2.3+0.8*rand(i,6),0.15) for i in range(16)]
petals = inst(_petals, at=_fl, rot=[(14*rand(i,7),-14*rand(i,8),90*rand(i,9)) for i in range(16)], name="petal")
cores = inst(_core, at=_fl, rot=[(14*rand(i,7),-14*rand(i,8),90*rand(i,9)) for i in range(16)], name="pollen")
plaque = box(5.6,0.08,0.66,at=(0,-3.82,-0.78)) | bevel(all,0.03) | mat("brass", color=(0.90,0.70,0.30), metallic=0.95, roughness=0.2)
title = text3d("PELICAN EXPRESS",height=0.36,depth=0.08) | rot(90,0,0) | align(x,center,0) | align(y,center,-3.87) | align(z,center,-0.78) | mat("engraving", color=(0.16,0.10,0.06), roughness=0.5)
'''
s=s.replace("_knit = mat\\n","").replace("\\n\\n\\n","\\n\\n")
open('v2.sculta','w').write(s)
EOF
zsh test/go.sh v2 && node test/render.mjs test/v2.glb test/v2a.png -60 15 1300`,output:`OK [941.65ms] parts=40 insts=953
- glint: V=268 F=288 WT=ok NM=0 B=0 g=0 vol=9.83e-4 bbox=[2.19,-0.82,14.39]..[2.29,0.82,14.49] size=[0.10,1.63,0.10]
- plinth: V=180 F=146 WT=ok NM=0 B=0 g=0 vol=145.770 bbox=[-9.70,-3.80,-1.25]..[9.70,3.80,-0.25] size=[19.40,7.60,1.00]
WARN: line 75 ('saddle'): bevel: width=0.14 clamped to 0.1247 to fit edge geometry
tris 275436 glb 2674852`},{at:481,kind:`tool`,tool:`Read`,file:`/work/test/v2a.png`,images:[{image:`07.webp`,size:[720,720]}]},{at:482,kind:`tool`,tool:`Bash`,note:`Render contact sheet and close-ups`,input:`cd /work && N=v2 zsh test/sheet.sh 2>/dev/null; node test/render.mjs test/v2.glb test/z1.png -35 12 900 2.5 0 12.5 5.2; node test/render.mjs test/v2.glb test/z2.png -90 5 900 0.5 0 8.5 4`,output:`tris 275436 glb 2674852
tris 275436 glb 2674852`},{at:483,kind:`tool`,tool:`Read`,file:`/work/test/v2_sheet.png`,images:[{image:`10.webp`,size:[720,720]}]},{at:483,kind:`tool`,tool:`Read`,file:`/work/test/z1.png`,images:[{image:`09.webp`,size:[720,720]}]},{at:484,kind:`tool`,tool:`Read`,file:`/work/test/z2.png`,images:[{image:`08.webp`,size:[720,720]}]},{at:557,kind:`tool`,tool:`Bash`,note:`Create version 3 with fixes and render all views`,input:`cd /work && python3 - <<'EOF'
import re
s=open('v2.sculta').read()
def rep(a,b):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b)
def line(prefix,new):
    global s
    m=re.search(r'^'+re.escape(prefix)+r'.*\\n',s,re.M); assert m,prefix
    s=s[:m.start()]+new+('\\n' if new else '')+s[m.end():]
rep("voxel_size=0.13","voxel_size=0.115")
# rounder feathers, softer base, jitter
rep("scales=[0.45,0.9,1.0,1.0,0.75,0.12]","scales=[0.45,0.85,1.0,1.0,0.86,0.30]")
rep("(0,(0.62,0.64,0.68))","(0,(0.72,0.73,0.76))")
rep("0.985*(_c*d-_s*f)+0.17*(_c*a-_s*c), 0.985*e+0.17*b, 0.985*(_s*d+_c*f)+0.17*(_s*a+_c*c))","0.99*(_c*d-_s*f)+0.13*(_c*a-_s*c), 0.99*e+0.13*b, 0.99*(_s*d+_c*f)+0.13*(_s*a+_c*c))")
# leading edge
line("_mini =",'_mini = plume(0.66,0.23,0.17) | mat("feather", color=(1,1,1), roughness=0.85) | vcolor(axis=x, ramp=[(0,(0.76,0.77,0.80)),(0.3,(0.90,0.90,0.90)),(0.5,(0.99,0.98,0.95))])')
rep("[(0.15,1),(0.65,1),(1.15,1),(0.3,-1),(0.85,-1),(1.35,-1)]","[(0.1,1),(0.6,1),(1.1,1),(1.6,1),(0.4,-1),(0.95,-1),(1.5,-1),(2.05,-1)]")
rep("0.99*d+0.14*a,s*(0.99*e+0.14*b),0.99*f+0.14*c","0.998*d+0.05*a,s*(0.998*e+0.05*b),0.998*f+0.05*c")
# eyes
rep("rot(8,0,-15) | move(2.14,-0.625,14.32)","rot(-8,0,17) | move(2.12,-0.60,14.32)")
rep("at=(2.16,-0.61,14.36)","at=(2.18,-0.60,14.36)"); rep("sphere(0.19,segs=24","sphere(0.20,segs=24")
rep("at=(2.24,-0.765,14.44)","at=(2.27,-0.755,14.44)")
# legs
line("def thigh(","def thigh(kx,kz,s) = sweep(circle2d(1,segs=24), [(hx+(kx-hx)*0.88*i/12, s*(0.95+0.40*i/12), hz+(kz-hz)*0.88*i/12) for i in range(13)], scales=[1.0,0.92,0.74,0.5,0.26], cap=\\"round\\")")
rep('_web = ','''# feathered "trousers": rings of small feathers running down each thigh
_legs = [(rkx-hx,rkz-hz,-1),(lkx-hx,lkz-hz,1)]
_t1 = [(hx+dx*t, s*(0.95+0.44*t), hz+dz*t, dx/sqrt(dx*dx+dz*dz), dz/sqrt(dx*dx+dz*dz), 1.0-0.34*t-0.60*t*t, 2*pi*(j+0.5*(i%2))/12) for (dx,dz,s) in _legs for (i,t) in [(0,0.14),(1,0.26),(2,0.38),(3,0.50),(4,0.62),(5,0.72)] for j in range(12)]
_t2 = [(x-0.97*r*sin(p)*dz, y+0.97*r*cos(p), z+0.97*r*sin(p)*dx, -sin(p)*dz, cos(p), sin(p)*dx, dx, dz) for (x,y,z,dx,dz,r,p) in _t1]
_tuft = plume(0.72,0.24,0.10) | mat("feather", color=(1,1,1), roughness=0.85) | vcolor(axis=x, ramp=[(0,(0.76,0.77,0.80)),(0.3,(0.90,0.90,0.90)),(0.55,(0.99,0.98,0.95))])
trousers = inst(_tuft, at=[(x,y,z) for (x,y,z,a,b,c,dx,dz) in _t2], rot=[aim(0.995*dx-0.06*a,-0.06*b,0.995*dz-0.06*c,a,b,c) for (x,y,z,a,b,c,dx,dz) in _t2], name="trouser_feather")
_web = ''')
# feet/pedals as real parts so the contacts can be asserted
line("pedals =",'pedal_r = _pedal | rot(0,8,0) | move(prx,-1.4,prz)\\npedal_l = _pedal | rot(0,14,0) | move(plx,1.4,plz)')
line("feet =",'foot_r = _foot | rot(0,8,0) | move(frx,-1.38,frz-0.08)\\nfoot_l = _foot | rot(0,14,0) | move(flx,1.38,flz-0.08)')
# scarf
i=s.index("scarf = [torus"); j=s.index("# ================================================================ catch")
s=s[:i]+'''scarf = [torus(0.80,0.22,segs=40,rings=14) | scale(1,1,1.2) | rot(0,-9,0) | move(0.70,0,11.40), torus(0.75,0.19,segs=40,rings=14) | scale(1,1,1.2) | rot(4,-4,0) | move(0.70,0,11.74), ellipsoid(0.26,0.32,0.32,at=(-0.16,0,11.55))] | mat("scarf", color=(0.84,0.14,0.16), roughness=0.9)
def streamer(k,l,rise,ph,i0,i1,w,t,sc) = sweep([(-w,-t),(w,-t),(w,t),(-w,t)], [(-0.10-l*i/44, k*(0.10+0.62*i/44)+0.10*sin(i*0.26+ph)*i/44, 11.55+rise*i/44+0.36*sin(i*0.30+ph)*(0.12+i/44)) for i in range(i0,i1+1)], scales=[sc,0.5+sc/2,1.0,1.0], up=(0,0.45*k,1))
scarf_tails = streamer(-1,5.0,1.0,0,0,44,0.38,0.035,0.45) | add(streamer(1,4.1,0.35,2.0,0,44,0.38,0.035,0.45)) | mat("scarf", color=(0.84,0.14,0.16), roughness=0.9)
scarf_stripes = [streamer(k,l,r,p,a,a+2,0.39,0.045,1) for (k,l,r,p) in [(-1,5.0,1.0,0),(1,4.1,0.35,2.0)] for a in [35,40]] | mat("cream", color=(0.98,0.93,0.82), roughness=0.9)

'''+s[j:]
rep("_fat = [(4.75,-0.55,7.55),(5.3,0.45,7.5),(4.7,0.5,9.65),(5.45,-0.45,9.45)]","_fat = [(4.75,-0.50,7.5),(5.25,0.30,7.5),(4.65,0.62,9.55),(5.38,-0.42,9.35)]")
rep("_fro = [(12,-10,20),(-10,14,-35),(-8,190,-60),(10,172,30)]","_fro = [(8,-6,20),(-6,7,-35),(-176,3,-60),(177,-3,30)]")
rep("_petals = [ellipsoid(0.13,0.055,0.03)","_petals = [icosphere(1,1) | scale(0.13,0.055,0.03)")
rep("_core = ellipsoid(0.085,0.085,0.06,at=(0,0,0.64))","_core = icosphere(1,1) | scale(0.085,0.085,0.06) | move(0,0,0.64)")
s+='''
# ================================================================ contracts: the rider really touches the bike
assert clearance(foot_r, pedal_r) < 0.01, "right foot on pedal"
assert clearance(foot_l, pedal_l) < 0.01, "left foot on pedal"
assert clearance(arms, grips) < 0.01, "wings on grips"
assert clearance(body, saddle) < 0.01, "seated"
'''
open('v3.sculta','w').write(s)
EOF
cat > test/look.sh <<'EOF'
cd "$(dirname "$0")"; N=$1
node render.mjs $N.glb \${N}a.png -60 15 1300 &
node render.mjs $N.glb _1.png -35 12 800 2.5 0 12.5 5.2 & node render.mjs $N.glb _2.png -90 5 800 0.5 0 8.5 4 & node render.mjs $N.glb _3.png -55 35 800 0 -1.2 4 3 & node render.mjs $N.glb _4.png 50 15 800 2.5 0 9 3.5 &
wait; magick montage _1.png _2.png _3.png _4.png -tile 2x2 -geometry +2+2 \${N}_zoom.png 2>/dev/null; zsh sheet.sh 2>/dev/null
EOF
zsh test/go.sh v3 && N=v3 zsh test/look.sh v3`,error:!0,output:`Exit code 1
OK [1137.36ms] parts=44 insts=1149
- glint: V=268 F=288 WT=ok NM=0 B=0 g=0 vol=9.83e-4 bbox=[2.22,-0.81,14.39]..[2.32,0.81,14.49] size=[0.10,1.61,0.10]
- plinth: V=180 F=146 WT=ok NM=0 B=0 g=0 vol=145.770 bbox=[-9.70,-3.80,-1.25]..[9.70,3.80,-0.25] size=[19.40,7.60,1.00]
WARN: line 76 ('saddle'): bevel: width=0.14 clamped to 0.1247 to fit edge geometry
tris 192352 glb 2725508
tris 192352 glb 2725508
tris 192352 glb 2725508
tris 192352 glb 2725508
tris 192352 glb 2725508`},{at:572,kind:`tool`,tool:`Read`,file:`/work/test/v3a.png`,images:[{image:`11.webp`,size:[720,720]}]},{at:573,kind:`tool`,tool:`Read`,file:`/work/test/v3_zoom.png`,images:[{image:`12.webp`,size:[720,720]}]},{at:573,kind:`tool`,tool:`Read`,file:`/work/test/v3_sheet.png`,images:[{image:`13.webp`,size:[720,720]}]},{at:604,kind:`tool`,tool:`Bash`,note:`Create version 4 with polish fixes, render, and run the lint critique`,input:`cd /work && python3 - <<'EOF'
import re
s=open('v3.sculta').read()
def rep(a,b):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b)
def line(prefix,new):
    global s
    m=re.search(r'^'+re.escape(prefix)+r'.*\\n',s,re.M); assert m,prefix
    s=s[:m.start()]+new+('\\n' if new else '')+s[m.end():]
rep("scales=[0.45,0.85,1.0,1.0,0.86,0.30]","scales=[0.45,0.76,0.92,1.0,1.0,0.97,0.88,0.66,0.22]")
rep("[(-w,0),(-0.55*w,0.022),(0,0.045),(0.55*w,0.022),(w,0),(0,-0.03)]","[(-w,0),(-0.5*w,0.032),(0,0.075),(0.5*w,0.032),(w,0),(0,-0.03)]")
rep("[(0.1,1),(0.6,1),(1.1,1),(1.6,1),(0.4,-1),(0.95,-1),(1.5,-1),(2.05,-1)]","[(-0.3,1),(0.2,1),(0.7,1),(1.2,1),(1.7,1),(0.05,-1),(0.6,-1),(1.15,-1),(1.7,-1)]")
rep("for t in [0.08+0.066*i for i in range(14)]","for t in [0.03+0.068*i for i in range(15)]")
rep("[(0,0.14),(1,0.26),(2,0.38),(3,0.50),(4,0.62),(5,0.72)]","[(1,0.0),(0,0.13),(1,0.26),(2,0.38),(3,0.50),(4,0.62),(5,0.72)]")
rep('_tuft = plume(0.72,0.24,0.10) | mat("feather", color=(1,1,1), roughness=0.85) | vcolor(axis=x, ramp=[(0,(0.76,0.77,0.80))','_tuft = plume(0.76,0.25,0.10) | mat("feather", color=(1,1,1), roughness=0.85) | vcolor(axis=x, ramp=[(0,(0.86,0.87,0.88))')
i=s.index("scarf_tails ="); j=s.index("# ================================================================ catch")
s=s[:i]+'''_strips = streamer(-1,5.0,1.0,0,0,44,0.38,0.035,0.45) | add(streamer(1,4.1,0.35,2.0,0,44,0.38,0.035,0.45))
# knitted-in stripes: the same ribbon split by slanted slabs
_slabs = [box(0.26,1.2,3,at=(x,y,12)) for (x,y) in [(-4.72,-0.7),(-4.12,-0.7),(-3.86,0.7),(-3.28,0.7)]]
scarf_tails = _strips | cut(_slabs) | mat("scarf", color=(0.84,0.14,0.16), roughness=0.9)
scarf_stripes = _strips | intersect(_slabs) | mat("cream", color=(0.98,0.93,0.82), roughness=0.9)

'''+s[j:]
rep("i0,i1,w,t,sc)","i0,i1,w,t,sc)")
rep("(4.65,0.62,9.55),(5.38,-0.42,9.35)","(4.70,0.58,9.85),(5.36,-0.42,9.72)")
line("_link =",'_link = extrude2d(slot2d(0.175,0.12,segs=8), -0.05, 0.05, plane="xz") | mat("chain", color=(0.35,0.33,0.32), metallic=0.85, roughness=0.4)')
rep("bevel(top_rim,0.14,segs=4)","bevel(top_rim,0.12,segs=4)")
rep("0.56*pow(1-u,0.7)+0.10, 0.10+1.4","0.57*pow(1-u,0.7)+0.09, 0.08+1.4")
for n in ("def cx(r,a) = r*cos(a)\\n","_tilt = atan2(R-bbz, rax-bbx)\\n"): rep(n,"")
line("_dist =","")
open('v4.sculta','w').write(s)
EOF
zsh test/go.sh v4 && zsh test/look.sh v4 >/dev/null; npx --no-install sculta-3d eval --strict --critique --profile visual --scene v4.sculta | grep lint | cut -c1-260 | head -60`,output:`OK [2096.97ms] parts=44 insts=1219
- glint: V=268 F=288 WT=ok NM=0 B=0 g=0 vol=9.83e-4 bbox=[2.22,-0.81,14.39]..[2.32,0.81,14.49] size=[0.10,1.61,0.10]
- plinth: V=180 F=146 WT=ok NM=0 B=0 g=0 vol=145.770 bbox=[-9.70,-3.80,-1.25]..[9.70,3.80,-0.25] size=[19.40,7.60,1.00]
- glint: V=268 F=288 WT=ok NM=0 B=0 g=0 vol=9.83e-4 bbox=[2.22,-0.81,14.39]..[2.32,0.81,14.49] size=[0.10,1.61,0.10]
- plinth: V=180 F=146 WT=ok NM=0 B=0 g=0 vol=145.770 bbox=[-9.70,-3.80,-1.25]..[9.70,3.80,-0.25] size=[19.40,7.60,1.00]
lint[WARN|FLOATING_SHELL]: arms: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: basket: 11 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: basket_floor: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: cables: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: eye_skin: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: eyes: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: glint: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: grips: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: lamp_arm: 5 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|THIN_WALL]: lamp_arm: paper-thin geometry (wall_proxy=0.0019 < 0.0030)
lint[WARN|FLOATING_SHELL]: levers: 2 disconnected shells in one part (ov
... (5,393 文字を省略) ...
 or boolean-union)
lint[WARN|PART_INTERSECTION]: body_feather_284<->body_feather_285: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: body_feather_286<->body_feather_287: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: body_feather_286<->body_feather_307: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: body_feather_287<->body_feather_288: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: body_feather_288<->body_feather_289: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: body_feather_289<->body_feather_290: parts volumetrically interpenetrate (add clearance or boolean-union)`},{at:605,kind:`tool`,tool:`Read`,file:`/work/test/v4a.png`,images:[{image:`14.webp`,size:[720,720]}]},{at:605,kind:`tool`,tool:`Read`,file:`/work/test/v4_zoom.png`,images:[{image:`15.webp`,size:[720,720]}]},{at:636,kind:`tool`,tool:`Bash`,note:`Create version 5, time each section, and zoom into the grips and pedal`,input:`cd /work && sed -e 's/(0,0.075),(0.5\\*w,0.032)/(0,0.058),(0.5*w,0.028)/; s/(-0.5\\*w,0.032)/(-0.5*w,0.028)/; s/for t in \\[0.03+0.068\\*i for i in range(15)\\]/for t in [0.03+0.066*i for i in range(13)]/' v4.sculta > v5.sculta
for i in 1 2 3; do zsh test/go.sh v5 | head -1; done; uptime
G="node test/render.mjs test/v5.glb"; $=G test/_1.png -60 15 800 2.4 -2.4 9 1.5; $=G test/_2.png -100 40 800 2.4 -2.4 9 1.5; $=G test/_3.png -20 5 800 2.4 2.4 9 1.5;  $=G test/_4.png -75 12 800 0.6 -1.4 2.4 1.3; magick montage test/_[1-4].png -tile 2x2 -geometry +2+2 test/v5_grip.png 2>/dev/null; 
python3 - <<'EOF'
# coarse timing: drop one costly statement class at a time is overkill; time prefixes instead
import subprocess,re
s=open('v5.sculta').read()
marks=["# ================================================================ pelican","# ---------------------------------------------------------------- feathers","# ---------------------------------------------------------------- wings","# ---------------------------------------------------------------- legs","# ---------------------------------------------------------------- beak","# ---------------------------------------------------------------- scarf","# ================================================================ catch","# ================================================================ display","# ================================================================ contracts"]
for m in marks:
    open('test/p.sculta','w').write(s[:s.index(m)])
    o=subprocess.run("npx --no-install sculta-3d eval --strict --scene test/p.sculta",shell=True,capture_output=True,text=True).stdout
    print(m[-25:],o.split('\\n')[0])
EOF`,output:`OK [1089.82ms] parts=44 insts=1183
OK [1449.30ms] parts=44 insts=1183
OK [1135.82ms] parts=44 insts=1183
 13:46:49  up 5 days 14:45,  15 users,  load average: 51.74, 36.04, 26.22
tris 200644 glb 2749672
tris 200644 glb 2749672
tris 200644 glb 2749672
tris 200644 glb 2749672
================= pelican OK [922.75ms] parts=21 insts=152
---------------- feathers OK [2345.43ms] parts=22 insts=152
------------------- wings OK [1470.93ms] parts=22 insts=535
-------------------- legs OK [1401.94ms] parts=23 insts=869
-------------------- beak OK [1676.34ms] parts=27 insts=1037
------------------- scarf OK [1475.00ms] parts=33 insts=1052
=================== catch OK [1205.13ms] parts=36 insts=1052
================= display OK [1231.30ms] parts=39 insts=1060
=============== contracts OK [1047.07ms] parts=44 insts=1183`},{at:637,kind:`tool`,tool:`Read`,file:`/work/test/v5_grip.png`,images:[{image:`16.webp`,size:[720,720]}]},{at:715,kind:`tool`,tool:`Bash`,note:`Create version 6 with clearer gripping feathers and rounded toes`,input:`cd /work && python3 - <<'EOF'
import re
s=open('v5.sculta').read()
def rep(a,b):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b)
def line(prefix,new):
    global s
    m=re.search(r'^'+re.escape(prefix)+r'.*\\n',s,re.M); assert m,prefix
    s=s[:m.start()]+new+('\\n' if new else '')+s[m.end():]
rep("frz-0.08)","frz-0.04)"); rep("flz-0.08)","flz-0.04)")
line("_toe =","def toe(k,l) = sweep(circle2d(0.085,segs=12), bezier([(-0.05,0,0.06),(0.4*l,0.28*k,0.16),(0.75*l,0.52*k,0.10),(l,0.72*k,0.03)],segs=8), scales=[1.0,0.95,0.85,0.6], cap=\\"round\\")\\n_toe = [toe(-1,1.0), toe(1,1.0), toe(0,1.2)]")
rep("add([tube([(0,0,0.06),(0.6,0,0.1),(1.2,0,0.03)], r=0.08, segs=10), tube([(0,0,0.05),(-0.4,0,0.02)], r=0.07, segs=10)])","add(tube([(0,0,0.05),(-0.4,0,0.02)], r=0.07, segs=10))")
rep("def ax(t) = bz3(sx,1.0,2.4,gx+0.1,t)","def ax(t) = bz3(sx,1.0,2.3,gx+0.05,t)")
rep("def az(t) = bz3(sz,10.1,9.6,gz+0.12,t)","def az(t) = bz3(sz,10.15,9.85,gz+0.24,t)")
rep("scales=[0.75,0.62,0.45,0.34,0.27]","scales=[0.75,0.62,0.45,0.33,0.23]")
rep("0.03+0.066*i for i in range(13)","0.03+0.065*i for i in range(13)")
line("_fing =",'_fing = sweep([(-0.12,0),(0,0.05),(0.12,0),(0,-0.04)], [((0.21+0.12*max(0,1-a/3))*cos((100-a*18)*pi/180),0,(0.21+0.12*max(0,1-a/3))*sin((100-a*18)*pi/180)) for a in range(15)], scales=[1.1,1.15,1.05,0.8,0.3], up=(0,1,0)) | mat("feather", color=(0.98,0.97,0.94), roughness=0.85)')
line("fingers =",'fingers = inst(_fing, at=[(gx-0.18+0.19*i, s*(gy+0.022-0.0153*i), gz-0.022+0.0229*i) for s in [-1,1] for i in range(4)], rot=[(0,0,90*s) for s in [-1,1] for i in range(4)], name="finger")')
open('v6.sculta','w').write(s)
EOF
zsh test/go.sh v6
G="node test/render.mjs test/v6.glb"; $=G test/_1.png -60 15 800 2.4 -2.4 9 1.5; $=G test/_2.png -100 10 800 2.4 -2.4 9 1.5; $=G test/_3.png 20 5 800 2.4 2.4 9 1.5;  $=G test/_4.png -75 12 800 0.6 -1.4 2.4 1.3; magick montage test/_[1-4].png -tile 2x2 -geometry +2+2 test/v6_grip.png 2>/dev/null`,error:!0,output:`Exit code 1
OK [1037.76ms] parts=44 insts=1183
- glint: V=268 F=288 WT=ok NM=0 B=0 g=0 vol=9.83e-4 bbox=[2.22,-0.81,14.39]..[2.32,0.81,14.49] size=[0.10,1.61,0.10]
- plinth: V=180 F=146 WT=ok NM=0 B=0 g=0 vol=145.770 bbox=[-9.70,-3.80,-1.25]..[9.70,3.80,-0.25] size=[19.40,7.60,1.00]
tris 202676 glb 2768688
tris 202676 glb 2768688
tris 202676 glb 2768688
tris 202676 glb 2768688`},{at:715,kind:`tool`,tool:`Read`,file:`/work/test/v6_grip.png`,images:[{image:`17.webp`,size:[720,720]}]},{at:745,kind:`tool`,tool:`Bash`,note:`Create version 7, verify strict build time, and render final views`,input:`cd /work && python3 - <<'EOF'
s=open('v6.sculta').read()
a='scales=[0.75,0.62,0.45,0.33,0.23], cap="round") | mirror(y)'
assert a in s
s=s.replace(a,'scales=[0.75,0.62,0.45,0.33,0.23], cap="round") | add(ellipsoid(0.50,0.24,0.19) | rot(0,-7,-4) | move(gx+0.08,gy,gz+0.25)) | mirror(y)')
s=s.replace("gx-0.18+0.19*i","gx-0.26+0.19*i")
open('v7.sculta','w').write(s)
EOF
zsh test/go.sh v7; zsh test/look.sh v7 >/dev/null
npx --no-install sculta-3d eval --strict --scene --render test/v7_engine.png --view iso --size 1000 v7.sculta | tail -3
for i in 1 2 3 4; do npx --no-install sculta-3d eval --strict --scene v7.sculta | head -1; done; echo exit \${pipestatus[1]}; magick test/v7a.png -resize 900 test/_x.png; node test/render.mjs test/v7.glb test/_1.png -60 15 900 2.4 -2.4 9 1.8;node test/render.mjs test/v7.glb test/_2.png 45 12 900 2 0 9 4.5; magick montage test/_1.png test/_2.png -tile 2x1 -geometry +2+2 test/v7_grip.png 2>/dev/null`,error:!0,output:`Exit code 1
OK [1140.66ms] parts=44 insts=1183
- glint: V=268 F=288 WT=ok NM=0 B=0 g=0 vol=9.83e-4 bbox=[2.22,-0.81,14.39]..[2.32,0.81,14.49] size=[0.10,1.61,0.10]
- plinth: V=180 F=146 WT=ok NM=0 B=0 g=0 vol=145.770 bbox=[-9.70,-3.80,-1.25]..[9.70,3.80,-0.25] size=[19.40,7.60,1.00]
query: clearance(foot_l, pedal_l): INTERSECTING (min_dist=0.0000, aabb_gap=[-1.058,-1.225,-0.297])
query: clearance(arms, grips): INTERSECTING (min_dist=0.0000, aabb_gap=[-1.125,-5.914,-0.192])
query: clearance(body, saddle): INTERSECTING (min_dist=0.0000, aabb_gap=[-3.615,-2.963,-0.273])
OK [3930.95ms] parts=44 insts=1183
OK [1471.16ms] parts=44 insts=1183
OK [1123.28ms] parts=44 insts=1183
OK [1659.03ms] parts=44 insts=1183
exit 0
tris 204300 glb 2803188
tris 204300 glb 2803188`},{at:745,kind:`tool`,tool:`Read`,file:`/work/test/v7a.png`,images:[{image:`19.webp`,size:[720,720]}]},{at:746,kind:`tool`,tool:`Read`,file:`/work/test/v7_grip.png`,images:[{image:`20.webp`,size:[720,360]}]},{at:746,kind:`tool`,tool:`Read`,file:`/work/test/v7_engine.png`,images:[{image:`18.webp`,size:[720,720]}]},{at:747,kind:`tool`,tool:`Read`,file:`/work/test/v7_sheet.png`,error:!0,output:`File does not exist. Note: your current working directory is ~/ghq/github.com/user/scratch.`},{at:797,kind:`tool`,tool:`Bash`,note:`Profile which statements cost the most build time`,input:`cd /work && sed 's/voxel_size=0.115/voxel_size=0.14/' v7.sculta > test/q1.sculta; sed '/^scarf_tails\\|^scarf_stripes/d' v7.sculta > test/q2.sculta; grep -v '^scarf_tails\\|^scarf_stripes' v7.sculta > test/q2.sculta; grep -v '^basket = \\|^_bk' v7.sculta > test/q3.sculta; grep -v '^assert' v7.sculta > test/q4.sculta
uptime; for f in v7 test/q1 test/q2 test/q3 test/q4; do echo $f; for i in 1 2 3 4 5; do npx --no-install sculta-3d eval --strict --scene $f.sculta | head -1; done | sort -t'[' -k2 -n | cut -c1-20 | tr '\\n' ' '; done; ls test/*sheet* ; cat test/look.sh | tail -3`,output:`13:49:23  up 5 days 14:48,  15 users,  load average: 68.86, 52.32, 34.73
v7
OK [1085.69ms] parts OK [1092.41ms] parts OK [1123.56ms] parts OK [1125.87ms] parts OK [1145.95ms] parts test/q1
OK [856.24ms] parts= OK [876.40ms] parts= OK [903.33ms] parts= OK [1078.43ms] parts OK [1901.87ms] parts test/q2
OK [1218.68ms] parts OK [1560.35ms] parts OK [1697.87ms] parts OK [2648.75ms] parts OK [3470.90ms] parts test/q3
OK [1180.61ms] parts OK [1188.76ms] parts OK [1268.55ms] parts OK [1472.13ms] parts OK [1572.99ms] parts test/q4
OK [1092.27ms] parts OK [1245.79ms] parts OK [1356.51ms] parts OK [1469.22ms] parts OK [1927.23ms] parts test/_sheet.png
test/sheet.sh
test/v1_sheet.png
test/v2_sheet.png
test/v3_sheet.png
node render.mjs $N.glb \${N}a.png -60 15 1300 &
node render.mjs $N.glb _1.png -35 12 800 2.5 0 12.5 5.2 & node render.mjs $N.glb _2.png -90 5 800 0.5 0 8.5 4 & node render.mjs $N.glb _3.png -55 35 800 0 -1.2 4 3 & node render.mjs $N.glb _4.png 50 15 800 2.5 0 9 3.5 &
wait; magick montage _1.png _2.png _3.png _4.png -tile 2x2 -geometry +2+2 \${N}_zoom.png 2>/dev/null; zsh sheet.sh 2>/dev/null`},{at:855,kind:`tool`,tool:`Bash`,note:`Create version 8 with lighter body mesh, verify strict exit code and timing, render`,input:`cd /work && sed 's/voxel_size=0.115/voxel_size=0.14/' v7.sculta > v8.sculta; sed -i '' 's/^cd "\\$(dirname "\\$0")"; N=\\$1/cd "$(dirname "$0")"; export N=$1/' test/look.sh; zsh test/go.sh v8; zsh test/look.sh v8 >/dev/null; npx --no-install sculta-3d eval --strict --scene v8.sculta >/dev/null; echo exit $?; for i in 1 2 3 4 5; do npx --no-install sculta-3d eval --strict --scene v8.sculta | head -1; done; ls -la *.sculta`,output:`OK [838.79ms] parts=44 insts=1183
- glint: V=268 F=288 WT=ok NM=0 B=0 g=0 vol=9.83e-4 bbox=[2.22,-0.81,14.39]..[2.32,0.81,14.49] size=[0.10,1.61,0.10]
- plinth: V=180 F=146 WT=ok NM=0 B=0 g=0 vol=145.770 bbox=[-9.70,-3.80,-1.25]..[9.70,3.80,-0.25] size=[19.40,7.60,1.00]
exit 0
OK [833.16ms] parts=44 insts=1183
OK [1052.11ms] parts=44 insts=1183
OK [938.10ms] parts=44 insts=1183
OK [1041.04ms] parts=44 insts=1183
OK [968.92ms] parts=44 insts=1183
-rw-r--r-- 1 user wheel 18486 12月 29 13:41 v1.sculta
-rw-r--r-- 1 user wheel 24721 12月 29 13:43 v2.sculta
-rw-r--r-- 1 user wheel 25922 12月 29 13:45 v3.sculta
-rw-r--r-- 1 user wheel 26009 12月 29 13:46 v4.sculta
-rw-r--r-- 1 user wheel 26009 12月 29 13:46 v5.sculta
-rw-r--r-- 1 user wheel 26148 12月 29 13:48 v6.sculta
-rw-r--r-- 1 user wheel 26223 12月 29 13:48 v7.sculta
-rw-r--r-- 1 user wheel 26222 12月 29 13:50 v8.sculta`},{at:855,kind:`tool`,tool:`Read`,file:`/work/test/v8_sheet.png`,images:[{image:`21.webp`,size:[720,720]}]},{at:855,kind:`tool`,tool:`Read`,file:`/work/test/v8_zoom.png`,images:[{image:`22.webp`,size:[720,720]}]},{at:897,kind:`say`,text:`自転車に乗るペリカンが完成しました。最終版は v8.sculta です。

最終版: /work/v8.sculta
- 全パーツを出すには \`--scene\` が必要です: \`npx --no-install sculta-3d eval --strict --scene v8.sculta\`
- \`eval --strict\` は通過 (exit 0)、44 パーツです。
- ビルドは 6 回計測して 0.83〜1.05 秒でした。この Mac の CLI での値で、ブラウザでは未計測です。
- v7 は約 1.1〜1.7 秒でしたが、マシンの負荷が高い中で一度 3.9 秒かかりました。余裕を作るため、v8 では体のメッシュを粗くしています。遅い環境では 3 秒を超えるかもしれません。

版の流れ (v1〜v7 も同じフォルダに残っています)
- v1: 自転車とペリカンの初版
- v2: 羽根のグラデーション、マフラー、カゴの魚、道路と銘板の台座を追加
- v3: 目を修正し、腿の羽根と接触の検査を追加
- v4: マフラーの縞とチェーンの形を整理
- v5: 羽根を減らしてグリップが見えるようにした
- v6: グリップに巻き付く指状の羽根を追加し、足指に丸みを付けた
- v7: グリップの上に親指状の羽根を追加
- v8: 体のメッシュを粗くして高速化。見た目の劣化は、描画した画像では気になりませんでした

工夫した所
- 足とペダル、翼とグリップ、体とサドルの接触をスクリプト内の \`assert\` で検査しています。離れるとビルドが失敗します。
- 脚は 2 関節の IK でペダル位置から計算し、水かきのある足をペダルに載せています。
- 約 1,000 枚の羽根を 1 枚ずつ向きを計算して並べ、風切羽は白から黒へのグラデーションにしました。
- スポーク、チェーン、泥よけ、ブレーキワイヤー、編みカゴと魚、風になびくマフラー、「PELICAN EXPRESS」の銘板まで作り込んでいます。

残っている気になる点
- 胸と首は羽根がなく、滑らかな面のままです。
- 接触部分は触れるだけでなく、少しめり込んでいます。羽根同士や羽根と体も重なっているので、そのままでは 3D プリントに向きません。
- v4 で \`--critique\` をかけたときは、この重なりなどで WARN が出ました (strict の失敗はなし)。v8 ではかけ直していません。
- 翼は羽根を指のように曲げて握る、擬人化した表現です。角度によってはグリップがほとんど隠れます。
- チェーンはスプロケットの歯と正確には噛み合っていません。

確認用の画像は同じフォルダの test/ にあります。
- 全体: /work/test/v8a.png
- 4 方向: /work/test/v8_sheet.png
- 接写: /work/test/v8_zoom.png

これらは GLB を test/render.mjs (自作の簡易レンダラー) で描いたものです。sculta-3d 自身の描画で見たのは v7 (test/v7_engine.png) で、v8 では見ていません。test/ には実験用のファイルも残っています。`}]};export{e as default};