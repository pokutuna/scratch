var e={model:`claude-opus-5-6`,seconds:840,tools:60,outputTokens:75389,steps:[{at:0,kind:`ask`,text:"五重塔の 3D モデルを作って。反った屋根、軒下の組物、高欄、相輪まで作り込んで。基壇と石段も。\nギャラリーに飾るサンプルなので、見た人が「すごい」と思う出来を目指して。\n\n作業環境:\n- 作業フォルダは /work 。このフォルダの外のファイルは読み書きしない\n- 3D モデリングの CLI `sculta-3d` が入っている。作業フォルダで `npx --no-install sculta-3d` で動く。使い方は `sculta-3d --help`、`sculta-3d spec`、node_modules/sculta-3d/AGENTS.md にある\n- スクリプトは v1.sculta、v2.sculta のように、作り直すたびに新しい番号で保存する。前の版は上書きしない\n- 画像に描画して自分の目で確かめ、納得できるまで直す\n- 最終版は `eval --strict` に通り、ビルドが 3 秒以内に終わること (ブラウザでも動かすため)\n- 終わったら、最終版のファイル名と、工夫した所、残っている気になる点を短く報告して"},{at:2,kind:`tool`,tool:`Bash`,note:`Read tool docs in the work folder`,input:`cd /work && ls -la && cat node_modules/sculta-3d/AGENTS.md && npx --no-install sculta-3d --help`,output:`total 4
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
  3  Strict manifold/invariant check failed`},{at:3,kind:`tool`,tool:`Bash`,note:`Show the language spec`,input:`cd /work && npx --no-install sculta-3d spec`,output:`Sculta-Pipe (Z-up, watertight, default m; scalars persist; # comment, // floor-div):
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
Topics: patterns(multi-part hero props,visual refinement) deform(solidify,deform,map_surface,smooth_add/cut) curves(bezier,nurbs,sweep,rect2d/fillet2d/cut2d) uv(unwrap,tangents,decimate,vcolor) remesh(remesh,repair,bisect,load) scene(group,inst,assert,swing_clear) stdlib(cbore,heatset,snap,gusset,hinge,d_shaft,oring) limits`},{at:7,kind:`tool`,tool:`Bash`,note:`Show topic specs`,input:`cd /work && for t in patterns deform curves scene limits uv; do echo "=== $t"; npx --no-install sculta-3d spec --topic $t; done; ls -R node_modules/sculta-3d | grep -v '^$' | head -60`,output:`=== patterns
Sculta-Pipe // Modeling Patterns for Complex Multi-Part & Organic/Mechanical Props:
1. Silhouette-first contoured bodies: build side/plan profiles with \`fillet2d([(x,z,r),...], segs=6)\` + \`extrude2d(..., -w/2, w/2, plane="xz")\` (and \`plane="yz"\` for end profiles, or \`intersect()\` two orthogonal profiles for sculpted grips/cases/ergonomic shells) instead of stacking raw boxes.
2. Conformal curved-surface detailing: wrap/project flat detail meshes (knurling, checkering, ribs, bezels, \`text3d\`, vents) onto curved bodies with \`detail | map_surface(target, mode="project"|"wrap"|"radial", offset=-0.2)\` (negative \`offset\` embeds cleanly for \`add\`/\`cut\`).
3. Functional decomposition & material separation: split real-world assemblies into named sub-parts (body, moving/trim hardware, translucent glass/lenses, fasteners) with distinct \`mat(name, color=, metallic=, roughness=)\` finishes and \`group("sub/part")\` hierarchy; use \`inst(proto, at=[...], rot=[...])\` for repeated screws/pins/ticks.
4. Clean parametric reuse: define reusable \`def\` macros, use inline \`a if cond else b\` and nested/filtered comprehensions \`[e for i in range(nx) for j in range(ny) if cond]\` for checker grids, serrations, and radial patterns; keep helpers prefixed with \`_\`.
5. 2–3 pass visual refinement (targeted patches): render \`--strict --critique --profile visual --scene --view quad --size 1024\`, inspect the PNG visually, and patch only the lines that need better proportions, bevels, contacts, or secondary/tertiary detail (do not rewrite the whole file). If \`--critique\` prints no \`lint[...]\` lines, lint is already clean (\`0\` findings) — skip any separate \`sculta l
... (7,550 文字を省略) ...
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
node_modules/sculta-3d/docs/explanation:
architecture.md
why-sculta.md
node_modules/sculta-3d/docs/how-to:
connect-ai-agents.md
deploy-http-server.md
embed-wasm-js.md
transparent-glb-materials.md
units-and-mesh-processing.md
node_modules/sculta-3d/docs/reference:
apis.md
cli.md
language-and-formats.md
node_modules/sculta-3d/docs/tutorials:
first-part.md
node_modules/sculta-3d/grammar:
sculta_pipe.gbnf
node_modules/sculta-3d/lib:
edge.mjs
index.d.ts
index.mjs
wasm.d.ts
workerd.mjs
node_modules/sculta-3d/skills:
sculta
node_modules/sculta-3d/skills/sculta:
SKILL.md
node_modules/sculta-3d/wasm:
sculta.wasm`},{at:14,kind:`tool`,tool:`Bash`,note:`Read language reference`,input:`cd /work && wc docs 2>/dev/null; wc node_modules/sculta-3d/docs/reference/language-and-formats.md node_modules/sculta-3d/skills/sculta/SKILL.md; cat node_modules/sculta-3d/docs/reference/language-and-formats.md | cut -c1-1500`,output:'232  4749 31969 node_modules/sculta-3d/docs/reference/language-and-formats.md\n  128  1137  8498 node_modules/sculta-3d/skills/sculta/SKILL.md\n  360  5886 40467 total\n# Language, units, and formats reference\n\nAuthoritative specification for Sculta\'s two modeling dialects, semantic selectors, progressive topic extensions, unit system, and import/export formats (`v0.6.0`). For the exact live compiled prompt text, run `sculta spec` or `npx sculta-3d spec`.\n\n## Coordinate system and evaluation rules\n\n- **Axes**: Right-handed Z-up internally. `glTF` (`.glb`) export automatically converts to Y-up (`[x, z, -y]`).\n- **Default unit**: `1.0` equals one meter (`Unit::Meter`) unless overridden by `units("...")`, `--unit`, JS `{ unit }`, or HTTP `unit`.\n- **Export target**: The last assigned or modified part exports by default unless a specific `part` or multi-part `scene` export/render (`scene: true` / `--scene` for `.glb`, `.blend`, `.obj`, `.3mf`, `.stl`, `.step`, `.png`, or `.svg`) is requested.\n- **Variables & scope**: Scalar variables persist across stateful `eval` calls (such as MCP sessions) and roll back with `tx`. Mesh variables prefixed with `_` (for example `_tmp = ...`) stay local to the script and do not pollute `scene.parts` or `scene: true` exports. Use `del("name")` to delete a named part from `scene.parts`.\n- **Comments** start with `#` and run to the end of the line in both dialects. Put one on its own line or after a statement such as `base = box(4, 2, 0.4)  # plate`. Sculta-Pipe keeps a quoted `#` as text, uses `//` for floor division and rejects `/* */` comments.\n...\n(全体で 31.4KB。モデルに渡ったのは先頭だけ)'},{at:16,kind:`tool`,tool:`Bash`,note:`Test sheet and inst semantics`,input:`cd /work && cat > _t1.sculta <<'EOF'
def rz(u,w) = 3 - 1.2*u + 0.35*u*u + 0.5*w*w*w*w*u
top = sheet([[(x, y, 1+0.1*x*x) for y in [-1,0,1]] for x in [-1,-0.5,0,0.5,1]], t=0.1) | mat("a",color=(0.8,0.3,0.2))
b = box(0.1,0.1,1)
inst(b, at=[(x,0,-1) for x in range(3)], rot=[(0,0,30*x) for x in range(3)], name="bar")
EOF
npx --no-install sculta-3d eval --strict --scene --render _t1.png --size 600 --view iso _t1.sculta`,output:`OK [21.74ms] parts=2 insts=3
- b: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=0.010 bbox=[-0.05,-0.05,-0.50]..[0.05,0.05,0.50] size=[0.10,0.10,1.00]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- top: V=30 F=28 WT=ok NM=0 B=0 g=0 vol=0.402 bbox=[-1.01,-1.00,0.95]..[1.01,1.00,1.15] size=[2.01,2.00,0.20]
  tags: back(8) front(8) rim(12)
instances: 3 (1 proto: bar x3)
diff: +b (vol=0.010); +top (vol=0.402)`},{at:19,kind:`tool`,tool:`Read`,file:`/work/_t1.png`,images:[{image:`01.webp`,size:[600,600]}]},{at:20,kind:`tool`,tool:`Bash`,note:`Read rest of language reference`,input:`cd /work && sed -n 20,232p node_modules/sculta-3d/docs/reference/language-and-formats.md | cut -c1-1200 | head -c 24000`,output:'| `Sculta-DSL` (compact) | `compact`, `dsl`, `sculta-dsl`, `b` | Line-oriented imperative statements (`new`, `add`, `sub`, `int`, `bev`, `shl`, `ext`, `ins`, `subdiv`, `mov`, `rot`, `scl`, `z0`, `mir`, `del`, `ckpt`, `rb`, `undo`, `units`). | Built-in EBNF (`spec --dialect compact`) |\n\n## Expression maths\n\nEvery expression in `Sculta-Pipe` can use these, inside `at=[...]` comprehensions as well as in scalar assignments.\n\n| Name | Meaning | Error |\n| --- | --- | --- |\n| `a // b` | Floor division has the same precedence as `*`, `/` and `%`. For example, `-7 // 2` gives `-4`. Start comments with `#`. | Zero divisor or non-finite result |\n| `a % b` | Floored remainder, as in Python: the result has the sign of `b`, so `-1 % 3` is `2`. Binds like `*` and `/`. | `b` is `0` |\n| `floor(x)`, `ceil(x)` | Largest whole number not above `x`, smallest not below it. | - |\n| `round(x)` | Nearest whole number; halves go away from zero (`round(2.5)` is `3`, `round(-2.5)` is `-3`). | - |\n| `min(a, b, ...)`, `max(a, b, ...)` | Smallest or largest of two or more numbers. Bare `min` and `max` are still selector keywords, as in `align(z, min)`. | Fewer than two numbers |\n| `clamp(x, lo, hi)` | `x` held inside `[lo, hi]`. | `lo > hi` |\n| `"tile_" + i` | When either operand is a string, join strings and numbers from left to right. Use parentheses for arithmetic, as in `"tile_" + (i + 1)`. | Invalid operand or more than 16 MiB of combined join results in one evaluation |\n| `len(xs)` | Number of top-level items in a list, or of Unicode scalar values in a string. | `xs` is neither a list nor a string |\n| `sum(xs)` | Total of a list of numbers, added from left to rig\n... (21,482 文字を省略) ...\noating-point precision. Set the same scene unit before reloading (for example, `units("mm")`) to recover the original dimensions within rounding error.\n\n`load("asset.glb")` imports geometry and supported material properties. The table shows which attributes survive a round trip and which Sculta regenerates.\n\n| glTF 2.0 data | Imported on `load()` | Exported on `.glb` write | Notes |\n| --- | --- | --- | --- |\n| Positions & triangles (`POSITION`, `indices`, mode `4`) | Yes | Yes | Y-up converted to Z-up on import (legacy Z-up GLBs auto-detected; override with `yup=true\\|false`), scaled between meters and `Scene.unit`, and vertices welded. |\n| Node hierarchy, world transforms & `EXT_mesh_gpu_instancing` | Baked to world coordinates | Re-emitted per named part/instance | `load()` merges visual primitives into one part. `read_g'},{at:93,kind:`tool`,tool:`Bash`,note:`Probe language semantics and timings`,input:`cd /work && S="npx --no-install sculta-3d eval --strict --scene"
t(){ echo "--- $1"; cat > _t.sculta; $S _t.sculta 2>&1 | grep -v tags | cut -c1-250; }
t index <<'EOF'
xs=[1,2,3]
a=box(xs[1],1,1)
EOF
t mirror <<'EOF'
a=box(1,1,1,at=(2,0,0)) | mirror(x)
EOF
t rows <<'EOF'
E=6.7
I=3.5
_r=[sweep([(-0.09,0),(0.09,0),(0.078,0.06),(0,0.1),(-0.078,0.06)],[(0.15+0.3*k,0-(E-(E-max(0.15+0.3*k,I))*j/6),((1-j/6)*(1-j/6))+0.1*k) for j in range(7)],up=(0,0,1)) for k in range(20)]
a=union(_r)
EOF
t rowsmirror <<'EOF'
E=6.7
I=3.5
a=union([sweep([(-0.09,0),(0.09,0),(0.078,0.06),(0,0.1),(-0.078,0.06)],[(0.15+0.3*k,0-(E-(E-max(0.15+0.3*k,I))*j/6),((1-j/6)*(1-j/6))+0.1*k) for j in range(7)],up=(0,0,1)) for k in range(20)]) | mirror(x)
EOF
t rafters <<'EOF'
a=union([extrude2d([(0-3,1),(0-6,0.2),(0-6,0.4),(0-3,1.2)],0.3*k-0.06,0.3*k+0.06,plane="yz") for k in range(-22,23)])
EOF
t boxes <<'EOF'
a=box(0.1,3,0.1,at=[(0.3*k,0,0.01*k) for k in range(45)])
b=box(0.4,3,0.1,at=[(0.3*k,0,0.01*k) for k in range(45)])
EOF
t instscale <<'EOF'
_a=box(1,1,1) | mat("r",color=(1,0,0))
inst(_a, at=[(0,0,0),(2,0,0)], rot=[(0,0,0),(0,0,45)], scale=[(1,2,1),(1,1,3)], name="q")
EOF
t nested <<'EOF'
def rf(x,y)=x*x+y
def rows(n,E)=union([box(0.1,0.1,1,at=(k,0,rf(k,E))) for k in range(n)])
a=rows(5,2) | mat("r",color=(1,0,0))
EOF
t sheetface <<'EOF'
E=6.7
I=3.5
a=sheet([[(u*w/8, 0-w, (E-w)*0.5+(abs(u)/8)*(w-I)*0.2) for u in range(-8,9)] for w in [E,5.9,5.1,4.3,I]],t=0.12)
EOF`,output:`--- index
zsh: command not found: npx --no-install sculta-3d eval --strict --scene
--- mirror
zsh: command not found: npx --no-install sculta-3d eval --strict --scene
--- rows
zsh: command not found: npx --no-install sculta-3d eval --strict --scene
--- rowsmirror
zsh: command not found: npx --no-install sculta-3d eval --strict --scene
--- rafters
zsh: command not found: npx --no-install sculta-3d eval --strict --scene
--- boxes
zsh: command not found: npx --no-install sculta-3d eval --strict --scene
--- instscale
zsh: command not found: npx --no-install sculta-3d eval --strict --scene
--- nested
zsh: command not found: npx --no-install sculta-3d eval --strict --scene
--- sheetface
zsh: command not found: npx --no-install sculta-3d eval --strict --scene`},{at:102,kind:`tool`,tool:`Bash`,note:`Probe language semantics and timings`,input:`cd /work && cat > _t.sh <<'EOF'
t(){ echo "--- $1"; cat > _t.sculta; npx --no-install sculta-3d eval --strict --scene _t.sculta 2>&1 | grep -v tags | cut -c1-250; }
EOF
. ./_t.sh
t index <<'EOF'
xs=[1,2,3]
a=box(xs[1],1,1)
EOF
t mirror <<'EOF'
a=box(1,1,1,at=(2,0,0)) | mirror(x)
EOF
t rows <<'EOF'
E=6.7
I=3.5
_r=[sweep([(-0.09,0),(0.09,0),(0.078,0.06),(0,0.1),(-0.078,0.06)],[(0.15+0.3*k,0-(E-(E-max(0.15+0.3*k,I))*j/6),((1-j/6)*(1-j/6))+0.1*k) for j in range(7)],up=(0,0,1)) for k in range(20)]
a=union(_r)
EOF
t rowsmirror <<'EOF'
E=6.7
I=3.5
a=union([sweep([(-0.09,0),(0.09,0),(0.078,0.06),(0,0.1),(-0.078,0.06)],[(0.15+0.3*k,0-(E-(E-max(0.15+0.3*k,I))*j/6),((1-j/6)*(1-j/6))+0.1*k) for j in range(7)],up=(0,0,1)) for k in range(20)]) | mirror(x)
EOF
t rafters <<'EOF'
a=union([extrude2d([(0-3,1),(0-6,0.2),(0-6,0.4),(0-3,1.2)],0.3*k-0.06,0.3*k+0.06,plane="yz") for k in range(-22,23)])
EOF
t boxes <<'EOF'
a=box(0.1,3,0.1,at=[(0.3*k,0,0.01*k) for k in range(45)])
b=box(0.4,3,0.1,at=[(0.3*k,0,0.01*k) for k in range(45)])
EOF
t instscale <<'EOF'
_a=box(1,1,1) | mat("r",color=(1,0,0))
inst(_a, at=[(0,0,0),(2,0,0)], rot=[(0,0,0),(0,0,45)], scale=[(1,2,1),(1,1,3)], name="q")
EOF
t nested <<'EOF'
def rf(x,y)=x*x+y
def rows(n,E)=union([box(0.1,0.1,1,at=(k,0,rf(k,E))) for k in range(n)])
a=rows(5,2) | mat("r",color=(1,0,0))
EOF
t sheetface <<'EOF'
E=6.7
I=3.5
a=sheet([[(u*w/8, 0-w, (E-w)*0.5+(abs(u)/8)*(w-I)*0.2) for u in range(-8,9)] for w in [E,5.9,5.1,4.3,I]],t=0.12)
EOF`,output:`--- index
OK [17.60ms] parts=1
- a: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=2.000 bbox=[-1.00,-0.50,-0.50]..[1.00,0.50,0.50] size=[2.00,1.00,1.00]
diff: +a (vol=2.000)
--- mirror
OK [27.68ms] parts=1
- a: V=16 F=12 WT=ok NM=0 B=0 g=0 vol=2.000 bbox=[-2.50,-0.50,-0.50]..[2.50,0.50,0.50] size=[5.00,1.00,1.00]
diff: +a (vol=2.000)
--- rows
OK [33.98ms] parts=1
- a: V=700 F=640 WT=ok NM=0 B=0 g=0 vol=0.768 bbox=[0.06,-6.70,0.00]..[5.94,-3.49,2.94] size=[5.88,3.21,2.94]
diff: +a (vol=0.768)
--- rowsmirror
OK [45.94ms] parts=1
- a: V=1400 F=1280 WT=ok NM=0 B=0 g=0 vol=1.535 bbox=[-5.94,-6.70,0.00]..[5.94,-3.49,2.94] size=[11.88,3.21,2.94]
diff: +a (vol=1.535)
--- rafters
OK [26.34ms] parts=1
- a: V=360 F=270 WT=ok NM=0 B=0 g=0 vol=3.240 bbox=[-6.66,-6.00,0.20]..[6.66,-3.00,1.20] size=[13.32,3.00,1.00]
diff: +a (vol=3.240)
--- boxes
OK [62.60ms] parts=2
- a: V=360 F=270 WT=ok NM=0 B=0 g=0 vol=1.350 bbox=[-0.05,-1.50,-0.05]..[13.25,1.50,0.49] size=[13.30,3.00,0.54]
- b: V=579 F=1154 WT=ok NM=0 B=0 g=0 vol=4.212 bbox=[-0.20,-1.50,-0.05]..[13.40,1.50,0.49] size=[13.60,3.00,0.54]
diff: +a (vol=1.350); +b (vol=4.212)
--- instscale
OK [17.51ms] parts=0 insts=2
instances: 2 (1 proto: q x2)
--- nested
OK [22.32ms] parts=1
- a: V=40 F=30 WT=ok NM=0 B=0 g=0 vol=0.050 bbox=[-0.05,-0.05,1.50]..[4.05,0.05,18.50] size=[4.10,0.10,17.00]
diff: +a (vol=0.050)
--- sheetface
OK [20.83ms] parts=1
- a: V=170 F=168 WT=ok NM=0 B=0 g=0 vol=4.276 bbox=[-6.70,-6.73,-0.05]..[6.70,-3.47,1.66] size=[13.41,3.25,1.71]
diff: +a (vol=4.276)`},{at:224,kind:`tool`,tool:`Bash`,note:`Draft v1 macros and bracket prototype`,input:`cd /work && cat > v1.sculta <<'EOF'
# 五重塔 (Five-storied pagoda)  unit: m, Z-up
# 各層は「床面 = z 0、正面 = -y」の局所座標で 1 面ぶんを作り、inst() で 4 面に回して積む
units("m")

# ---- 寸法表 (添字 0 = 初重 .. 4 = 五重) ----
B  = [3.20, 2.95, 2.70, 2.45, 2.20]     # 柱真の半幅
E  = [6.70, 6.35, 6.00, 5.65, 5.30]     # 軒先の半幅
HC = [3.30, 1.60, 1.55, 1.50, 1.45]     # 柱の高さ
T  = [3.75, 3.50, 3.25, 3.00, 0.62]     # 屋根上端の半幅
HR = [1.60, 1.55, 1.50, 1.45, 3.10]     # 屋根の立ち上がり
L  = 0.62                               # 隅の反り上がり
KP = 1.35                               # 三手先の出
KH = 1.45                               # 柱頂から垂木下端まで
SK = 0.42                               # 縁の下の高さ
ZP = [HC[i]+KH for i in range(5)]                          # 丸桁上端
ZJ = [ZP[i]-0.3*(E[i]-1.15-B[i]-KP) for i in range(5)]     # 地垂木先端の下端
ZE = [ZJ[i]+0.37 for i in range(5)]                        # 軒先の瓦面
PH = [ZE[i]+HR[i]+SK for i in range(5)]                    # 層の階高
Z0 = 1.50
ZF = [Z0, Z0+PH[0], Z0+PH[0]+PH[1], Z0+PH[0]+PH[1]+PH[2], Z0+PH[0]+PH[1]+PH[2]+PH[3]]
ZA = ZF[4]+ZE[4]+HR[4]                                     # 相輪の足元
P  = 0.30                                                  # 垂木と瓦の割付
R4 = [(0,0,90*k) for k in range(4)]
D4 = [(0,0,90*k+45) for k in range(4)]

# ---- 仕上げ ----
def verm(p)  = p | mat("vermilion", color=(0.80,0.20,0.11), roughness=0.55)
def ochre(p) = p | mat("ochre", color=(0.95,0.76,0.28), roughness=0.6)
def white(p) = p | mat("plaster", color=(0.95,0.93,0.87), roughness=0.9)
def tile(p)  = p | mat("tile", color=(0.33,0.37,0.41), roughness=0.5)
def tile2(p) = p | mat("tile_flat", color=(0.22,0.25,0.29), roughness=0.6)
def green(p) = p | mat("renji_green", color=(0.12,0.42,0.33), roughness=0.6)
def dark(p)  = p | mat("shadow", color=(0.10,0.13,0.12), roughness=0.9)
def gold(p)  = p | mat("gilt", color=(0.93,0.72,0.30), metallic=0.75, roughness=0.3)
def stone(p) = p | mat("stone", color=(0.74,0.72,0.67), roughness=0.9)
def stone2(p)= p | mat("stone_dark", color=(0.58,0.57,0.54), roughness=0.9)

# ==== 屋根 ====
# 平瓦: 段差付きの反り面
def f_pan(i) = sheet([[(u*m/8, 0-m, ZE[i]+0.04*(1-j%2)+HR[i]*(0.55*s+0.45*s*s)+L*pow(abs(u)/8,4)*(1-s)*(1-s)) for u in range(-8,9)] for j in range(20) for s in [min(1,(j+1)//2/10+0.002*(1-j%2))] for m in [E[i]-(E[i]-T[i])*s]], t=0.05)
# 丸瓦: 流れに平行な列。隅では隅棟で止まる
def f_row(i) = union([sweep([(-0.085,0),(0.085,0),(0.075,0.065),(0,0.105),(-0.075,0.065)], [(x, 0-m, ZE[i]+HR[i]*(0.55*s+0.45*s*s)+L*pow(x/m,4)*(1-s)*(1-s)) for j in range(7) for m in [E[i]+0.07-(E[i]+0.07-max(x,T[i]))*j/6] for s in [(E[i]-m)/(E[i]-T[i])]], up=(0,0,1)) for k in range(floor((E[i]-0.30)/P)) for x in [P/2+P*k]]) | mirror(x)
# 軒丸瓦の瓦当
def f_cap(i) = cyl(0.115, 0.06, segs=10, axis=y, at=[(x, 0-E[i]-0.085, ZE[i]+0.03+L*pow(x/E[i],4)) for k in range(floor((E[i]-0.30)/P)) for x in [P/2+P*k]]) | mirror(x)
# 軒の板 (茅負と裏甲)
def f_eave(i,y,z,w,h) = sweep([(-w/2,0),(w/2,0),(w/2,h),(-w/2,h)], [(y*u/8, 0-y, z+L*pow(abs(u)/8,4)*pow((y-B[i])/(E[i]-B[i]),2)) for u in range(-8,9)], up=(0,0,1))
# 隅棟 (+x 向きに作って 45 度回す)
def f_hip(i,m0,m1,prof) = sweep(prof, [(m*sqrt(2), 0, ZE[i]+HR[i]*(0.55*s+0.45*s*s)+L*(1-s)*(1-s)) for j in range(9) for m in [m0+(m1-m0)*j/8] for s in [(E[i]-m)/(E[i]-T[i])]], up=(0,0,1))

# ==== 垂木 ====
def q(x,w,y0,z0,y1,z1,h) = extrude2d([(0-y0,z0),(0-y1,z1),(0-y1,z1+h),(0-y0,z0+h)], x-w/2, x+w/2, plane="yz")
def lf(i,x,y) = L*pow(x/y,4)*pow((y-B[i])/(E[i]-B[i]),2)
def f_raf1(i) = union([q(x,0.11, y0, ZP[i]-0.3*(y0-B[i]-KP)+lf(i,x,y0), y1, ZJ[i]+lf(i,x,y1), 0.15) for k in range(floor((E[i]-1.45)/P)) for x in [P/2+P*k] for y0 in [max(B[i],x+0.05)] for y1 in [E[i]-1.15]]) | mirror(x)
def f_tip1(i) = box(0.112,0.03,0.152, at=[(x, 0-(E[i]-1.145), ZJ[i]+0.075+lf(i,x,E[i]-1.15)) for k in range(floor((E[i]-1.45)/P)) for x in [P/2+P*k]]) | mirror(x)
def f_raf2(i) = union([q(x,0.10, y0, ZJ[i]+0.17-0.17*(y0-E[i]+1.15)+lf(i,x,y0), y1, ZJ[i]-0.008+lf(i,x,y1), 0.13) for k in range(floor((E[i]-0.45)/P)) for x in [P/2+P*k] for y0 in [max(E[i]-1.6,x+0.05)] for y1 in [E[i]-0.10]]) | mirror(x)
def f_tip2(i) = box(0.102,0.03,0.132, at=[(x, 0-(E[i]-0.095), ZJ[i]+0.057+lf(i,x,E[i]-0.1)) for k in range(floor((E[i]-0.45)/P)) for x in [P/2+P*k]]) | mirror(x)
# 化粧裏板
def f_soff(i) = sheet([[(u*m/6, 0-m, z+0.05+L*pow(abs(u)/6,4)*pow((m-B[i])/(E[i]-B[i]),2)) for u in range(-6,7)] for (m,z) in [(B[i]-0.1,ZP[i]-0.3*(0-0.1-KP)+0.14),((B[i]+E[i]-1.15)/2,(ZP[i]+0.3*KP+ZJ[i])/2+0.14),(E[i]-1.18,ZJ[i]+0.14),(E[i]-1.10,ZJ[i]+0.27),(E[i]-0.05,ZJ[i]+0.12)]], t=0.03)
# 隅木
def f_hipraf(i) = union([sweep([(-0.11,-0.06),(0.11,-0.06),(0.11,0.18),(-0.11,0.18)], [(m*sqrt(2),0,ZP[i]-0.3*(m-B[i]-KP)+L*pow((m-B[i])/(E[i]-B[i]),2)) for j in range(5) for m in [B[i]-0.1+(E[i]-1.0-B[i])*j/4]], up=(0,0,1)), sweep([(-0.095,-0.05),(0.095,-0.05),(0.095,0.17),(-0.095,0.17)], [(m*sqrt(2),0,ZJ[i]+0.17-0.17*(m-E[i]+1.15)+L*pow((m-B[i])/(E[i]-B[i]),2)) for j in range(5) for m in [E[i]-1.6+1.62*j/4]], up=(0,0,1))])
EOF
cat >> v1.sculta <<'EOF'

# ==== 組物 (三手先) 原点 = 台輪上の柱真、外向き = -y ====
def arm(l,z,h=0.17) = [(-l,z+h),(-l,z+0.55*h),(-l+0.05,z+0.2*h),(-l+0.15,z),(l-0.15,z),(l-0.05,z+0.2*h),(l,z+0.55*h),(l,z+h)]
def armx(l,y,z) = extrude2d(arm(l,z), y-0.065, y+0.065, plane="xz")
def army(y0,l,z) = extrude2d([(y0,z+0.172),(y0,z-0.003),(-l+0.15,z-0.003),(-l+0.05,z+0.032),(-l,z+0.09),(-l,z+0.172)], -0.075, 0.075, plane="yz")
def masu(s,z,h,pts) = union([loft([(z,rect2d(s*0.68,s*0.68,at=(x,y))),(z+h*0.45,rect2d(s,s,at=(x,y))),(z+h,rect2d(s,s,at=(x,y)))]) for (x,y) in pts])

_daito = masu(0.46,0,0.28,[(0,0)])
_wx  = [armx(0.60,0,0.19), armx(0.52,-0.45,0.47), armx(0.52,-0.90,0.75), armx(0.52,-1.35,0.77)]
_wy  = [army(0.2,0.56,0.195), army(0.2,1.01,0.475)]
_blk = masu(0.22,0.345,0.14,[(-0.48,0),(0.48,0),(0,-0.45)]) | add(masu(0.22,0.625,0.14,[(-0.40,-0.45),(0.40,-0.45),(0,-0.45),(0,-0.90)])) | add(masu(0.22,0.905,0.14,[(-0.40,-0.90),(0.40,-0.90),(-0.40,-1.35),(0.40,-1.35),(0,-1.35)]))
_tail = q(0,0.17,-0.1,1.10,1.95,0.52,0.20)
_kumi = union([_daito, union(_wx), union(_wy), _blk, _tail]) 
_kumi = verm(_kumi)
_kcap = ochre(box(0.135,1.21,0.09,at=(0,0,0)))
EOF
time npx --no-install sculta-3d eval --strict --scene v1.sculta | cut -c1-200`,output:`OK [44.11ms] parts=0
npx --no-install sculta-3d eval --strict --scene v1.sculta  0.63s user 0.15s system 121% cpu 0.645 total
cut -c1-200  0.00s user 0.00s system 0% cpu 0.644 total`},{at:317,kind:`tool`,tool:`Bash`,note:`Assemble full v1 and render`,input:`cd /work && python3 - <<'EOF'
s=open('v1.sculta').read()
s=s.replace("T  = [3.75, 3.50, 3.25, 3.00, 0.62]","T  = [3.55, 3.30, 3.05, 2.80, 0.62]")
i=s.index("_kumi = verm(_kumi)")
s=s[:i]
s+='''_kcap = union([box(0.03,0.135,0.10, at=[(sx*(l+0.005),y,z+0.125) for (l,y,z) in [(0.60,0,0.19),(0.52,-0.45,0.47),(0.52,-0.90,0.75),(0.52,-1.35,0.77)] for sx in [-1,1]]), box(0.18,0.04,0.21,at=(0,-1.955,0.62))])
# 隅の組物: 二方向の肘木が各手先で交差し、45 度方向に隅の尾垂木が出る
def arm2(a,b,z,h) = [(a,z+h),(a,z+0.55*h),(a+0.05,z+0.2*h),(a+0.15,z),(b-0.15,z),(b-0.05,z+0.2*h),(b,z+0.55*h),(b,z+h)]
_cs = [(0,0.19),(0.45,0.47),(0.90,0.75),(1.35,0.77)]
_cx = [extrude2d(arm2(-c-0.30,0.52,z,0.17), -c-0.065, -c+0.065, plane="xz") for (c,z) in _cs]
_cy = [extrude2d(arm2(-c-0.30,0.52,z-0.004,0.17), -c-0.063, -c+0.063, plane="yz") for (c,z) in _cs]
_cd = union([army(0.2,0.80,0.198), army(0.2,1.43,0.478), army(0.2,2.05,0.758), q(0,0.20,-0.1,1.10,2.75,0.55,0.21)]) | rot(0,0,-45)
_cb = union([masu(0.23,z+0.155,0.14,[(-c,-c),(0.40,-c),(-c,0.40)]) for (c,z) in [(0.45,0.47),(0.90,0.75),(1.35,0.77)]])
_ckumi = union([masu(0.50,0,0.28,[(0,0)]), union(_cx), union(_cy), _cd, _cb])
_ccap = union([box(0.03,0.135,0.10, at=[(-c-0.305,-c,z+0.125) for (c,z) in _cs]), box(0.135,0.03,0.10, at=[(-c,-c-0.305,z+0.121) for (c,z) in _cs]), box(0.21,0.04,0.22,at=(0,-2.755,0.655)) | rot(0,0,-45)])

# ==== 軸部 ====
def f_core(i) = box(2*B[i]-0.08, 2*B[i]-0.08, ZP[i]+0.40, z0=0)
def f_col(i) = revolve([(0,0.03),(0.20,0.03),(0.205,HC[i]*0.4),(0.20,HC[i]*0.75),(0.165,HC[i]-0.01),(0,HC[i]-0.01)], segs=20) | move(-B[i],-B[i],0) | add(revolve([(0,0.03),(0.20,0.03),(0.205,HC[i]*0.4),(0.20,HC[i]*0.75),(0.165,HC[i]-0.01),(0,HC[i]-0.01)], segs=20), at=[(-B[i]/3,-B[i],0),(B[i]/3,-B[i],0)])
def bar(hl,y,z,w,h) = box(2*hl,w,h,at=(0,0-y,z+h/2))
def f_beam(i) = [bar(B[i]+0.27,B[i]+0.13,0.02,0.24,0.16), bar(B[i]+0.28,B[i]+0.14,HC[i]-0.50,0.24,0.14), bar(B[i]+0.42,B[i],HC[i]-0.18,0.16,0.17), bar(B[i]+0.32,B[i],HC[i],0.52,0.10)]
def f_beam2(i) = [bar(B[i],B[i],HC[i]+0.575,0.12,0.15), bar(B[i],B[i],HC[i]+0.855,0.12,0.15), bar(B[i],B[i],HC[i]+1.135,0.12,0.15), bar(B[i]+0.70,B[i]+0.45,HC[i]+0.86,0.11,0.14), bar(B[i]+1.15,B[i]+0.90,HC[i]+1.142,0.11,0.13), cyl(0.15,2*B[i]+3.3,segs=14,axis=x,at=(0,0-B[i]-1.35,HC[i]+1.29))]
def f_bcap(i) = union([box(0.03,0.125,0.15,at=[(sx*(B[i]+0.705),0-B[i]-0.45,HC[i]+0.93) for sx in [-1,1]]), cyl(0.155,0.04,segs=14,axis=x,at=[(sx*(B[i]+1.65),0-B[i]-1.35,HC[i]+1.29) for sx in [-1,1]])])
_ken = extrude2d([(-0.17,0),(0.17,0),(0.07,0.10),(0.055,0.33),(-0.055,0.33),(-0.07,0.10)],-0.05,0.05,plane="xz") | add(masu(0.22,0.325,0.15,[(0,0)]))
def f_ken(i) = union([_ken | move(k*B[i]*2/3,-B[i]-0.02,HC[i]+0.09) for k in [-1,0,1]])
# 扉と連子窓
ZS = [1.05,0.34,0.34,0.34,0.34]
def f_door(i) = box(B[i]/3-0.225, 0.08, HC[i]-0.72, at=[(sx*(B[i]/6-0.105),0-B[i]-0.01,(HC[i]-0.32)/2) for sx in [-1,1]])
def f_fit(i) = union([box(B[i]/3-0.30, 0.03, 0.06, at=[(sx*(B[i]/6-0.105),0-B[i]-0.055,z) for sx in [-1,1] for z in [0.32,(HC[i]-0.32)/2,HC[i]-0.64]]), torus(0.055,0.014,segs=12,rings=6) | rot(90,0,0) | move(-0.10,-B[i]-0.065,HC[i]*0.42) | mirror(x)])
def f_win(i) = union([box(w+0.16,0.12,0.08,at=[(sx*B[i]*2/3,0-B[i]-0.02,z) for sx in [-1,1] for z in [ZS[i],HC[i]-0.54]]) for w in [B[i]*2/3-0.56]] + [box(0.08,0.12,HC[i]-0.54-ZS[i],at=[(sx*B[i]*2/3+sy*(B[i]/3-0.24),0-B[i]-0.018,(ZS[i]+HC[i]-0.54)/2) for sx in [-1,1] for sy in [-1,1]])])
def f_winb(i) = box(B[i]*2/3-0.50,0.05,HC[i]-0.54-ZS[i],at=[(sx*B[i]*2/3,0-B[i]+0.02,(ZS[i]+HC[i]-0.54)/2) for sx in [-1,1]])
def f_renji(i) = box(0.05,0.05,HC[i]-0.56-ZS[i],rot=(0,0,45),at=[(sx*B[i]*2/3+(k-4)*(B[i]*2/3-0.62)/8,0-B[i]-0.03,(ZS[i]+HC[i]-0.54)/2) for sx in [-1,1] for k in range(9)])

# ==== 縁と高欄 (二重から上) ====
def f_deck(i) = box(2*B[i]+1.74,2*B[i]+1.74,0.09,z0=-0.09)
def f_skirt(i) = box(2*B[i]+1.0,2*B[i]+1.0,0.8,z0=-0.88)
def f_joist(i) = union([box(0.10,0.5,0.11,at=[(x*0.3,0-B[i]-0.65,-0.142) for x in range(-ceil(B[i]/0.3)-2,ceil(B[i]/0.3)+3)]), bar(B[i]+0.66,B[i]+0.58,-0.34,0.14,0.15)])
def f_jtip(i) = box(0.102,0.03,0.112,at=[(x*0.3,0-B[i]-0.905,-0.142) for x in range(-ceil(B[i]/0.3)-2,ceil(B[i]/0.3)+3)])
def f_rail(i) = union([bar(B[i]+0.96,B[i]+0.74,0.0,0.11,0.11), bar(B[i]+1.02,B[i]+0.74,0.40,0.10,0.055), tube([(sx,0-B[i]-0.74,0.73+z) for (sx,z) in [(-B[i]-1.14,0.13),(-B[i]-1.02,0.05),(-B[i]-0.88,0.01),(-B[i]-0.74,0),(B[i]+0.74,0),(B[i]+0.88,0.01),(B[i]+1.02,0.05),(B[i]+1.14,0.13)]],r=0.047), box(0.075,0.075,0.34,at=[((k/4)*(B[i]+0.74),0-B[i]-0.74,0.24) for k in range(-4,5)]), box(0.075,0.075,0.29,at=[((k/4)*(B[i]+0.74),0-B[i]-0.74,0.57) for k in range(-4,5)])])
def f_rcap(i) = union([box(0.05,0.122,0.122,at=[(sx*(B[i]+0.96),0-B[i]-0.74,0.055) for sx in [-1,1]]), box(0.05,0.11,0.065,at=[(sx*(B[i]+1.02),0-B[i]-0.74,0.4275) for sx in [-1,1]]), sphere(0.066,segs=10,rings=6,at=[(sx*(B[i]+1.15),0-B[i]-0.74,0.865) for sx in [-1,1]])])
# 屋根上端の熨斗瓦
def f_noshi(i) = bar(T[i]+0.06,T[i]-0.05,ZE[i]+HR[i]-0.05,0.22,0.16)

# ==== 隅棟の飾り ====
_oni = extrude2d(fillet2d([(-0.20,-0.10),(0.20,-0.10),(0.25,0.08),(0.20,0.26),(0.27,0.46),(0.11,0.38),(0,0.50),(-0.11,0.38),(-0.27,0.46),(-0.20,0.26),(-0.25,0.08)],r=0.03,segs=2),-0.05,0.05,plane="yz") | add(sphere(0.09,segs=12,rings=6,at=(0.05,0,0.17)))
_ridgep = [(-0.13,-0.06),(0.13,-0.06),(0.13,0.10),(0.16,0.10),(0.16,0.13),(0.12,0.13),(0.12,0.24),(0.15,0.24),(0.15,0.27),(0.08,0.29),(0.05,0.36),(-0.05,0.36),(-0.08,0.29),(-0.15,0.27),(-0.15,0.24),(-0.12,0.24),(-0.12,0.13),(-0.16,0.13),(-0.16,0.10),(-0.13,0.10)]
_ridge2 = [(-0.10,-0.06),(0.10,-0.06),(0.10,0.09),(0.13,0.09),(0.13,0.12),(0.07,0.14),(0.045,0.20),(-0.045,0.20),(-0.07,0.14),(-0.13,0.12),(-0.13,0.09),(-0.10,0.09)]
_bell = revolve([(0.0,0),(0.05,0),(0.10,-0.04),(0.115,-0.20),(0.15,-0.32),(0.13,-0.32),(0.10,-0.20),(0.0,-0.10)],segs=14) | add(cyl(0.015,0.62,segs=6,at=(0,0,-0.20))) | add(box(0.14,0.012,0.16,at=(0,0,-0.56)))
'''
# instantiation
def emit(nm,expr,idx,pos4="R4",group="",rot=None):
    out=""
    for i in idx:
        g=f"storey{i+1}/{group}"
        out+=f'_p = {expr.replace("$",str(i))}\\n'
        out+=f'inst(_p, at=[(0,0,ZF[{i}]) for k in range(4)], rot={pos4}, name="{nm}{i+1}", group="{g}")\\n'
    return out
A=range(5);U=range(1,5)
s+="\\n# ==== 組み立て ====\\n"
s2=""
for nm,ex,ix,rr,g in [
 ("pan","tile2(f_pan($))",A,"R4","roof"),
 ("rows","tile(f_row($))",A,"R4","roof"),
 ("gatou","tile(f_cap($))",A,"R4","roof"),
 ("eave_red","verm(f_eave($,E[$]-0.09,ZE[$]-0.27,0.14,0.10))",A,"R4","eaves"),
 ("eave_white","white(f_eave($,E[$]-0.03,ZE[$]-0.17,0.14,0.12))",A,"R4","eaves"),
 ("kioi","verm(f_eave($,E[$]-1.17,ZJ[$]+0.15,0.10,0.05))",A,"R4","eaves"),
 ("ridge","tile(f_hip($,T[$]-0.05,E[$]-1.05,_ridgep))",A,"D4","roof"),
 ("chigo","tile(f_hip($,E[$]-1.10,E[$]-0.22,_ridge2))",A,"D4","roof"),
 ("rafter","verm(f_raf1($))",A,"R4","eaves"),
 ("rafter_tip","ochre(f_tip1($))",A,"R4","eaves"),
 ("flying","verm(f_raf2($))",A,"R4","eaves"),
 ("flying_tip","ochre(f_tip2($))",A,"R4","eaves"),
 ("soffit","white(f_soff($))",A,"R4","eaves"),
 ("hip_rafter","verm(f_hipraf($))",A,"D4","eaves"),
 ("columns","verm(f_col($))",A,"R4","body"),
 ("beams","verm(union(f_beam($)))",A,"R4","body"),
 ("purlins","verm(union(f_beam2($)))",A,"R4","brackets"),
 ("purlin_caps","ochre(f_bcap($))",A,"R4","brackets"),
 ("struts","verm(f_ken($))",A,"R4","brackets"),
 ("doors","(f_door($) | mat(\\"door\\",color=(0.56,0.12,0.08),roughness=0.5))",A,"R4","body"),
 ("fittings","gold(f_fit($))",A,"R4","body"),
 ("window","verm(f_win($))",A,"R4","body"),
 ("window_back","dark(f_winb($))",A,"R4","body"),
 ("renji","green(f_renji($))",A,"R4","body"),
 ("joists","verm(f_joist($))",U,"R4","balcony"),
 ("joist_tip","ochre(f_jtip($))",U,"R4","balcony"),
 ("railing","verm(f_rail($))",U,"R4","balcony"),
 ("rail_caps","gold(f_rcap($))",U,"R4","balcony"),
 ("noshi","tile(f_noshi($))",range(4),"R4","roof"),
]: s2+=emit(nm,ex,ix,rr,g)
for i in A: s2+=f'core{i+1} = white(f_core({i})) | move(0,0,ZF[{i}]) | group("storey{i+1}/body")\\n'
for i in U: s2+=f'deck{i+1} = verm(f_deck({i})) | move(0,0,ZF[{i}]) | group("storey{i+1}/balcony")\\nskirt{i+1} = white(f_skirt({i})) | move(0,0,ZF[{i}]) | group("storey{i+1}/balcony")\\n'
s2+='''
_kp = verm(_kumi)
_kc = ochre(_kcap)
_ck = verm(_ckumi)
_cc = ochre(_ccap)
_kat = [(c*sx*B[i]/3+s*B[i], 0-c*B[i]+s*sx*B[i]/3, ZF[i]+HC[i]+0.10) for i in range(5) for (c,s) in [(1,0),(0,1),(-1,0),(0,-1)] for sx in [-1,1]]
_krt = [(0,0,90*k) for i in range(5) for k in range(4) for sx in [-1,1]]
inst(_kp, at=_kat, rot=_krt, name="kumimono", group="brackets")
inst(_kc, at=_kat, rot=_krt, name="kumimono_tip", group="brackets")
_cat = [(sx*B[i], sy*B[i], ZF[i]+HC[i]+0.10) for i in range(5) for (sx,sy) in [(-1,-1),(1,-1),(1,1),(-1,1)]]
_crt = [(0,0,90*k) for i in range(5) for k in range(4)]
inst(_ck, at=_cat, rot=_crt, name="kumimono_corner", group="brackets")
inst(_cc, at=_cat, rot=_crt, name="kumimono_corner_tip", group="brackets")
def rs(i,m) = ZE[i]+HR[i]*(0.55*(E[i]-m)/(E[i]-T[i])+0.45*pow((E[i]-m)/(E[i]-T[i]),2))+L*pow((m-T[i])/(E[i]-T[i]),2)
_op = tile(_oni)
_od = [(1,1),(-1,1),(-1,-1),(1,-1)]
inst(_op, at=[(sx*(E[i]-1.03),sy*(E[i]-1.03),ZF[i]+rs(i,E[i]-1.03)) for i in range(5) for (sx,sy) in _od], rot=[(0,0,45+90*k) for i in range(5) for k in range(4)], name="onigawara", group="ornament")
inst(_op, at=[(sx*(E[i]-0.18),sy*(E[i]-0.18),ZF[i]+rs(i,E[i]-0.18)) for i in range(5) for (sx,sy) in _od], rot=[(0,0,45+90*k) for i in range(5) for k in range(4)], scale=[(0.7,0.7,0.7) for k in range(20)], name="onigawara_small", group="ornament")
_bp = gold(_bell)
inst(_bp, at=[(sx*(E[i]-0.06),sy*(E[i]-0.06),ZF[i]+ZJ[i]-0.03+L-0.05) for i in range(5) for (sx,sy) in _od], rot=[(0,0,45+90*k) for i in range(5) for k in range(4)], name="futaku", group="ornament")

# ==== 相輪 ====
def sg(p) = p | move(0,0,ZA) | group("sorin")
roban = gold(union([box(1.40,1.40,0.14,z0=-0.12), box(1.16,1.16,0.60,z0=0.0), box(1.44,1.44,0.10,z0=0.55), box(1.30,1.30,0.06,z0=0.50)])) | sg
fukubachi = gold(revolve([(0,0.6),(0.56,0.6),(0.57,0.75),(0.52,0.95),(0.40,1.10),(0.24,1.18),(0.24,1.26),(0,1.26)],segs=32)) | sg
_pet = ellipsoid(0.055,0.17,0.30) | rot(0,38,0) | move(0.42,0,1.45)
ukebana = gold(revolve([(0,1.2),(0.22,1.2),(0.34,1.36),(0.30,1.44),(0,1.44)],segs=24) | add(_pet | radial(10))) | sg
shaft = gold(cyl(0.08,8.4,segs=16,z0=1.2)) | sg
_ring = union([revolve([(0.74,-0.07),(0.82,-0.09),(0.86,0),(0.82,0.09),(0.74,0.07),(0.74,-0.07)],segs=40), cyl(0.15,0.24,segs=16), box(1.56,0.05,0.07), box(0.05,1.56,0.07)]) | add(cone(0.05,0.02,0.10,segs=8), at=[(0.82*cos(pi*k/4),0.82*sin(pi*k/4),-0.13) for k in range(8)])
_ring = gold(_ring)
inst(_ring, at=[(0,0,ZA+2.15+0.55*k) for k in range(9)], rot=[(0,0,45) for k in range(9)], scale=[(1-0.045*k,1-0.045*k,1) for k in range(9)], name="kurin", group="sorin")
def fl(t) = 0.10+0.62*pow(sin(pi*pow(t,0.75)),0.8)*(0.72+0.28*(1-(5*t%1)))
_suien = extrude2d([(0.05,0)]+[(fl(k/40),1.9*k/40+0.12*(1-(5*k/40)%1)) for k in range(1,40)]+[(0.05,1.95)],-0.02,0.02,plane="xz",holes=[[(0.27+0.10*cos(a*pi/6)+0.05*sin(a*pi/6),z+0.13*sin(a*pi/6)) for a in range(12)] for z in [0.45,0.82,1.19]])
_suien = gold(_suien)
inst(_suien, at=[(0,0,ZA+7.0) for k in range(4)], rot=R4, name="suien", group="sorin")
hoju = gold(union([sphere(0.20,segs=20,rings=12,at=(0,0,9.22)), revolve([(0,9.5),(0.14,9.5),(0.25,9.68),(0.24,9.82),(0.12,10.0),(0.03,10.15),(0,10.25)],segs=20)])) | sg

# ==== 基壇と石段 ====
KB = 5.40
def sq(h,z,t) = box(2*h,2*h,t,z0=z)
ground = sq(9.6,-0.20,0.20) | mat("gravel",color=(0.80,0.78,0.72),roughness=1) | group("base")
path = stone(union([box(2.9,19.3,0.05,z0=0-0.01), box(19.3,2.88,0.052,z0=0-0.01)])) | group("base")
kiso = stone2(union([sq(KB+0.25,0,0.12), sq(KB-0.05,0.10,0.22)])) | group("base")
hame = stone(sq(KB-0.25,0.2,1.15)) | group("base")
_tsuka = stone2(box(0.26,0.14,0.98,at=[(-KB+0.25+(2*KB-0.5)*k/8,0-KB+0.22,0.78) for k in range(9)]))
inst(_tsuka, at=[(0,0,0) for k in range(4)], rot=R4, name="tsukaishi", group="base")
kazura = stone(sq(KB,1.24,0.24) | bevel(top_rim,0.05)) | group("base")
_pave = stone2(box(1.02,1.02,0.03,at=[(-4.68+1.04*a,-4.68+1.04*b,1.49) for a in range(10) for b in range(10)]))
pave = _pave | group("base")
_soseki = stone(cyl(0.34,0.08,segs=20,at=[(-B[0]+k*B[0]*2/3,-B[0],1.52) for k in range(3)]))
inst(_soseki, at=[(0,0,0) for k in range(4)], rot=R4, name="soseki", group="base")
_step = stone(extrude2d([(0-KB+0.1,0)]+[p for k in range(6) for p in [(0-KB-0.05-0.32*(6-k)+0.0,0.246*k),(0-KB-0.05-0.32*(6-k),0.246*(k+1))]]+[(0-KB+0.1,1.476)],-1.2,1.2,plane="yz"))
inst(_step, at=[(0,0,0) for k in range(4)], rot=R4, name="steps", group="base")
_side = stone2(extrude2d([(0-KB+0.02,0),(0-KB-2.25,0),(0-KB-2.25,0.22),(0-KB-0.25,1.60),(0-KB+0.02,1.60)],1.18,1.48,plane="yz") | mirror(x))
inst(_side, at=[(0,0,0) for k in range(4)], rot=R4, name="step_sides", group="base")
'''
s+=s2
open('v1.sculta','w').write(s)
EOF
wc v1.sculta; time npx --no-install sculta-3d eval --strict --scene --size 1400 --view iso --render v1_iso.png v1.sculta | cut -c1-200 | grep -v tags`,error:!0,output:`Exit code 1
  466  3118 34751 v1.sculta
ERR: line 436: expected '(', got end of line
npx --no-install sculta-3d eval --strict --scene --size 1400 --view iso     1.15s user 0.15s system 176% cpu 0.735 total
cut -c1-200  0.00s user 0.00s system 0% cpu 0.734 total`},{at:321,kind:`tool`,tool:`Bash`,note:`Fix macro pipes and render v1`,input:`cd /work && sed -i '' 's/| sg$/| sg()/' v1.sculta; cat > _r.sh <<'EOF'
# usage: _r.sh file view size out
npx --no-install sculta-3d eval --strict --scene --size $3 --view $2 --render $4 $1 | cut -c1-200 | grep -v tags | grep -v 'WT=ok NM=0'
EOF
time zsh _r.sh v1.sculta iso 1400 v1_iso.png`,output:`OK [338.95ms] parts=24 insts=769
instances: 769 (153 protos: beams1 x4 [storey1/body], beams2 x4 [storey2/body], beams3 x4 [storey3/body], beams4 x4 [storey4/body], beams5 x4 [storey5/body], chigo1 x4 [storey1/roof], chigo2 x4 [store
diff: +24 parts
zsh _r.sh v1.sculta iso 1400 v1_iso.png  1.85s user 0.20s system 160% cpu 1.284 total`},{at:327,kind:`tool`,tool:`Read`,file:`/work/v1_iso.png`,images:[{image:`02.webp`,size:[720,720]}]},{at:332,kind:`tool`,tool:`Bash`,note:`Export GLB and count triangles`,input:`cd /work && npx --no-install sculta-3d eval --strict --scene --out v1.glb v1.sculta >/dev/null; ls -la v1.glb; python3 -c "import numpy,PIL;print('ok')"; which uv; python3 - <<'EOF'
import struct,json
d=open('v1.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n])
acc=j['accessors'];mt=[sum(acc[p['indices']]['count']//3 for p in m['primitives']) for m in j['meshes']]
c={}
def walk(i):
    N=j['nodes'][i]
    if 'mesh' in N:
        k=N.get('name','?').rstrip('0123456789.#_'); c[k]=c.get(k,0)+mt[N['mesh']]
    for q in N.get('children',[]):walk(q)
for r in j['scenes'][0]['nodes']:walk(r)
print(sum(c.values()),len(j['nodes']),len(j['meshes']));print(sorted(c.items(),key=lambda x:-x[1])[:14])
print(j['nodes'][:3], j['materials'][0])
EOF
npx --no-install sculta-3d render --help | head -40`,output:`-rw-r--r-- 1 user wheel 4356064 12月 29 13:41 v1.glb
Traceback (most recent call last):
  File "<string>", line 1, in <module>
    import numpy,PIL;print('ok')
    ^^^^^^^^^^^^^^^^
ModuleNotFoundError: No module named 'numpy'. Did you mean: 'runpy'?
/opt/homebrew/bin/uv
324406 826 161
[('rows', 49104), ('kumimono', 34960), ('pan', 27120), ('gatou', 26784), ('kumimono_corner', 20720), ('joists', 11680), ('railing', 10816), ('columns', 9600), ('flying', 8640), ('flying_tip', 8640), ('kurin', 8028), ('ukebana', 8008), ('fittings', 7680), ('ridge', 7120)]
[{'children': [1, 60, 125, 549], 'name': 'storey1'}, {'children': [2, 40, 41, 42, 43, 85, 86, 87, 88, 105, 106, 107, 108, 170, 171, 172, 173, 666, 667, 668, 669, 786, 787, 788, 789, 806, 807, 808, 809], 'name': 'body'}, {'extras': {'sculta': {'components': 1, 'non_manifold_edges': 0, 'pivot': 'origin', 'size': [6.32, 6.32, 5.15], 'tris': 12, 'watertight': True}}, 'mesh': 0, 'name': 'core1'}] {'name': 'plaster', 'pbrMetallicRoughness': {'baseColorFactor': [0.8900054693222046, 0.8480883836746216, 0.7293471693992615, 1.0], 'metallicFactor': 0.0, 'roughnessFactor': 0.8999999761581421}}
USAGE:
  sculta render [--dialect|-d pipe|compact] [--unit|-u UNIT] [--strict|--no-strict] [--json] [--critique] [--profile general|mechanical|print|visual] [--raw-box] [--scene] [--pivot origin|center|base] [--smooth DEG] (--out|-o|--render PNG) [--draw SVG] [--size PX] [--view quad|front|back|right|left|top|iso] [file|-]

  -h, --help  Print this help`},{at:369,kind:`tool`,tool:`Bash`,note:`Write perspective checking renderer and render views`,input:`cd /work && cat > _view.mjs <<'EOF'
// 確認用の透視レンダラ: node _view.mjs in.glb out.png ex,ey,ez tx,ty,tz fov w h  (Z-up 座標)
import fs from 'fs'; import zlib from 'zlib';
const [,,inp,out,e_,t_,fov_='35',W_='1200',H_='1200']=process.argv;
const W=+W_,H=+H_,eye=e_.split(',').map(Number),tgt=t_.split(',').map(Number);
const d=fs.readFileSync(inp);const jl=d.readUInt32LE(12);const j=JSON.parse(d.subarray(20,20+jl));const bin=d.subarray(20+jl+8);
const CT={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
const rd=i=>{const a=j.accessors[i],b=j.bufferViews[a.bufferView],T=CT[a.componentType],n=NC[a.type];const o=(b.byteOffset||0)+(a.byteOffset||0);const st=b.byteStride||n*T.BYTES_PER_ELEMENT;const r=new T(a.count*n);const dv=new DataView(bin.buffer,bin.byteOffset);for(let k=0;k<a.count;k++)for(let c=0;c<n;c++){const p=o+k*st+c*T.BYTES_PER_ELEMENT;r[k*n+c]=T===Float32Array?dv.getFloat32(p,true):T===Uint32Array?dv.getUint32(p,true):T===Uint16Array?dv.getUint16(p,true):dv.getUint8(p)}return r};
const mul=(a,b)=>{const r=new Array(16).fill(0);for(let c=0;c<4;c++)for(let q=0;q<4;q++)for(let k=0;k<4;k++)r[c*4+q]+=a[k*4+q]*b[c*4+k];return r};
const loc=n=>{if(n.matrix)return n.matrix;const[t,r,s]=[n.translation||[0,0,0],n.rotation||[0,0,0,1],n.scale||[1,1,1]];const[x,y,z,w]=r;return[(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1]};
const P=[],N=[],M=[];const cache={};
const walk=(i,m)=>{const n=j.nodes[i];m=mul(m,loc(n));if(n.mesh!==undefined)for(const p of j.meshes[n.mesh].primitives){const k=p.attributes.POSITION;const v=cache[k]??=rd(k),nn=p.attributes.NORMAL!==undefined?(cache['n'+p.attributes.NORMAL]??=rd(p.attributes.NORMAL)):null,ix=cache['i'+p.indices]??=rd(p.indices);const X=q=>{const a=v[q*3],b=v[q*3+1],c=v[q*3+2];const x=m[0]*a+m[4]*b+m[8]*c+m[12],y=m[1]*a+m[5]*b+m[9]*c+m[13],z=m[2]*a+m[6]*b+m[10]*c+m[14];return[x,-z,y]};const Y=q=>{const a=nn[q*3],b=nn[q*3+1],c=nn[q*3+2];const x=m[0]*a+m[4]*b+m[8]*c,y=m[1]*a+m[5]*b+m[9]*c,z=m[2]*a+m[6]*b+m[10]*c;const l=Math.hypot(x,y,z)||1;return[x/l,-z/l,y/l]};for(let q=0;q<ix.length;q+=3){for(let c=0;c<3;c++){P.push(...X(ix[q+c]));N.push(...(nn?Y(ix[q+c]):[0,0,1]))}M.push(p.material??0)}}for(const c of n.children||[])walk(c,m)};
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(const r of j.scenes[j.scene||0].nodes)walk(r,I);
const nt=M.length;const sub=(a,b)=>a.map((v,i)=>v-b[i]),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function raster(w,h,proj,frag){const zb=new Float32Array(w*h).fill(-1e9);const id=new Int32Array(w*h).fill(-1),bu=new Float32Array(w*h),bv=new Float32Array(w*h);
for(let t=0;t<nt;t++){const a=proj(t*9),b=proj(t*9+3),c=proj(t*9+6);if(!a||!b||!c)continue;const ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(ar)<1e-9)continue;const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])));for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/ar,v=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/ar;if(u<0||v<0||u+v>1)continue;const z=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*v,p=y*w+x;if(z>zb[p]){zb[p]=z;id[p]=t;const wa=(1-u-v)*(a[3]||1),wb=u*(b[3]||1),wc=v*(c[3]||1),s=wa+wb+wc;bu[p]=wb/s;bv[p]=wc/s}}}return{zb,id,bu,bv}}
// shadow
const L=nm([-0.5,-0.75,0.62]);const lx=nm(cr([0,0,1],L)),ly=cr(L,lx);const SN=3072;const pts=[];let mi=[1e9,1e9],ma=[-1e9,-1e9];
const lim=14;for(let i=0;i<P.length;i+=3){const p=[P[i],P[i+1],P[i+2]];const a=dt(p,lx),b=dt(p,ly);mi=[Math.min(mi[0],a),Math.min(mi[1],b)];ma=[Math.max(ma[0],a),Math.max(ma[1],b)]}
const sc=(SN-2)/Math.max(ma[0]-mi[0],ma[1]-mi[1]);const lp=i=>{const p=[P[i],P[i+1],P[i+2]];return[(dt(p,lx)-mi[0])*sc,(dt(p,ly)-mi[1])*sc,dt(p,L),1]};
const sh=raster(SN,SN,lp);
const SS=2,w=W*SS,h=H*SS;const f=nm(sub(tgt,eye)),r=nm(cr(f,[0,0,1])),u=cr(r,f);const foc=h/2/Math.tan(+fov_*Math.PI/360);
const cp=i=>{const p=[P[i]-eye[0],P[i+1]-eye[1],P[i+2]-eye[2]];const z=dt(p,f);if(z<0.05)return null;return[w/2+dt(p,r)*foc/z,h/2-dt(p,u)*foc/z,1/z,1/z]};
const g=raster(w,h,cp);const mats=j.materials.map(m=>{const p=m.pbrMetallicRoughness||{};return{c:p.baseColorFactor||[1,1,1,1],m:p.metallicFactor??1,r:p.roughnessFactor??1}});
const img=new Float32Array(w*h*3);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x,t=g.id[p];let c;if(t<0){const k=y/h;c=[0.42+0.35*k,0.58+0.25*k,0.80+0.08*k]}else{const b=g.bu[p],cc=g.bv[p],a=1-b-cc,o=t*9;const at=(A,k)=>a*A[o+k]+b*A[o+3+k]+cc*A[o+6+k];let n=nm([at(N,0),at(N,1),at(N,2)]);const q=[at(P,0),at(P,1),at(P,2)];const V=nm(sub(eye,q));
let s=0;const q2=q.map((v,i)=>v+n[i]*0.02);const sx=(dt(q2,lx)-mi[0])*sc,sy=(dt(q2,ly)-mi[1])*sc,sz=dt(q2,L);for(let i=-1;i<2;i++)for(let k=-1;k<2;k++){const X=Math.round(sx+i),Y=Math.round(sy+k);if(X<0||Y<0||X>=SN||Y>=SN||sh.zb[Y*SN+X]<sz+0.03)s+=1/9}
const nl=Math.max(0,dt(n,L))*s;const m=mats[M[t]];const sky=0.5+0.5*n[2];
// SSAO (粗い)
let oc=0;const z0=1/g.zb[p],R=0.6*foc/z0;for(let k=0;k<12;k++){const an=k*2.4+((x*7+y*13)%11),rr=R*(k+1)/12;const X=Math.round(x+Math.cos(an)*rr),Y=Math.round(y+Math.sin(an)*rr);if(X<0||Y<0||X>=w||Y>=h||g.id[Y*w+X]<0)continue;const dz=z0-1/g.zb[Y*w+X];if(dz>0.05&&dz<1.5)oc+=1/12}
const ao=1-0.65*oc;const H2=nm([L[0]+V[0],L[1]+V[1],L[2]+V[2]]);const sp=Math.pow(Math.max(0,dt(n,H2)),2/(m.r*m.r*m.r*m.r+0.002))*s*(m.m>0.3?1.2:0.12*(1-m.r));const rf=m.m*(0.35+0.4*Math.max(0,2*dt(n,V)*n[2]-V[2]));
c=[0,1,2].map(k=>{const amb=[0.30,0.34,0.42][k]*sky+[0.24,0.21,0.17][k]*(1-sky);const D=m.c[k]*(amb*ao*1.1+nl*[1.25,1.15,1.0][k]);return D+(m.m>0.3?m.c[k]:1)*(sp+rf*ao)})}
for(let k=0;k<3;k++)img[p*3+k]=c[k]}
const raw=Buffer.alloc((W*3+1)*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let k=0;k<3;k++){let s=0;for(let a=0;a<SS;a++)for(let b=0;b<SS;b++)s+=Math.pow(Math.min(1,img[((y*SS+a)*w+x*SS+b)*3+k]),1/2.2);raw[y*(W*3+1)+1+x*3+k]=Math.min(255,s/SS/SS*255)}
const crcT=[...Array(256)].map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});const crc=b=>{let c=~0>>>0;for(const x of b)c=(crcT[(c^x)&255]^(c>>>8))>>>0;return(~c)>>>0};const ch=(t,b)=>{const o=Buffer.alloc(12+b.length);o.writeUInt32BE(b.length,0);o.write(t,4);b.copy(o,8);o.writeUInt32BE(crc(o.subarray(4,8+b.length)),8+b.length);return o};
const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=2;fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))]));
EOF
time node _view.mjs v1.glb p1.png -26,-40,6 0,0,17.5 42 1000 1400 && node _view.mjs v1.glb p2.png -9,-15,2.5 -2,-4,6.5 45 1400 1100`,output:`node _view.mjs v1.glb p1.png -26,-40,6 0,0,17.5 42 1000 1400  4.55s user 0.21s system 62% cpu 7.636 total`},{at:389,kind:`tool`,tool:`Read`,file:`/work/p1.png`,images:[{image:`03.webp`,size:[514,720]}]},{at:389,kind:`tool`,tool:`Read`,file:`/work/p2.png`,images:[{image:`04.webp`,size:[720,566]}]},{at:397,kind:`tool`,tool:`Bash`,note:`Render close-ups`,input:`cd /work && node _view.mjs v1.glb p3.png -9,-13,14 -5,-5.5,8.0 38 1300 900 && node _view.mjs v1.glb p4.png -5,-9,34 0,0,32.2 62 900 1300 && node _view.mjs v1.glb p5.png -9,-17,5 0,-4,1.6 45 1300 850 && node _view.mjs v1.glb p6.png -3,-11.5,1.7 -1.5,-3.8,5.4 50 1300 900`,output:`(Bash completed with no output)`},{at:422,kind:`tool`,tool:`Read`,file:`/work/p3.png`,images:[{image:`05.webp`,size:[720,498]}]},{at:423,kind:`tool`,tool:`Read`,file:`/work/p4.png`,images:[{image:`06.webp`,size:[498,720]}]},{at:423,kind:`tool`,tool:`Read`,file:`/work/p5.png`,images:[{image:`07.webp`,size:[720,471]}]},{at:424,kind:`tool`,tool:`Read`,file:`/work/p6.png`,images:[{image:`08.webp`,size:[720,498]}]},{at:487,kind:`tool`,tool:`Bash`,note:`Create v2 with refinements`,input:`cd /work && cp v1.sculta v2.sculta && python3 - <<'EOF'
import re
s=open('v2.sculta').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:60]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r('''def ochre(p) =''','''def vermb(p) = p | mat("vermilion_bracket", color=(0.89,0.31,0.17), roughness=0.6)
def ochre(p) =''')
r('color=(0.80,0.20,0.11)','color=(0.80,0.18,0.10)')
r('def stone(p) = p | mat("stone", color=(0.74,0.72,0.67)','def stone(p) = p | mat("stone", color=(0.80,0.78,0.73)')
r('color=(0.58,0.57,0.54)','color=(0.63,0.62,0.59)')
# rows/caps to the corner
r('floor((E[i]-0.30)/P)','floor((E[i]-0.12)/P)',0)
r('def f_cap(i) = cyl(0.115, 0.06, segs=10, axis=y, at=','_gat = revolve([(0,0.085),(0.05,0.06),(0.082,0.045),(0.092,0.07),(0.118,0.065),(0.118,0),(0,0)],segs=10) | rot(90,0,0)\\ndef f_cap(i) = box(0.02,0.02,0.02,at=(P/2,0-E[i]-0.08,ZE[i]+0.03)) | add(_gat, at=')
r('0-E[i]-0.085, ZE[i]+0.03','0-E[i]-0.055, ZE[i]+0.03')
r('[(y*u/8, 0-y, z+L','[((y+w/2-0.01)*u/8, 0-y, z+L')
# rafters slimmer
r('q(x,0.11, y0','q(x,0.095, y0'); r('q(x,0.10, y0','q(x,0.088, y0')
r('box(0.112,0.03,0.152','box(0.098,0.03,0.152'); r('box(0.102,0.03,0.132, at','box(0.091,0.03,0.132, at')
# ridge end
r('E[$]-0.22,_ridge2','E[$]-0.10,_ridge2') if 'E[$]' in s else None
for i in range(5): r(f'E[{i}]-0.22,_ridge2',f'E[{i}]-0.12,_ridge2')
# onigawara
a=s.index('_oni = extrude2d'); b=s.index('_ridgep =')
s=s[:a]+'''_oni = extrude2d(fillet2d([(-0.17,-0.10),(0.17,-0.10),(0.30,-0.06),(0.31,0.07),(0.22,0.10),(0.24,0.26),(0.33,0.33),(0.30,0.45),(0.19,0.40),(0.10,0.47),(0,0.52),(-0.10,0.47),(-0.19,0.40),(-0.30,0.45),(-0.33,0.33),(-0.24,0.26),(-0.22,0.10),(-0.31,0.07),(-0.30,-0.06)],r=0.035,segs=2),-0.05,0.05,plane="yz") | add(sphere(0.06,segs=8,rings=4), at=[(0.05,-0.10,0.27),(0.05,0.10,0.27),(0.06,0,0.17)]) | add(box(0.06,0.24,0.05,at=(0.05,0,0.05))) | add(tube([(-0.25,0,0.40),(0.05,0,0.47),(0.25,0,0.57),(0.40,0,0.71)],r=0.075))
'''+s[b:]
# doors
r('def f_fit(i) =','''def f_dframe(i) = union([box(0.09,0.14,HC[i]-0.66,at=[(sx*(B[i]/3-0.20),0-B[i]-0.03,(HC[i]-0.36)/2) for sx in [-1,1]]), box(2*B[i]/3-0.35,0.14,0.08,at=[(0,0-B[i]-0.032,z) for z in [0.215,HC[i]-0.54]]), box(0.045,0.05,HC[i]-0.80,at=(0,0-B[i]-0.045,(HC[i]-0.32)/2)), box(B[i]/3-0.24,0.05,0.045,at=[(sx*(B[i]/6-0.105),0-B[i]-0.04,0.2+(HC[i]-0.72)*t) for sx in [-1,1] for t in [0.30,0.70]])])
_stud = revolve([(0,0.03),(0.018,0.022),(0.026,0),(0,0)],segs=8) | rot(90,0,0)
stud1 = gold(union([_stud | move(sx*(0.17+0.21*a),-3.255,z) | rot(0,0,90*q4) for sx in [-1,1] for a in range(4) for z in [0.62,0.76,1.40,1.98,2.12] for q4 in range(4)])) | move(0,0,Z0) | group("storey1/body")
def f_fit(i) =''')
# shirin
r('def f_bcap(i) =','''def f_shi(i) = union([q(x*0.16,0.05,B[i]+0.47,HC[i]+0.97,B[i]+0.88,HC[i]+1.24,0.07) for x in range(-floor((B[i]+0.45)/0.16),floor((B[i]+0.45)/0.16)+1)])
def f_shib(i) = q(0,2*B[i]+0.9,B[i]+0.45,HC[i]+1.01,B[i]+0.90,HC[i]+1.30,0.03)
def f_bcap(i) =''')
def emit(nm,expr,idx,pos4,group):
    out=""
    for i in idx: out+=f'_p = {expr.replace("$",str(i))}\\ninst(_p, at=[(0,0,ZF[{i}]) for k in range(4)], rot={pos4}, name="{nm}{i+1}", group="storey{i+1}/{group}")\\n'
    return out
r('core1 = white', emit("door_frame","verm(f_dframe($))",range(5),"R4","body")+emit("shirin","vermb(f_shi($))",range(5),"R4","brackets")+emit("shirin_back","white(f_shib($))",range(5),"R4","brackets")+emit("eave_tile","tile2(f_eave($,E[$]+0.02,ZE[$]-0.075,0.07,0.10))",range(5),"R4","roof")+'core1 = white')
for f in ['f_raf1','f_raf2','f_hipraf','f_ken']: r(f'verm({f}(',f'vermb({f}(',0)
r('verm(union(f_beam2(','vermb(union(f_beam2(',0)
r('_kp = verm(','_kp = vermb('); r('_ck = verm(','_ck = vermb(')
# sorin
r('box(1.40,1.40,0.14,z0=-0.12)','box(1.52,1.52,0.46,z0=-0.38)')
a=s.index('def fl(t)'); b=s.index('_suien = gold(_suien)')
s=s[:a]+'''def ev(t) = 0.09+0.50*pow(sin(pi*pow(t,0.72)),0.85)
_env = [(0,0)]+[(ev(k/24),2.0*k/24) for k in range(1,24)]+[(0,2.12)]
_inn = [(0.05,0.22)]+[(max(0.052,ev(k/24)-0.075),2.0*k/24) for k in range(3,21)]+[(0.05,1.78)]
def tng(x,z,k) = [(x-0.09,z-0.12*k),(x+0.04*k,z-0.07*k),(x+0.15*k,z+0.05*k),(x+0.17*k,z+0.20*k),(x+0.12*k,z+0.36*k),(x+0.09*k,z+0.20*k),(x+0.02*k,z+0.14*k),(x-0.09,z+0.13*k)]
_fl = _env | union2d(tng(ev(0.15),0.30,0.9)) | union2d(tng(ev(0.29),0.58,1.0)) | union2d(tng(ev(0.44),0.88,1.05)) | union2d(tng(ev(0.60),1.20,1.0)) | union2d(tng(ev(0.75),1.50,0.85))
_flat = _fl | cut2d(_inn)
def scr(cx,cz,r0,a0,d) = tube([(cx+(r0*(1-0.042*k))*cos(a0+d*k*0.42), 0, cz+(r0*(1-0.042*k))*sin(a0+d*k*0.42)) for k in range(19)], r=0.020, segs=6)
_suien = union([extrude2d(_flat,-0.022,0.022,plane="xz"), scr(0.27,0.52,0.23,-2.2,1), scr(0.30,0.93,0.23,2.4,-1), scr(0.23,1.31,0.19,-2.0,1), scr(0.14,1.60,0.10,2.6,-1)])
'''+s[b:]
# base
a=s.index('ground = sq('); b=s.index('kiso = stone2(')
s=s[:a]+'''ground = extrude2d(rect2d(19.4,19.4,r=0.5),-0.22,0) | mat("gravel",color=(0.86,0.84,0.78),roughness=1) | group("base")
kerb = stone2(extrude2d(rect2d(19.8,19.8,r=0.7),-0.30,0.06,holes=[rect2d(19.3,19.3,r=0.45)])) | group("base")
_amaochi = stone2(extrude2d([(-7.05,-7.05),(7.05,-7.05),(7.05,7.05),(-7.05,7.05)],-0.05,0.05,holes=[[(-6.87,-6.87),(-6.87,6.87),(6.87,6.87),(6.87,-6.87)]]) | add(extrude2d([(-6.53,-6.53),(6.53,-6.53),(6.53,6.53),(-6.53,6.53)],-0.05,0.05,holes=[[(-6.35,-6.35),(-6.35,6.35),(6.35,6.35),(6.35,-6.35)]])))
amaochi = _amaochi | group("base")
_pebble = icosphere(0.09,1) | scale(1,1,0.55) | mat("pebble",color=(0.42,0.44,0.47),roughness=0.9)
pebbles = union([_pebble | rot(0,0,360*rand(k,3)) | move(-6.6+0.1886*k,-6.70+0.05*(rand(k,1)-0.5),0.0) for k in range(71) if abs(-6.6+0.1886*k) > 1.6]) | group("base")
_path = stone(box(0.88,0.80,0.10,at=[(-0.92+0.92*a,-9.18+0.84*b,0.01) for a in range(3) for b in range(3)]))
inst(_path, at=[(0,0,0) for k in range(4)], rot=R4, name="path", group="base")
'''+s[b:]
r('pave = _pave | group("base")','pave = _pave | mat("paving",color=(0.72,0.71,0.68),roughness=0.9) | group("base")')
# lantern
s+='''
# ==== 石灯籠 ====
def hexl(r,z0,r1,z1) = loft([(z0,regpoly2d(6,r)),(z1,regpoly2d(6,r1))])
_lan = union([hexl(0.46,0,0.44,0.16), hexl(0.36,0.15,0.22,0.32), cyl(0.15,0.95,segs=16,z0=0.30), torus(0.155,0.035,segs=16,rings=6)|move(0,0,0.78), hexl(0.20,1.22,0.38,1.40), hexl(0.38,1.39,0.38,1.47), hexl(0.24,1.46,0.24,1.86)|cut(box(0.7,0.17,0.24,at=(0,0,1.66)))|cut(box(0.17,0.7,0.24,at=(0,0,1.66))), loft([(1.85,regpoly2d(6,0.54)),(1.92,regpoly2d(6,0.55)),(2.02,regpoly2d(6,0.32)),(2.14,regpoly2d(6,0.13))]), revolve([(0,2.12),(0.09,2.12),(0.15,2.18),(0.10,2.24),(0.14,2.32),(0.10,2.42),(0,2.52)],segs=14)])
_lan = stone(_lan)
inst(_lan, at=[(-3.1,-8.3,0),(3.1,-8.3,0)], rot=[(0,0,30),(0,0,30)], name="lantern", group="base")
'''
open('v2.sculta','w').write(s)
EOF
zsh _r.sh v2.sculta iso 900 v2_iso.png`,output:`OK [1789.36ms] parts=27 insts=855
instances: 855 (175 protos: beams1 x4 [storey1/body], beams2 x4 [storey2/body], beams3 x4 [storey3/body], beams4 x4 [storey4/body], beams5 x4 [storey5/body], chigo1 x4 [storey1/roof], chigo2 x4 [store
diff: +27 parts`},{at:500,kind:`tool`,tool:`Bash`,note:`Render v2 from six viewpoints`,input:`cd /work && cat > _v.sh <<'EOF'
V=$1
npx --no-install sculta-3d eval --strict --scene --out $V.glb $V.sculta >/dev/null
node _view.mjs $V.glb a1.png -26,-42,5 0,0,18.5 46 1000 1400 &
node _view.mjs $V.glb a2.png -9,-15,2.5 -2,-4,6.5 45 1400 1100 &
node _view.mjs $V.glb a3.png -9.5,-11.5,11 -5.6,-6,7.2 32 1300 900 &
node _view.mjs $V.glb a4.png -5,-12,35.5 0,0,35.6 45 800 1300 &
node _view.mjs $V.glb a5.png -11,-19,6 0,-4,1.8 45 1300 850 &
node _view.mjs $V.glb a6.png -3,-10.5,1.8 -1.7,-3.8,5.0 50 1300 900 &
wait
EOF
zsh _v.sh v2; ls -la v2.glb`,output:`-rw-r--r-- 1 user wheel 5323964 12月 29 13:44 v2.glb`},{at:516,kind:`tool`,tool:`Read`,file:`/work/a1.png`,images:[{image:`09.webp`,size:[514,720]}]},{at:516,kind:`tool`,tool:`Read`,file:`/work/a3.png`,images:[{image:`10.webp`,size:[720,498]}]},{at:516,kind:`tool`,tool:`Read`,file:`/work/a4.png`,images:[{image:`11.webp`,size:[443,720]}]},{at:517,kind:`tool`,tool:`Read`,file:`/work/a5.png`,images:[{image:`12.webp`,size:[720,471]}]},{at:517,kind:`tool`,tool:`Read`,file:`/work/a6.png`,images:[{image:`13.webp`,size:[720,498]}]},{at:536,kind:`tool`,tool:`Bash`,note:`Profile which statements cost most`,input:`cd /work && for p in 'tile(f_cap' 'pebbles =' 'stud1 =' '_suien = union' '_lan = union' 'f_shi(' 'f_row(' 'f_dframe(' '_pave =' 'f_pan('; do python3 - "$p" <<'EOF'
import sys
p=sys.argv[1]
L=open('v2.sculta').read().split('\\n');o=[];
for l in L:
    if p in l and not l.startswith('def'):
        n=l.split('=')[0].strip(); o.append(f'{n} = box(1,1,1)')
    else:o.append(l)
open('_x.sculta','w').write('\\n'.join(o))
EOF
echo "$p $(npx --no-install sculta-3d eval --strict --scene _x.sculta | head -1)"; done`,output:`tile(f_cap OK [426.35ms] parts=27 insts=855
pebbles = OK [438.82ms] parts=27 insts=855
stud1 = OK [452.65ms] parts=27 insts=855
_suien = union OK [444.89ms] parts=27 insts=855
_lan = union OK [456.99ms] parts=27 insts=855
f_shi( OK [457.65ms] parts=27 insts=855
f_row( OK [415.00ms] parts=27 insts=855
f_dframe( OK [565.53ms] parts=27 insts=855
_pave = OK [559.48ms] parts=27 insts=855
f_pan( OK [565.00ms] parts=27 insts=855`},{at:558,kind:`tool`,tool:`Bash`,note:`Create v3 and run lint`,input:`cd /work && cp v2.sculta v3.sculta && python3 - <<'EOF'
s=open('v3.sculta').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:60]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r('floor((E[i]-0.12)/P)','floor((E[i]+0.03)/P)',0)
# corner tile
r('# ==== 垂木 ====','''# 隅の先端: 45 度の丸瓦と瓦当
def f_corner(i) = sweep([(-0.11,-0.02),(0.11,-0.02),(0.095,0.07),(0,0.12),(-0.095,0.07)], [(m*sqrt(2), 0, ZE[i]+0.02+HR[i]*(0.55*s+0.45*s*s)+L*(1-s)*(1-s)) for j in range(4) for m in [E[i]-0.34+0.37*j/3] for s in [(E[i]-m)/(E[i]-T[i])]], up=(0,0,1)) | add(revolve([(0,0.10),(0.06,0.07),(0.10,0.05),(0.112,0.08),(0.142,0.075),(0.142,0),(0,0)],segs=12) | rot(0,90,0) | move((E[i]+0.02)*sqrt(2),0,ZE[i]+L+0.055))
def f_hipcap(i) = box(0.05,0.215,0.245,at=((E[i]+0.035)*sqrt(2),0,ZJ[i]+L+0.055))

# ==== 垂木 ====''')
out=""
for nm,ex,g in [("corner_tile","tile(f_corner($))","roof"),("hip_cap","gold(f_hipcap($))","eaves")]:
    for i in range(5): out+=f'_p = {ex.replace("$",str(i))}\\ninst(_p, at=[(0,0,ZF[{i}]) for k in range(4)], rot=D4, name="{nm}{i+1}", group="storey{i+1}/{g}")\\n'
r('core1 = white',out+'core1 = white')
# pebbles all around
a=s.index('_pebble = '); b=s.index('_path = stone(')
s=s[:a]+'''_gutter = extrude2d([(-6.88,-6.88),(6.52,-6.88),(6.52,-6.52),(-6.88,-6.52)],-0.05,0.012) | mat("pebble",color=(0.47,0.49,0.52),roughness=0.9)
inst(_gutter, at=[(0,0,0) for k in range(4)], rot=R4, name="gutter", group="base")
_pebs = icosphere(0.075,0, at=[(-6.78+0.17*k+0.05*rand(k,1),-6.79+0.088*(2*(k%2)-1)*0+0.18*(row)+0.04*rand(k,2+row),0.0) for row in range(2) for k in range(79)]) | mat("pebble",color=(0.47,0.49,0.52),roughness=0.9)
inst(_pebs, at=[(0,0,0) for k in range(4)], rot=R4, name="pebbles", group="base")
'''+s[b:]
r('revolve([(0,9.5),(0.14,9.5),(0.25,9.68),(0.24,9.82),(0.12,10.0),(0.03,10.15),(0,10.25)],segs=20)','revolve([(0,9.38),(0.10,9.38),(0.19,9.48),(0.245,9.60),(0.255,9.70),(0.23,9.81),(0.165,9.92),(0.09,10.03),(0.035,10.15),(0,10.28)],segs=24)')
open('v3.sculta','w').write(s)
EOF
zsh _r.sh v3.sculta iso 1000 v3_iso.png; npx --no-install sculta-3d eval --strict --critique --profile visual --scene v3.sculta | grep lint | cut -c1-260 | head -30`,output:`OK [497.46ms] parts=26 insts=903
instances: 903 (187 protos: beams1 x4 [storey1/body], beams2 x4 [storey2/body], beams3 x4 [storey3/body], beams4 x4 [storey4/body], beams5 x4 [storey5/body], chigo1 x4 [storey1/roof], chigo2 x4 [store
diff: +26 parts
lint[WARN|FLOATING_SHELL]: amaochi: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|THIN_WALL]: pave: paper-thin geometry (wall_proxy=0.0019 < 0.0030)
lint[WARN|EXTREME_ASPECT]: pave: extreme aspect ratio (346.0:1 > 300.0:1)
lint[WARN|FLOATING_SHELL]: stud1: 160 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|THIN_WALL]: stud1: paper-thin geometry (wall_proxy=0.0012 < 0.0030)
lint[WARN|FLOATING_SHELL]: beams1: 4 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: beams2: 4 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: beams3: 4 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: beams4: 4 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: beams5: 4 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: columns1: 3 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: columns2: 3 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: columns3: 3 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: columns4: 3 disconnected shells in one par
... (940 文字を省略) ...
named parts)
lint[WARN|FLOATING_SHELL]: flying3: 36 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: flying4: 34 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: flying5: 32 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: flying_tip1: 40 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|THIN_WALL]: flying_tip1: paper-thin geometry (wall_proxy=0.0016 < 0.0030)
lint[WARN|EXTREME_ASPECT]: flying_tip1: extreme aspect ratio (393.0:1 > 300.0:1)
lint[WARN|FLOATING_SHELL]: flying_tip2: 38 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|THIN_WALL]: flying_tip2: paper-thin geometry (wall_proxy=0.0017 < 0.0030)`},{at:568,kind:`tool`,tool:`Bash`,note:`Filter lint and render v3 views`,input:`cd /work && npx --no-install sculta-3d eval --strict --critique --profile visual --scene v3.sculta | grep lint | egrep -v 'THIN|ASPECT' | egrep 'kumi|kurin|suien|onig|futaku|lantern|railing1|railing2|roban|hoju|ridge|chigo|INTER|GAP|CONTACT|bell|corner' | cut -c1-220 | head; cat > _v.sh <<'EOF'
V=$1
npx --no-install sculta-3d eval --strict --scene --out $V.glb $V.sculta >/dev/null
node _view.mjs $V.glb a1.png 24,-44,9 0,0,18.6 45 1000 1400 &
node _view.mjs $V.glb a2.png -10,-16,2.2 -2,-4,6.5 45 1400 1100 &
node _view.mjs $V.glb a3.png -11,-13,10.0 -6,-6.3,6.7 28 1300 900 &
node _view.mjs $V.glb a4.png -10,-14,20 0,0,18.4 40 1300 1000 &
node _view.mjs $V.glb a5.png -9,-20,7 0,-4,1.8 45 1300 850 &
node _view.mjs $V.glb a6.png -9.2,-9.2,3.0 -4.0,-4.0,5.6 50 1300 1000 &
wait
EOF
zsh _v.sh v3`,output:`lint[WARN|FLOATING_SHELL]: kumimono_corner: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: kumimono_corner_tip: 9 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: kumimono_tip: 9 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|PART_INTERSECTION]: amaochi<->gutter_0: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: amaochi<->gutter_1: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: amaochi<->gutter_2: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: amaochi<->gutter_3: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: amaochi<->step_sides_0: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: amaochi<->step_sides_1: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: amaochi<->step_sides_2: parts volumetrically interpenetrate (add clearance or boolean-union)`},{at:582,kind:`tool`,tool:`Read`,file:`/work/a1.png`,images:[{image:`14.webp`,size:[514,720]}]},{at:583,kind:`tool`,tool:`Read`,file:`/work/a3.png`,images:[{image:`15.webp`,size:[720,498]}]},{at:583,kind:`tool`,tool:`Read`,file:`/work/a4.png`,images:[{image:`16.webp`,size:[720,554]}]},{at:584,kind:`tool`,tool:`Read`,file:`/work/a5.png`,images:[{image:`17.webp`,size:[720,471]}]},{at:584,kind:`tool`,tool:`Read`,file:`/work/a6.png`,images:[{image:`18.webp`,size:[720,554]}]},{at:597,kind:`tool`,tool:`Bash`,note:`Make v4, time it and render checks`,input:`cd /work && cp v3.sculta v4.sculta && python3 - <<'EOF'
s=open('v4.sculta').read()
def r(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b,1)
r('HC[i]-0.18,0.16,0.17)','HC[i]-0.18,0.16,0.19)')
r('box(0.05,0.215,0.245,at=((E[i]+0.035)*sqrt(2),0,ZJ[i]+L+0.055))','box(0.16,0.215,0.25,at=((E[i]+0.035)*sqrt(2)-0.05,0,ZJ[i]+L+0.055))')
open('v4.sculta','w').write(s)
EOF
for i in 1 2 3; do npx --no-install sculta-3d eval --strict --scene --out v4.glb v4.sculta | head -1; done; ls -la v4.glb
node _view.mjs v4.glb b1.png -4.5,-7,29.5 0,0,27.6 40 1200 800 & node _view.mjs v4.glb b2.png -7,-8,8.8 -2.5,-3,9.6 50 1300 900 & node _view.mjs v4.glb b3.png 0,-60,16 0,0,18.4 38 900 1300 & wait
npx --no-install sculta-3d eval --strict --scene --size 1400 --view iso --render v4_iso.png v4.sculta >/dev/null
npx --no-install sculta-3d eval --strict --scene --size 1400 --view back --render v4_back.png v4.sculta >/dev/null
python3 - <<'EOF'
import struct,json
d=open('v4.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);a=j['accessors']
mt=[sum(a[p['indices']]['count']//3 for p in m['primitives']) for m in j['meshes']]
print('tris',sum(mt[x['mesh']] for x in j['nodes'] if 'mesh' in x),'nodes',len(j['nodes']),'meshes',len(mt))
EOF`,output:`OK [927.58ms] parts=26 insts=903
OK [491.12ms] parts=26 insts=903
OK [467.64ms] parts=26 insts=903
-rw-r--r-- 1 user wheel 5417988 12月 29 13:46 v4.glb
tris 435564 nodes 962 meshes 189`},{at:627,kind:`tool`,tool:`Read`,file:`/work/b1.png`,images:[{image:`19.webp`,size:[720,480]}]},{at:627,kind:`tool`,tool:`Read`,file:`/work/b2.png`,images:[{image:`20.webp`,size:[720,498]}]},{at:628,kind:`tool`,tool:`Read`,file:`/work/b3.png`,images:[{image:`21.webp`,size:[498,720]}]},{at:628,kind:`tool`,tool:`Read`,file:`/work/v4_iso.png`,images:[{image:`22.webp`,size:[720,720]}]},{at:634,kind:`tool`,tool:`Bash`,note:`Final strict check and cleanup of my temp files`,input:`cd /work && node _view.mjs v4.glb v4_view.png -26,-42,6 0,0,18.6 46 1000 1400; mv b2.png v4_brackets.png; rm -f _t.sculta _t1.sculta _t1.png _x.sculta _t.sh _r.sh _v.sh p?.png a?.png b?.png v1.glb v2.glb v3.glb; npx --no-install sculta-3d eval --strict --scene v4.sculta >/dev/null; echo exit=$?; wc -l v4.sculta; ls`,output:`exit=0
557 v4.sculta
_view.mjs
node_modules
package.json
v1_iso.png
v1.sculta
v2_iso.png
v2.sculta
v3_iso.png
v3.sculta
v4_back.png
v4_brackets.png
v4_iso.png
v4_view.png
v4.glb
v4.sculta`},{at:654,kind:`say`,text:`五重塔が完成しました。最終版は \`v4.sculta\` です。

\`eval --strict --scene\` に通り、ビルドは 3 回計測して 0.47〜0.93 秒でした (Node 上の WASM 版 CLI)。ブラウザでの速度と表示は確認していません。

**ファイル** (\`/work/\`)
- \`v4.sculta\`: 最終版。557 行、約 43.6 万三角形、高さ約 38 m
- \`v4.glb\`: 書き出したモデル (5.4 MB)
- \`v4_view.png\`: 見上げの全景。書き出しただけで、この画像自体は見ていません (同じモデルを別の角度から描いた画像は確認済み)
- \`v4_brackets.png\`: 二重の組物と高欄の近景
- \`v4_iso.png\`, \`v4_back.png\`: 標準プレビュー (\`v4_back.png\` は未確認)
- \`v1.sculta\`〜\`v3.sculta\`: 途中の版
- \`_view.mjs\`: 確認用に自作した透視レンダラ。標準プレビューでは軒下を見上げられないため作りました

**版ごとの変更**
- v1: 全体を一通り作成。
- v2:
  - 塗り分け、軒丸瓦の凹凸、鬼瓦、扉の桟と鋲を追加
  - 軒下の支輪、透かし彫りの水煙、雨落溝、石灯籠を追加
  - 垂木を細くして、間の白い裏板が見えるようにした
- v3: 屋根の隅で瓦が欠けていた所を埋め、隅木の金具を追加。前面だけだった玉石を四周に敷いた。
- v4: 柱の上の横材 (頭貫と台輪) の間にあった 1 cm の隙間を塞いだ。

**工夫した所**
- **屋根**: 流れの反りと隅の反り上がりを 1 つの式で決め、瓦、垂木、軒板、隅棟をすべて同じ曲面に載せました。丸瓦は 1 列ずつ隅棟の位置で止まります。
- **軒下**: 三手先の組物を、柱の上用と隅用 (45 度の尾垂木付き) に分けて作りました。垂木は二段で、先端は黄土色です。
- **高欄**: 隅で交差し、先端が跳ね上がる形です。
- **相輪**: 露盤、伏鉢、請花、小さな鈴の付いた九輪、水煙、竜車、宝珠まで作りました。
- **軽さ**: 1 面分を作って 4 面に回し、組物は全層で共有しています。

**残っている気になる点**
- 特定の塔の再現ではなく、寸法と細部は一般的な形式を元にした創作です。
- 石灯籠 2 基、雨落溝、敷地は依頼になかった追加です。灯籠は末尾の「石灯籠」の部分を消せば外せます。
- GLB のノードが約 960 あるので、性能の低い端末では描画が重いかもしれません。
- \`--critique\` を付けると、部材同士のめり込みや、離れた部材を 1 パーツにまとめている点などの警告が多く出ます。大半は木組みを重ねる作り方によるものですが、全件は確認していません。strict の判定には影響しません。
- 標準プレビューは輪郭線が濃く、瓦や水煙が黒っぽくつぶれます。見せるなら、陰影の付くビューアで斜め下から見上げる角度が向いています。`},{at:654,kind:`ask`,text:`軒下の組物も瓦もすごくいい。1 つだけ、全体が少し寸胴に見えるので、プロポーションを直して。
上の層ほど塔身と屋根がはっきり小さくなるように逓減を強めて (五重の屋根の幅が初重の 6〜7 割くらい)、古い塔のようなどっしりした安定感を出して。組物、垂木、瓦、高欄は、縮めて潰すのではなく、各層の大きさに合うように並べ直して。
v4 は残して v5 以降に保存し、全景と軒下の近景を画像で確かめてから、最終版のファイル名と変えた所を報告して。`},{at:716,kind:`tool`,tool:`Bash`,note:`Build v5 with stronger taper and render`,input:`cd /work && cp v4.sculta v5.sculta && python3 - <<'EOF'
import re
s=open('v5.sculta').read()
def r(a,b,n=1):
    global s
    assert a in s,a[:80]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# lift: scalar -> per storey list
r('def rs(i,m) =','def rs(i,m)  =')
s=re.sub(r'(?<![A-Za-z_])L(?=\\*pow|\\*\\(1-s\\)|\\+0\\.055)','L[i]',s)
r('+L-0.05)','+L[i]-0.05)')
a=s.index('B  = ['); b=s.index('KP = 1.35')
s=s[:a]+'''# 逓減: 五重の軒幅は初重の 0.66 倍、塔身は 0.52 倍
B  = [3.30, 2.85, 2.45, 2.05, 1.70]     # 柱真の半幅
E  = [7.00, 6.35, 5.75, 5.15, 4.60]     # 軒先の半幅
HC = [3.40, 1.65, 1.55, 1.45, 1.35]     # 柱の高さ
T  = [3.45, 3.05, 2.65, 2.30, 0.62]     # 屋根上端の半幅
HR = [1.90, 1.75, 1.65, 1.50, 2.65]     # 屋根の立ち上がり
L  = [0.65, 0.59, 0.54, 0.49, 0.44]     # 隅の反り上がり
# 部材の大きさは全層で同じ。層が小さくなるぶんは数と間隔で割り付け直す
NB = [3, 3, 3, 3, 2]                    # 柱間の数 (五重だけ二間)
W  = [2*B[i]/NB[i] for i in range(5)]   # 柱間
WX = [[-W[0],W[0]], [-W[1],W[1]], [-W[2],W[2]], [-W[3],W[3]], [-W[4]/2,W[4]/2]]   # 連子窓の中心
CX = [[-W[0]/2,W[0]/2], [-W[1]/2,W[1]/2], [-W[2]/2,W[2]/2], [-W[3]/2,W[3]/2], [0]] # 隅以外の柱
NT = [11, 10, 9, 9, 12]                 # 平瓦の段数
NR = [4, 4, 4, 3, 3]                    # 高欄の束割 (半幅あたり)
NW = [4, 3, 3, 2, 3]                    # 連子の本数 (片側)
'''+s[b:]
# pan
r('for j in range(20) for s in [min(1,(j+1)//2/10+','for j in range(2*NT[i]) for s in [min(1,(j+1)//2/NT[i]+')
# columns
a=s.index('def f_col(i)'); b=s.index('def bar(hl')
s=s[:a]+'def f_col(i) = union([revolve([(0,0.03),(0.20,0.03),(0.205,HC[i]*0.4),(0.20,HC[i]*0.75),(0.165,HC[i]-0.01),(0,HC[i]-0.01)], segs=20) | move(-B[i]+k*W[i],-B[i],0) for k in range(NB[i])])\\n'+s[b:]
r('def f_ken(i) = union([_ken | move(k*B[i]*2/3,-B[i]-0.02,HC[i]+0.09) for k in [-1,0,1]])','def f_ken(i) = union([_ken | move(-B[i]+(k+0.5)*W[i],-B[i]-0.02,HC[i]+0.09) for k in range(NB[i])])')
# windows
a=s.index('def f_win(i)'); b=s.index('# ==== 縁と高欄')
s=s[:a]+'''def f_win(i) = union([box(W[i]-0.40,0.12,0.08,at=[(x,0-B[i]-0.02,z) for x in WX[i] for z in [ZS[i],HC[i]-0.54]]), box(0.08,0.12,HC[i]-0.54-ZS[i],at=[(x+sy*(W[i]/2-0.24),0-B[i]-0.018,(ZS[i]+HC[i]-0.54)/2) for x in WX[i] for sy in [-1,1]])])
def f_winb(i) = box(W[i]-0.50,0.05,HC[i]-0.54-ZS[i],at=[(x,0-B[i]+0.02,(ZS[i]+HC[i]-0.54)/2) for x in WX[i]])
def f_renji(i) = box(0.05,0.05,HC[i]-0.56-ZS[i],rot=(0,0,45),at=[(x+k*(W[i]-0.62)/(2*NW[i]),0-B[i]-0.03,(ZS[i]+HC[i]-0.54)/2) for x in WX[i] for k in range(-NW[i],NW[i]+1)])

'''+s[b:]
r('range(-ceil(B[i]/0.3)-2,ceil(B[i]/0.3)+3)','range(-floor((B[i]+0.80)/0.3),floor((B[i]+0.80)/0.3)+1)',0)
r('((k/4)*(B[i]+0.74)','((k/NR[i])*(B[i]+0.74)',0); r('for k in range(-4,5)','for k in range(-NR[i],NR[i]+1)',0)
# drop doors on 5F, struts on 4F
def drop(nm,i):
    global s
    s,c=re.subn(r'_p = [^\\n]*\\ninst\\(_p[^\\n]*name="%s%d"[^\\n]*\\n'%(nm,i),'',s); assert c==1,(nm,i)
for nm in ['doors','fittings','door_frame']: drop(nm,5)
drop('struts',4)
r('_kat = [(c*sx*B[i]/3+s*B[i], 0-c*B[i]+s*sx*B[i]/3, ZF[i]+HC[i]+0.10) for i in range(5) for (c,s) in [(1,0),(0,1),(-1,0),(0,-1)] for sx in [-1,1]]','_kat = [(c*x+s*B[i], 0-c*B[i]+s*x, ZF[i]+HC[i]+0.10) for i in range(5) for (c,s) in [(1,0),(0,1),(-1,0),(0,-1)] for x in CX[i]]')
r('for k in range(4) for sx in [-1,1]]\\ninst(_kp','for k in range(4) for x in CX[i]]\\ninst(_kp')
r('-3.255,z','-3.355,z')
# base
r('KB = 5.40','KB = 5.70')
r('rect2d(19.4,19.4,r=0.5)','rect2d(20.2,20.2,r=0.5)'); r('rect2d(19.8,19.8,r=0.7)','rect2d(20.6,20.6,r=0.7)'); r('rect2d(19.3,19.3,r=0.45)','rect2d(20.1,20.1,r=0.45)')
a=s.index('_amaochi = '); b=s.index('_path = stone(')
g=s[a:b]
for x,y in [('7.05','7.35'),('6.87','7.17'),('6.53','6.83'),('6.35','6.65'),('6.88','7.18'),('6.52','6.82'),('-6.78+0.17*k','-7.08+0.17*k'),('-6.79+','-7.09+'),('range(79)','range(82)')]:
    assert x in g,x; g=g.replace(x,y)
s=s[:a]+g+s[b:]
r('-9.18+0.84*b','-9.56+0.84*b')
r('box(1.02,1.02,0.03,at=[(-4.68+1.04*a,-4.68+1.04*b,1.49)','box(1.08,1.08,0.03,at=[(-4.95+1.10*a,-4.95+1.10*b,1.49)')
s=s.replace('(-3.1,-8.3,0),(3.1,-8.3,0)','(-3.2,-8.65,0),(3.2,-8.65,0)')
open('v5.sculta','w').write(s)
EOF
grep -nE '(^|[^A-Za-z_])L([^A-Za-z\\[ ]|$)' v5.sculta | grep -v '^.*L  =' | head; grep -n '6\\.7\\|B\\[i\\]/3\\|/3' v5.sculta | cut -c1-140
npx --no-install sculta-3d eval --strict --scene --out v5.glb v5.sculta | egrep 'OK|ERR|OPEN|kc'
sh -c '
node _view.mjs v5.glb a1.png -26,-42,6 0,0,17.4 46 1000 1400 &
node _view.mjs v5.glb a2.png 0,-62,15 0,0,17.4 38 1000 1400 &
node _view.mjs v5.glb a3.png -8.5,-13,16 -1.6,-2.2,20.5 46 1300 1000 &
node _view.mjs v4.glb a4.png 0,-62,15 0,0,17.4 38 1000 1400 & wait'`,output:`62:def f_corner(i) = sweep([(-0.11,-0.02),(0.11,-0.02),(0.095,0.07),(0,0.12),(-0.095,0.07)], [(m*sqrt(2), 0, ZE[i]+0.02+HR[i]*(0.55*s+0.45*s
113:def f_door(i) = box(B[i]/3-0.225, 0.08, HC[i]-0.72, at=[(sx*(B[i]/6-0.105),0-B[i]-0.01,(HC[i]-0.32)/2) for sx in [-1,1]])
114:def f_dframe(i) = union([box(0.09,0.14,HC[i]-0.66,at=[(sx*(B[i]/3-0.20),0-B[i]-0.03,(HC[i]-0.36)/2) for sx in [-1,1]]), box(2*B[i]/3-0.3
117:def f_fit(i) = union([box(B[i]/3-0.30, 0.03, 0.06, at=[(sx*(B[i]/6-0.105),0-B[i]-0.055,z) for sx in [-1,1] for z in [0.32,(HC[i]-0.32)/2
547:_soseki = stone(cyl(0.34,0.08,segs=20,at=[(-B[0]+k*B[0]*2/3,-B[0],1.52) for k in range(3)]))
OK [586.08ms] parts=26 insts=879`},{at:736,kind:`tool`,tool:`Read`,file:`/work/a1.png`,images:[{image:`23.webp`,size:[514,720]}]},{at:736,kind:`tool`,tool:`Read`,file:`/work/a2.png`,images:[{image:`24.webp`,size:[514,720]}]},{at:737,kind:`tool`,tool:`Read`,file:`/work/a3.png`,images:[{image:`25.webp`,size:[720,554]}]},{at:737,kind:`tool`,tool:`Read`,file:`/work/a4.png`,images:[{image:`26.webp`,size:[514,720]}]},{at:774,kind:`tool`,tool:`Bash`,note:`Build v6 with wider, lower proportions and render`,input:`cd /work && cp v5.sculta v6.sculta && python3 - <<'EOF'
import re
s=open('v6.sculta').read()
def r(a,b,n=1):
    global s
    assert a in s,a[:80]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
a=s.index('# 逓減'); b=s.index('KP = 1.35')
s=s[:a]+'''# 逓減: 五重の塔身は初重の 1/2、軒幅は 0.64 倍。軒の出も上へ行くほど浅くする
B  = [3.60, 3.15, 2.70, 2.25, 1.80]     # 柱真の半幅
E  = [7.60, 6.90, 6.20, 5.50, 4.85]     # 軒先の半幅
HC = [3.30, 1.55, 1.45, 1.36, 1.28]     # 柱の高さ
T  = [3.75, 3.30, 2.85, 2.40, 0.62]     # 屋根上端の半幅
HR = [1.95, 1.82, 1.70, 1.57, 2.70]     # 屋根の立ち上がり
L  = [0.69, 0.63, 0.56, 0.50, 0.44]     # 隅の反り上がり
# 部材の大きさは全層で同じ。層が小さくなるぶんは数と間隔で割り付け直す
NP = [25, 23, 20, 18, 16]               # 垂木と丸瓦の数 (半幅あたり)
P  = [(E[i]-0.10)/NP[i] for i in range(5)]   # その間隔 (どの層もほぼ 0.30)
NB = [3, 3, 3, 3, 2]                    # 柱間の数 (五重だけ二間)
W  = [2*B[i]/NB[i] for i in range(5)]   # 柱間
WX = [[-W[0],W[0]], [-W[1],W[1]], [-W[2],W[2]], [-W[3],W[3]], [-W[4]/2,W[4]/2]]   # 連子窓の中心
CX = [[-W[0]/2,W[0]/2], [-W[1]/2,W[1]/2], [-W[2]/2,W[2]/2], [-W[3]/2,W[3]/2], [0]] # 隅以外の柱
NT = [11, 11, 10, 9, 12]                # 平瓦の段数
NR = [4, 5, 4, 4, 3]                    # 高欄の束割 (半幅あたり)
NW = [4, 4, 3, 2, 3]                    # 連子の本数 (片側)
SS = 0.92                               # 相輪の縮尺
'''+s[b:]
r('P  = 0.30                                                  # 垂木と瓦の割付\\n','')
r('floor((E[i]+0.03)/P)','NP[i]',0)
r('P/2+P*k','P[i]/2+P[i]*k',0); r(')/P)',')/P[i])',0); r('at=(P/2,0-E','at=(P[i]/2,0-E')
# struts back on 4F
m=re.search(r'_p = vermb\\(f_ken\\(2\\)\\)\\ninst[^\\n]*\\n',s).group(0)
r(m,m+m.replace('f_ken(2)','f_ken(3)').replace('ZF[2]','ZF[3]').replace('struts3','struts4').replace('storey3','storey4'))
r('sx*(0.17+0.21*a),-3.355,z','sx*(0.17+0.23*a),-3.655,z')
# sorin
r('def sg(p) = p | move(0,0,ZA)','def sg(p) = p | scale(SS,SS,SS) | move(0,0,ZA)')
r('ZA+2.15+0.55*k','ZA+SS*(2.15+0.55*k)'); r('(1-0.045*k,1-0.045*k,1) for k','(SS*(1-0.045*k),SS*(1-0.045*k),SS) for k')
r('at=[(0,0,ZA+7.0) for k in range(4)], rot=R4,','at=[(0,0,ZA+SS*7.0) for k in range(4)], rot=R4, scale=[(SS,SS,SS) for k in range(4)],')
# base
r('KB = 5.70','KB = 6.10')
for x,y in [('20.2,20.2','21.4,21.4'),('20.6,20.6','21.8,21.8'),('20.1,20.1','21.3,21.3')]: r(x,y)
a=s.index('_amaochi = '); b=s.index('_path = stone(')
g=s[a:b]
for x,y in [('7.77','X'),('7.17','7.77'),('7.35','7.95'),('6.83','7.43'),('6.65','7.25'),('7.18','7.78'),('6.82','7.42'),('-7.08+0.17*k','-7.68+0.17*k'),('-7.09+','-7.69+'),('range(82)','range(89)')]:
    if y!='X': assert x in g,x; g=g.replace(x,y)
s=s[:a]+g+s[b:]
r('-9.56+0.84*b','-10.16+0.84*b')
r('box(1.08,1.08,0.03,at=[(-4.95+1.10*a,-4.95+1.10*b,1.49)','box(1.16,1.16,0.03,at=[(-5.31+1.18*a,-5.31+1.18*b,1.49)')
s=s.replace('(-3.2,-8.65,0),(3.2,-8.65,0)','(-3.3,-9.25,0),(3.3,-9.25,0)')
open('v6.sculta','w').write(s)
EOF
for i in 1 2 3; do npx --no-install sculta-3d eval --strict --scene --out v6.glb v6.sculta | egrep 'OK|ERR|OPEN'; done
sh -c '
node _view.mjs v6.glb a1.png -26,-42,6 0,0,16.6 46 1000 1400 &
node _view.mjs v6.glb a2.png 0,-62,15 0,0,16.6 38 1000 1400 &
node _view.mjs v6.glb a3.png -8.5,-12,17.5 -1.2,-2,22.3 46 1300 1000 &
node _view.mjs v6.glb a4.png -9.5,-14,2.6 -2.6,-4,5.8 50 1300 1000 &
node _view.mjs v6.glb a5.png -13,-21,9 0,-4,2.2 48 1300 850 & wait'`,output:`OK [544.97ms] parts=26 insts=883
OK [646.26ms] parts=26 insts=883
OK [506.82ms] parts=26 insts=883`},{at:797,kind:`tool`,tool:`Read`,file:`/work/a1.png`,images:[{image:`27.webp`,size:[514,720]}]},{at:797,kind:`tool`,tool:`Read`,file:`/work/a2.png`,images:[{image:`28.webp`,size:[514,720]}]},{at:798,kind:`tool`,tool:`Read`,file:`/work/a3.png`,images:[{image:`29.webp`,size:[720,554]}]},{at:798,kind:`tool`,tool:`Read`,file:`/work/a4.png`,images:[{image:`30.webp`,size:[720,554]}]},{at:799,kind:`tool`,tool:`Read`,file:`/work/a5.png`,images:[{image:`31.webp`,size:[720,471]}]},{at:802,kind:`say`,text:`全景は狙いどおりです。五重の軒下、屋根の頂部、相輪、裏側を確かめます。`},{at:807,kind:`tool`,tool:`Bash`,note:`Render top-storey close-ups and verify the strict build`,input:`cd /work && cat > /dev/null <<'EOF'
EOF
sh -c '
node _view.mjs v6.glb b1.png -6.5,-9.5,19.8 -0.8,-1.4,23.6 48 1300 1000 &
node _view.mjs v6.glb b2.png -5,-9,29.5 0,0,28.6 62 1000 1300 &
node _view.mjs v6.glb b3.png 24,46,14 0,0,16.6 44 1000 1400 &
node _view.mjs v6.glb b4.png -9.5,-9.5,3.0 -4.2,-4.2,5.6 50 1300 1000 & wait'
npx --no-install sculta-3d eval --strict --scene --out v6.glb v6.sculta; echo "exit $?"
python3 - <<'EOF'
import json,struct
for f in ('v4.glb','v6.glb'):
    d=open(f,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; g=json.loads(d[20:20+n])
    print(f,len(d),len(g['nodes']),len(g['meshes']),[ (k['name'],k.get('scale')) for k in g['nodes'] if k.get('scale') and k['scale']!=[1,1,1]][:6])
B=[3.6,3.15,2.7,2.25,1.8];E=[7.6,6.9,6.2,5.5,4.85]
print(B[4]/B[0],E[4]/E[0],[(e-.1)/n for e,n in zip(E,[25,23,20,18,16])],[2*b/n for b,n in zip(B,[3,3,3,3,2])])
EOF
ls`,output:`OK [850.59ms] parts=26 insts=883
- amaochi: V=32 F=64 WT=ok NM=0 B=0 g=2 vol=2.189 bbox=[-7.95,-7.95,-0.05]..[7.95,7.95,0.05] size=[15.90,15.90,0.10]
  tags: bottom(16) hole(16) side(16) top(16)
- core1: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=261.076 bbox=[-3.56,-3.56,1.50]..[3.56,3.56,6.65] size=[7.12,7.12,5.15]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- core2: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=131.541 bbox=[-3.11,-3.11,8.54]..[3.11,3.11,11.94] size=[6.22,6.22,3.40]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- core3: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=93.398 bbox=[-2.66,-2.66,13.78]..[2.66,2.66,17.08] size=[5.32,5.32,3.30]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- core4: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=62.712 bbox=[-2.21,-2.21,18.87]..[2.21,2.21,22.08] size=[4.42,4.42,3.21]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- core5: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=38.782 bbox=[-1.76,-1.76,23.81]..[1.76,1.76,26.94] size=[3.52,3.52,3.13]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- deck2: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=5.818 bbox=[-4.02,-4.02,8.45]..[4.02,4.02,8.54] size=[8.04,8.04,0.09]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- deck3: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=4.588 bbox=[-3.57,-3.57,13.69]..[3.57,3.57,13.78] size=[7.14,7.14,0.09]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- deck4: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=3.504 bbox=[-3.12,-3.12,18.78]..[3.12,3.12,18.87] size=[6.24,6.24,0.09]
  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)
- deck5: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=2.566 bbox=[-2.67,-2.67,23.72]..[2.67,2.67,23.81] size=[5.34,
... (8,482 文字を省略) ...
286079407])]
v6.glb 5476312 942 187 [('core2', [0.8735954761505127, 0.6601941585540771, 0.8735954761505127]), ('core3', [0.7471910119056702, 0.6407766938209534, 0.7471910119056702]), ('core4', [0.6207864880561829, 0.6233009696006775, 0.6207864880561829]), ('core5', [0.49438202381134033, 0.6077669858932495, 0.49438202381134033]), ('deck3', [0.888059675693512, 1.0, 0.888059675693512]), ('deck4', [0.7761194109916687, 1.0, 0.7761194109916687])]
0.5 0.638157894736842 [0.3, 0.2956521739130435, 0.30500000000000005, 0.30000000000000004, 0.296875] [2.4, 2.1, 1.8, 1.5, 1.8]
_view.mjs
a1.png
a2.png
a3.png
a4.png
a5.png
b1.png
b2.png
b3.png
b4.png
node_modules
package.json
v1_iso.png
v1.sculta
v2_iso.png
v2.sculta
v3_iso.png
v3.sculta
v4_back.png
v4_brackets.png
v4_iso.png
v4_view.png
v4.glb
v4.sculta
v5.glb
v5.sculta
v6.glb
v6.sculta`},{at:822,kind:`tool`,tool:`Read`,file:`/work/b1.png`,images:[{image:`32.webp`,size:[720,554]}]},{at:823,kind:`tool`,tool:`Read`,file:`/work/b2.png`,images:[{image:`33.webp`,size:[554,720]}]},{at:823,kind:`tool`,tool:`Read`,file:`/work/b3.png`,images:[{image:`34.webp`,size:[514,720]}]},{at:823,kind:`tool`,tool:`Read`,file:`/work/b4.png`,images:[{image:`35.webp`,size:[720,554]}]},{at:829,kind:`tool`,tool:`Bash`,note:`Name the final images, remove temporary renders, compare with v4`,input:`cd /work && mv a1.png v6_view.png && mv a4.png v6_brackets.png && mv b1.png v6_brackets_top.png && mv a2.png v6_front.png && rm a3.png a5.png b2.png b3.png b4.png
npx --no-install sculta-3d eval --strict v4.sculta | grep -A0 'hoju'; ls -lT v4.sculta v6.sculta; wc -l v6.sculta; ls *.png`,output:`- hoju: V=390 F=636 WT=ok NM=0 B=0 g=0 vol=0.116 bbox=[-0.26,-0.26,38.70]..[0.26,0.26,39.96] size=[0.51,0.51,1.26]
ls: invalid tab size: ‘v4.sculta’
562 v6.sculta
v1_iso.png
v2_iso.png
v3_iso.png
v4_back.png
v4_brackets.png
v4_iso.png
v4_view.png
v6_brackets_top.png
v6_brackets.png
v6_front.png
v6_view.png`},{at:840,kind:`say`,text:`最終版は \`/work/v6.sculta\` です。\`eval --strict\` に通り、ビルドは 4 回測って 507〜851 ms でした。v4 は変更していません。v5 は、まだ細長く見えたので作り直した途中の版です。

## 変えた所
**プロポーション**

| | v4 | v6 |
|---|---|---|
| 初重の軒幅 | 13.4 m | 15.2 m |
| 五重の軒幅 | 10.6 m (初重の 0.79 倍) | 9.7 m (0.64 倍) |
| 塔身の幅 (五重 ÷ 初重) | 0.69 | 0.50 |
| 全高 (地面から相輪の先まで) | 40.0 m | 38.9 m |

- 初重と基壇を広げ、上の層ほど塔身を細く、軒の出を浅く、柱を低くしました。
- 屋根の高さと隅の反りは、層ごとに決め直しました。
- 相輪は、細くなった五重に合わせて全体を 0.92 倍にしました。
- 雨落溝、石畳、灯籠の位置も、広げた基壇に合わせました。

**部材の並べ直し** (部材の断面や形は縮めていません)
- **垂木と丸瓦**: 間隔を約 0.30 m に保ち、半幅あたりの割付を下から 25、23、20、18、16 と減らしました。
- **組物**: 大きさは全層で同じです。柱間を狭めて並べ、五重だけは詰まるので三間から二間にしました。
- **高欄**: 束の数を層の幅に合わせました。二重が最も多く、五重が最も少なくなっています。
- **その他**: 縁の下の根太、連子窓の格子、平瓦の段数も層ごとに割り付け直しました。

## 確認した画像
全景 (斜め、正面、裏側)、初重の軒下、四重と五重の軒下、五重の屋根の頂部、基壇まわりを見ました。部材の抜けや、目立つ突き抜けはありませんでした。残した画像は同じフォルダの次の 4 枚です。
- \`v6_view.png\`: 全景
- \`v6_front.png\`: 正面 (相輪の先端が少し切れています)
- \`v6_brackets.png\`: 初重の軒下
- \`v6_brackets_top.png\`: 四重と五重の軒下

## 気になる点
- 五重は二間で中央に柱が立つため、扉がなく連子窓だけです。
- 四重は柱間が 1.5 m と最も狭く、組物どうしがかなり近づいています。
- 画像は自作の簡易レンダラーで描いたものです。ブラウザでの見え方と速度は確かめていません。
- \`--critique\` は v6 では実行していません。`}]};export{e as default};