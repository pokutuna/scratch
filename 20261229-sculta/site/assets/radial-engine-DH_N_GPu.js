var e={model:`claude-opus-5-6`,seconds:872,tools:55,outputTokens:65900,steps:[{at:0,kind:`ask`,text:"星型 9 気筒エンジンのカットモデルを 3D で作って。前側を切り欠いて、中のピストン、コンロッド、クランクが見えるように。ピストンの位置はクランクの角度から計算して、実物と同じ動きの一瞬になるように。\nギャラリーに飾るサンプルなので、見た人が「すごい」と思う出来を目指して。\n\n作業環境:\n- 作業フォルダは /work 。このフォルダの外のファイルは読み書きしない\n- 3D モデリングの CLI `sculta-3d` が入っている。作業フォルダで `npx --no-install sculta-3d` で動く。使い方は `sculta-3d --help`、`sculta-3d spec`、node_modules/sculta-3d/AGENTS.md にある\n- スクリプトは v1.sculta、v2.sculta のように、作り直すたびに新しい番号で保存する。前の版は上書きしない\n- 画像に描画して自分の目で確かめ、納得できるまで直す\n- 最終版は `eval --strict` に通り、ビルドが 3 秒以内に終わること (ブラウザでも動かすため)\n- 終わったら、最終版のファイル名と、工夫した所、残っている気になる点を短く報告して"},{at:2,kind:`tool`,tool:`Bash`,input:`cd /work && ls -la && npx --no-install sculta-3d --help && wc node_modules/sculta-3d/AGENTS.md && cat node_modules/sculta-3d/AGENTS.md`,output:'total 4\ndrwxr-xr-x 4 user wheel 128 12月 29 13:35 .\ndrwxr-xr-x 9 user wheel 288 12月 29 13:35 ..\ndrwxr-xr-x 4 user wheel 128 12月 29 13:35 node_modules\n-rw-r--r-- 1 user wheel  33 12月 29 13:35 package.json\nsculta 0.6.0 (WASM) — pure-Rust headless 3D polyhedral modeling engine for AI agents\n\nUSAGE:\n  sculta eval [--dialect|-d pipe|compact] [--unit|-u UNIT] [--strict|--no-strict] [--json] [--critique] [--profile general|mechanical|print|visual] [--raw-box] [--scene] [--pivot origin|center|base] [--smooth DEG] [--out|-o FILE] [--render PNG] [--draw SVG] [--size PX] [--view quad|front|back|right|left|top|iso] [file|-]\n  sculta lint [--dialect|-d pipe|compact] [--unit|-u UNIT] [--strict|--no-strict] [--json] [--critique] [--profile general|mechanical|print|visual] [--raw-box] [--scene] [--pivot origin|center|base] [--smooth DEG] [--out|-o FILE] [--render PNG] [--draw SVG] [--size PX] [--view quad|front|back|right|left|top|iso] [file|-]\n  sculta render [--dialect|-d pipe|compact] [--unit|-u UNIT] [--strict|--no-strict] [--json] [--critique] [--profile general|mechanical|print|visual] [--raw-box] [--scene] [--pivot origin|center|base] [--smooth DEG] (--out|-o|--render PNG) [--draw SVG] [--size PX] [--view quad|front|back|right|left|top|iso] [file|-]\n  sculta draw [--dialect|-d pipe|compact] [--unit|-u UNIT] [--strict|--no-strict] [--json] [--critique] [--profile general|mechanical|print|visual] [--raw-box] [--scene] [--pivot origin|center|base] [--smooth DEG] (--out|-o|--draw SVG) [--render PNG] [--size PX] [--view quad|front|back|right|left|top|iso] [file|-]\n  sculta inspect [--unit|-u UNIT] [--yup|--no-yup] [--json] <file>\n  sculta spec [--dialec\n... (11,019 文字を省略) ...\nGB in `.glb`).\n- **Exporting for downstream tools:** Use `.glb` for web/Blender/Three.js (glTF 2.0 Y-up, sRGB→linear PBR materials + `alphaMode: "BLEND"` + `KHR_materials_transmission`/`emissive_strength` + LSCM UVs via `unwrap()`; pass `--scene` / `scene: true` for multi-part scenes), analytic B-Rep `.step` (watertight ISO 10303-21 AP214 solid lifting planes, cylinders, cones, spheres, and tori with exact intersection curves; supports multi-solid `--scene`), `.3mf`/`.stl` for 3D printing (model in mm? start the script with `units("mm")` so `.3mf`/`.step` declare millimetres; `.3mf` supports multi-object `--scene`; `.stl`/`.obj` have no unit field and keep model units; `.obj` supports multi-object `o <name>` `--scene`), `.svg` for dimensioned blueprints (supports `--scene` / `scene: true`), and `.blend` via Blender bridge.'},{at:3,kind:`tool`,tool:`Bash`,input:`cd /work && npx --no-install sculta-3d spec`,output:`Sculta-Pipe (Z-up, watertight, default m; scalars persist; # comment, // floor-div):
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
Topics: patterns(multi-part hero props,visual refinement) deform(solidify,deform,map_surface,smooth_add/cut) curves(bezier,nurbs,sweep,rect2d/fillet2d/cut2d) uv(unwrap,tangents,decimate,vcolor) remesh(remesh,repair,bisect,load) scene(group,inst,assert,swing_clear) stdlib(cbore,heatset,snap,gusset,hinge,d_shaft,oring) limits`},{at:8,kind:`tool`,tool:`Bash`,input:`cd /work && for t in patterns deform curves scene limits stdlib; do echo "=== $t"; npx --no-install sculta-3d spec --topic $t; done; ls -R node_modules/sculta-3d | head -60`,output:`=== patterns
Sculta-Pipe // Modeling Patterns for Complex Multi-Part & Organic/Mechanical Props:
1. Silhouette-first contoured bodies: build side/plan profiles with \`fillet2d([(x,z,r),...], segs=6)\` + \`extrude2d(..., -w/2, w/2, plane="xz")\` (and \`plane="yz"\` for end profiles, or \`intersect()\` two orthogonal profiles for sculpted grips/cases/ergonomic shells) instead of stacking raw boxes.
2. Conformal curved-surface detailing: wrap/project flat detail meshes (knurling, checkering, ribs, bezels, \`text3d\`, vents) onto curved bodies with \`detail | map_surface(target, mode="project"|"wrap"|"radial", offset=-0.2)\` (negative \`offset\` embeds cleanly for \`add\`/\`cut\`).
3. Functional decomposition & material separation: split real-world assemblies into named sub-parts (body, moving/trim hardware, translucent glass/lenses, fasteners) with distinct \`mat(name, color=, metallic=, roughness=)\` finishes and \`group("sub/part")\` hierarchy; use \`inst(proto, at=[...], rot=[...])\` for repeated screws/pins/ticks.
4. Clean parametric reuse: define reusable \`def\` macros, use inline \`a if cond else b\` and nested/filtered comprehensions \`[e for i in range(nx) for j in range(ny) if cond]\` for checker grids, serrations, and radial patterns; keep helpers prefixed with \`_\`.
5. 2–3 pass visual refinement (targeted patches): render \`--strict --critique --profile visual --scene --view quad --size 1024\`, inspect the PNG visually, and patch only the lines that need better proportions, bevels, contacts, or secondary/tertiary detail (do not rewrite the whole file). If \`--critique\` prints no \`lint[...]\` lines, lint is already clean (\`0\` findings) — skip any separate \`sculta l
... (8,480 文字を省略) ...
md
skills
wasm

node_modules/sculta-3d/bin:
blend-bridge.mjs
sculta-mcp.mjs
sculta.mjs

node_modules/sculta-3d/docs:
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
wasm.d.ts`},{at:132,kind:`tool`,tool:`Bash`,input:`cd /work && cat node_modules/sculta-3d/docs/reference/language-and-formats.md; sed -n 1,200p node_modules/sculta-3d/docs/how-to/transparent-glb-materials.md`,output:'# Language, units, and formats reference\n\nAuthoritative specification for Sculta\'s two modeling dialects, semantic selectors, progressive topic extensions, unit system, and import/export formats (`v0.6.0`). For the exact live compiled prompt text, run `sculta spec` or `npx sculta-3d spec`.\n\n## Coordinate system and evaluation rules\n\n- **Axes**: Right-handed Z-up internally. `glTF` (`.glb`) export automatically converts to Y-up (`[x, z, -y]`).\n- **Default unit**: `1.0` equals one meter (`Unit::Meter`) unless overridden by `units("...")`, `--unit`, JS `{ unit }`, or HTTP `unit`.\n- **Export target**: The last assigned or modified part exports by default unless a specific `part` or multi-part `scene` export/render (`scene: true` / `--scene` for `.glb`, `.blend`, `.obj`, `.3mf`, `.stl`, `.step`, `.png`, or `.svg`) is requested.\n- **Variables & scope**: Scalar variables persist across stateful `eval` calls (such as MCP sessions) and roll back with `tx`. Mesh variables prefixed with `_` (for example `_tmp = ...`) stay local to the script and do not pollute `scene.parts` or `scene: true` exports. Use `del("name")` to delete a named part from `scene.parts`.\n- **Comments** start with `#` and run to the end of the line in both dialects. Put one on its own line or after a statement such as `base = box(4, 2, 0.4)  # plate`. Sculta-Pipe keeps a quoted `#` as text, uses `//` for floor division and rejects `/* */` comments.\n- **Undo and rollback** apply to the session. A successful edit creates one undo step for the entire `eval_script` call. Read-only queries and checkpoints leave the undo stack unchanged. If a statement fails or violates strict invariants, Sculta restores the previous geometry, scalar variables, units and history. To return to a point within a script, use `checkpoint("x")` before editing and `rollback("x")` to restore it. In Compact, use `ckpt x` and `rb x`.\n...\n(全体で 34.5KB。モデルに渡ったのは先頭だけ)'},{at:135,kind:`tool`,tool:`Bash`,input:`cd /work && mkdir -p t && cat > t/a.sculta <<'EOF'
units("mm")
def sq(x) = x*x
xs = [sq(i) for i in range(4)]
q = xs[2]
_p = revolve([(10,0),(14,0),(14,30),(10,30)], segs=48) | mat("steel",color=(0.5,0.5,0.55),metallic=0.8,roughness=0.3)
_k = box(60,30,80,at=(0,-15,15)) | mat("red",color=(0.8,0.05,0.05),roughness=0.5)
_c = _p | cut(_k)
a = inst(_c, at=[(50*sin(40*i*pi/180),0,50*cos(40*i*pi/180)) for i in range(9)], rot=[(0,40*i,0) for i in range(9)])
s = sphere(5,at=(q,0,0))
EOF
npx --no-install sculta-3d eval --strict --scene --view quad --size 700 --render t/a.png t/a.sculta; echo $?`,output:`OK [27.43ms] parts=1 insts=9 unit=mm
- s: V=482 F=512 WT=ok NM=0 B=0 g=0 vol=515.243 bbox=[-1.00,-5.00,-5.00]..[9.00,5.00,5.00] size=[10.00,10.00,10.00]
  tags: surface(512)
instances: 9 (1 proto: c x9)
diff: +s (vol=515.243)
WARN: line 5: The open revolve profile never reaches r=0, so both ends were joined to the axis. For a hollow ring, end the profile on its first point (10, 0).
0`},{at:139,kind:`tool`,tool:`Bash`,input:`cd /work && sed -n 14,400p node_modules/sculta-3d/docs/reference/language-and-formats.md | cut -c1-1500 | head -c 30000`,output:"## Dialects\n\n| Dialect | CLI `--dialect` values | Structure | Formal grammar |\n| --- | --- | --- | --- |\n| `Sculta-Pipe` (default) | `pipe`, `sculta-pipe`, `a`, `default` | Expression pipeline: `name = prim \\| op \\| op` with multi-line `\\|`, macros (`def name(p1, p2=default) = expr`), list comprehensions (`[expr for i in range(n)]`, 1/2/3-arg `range`, `[expr for x in xs]`, `[expr for (x,z) in pairs]`), list concatenation (`[..] + [..]`), arithmetic (`+ - * / // % sqrt sin cos tan asin acos atan atan2 abs deg rad floor ceil round min max clamp pow rand len sum pi`, see [Expression maths](#expression-maths)), keyword arguments, and coordinate lists `at=[(x,y,z), ...]`. | `grammar/sculta_pipe.gbnf` (`spec --gbnf`) |\n| `Sculta-DSL` (compact) | `compact`, `dsl`, `sculta-dsl`, `b` | Line-oriented imperative statements (`new`, `add`, `sub`, `int`, `bev`, `shl`, `ext`, `ins`, `subdiv`, `mov`, `rot`, `scl`, `z0`, `mir`, `del`, `ckpt`, `rb`, `undo`, `units`). | Built-in EBNF (`spec --dialect compact`) |\n\n## Expression maths\n\nEvery expression in `Sculta-Pipe` can use these, inside `at=[...]` comprehensions as well as in scalar assignments.\n\n| Name | Meaning | Error |\n| --- | --- | --- |\n| `a // b` | Floor division has the same precedence as `*`, `/` and `%`. For example, `-7 // 2` gives `-4`. Start comments with `#`. | Zero divisor or non-finite result |\n| `a % b` | Floored remainder, as in Python: the result has the sign of `b`, so `-1 % 3` is `2`. Binds like `*` and `/`. | `b` is `0` |\n| `floor(x)`, `ceil(x)` | Largest whole number not above `x`, smallest not below it. | - |\n| `round(x)` | Nearest whole number; halves go away from zero (`round(2.5\n... (26,818 文字を省略) ...\ning, strict-by-default manifold booleans, CAD/slicer exports, engineering blueprints, and lightweight studio previews:\n\n- **Use Sculta** to construct parametric geometry, run CSG booleans/bevels/shells, verify watertightness and clearances, and export `.glb`, `.step`, `.3mf`, `.stl`, `.obj`, `.svg`, `.png`, or hand-off `.blend` files.\n- **Hand off to Blender or companion tools** for opening/editing existing `.blend` scenes, rigging and skinning, keyframe animation, organic sculpting, image texture painting / map baking, and final path-traced rendering. See [`ROADMAP.md`](../../ROADMAP.md) for the companion-app boundary and the [Goal Planner guide](../../examples/goal-planner/README.md) for multi-engine pipelines (`Hullyeah` for mesh conditioning/colliders, `BoneDry` for rigging/animation, `Jolteon` for lighting/rendering)."},{at:139,kind:`tool`,tool:`Read`,file:`/work/t/a.png`,images:[{image:`01.webp`,size:[700,700]}]},{at:249,kind:`tool`,tool:`Bash`,input:`cd /work && cat > v1.sculta <<'EOF'
# Nine-cylinder radial engine, cutaway. Crank axis = Y, front = -Y, cylinder 1 = +Z, numbered clockwise.
units("mm")

# ---------- kinematics (master rod + 8 articulated link rods) ----------
theta = 50            # crank angle, degrees after cylinder 1 firing TDC
R = 87                # crank throw  (stroke 174)
L = 340               # master rod length
rk = 78               # knuckle pin circle radius on the master rod
l = L - rk            # link rod length
def d2r(a) = a*pi/180
def r2d(a) = a*180/pi
def sq(v) = v*v
Cx = R*sin(d2r(theta))                       # crankpin
Cz = R*cos(d2r(theta))
s0 = Cz + sqrt(L*L - Cx*Cx)                  # piston pin of the master cylinder
phi = r2d(atan2(0 - Cx, s0 - Cz))            # master rod tilt
A = [40*i for i in range(9)]
KX = [Cx + rk*sin(d2r(phi + a)) for a in A]  # knuckle pins
KZ = [Cz + rk*cos(d2r(phi + a)) for a in A]
AL = [KX[i]*sin(d2r(A[i])) + KZ[i]*cos(d2r(A[i])) for i in range(9)]   # along the cylinder axis
AC = [KX[i]*cos(d2r(A[i])) - KZ[i]*sin(d2r(A[i])) for i in range(9)]   # across it
S = [AL[i] + sqrt(l*l - AC[i]*AC[i]) for i in range(9)]                # piston pin distance from the crank axis
PX = [S[i]*sin(d2r(A[i])) for i in range(9)]
PZ = [S[i]*cos(d2r(A[i])) for i in range(9)]
RA = [r2d(atan2(PX[i] - KX[i], PZ[i] - KZ[i])) for i in range(9)]      # link rod tilt
assert abs(S[0] - s0) < 0.000001, "master rod closes"
assert max(S[1],S[2],S[3],S[4],S[5],S[6],S[7],S[8]) < 430, "piston stays under the head"

# four-stroke phase, firing order 1-3-5-7-9-2-4-6-8
PH = [(theta - 40*i - 360*(i % 2) + 1440) % 720 for i in range(9)]
def lobe(p, a, b, h) = h*sq(sin(pi*(p - a)/(b - a))) if (p > a and p < b) else 0
EX = [lobe(p, 125, 385, 13) for p in PH]
IN = [lobe(p, 335, 595, 14) for p in PH]

# ---------- finishes ----------
def steel(m) = m | mat("polished_steel", color=(0.80,0.82,0.85), metallic=0.9, roughness=0.22)
def crankst(m) = m | mat("crank_steel", color=(0.50,0.53,0.58), metallic=0.85, roughness=0.32)
def alu(m) = m | mat("aluminium", color=(0.86,0.87,0.88), metallic=0.6, roughness=0.38)
def headm(m) = m | mat("head_alloy", color=(0.66,0.68,0.70), metallic=0.55, roughness=0.45)
def black(m) = m | mat("barrel_black", color=(0.13,0.14,0.16), metallic=0.5, roughness=0.42)
def case(m) = m | mat("crankcase", color=(0.30,0.38,0.45), metallic=0.25, roughness=0.5)
def bronze(m) = m | mat("bronze", color=(0.80,0.55,0.25), metallic=0.85, roughness=0.3)
def exh(m) = m | mat("exhaust", color=(0.50,0.34,0.25), metallic=0.75, roughness=0.42)
def red(m) = m | mat("section_red", color=(0.80,0.09,0.06), roughness=0.55)

_half = red(box(400,300,900, at=(0,-150,450)))
_halfb = bronze(box(400,300,900, at=(0,-150,450)))
_sector = red(extrude2d([(0,0)] + [(1200*sin(d2r(220+20*k)), 1200*cos(d2r(220+20*k))) for k in range(15)], -700, 0, plane="xz"))
CUT = [0,1,2,3,6,7,8]
FULL = [4,5]

# ---------- cylinders ----------
_fz0 = 292
_barrel = black(revolve([(77.5,238),(84,238),(84,266),(95,266),(95,277),(84,277)]
  + [((84 if (j == 0 or j == 3) else min(108, 0.364*(_fz0+8*k) - 1.5)), _fz0 + 8*k + (0 if j < 2 else 2.6)) for k in range(18) for j in range(4)]
  + [(84,486),(77.5,486),(77.5,238)], segs=64))
def bodyr(z) = 97 if z < 466 else sqrt(max(98*98 - sq(z-455), 0))
def finr(z) = 112 if z < 505 else sqrt(12544 - 2.2*sq(z-505))
_headrev = revolve([(84*sin(d2r(t*6.73)), 455 + 84*cos(d2r(t*6.73))) for t in range(11)]
  + [(84.2,487),(84.2,442)]
  + [((bodyr(444+8*k+(0 if j < 2 else 2.8)) if (j == 0 or j == 3) else finr(444+8*k)), 444 + 8*k + (0 if j < 2 else 2.8)) for k in range(14) for j in range(4)]
  + [(0,553)], segs=64)
B = 32
sb = sin(d2r(B))
cb = cos(d2r(B))
def port(s, r, d) = tube(bezier([(s*d*sb,0,455+d*cb),(s*138*sb,0,455+138*cb),(s*146*sb,45,455+146*cb),(s*120*sb,116 + (100-d)*0.5,455+120*cb)], segs=12), r=r)
def tilt(m, s) = m | rot(0, s*B, 0) | move(0,0,455)
def rbox(w, h, y0, y1, r) = extrude2d(rect2d(w, h, at=(0,196), r=r, segs=4), y0, y1, plane="xz")
_seat = revolve([(0,60),(31.8,60),(31.8,82),(25,89),(25,104),(0,104)], segs=32)
_head = headm(_headrev | add([port(-1,33,90), port(1,33,90)])
  | add([tilt(rbox(60,74,-92,40,13), -1), tilt(rbox(60,74,-92,40,13), 1)])
  | cut([port(-1,24.5,98), port(1,24.5,98)])
  | cut([tilt(_seat,-1), tilt(_seat,1)])
  | cut([tilt(rbox(49,62,-86,34,9), -1), tilt(rbox(49,62,-86,34,9), 1)]))
_barrel_c = _barrel | cut(_half)
_head_c = _head | cut(_half)
barrel_cut = inst(_barrel_c, at=[(0,0,0) for i in CUT], rot=[(0,40*i,0) for i in CUT], group="cylinders")
barrel_full = inst(_barrel, at=[(0,0,0) for i in FULL], rot=[(0,40*i,0) for i in FULL], group="cylinders")
head_cut = inst(_head_c, at=[(0,0,0) for i in CUT], rot=[(0,40*i,0) for i in CUT], group="cylinders")
head_full = inst(_head, at=[(0,0,0) for i in FULL], rot=[(0,40*i,0) for i in FULL], group="cylinders")

# ---------- valve gear ----------
_valve = steel(revolve([(0,0),(31,0),(31,2.5),(25,8),(12,18),(6.5,30),(5,45),(5,131),(0,131)], segs=32))
def vx(i, s, lift) = (78.5 - lift)*sin(d2r(40*i + s*B)) + 455*sin(d2r(40*i))
def vz(i, s, lift) = (78.5 - lift)*cos(d2r(40*i + s*B)) + 455*cos(d2r(40*i))
valve_in = inst(_valve, at=[(vx(i,-1,IN[i]),0,vz(i,-1,IN[i])) for i in range(9)], rot=[(0,40*i-B,0) for i in range(9)], group="valves")
valve_ex = inst(_valve, at=[(vx(i,1,EX[i]),0,vz(i,1,EX[i])) for i in range(9)], rot=[(0,40*i+B,0) for i in range(9)], group="valves")

# ---------- pistons ----------
_pist = alu(revolve([(68,-48),(77,-48),(77,20),(73,20),(73,24.5),(77,24.5),(77,29),(73,29),(73,32.2),(77,32.2),(77,36),(73,36),(73,39.2),(77,39.2),(77,50),(74,53),(40,55),(0,55.5),(0,43),(40,42),(60,36),(68,22),(68,-48)], segs=64)
  | add([cyl(28,48,axis=y,at=(0,42,0)), cyl(28,48,axis=y,at=(0,-42,0))])
  | cut(cyl(17,200,axis=y)))
_pist_c = _pist | cut(red(box(200,100,200,at=(0,-50,0))))
SEC = [0,3,6]
WHO = [1,2,4,5,7,8]
piston_sec = inst(_pist_c, at=[(PX[i],0,PZ[i]) for i in SEC], rot=[(0,40*i,0) for i in SEC], group="pistons")
piston = inst(_pist, at=[(PX[i],0,PZ[i]) for i in WHO], rot=[(0,40*i,0) for i in WHO], group="pistons")
_pin = steel(cyl(16.9,132,axis=y) | cut(cyl(9,200,axis=y)))
_pin_c = _pin | cut(red(box(80,100,80,at=(0,-67,0))))
pin_sec = inst(_pin_c, at=[(PX[i],0,PZ[i]) for i in SEC], rot=[(0,40*i,0) for i in SEC], group="pistons")
pin = inst(_pin, at=[(PX[i],0,PZ[i]) for i in WHO], rot=[(0,40*i,0) for i in WHO], group="pistons")

# ---------- rods ----------
_link = steel(extrude2d([(-19,0),(19,0),(13,42),(11,l-40),(18,l),(-18,l),(-11,l-40),(-13,42)], -13, 13, plane="xz")
  | add(cyl(21,26,axis=y)) | add(cyl(26,30,axis=y,at=(0,0,l)))
  | cut([extrude2d([(-7.5,46),(7.5,46),(6,l-44),(-6,l-44)], 6, 20, plane="xz"), extrude2d([(-7.5,46),(7.5,46),(6,l-44),(-6,l-44)], -20, -6, plane="xz")])
  | cut(cyl(11.2,60,axis=y)) | cut(cyl(17.2,60,axis=y,at=(0,0,l))))
link_rod = inst(_link, at=[(KX[i],0,KZ[i]) for i in range(1,9)], rot=[(0,RA[i],0) for i in range(1,9)], group="rods")
_flange = extrude2d(circle2d(80,segs=64), 14, 23, plane="xz")
  | add(cyl(20,9,axis=y,at=[(rk*sin(d2r(40*k)),18.5,rk*cos(d2r(40*k))) for k in range(1,9)]))
  | add(extrude2d([(-50,55),(50,55),(19,128),(-19,128)], 14, 23, plane="xz"))
master_rod = steel(extrude2d([(-34,40),(34,40),(18,125),(13,L-40),(19,L),(-19,L),(-13,L-40),(-18,125)], -14.5, 14.5, plane="xz")
  | add(cyl(54,30,axis=y,segs=64)) | add([_flange, _flange | mirror(y)]) | add(cyl(26,30,axis=y,at=(0,0,L)))
  | cut([extrude2d([(-11,136),(11,136),(7.5,L-44),(-7.5,L-44)], 6, 30, plane="xz"), extrude2d([(-11,136),(11,136),(7.5,L-44),(-7.5,L-44)], -30, -6, plane="xz")])
  | cut(cyl(40,80,axis=y,segs=48)) | cut(cyl(17.2,60,axis=y,at=(0,0,L)))) | rot(0,phi,0) | move(Cx,0,Cz) | group("rods")
_knuckle = bronze(cyl(11,52,axis=y) | add(cyl(14.5,4,axis=y,at=[(0,-25,0),(0,25,0)])))
knuckle = inst(_knuckle, at=[(KX[i],0,KZ[i]) for i in range(1,9)], group="rods")
big_end_bearing = bronze(cyl(39.8,50,axis=y,segs=48) | cut(cyl(37,80,axis=y,segs=48))) | move(Cx,0,Cz) | group("rods")

# ---------- crankshaft (drawn with the throw along +Z, then turned to theta) ----------
_web2d = circle2d(56, at=(0,R), segs=48) | union2d(circle2d(62, segs=48)) | union2d(rect2d(113, R, at=(0,R/2)))
_cw = extrude2d([(-40,30),(-60,0)] + [(192*sin(d2r(k)), 192*cos(d2r(k))) for k in range(236,123,-8)] + [(60,0),(40,30)], 32, 88, plane="xz")
crankshaft = crankst(cyl(36.8,70,axis=y,at=(0,0,R),segs=48)
  | add([extrude2d(_web2d, 29, 60, plane="xz"), extrude2d(_web2d, -60, -29, plane="xz")]) | add(_cw)
  | add(cyl(40,80,axis=y,at=(0,98,0),segs=48))
  | add(revolve([(0,55),(42,55),(42,236),(48,240),(48,247),(45,247),(45,290),(40,294),(40,330),(0,330)],segs=48) | rot(90,0,0))) | rot(0,theta,0) | group("crank")

# ---------- crankcase ----------
_case = case(extrude2d([(283*sin(d2r(20+40*k)), 283*cos(d2r(20+40*k))) for k in range(9)], -112, 118, plane="xz")
  | cut(cyl(243,400,axis=y,segs=96,at=(0,-102,0))) | cut(cyl(60,100,axis=y,at=(0,110,0),segs=48))
  | cut([cyl(84.2,100,segs=48,at=(0,0,266)) | rot(0,40*i,0) for i in range(9)])
  | cut(_sector))
crankcase = _case | group("case")
nose = case(revolve([(262,112),(262,126),(250,127),(244,150),(215,190),(160,222),(100,240),(92,250),(92,286),(54,286),(54,275),(78,275),(78,245),(62,245),(62,236),(96,226),(150,209),(205,180),(231,146),(241,112),(262,112)], segs=72) | rot(90,0,0) | cut(_sector)) | group("case")
blower = case(revolve([(0,118),(228,118),(232,130),(232,185),(215,200),(140,225),(135,232),(135,300),(120,312),(0,312)], segs=72) | rot(-90,0,0) | cut(cyl(56,40,axis=y,at=(0,118,0)))) | group("case")

# ---------- manifolds ----------
_intake = steel(tube(bezier([(-63.6,114,557),(-64,205,560),(-175,170,430),(-60,160,340),(-22,158,222)], segs=20), r=23))
intake_pipe = inst(_intake, at=[(0,0,0) for i in range(9)], rot=[(0,40*i,0) for i in range(9)], group="manifolds")
_exstub = exh(tube(bezier([(63.6,114,557),(63.6,160,556),(68,185,565),(74,188,602)], segs=10), r=23))
exhaust_stub = inst(_exstub, at=[(0,0,0) for i in range(9)], rot=[(0,40*i,0) for i in range(9)], group="manifolds")
exhaust_ring = exh(torus(604,29,segs=96,rings=16) | rot(90,0,0) | move(0,188,0)) | group("manifolds")
EOF
time npx --no-install sculta-3d eval --strict --scene --critique --view front --size 1400 --render t/v1f.png v1.sculta | cut -c1-260; npx --no-install sculta-3d eval --strict --scene --view iso --size 1400 --render t/v1i.png v1.sculta | head -1`,output:`OK [401.57ms] parts=7 insts=79 unit=mm
- big_end_bearing: V=192 F=384 WT=ok NM=0 B=0 g=1 vol=33682.023 bbox=[26.85,-25.00,16.12]..[106.45,25.00,95.72] size=[79.60,50.00,79.60]
  tags: bottom(96) side(192) top(96)
- blower: V=705 F=974 WT=ok NM=0 B=0 g=0 vol=20861060.518 bbox=[-232.00,118.00,-232.00]..[232.00,312.00,232.00] size=[464.00,194.00,464.00]
  tags: bottom(30) cap(240) profile(576) side(128)
- crankcase: V=894 F=1796 WT=ok NM=0 B=0 g=3 vol=6832736.546 bbox=[-278.70,-112.00,-283.00]..[278.70,118.00,265.93] size=[557.40,230.00,548.93]
  tags: back(75) bottom(144) front(24) side(1553)
- crankshaft: V=863 F=1722 WT=ok NM=0 B=0 g=0 vol=5617319.933 bbox=[-192.00,-330.00,-191.88]..[122.59,138.00,111.87] size=[314.59,468.00,303.75]
  tags: back(218) bottom(46) cap(48) front(254) profile(672) side(484)
- exhaust_ring: V=1536 F=1536 WT=ok NM=0 B=0 g=1 vol=9764102.791 bbox=[-633.00,159.00,-633.00]..[633.00,217.00,633.00] size=[1266.00,58.00,1266.00]
  tags: surface(1536)
- master_rod: V=1940 F=3884 WT=ok NM=0 B=0 g=2 vol=785112.858 bbox=[-31.33,-23.00,-41.18]..[160.53,23.00,415.33] size=[191.86,46.00,456.51]
  tags: back(589) bottom(672) front(736) side(1217) top(670)
- nose: V=342 F=680 WT=ok NM=0 B=0 g=0 vol=956954.484 bbox=[-168.41,-286.00,-262.00]..[168.41,-112.00,-41.37] size=[336.82,174.00,220.63]
  tags: profile(642) side(38)
instances: 79 (13 protos: barrel x2 [cylinders], barrel_c x7 [cylinders], exstub x9 [manifolds], head x2 [cylinders], head_c x7 [cylinders], intake x9 [manifolds], knuckle x8 [rods], link x8 [rods], pin x6 [pistons], pin_c x3 [pistons], pist x6 [pistons], pist
diff: +7 parts
lint[WARN|GRAZING_GAP]: barrel_0<->cr
... (8,145 文字を省略) ...
lean-union)
lint[WARN|PART_INTERSECTION]: knuckle_6<->master_rod: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: knuckle_7<->master_rod: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: link_0<->master_rod: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: link_7<->master_rod: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: pist_3<->pist_c_2: parts volumetrically interpenetrate (add clearance or boolean-union)
npx --no-install sculta-3d eval --strict --scene --critique --view front  140  2.03s user 0.16s system 156% cpu 1.404 total
cut -c1-260  0.00s user 0.00s system 0% cpu 1.403 total
OK [401.27ms] parts=7 insts=79 unit=mm`},{at:257,kind:`tool`,tool:`Read`,file:`/work/t/v1f.png`,images:[{image:`02.webp`,size:[720,720]}]},{at:258,kind:`tool`,tool:`Read`,file:`/work/t/v1i.png`,images:[{image:`03.webp`,size:[720,720]}]},{at:340,kind:`tool`,tool:`Bash`,input:`cd /work && python3 - <<'EOF'
s=open('v1.sculta').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b)
r("theta = 50            # crank angle, degrees after cylinder 1 firing TDC","theta = 55            # crank angle, degrees after cylinder 1 firing TDC (cylinder 3 is then 25 deg before TDC: ignition)")
# liner
r("_barrel = black(revolve([(77.5,238)","_barrel = black(revolve([(80,238)")
r("+ [(84,486),(77.5,486),(77.5,238)], segs=64))","+ [(84,486),(80,486),(80,238)], segs=64))\\n_liner = steel(revolve([(77.5,238),(80,238),(80,486),(77.5,486),(77.5,238)], segs=64))")
r("_barrel_c = _barrel | cut(_half)","_barrel_c = _barrel | cut(_half)\\n_liner_c = _liner | cut(_half)")
# neck
r("  | cut([port(-1,24.5,98)","  | add([tilt(cyl(20,46,z0=122),-1), tilt(cyl(20,46,z0=122),1)])\\n  | add([cyl(16,34,z0=86) | rot(50,0,0) | move(0,0,455), cyl(16,34,z0=86) | rot(-50,0,0) | move(0,0,455)])\\n  | cut([port(-1,24.5,98)")
r("tilt(rbox(49,62,-86,34,9), 1)]))","tilt(rbox(49,62,-86,34,9), 1)])\\n  | cut([tilt(cyl(9,60,z0=118),-1), tilt(cyl(9,60,z0=118),1)]))")
# piston skirt
r("(68,-48),(77,-48)","(68,-38),(77,-38)"); r("(68,22),(68,-48)","(68,22),(68,-38)")
r("cyl(28,48,axis=y","cyl(27,48,axis=y")
r("[(-34,40),(34,40),(18,125)","[(-24,40),(24,40),(18,125)")
# names
import re
s=re.sub(r'^(\\w+) = inst\\((.*), group="(\\w+)"\\)$',lambda m:f'{m[1]} = inst({m[2]}, group="{m[3]}", name="{m[1]}")',s,flags=re.M)
r('group="cylinders", name="barrel_cut")','group="cylinders", name="barrel_cut")\\nliner_cut = inst(_liner_c, at=[(0,0,0) for i in CUT], rot=[(0,40*i,0) for i in CUT], group="cylinders", name="liner_cut")\\nliner_full = inst(_liner, at=[(0,0,0) for i in FULL], rot=[(0,40*i,0) for i in FULL], group="cylinders", name="liner_full")')
# crank
r("(192*sin(d2r(k)), 192*cos(d2r(k))) for k in range(236,123,-8)]","(192*sin(d2r(k)), 192*cos(d2r(k))) for k in range(236,123,-4)]")
r("(60,0),(40,30)], 32, 88, plane=\\"xz\\")","(60,0),(40,30)], 32, 84, plane=\\"xz\\")\\n_cwf = extrude2d([(-40,30),(-60,0)] + [(192*sin(d2r(k)), 192*cos(d2r(k))) for k in range(236,123,-4)] + [(60,0),(40,30)], -84, -32, plane=\\"xz\\") | cut(red(box(500,300,400,at=(0,-60,-272))))")
r("| add(_cw)","| add(_cw) | add(_cwf)")
r("(45,247),(45,290),(40,294),(40,330),(0,330)],segs=48) | rot(90,0,0)))","(45,247),(45,290),(37,294),(37,380),(30,384),(30,415),(27,418),(0,418)],segs=48) | rot(90,0,0))\\n  | add(_spline) | add(cyl(25,6,axis=y,at=(0,-62,R),segs=48)) | add(cyl(13,8,axis=y,at=(0,-68,R),segs=6)))")
r("_web2d = ","_spline = extrude2d([((37 if (j == 0 or j == 3) else 42)*cos(d2r(k*15 + j*3.75)), (37 if (j == 0 or j == 3) else 42)*sin(d2r(k*15 + j*3.75))) for k in range(24) for j in range(4)], -374, -300, plane=\\"xz\\")\\n_web2d = ")
# case ribs
r("crankcase = _case |","""_ribs = case([box(9,12,175,at=(0,93,158)) | rot(0,40*i+20,0) for i in range(9)] | add(cyl(80,12,axis=y,at=(0,93,0),segs=48)) | cut(cyl(60,60,axis=y,at=(0,93,0),segs=48)))
rear_ribs = _ribs | group("case")
crankcase = _case |""")
r("(63.6,114,557),(63.6,160,556),(68,185,565),(74,188,602)], segs=10), r=23","(63.6,114,557),(63.6,160,556),(68,185,565),(74,188,598)], segs=10), r=21")
r("torus(604,29,segs=96,rings=16)","torus(600,25,segs=96,rings=16)")
s+='''exhaust_tail = exh(tube(bezier([(0,188,-600),(0,250,-606),(0,300,-590),(0,372,-560)], segs=12), r=27) | cut(cyl(22,60,axis=y,at=(0,372,-560)))) | group("manifolds")
_pf = steel(cyl(33,8,axis=y,at=[(-63.6,119,557)]) | add(cyl(4,14,axis=y,segs=6,at=[(-63.6-24,121,557),(-63.6+24,121,557),(-63.6,121,533),(-63.6,121,581)])))
intake_flange = inst(_pf, at=[(0,0,0) for i in range(9)], rot=[(0,40*i,0) for i in range(9)], group="manifolds", name="intake_flange")
exhaust_flange = inst(_pf | mirror(x), at=[(0,0,0) for i in range(9)], rot=[(0,40*i,0) for i in range(9)], group="manifolds", name="exhaust_flange")

# ---------- springs, guides, rockers, plugs, nuts ----------
def ax(i, s, d) = d*sin(d2r(40*i + s*B)) + 455*sin(d2r(40*i))
def az(i, s, d) = d*cos(d2r(40*i + s*B)) + 455*cos(d2r(40*i))
SIDE = [-1,1]
LIFT = [(IN[i] if s < 0 else EX[i]) for i in range(9) for s in SIDE]
VI = [i for i in range(9) for s in SIDE]
VS = [s for i in range(9) for s in SIDE]
_spring = bronze(tube([(14.5*cos(d2r(30*k)), 14.5*sin(d2r(30*k)), 34*k/57) for k in range(58)], r=2.2))
valve_spring = inst(_spring, at=[(ax(VI[n],VS[n],169),0,az(VI[n],VS[n],169)) for n in range(18)], rot=[(0,40*VI[n]+VS[n]*B,0) for n in range(18)], scale=[(1,1,(32-LIFT[n])/34) for n in range(18)], group="valves", name="valve_spring")
_retainer = steel(revolve([(5,0),(18.5,0),(18.5,3),(10,6),(5,6),(5,0)], segs=32))
retainer = inst(_retainer, at=[(ax(VI[n],VS[n],202.4-LIFT[n]),0,az(VI[n],VS[n],202.4-LIFT[n])) for n in range(18)], rot=[(0,40*VI[n]+VS[n]*B,0) for n in range(18)], group="valves", name="retainer")
_guide = bronze(cyl(9,44,z0=124) | cut(cyl(5.2,80,z0=110)))
_guide_c = _guide | cut(bronze(box(60,30,300,at=(0,-15,150))))
CI = [i for i in CUT for s in SIDE]
CS = [s for i in CUT for s in SIDE]
CL = [(IN[i] if s < 0 else EX[i]) for i in CUT for s in SIDE]
guide = inst(_guide_c, at=[(455*sin(d2r(40*i)),0,455*cos(d2r(40*i))) for i in CI], rot=[(0,40*CI[n]+CS[n]*B,0) for n in range(14)], group="valves", name="guide")
_rock = crankst(box(18,34,11,at=(0,17,5.5))) | cut(red(box(60,20,60,at=(0,-9,0))))
rocker = inst(_rock, at=[(ax(CI[n],CS[n],209.6-CL[n]),0,az(CI[n],CS[n],209.6-CL[n])) for n in range(14)], rot=[(0,40*CI[n]+CS[n]*B,0) for n in range(14)], group="valves", name="rocker")

_plug = steel(revolve([(0,79),(2,79),(2,84),(7,85),(7,120),(0,120)], segs=20) | add(cyl(13,11,segs=6,z0=119)))
_plugw = revolve([(0,130),(7.5,130),(6.5,152),(0,152)], segs=20) | mat("ceramic", color=(0.93,0.91,0.86), roughness=0.25)
_pr = _plug | rot(-50,0,0) | move(0,0,455)
_pwr = _plugw | rot(-50,0,0) | move(0,0,455)
_pfr = _plug | rot(50,0,0) | move(0,0,455)
_pwf = _plugw | rot(50,0,0) | move(0,0,455)
plug_rear = inst(_pr, at=[(0,0,0) for i in range(9)], rot=[(0,40*i,0) for i in range(9)], group="ignition", name="plug_rear")
plug_rear_ceramic = inst(_pwr, at=[(0,0,0) for i in range(9)], rot=[(0,40*i,0) for i in range(9)], group="ignition", name="plug_rear_ceramic")
plug_front = inst(_pfr, at=[(0,0,0) for i in FULL], rot=[(0,40*i,0) for i in FULL], group="ignition", name="plug_front")
plug_front_ceramic = inst(_pwf, at=[(0,0,0) for i in FULL], rot=[(0,40*i,0) for i in FULL], group="ignition", name="plug_front_ceramic")

NA = [11.25+22.5*k for k in range(16)]
_nuts = steel(cyl(4.8,6,segs=6,at=[(89.5*cos(d2r(a)),89.5*sin(d2r(a)),280) for a in NA]))
_nuts_c = steel(cyl(4.8,6,segs=6,at=[(89.5*cos(d2r(a)),89.5*sin(d2r(a)),280) for a in NA if a < 180]))
base_nut = inst(_nuts, at=[(0,0,0) for i in FULL], rot=[(0,40*i,0) for i in FULL], group="cylinders", name="base_nut")
base_nut_cut = inst(_nuts_c, at=[(0,0,0) for i in CUT], rot=[(0,40*i,0) for i in CUT], group="cylinders", name="base_nut_cut")
_cover = steel(cyl(4.5,5,segs=6,axis=y,at=[(-17,-94,173),(17,-94,173),(-17,-94,219),(17,-94,219)]))
CX2 = [i for i in FULL for s in SIDE]
CS2 = [s for i in FULL for s in SIDE]
cover_bolt = inst(_cover, at=[(455*sin(d2r(40*i)),0,455*cos(d2r(40*i))) for i in CX2], rot=[(0,40*CX2[n]+CS2[n]*B,0) for n in range(4)], group="cylinders", name="cover_bolt")

# ---------- push rods, nose bearing ----------
_push = steel(tube([(-32,-148,236),(-98,-74,602)], r=8) | add(tube([(32,-148,236),(98,-74,602)], r=8)))
pushrod_tube = inst(_push, at=[(0,0,0) for i in FULL], rot=[(0,40*i,0) for i in FULL], group="valves", name="pushrod_tube")
_boss = case(tube([(-28,-152,214),(-36,-143.5,258)], r=13) | add(tube([(28,-152,214),(36,-143.5,258)], r=13)))
tappet_boss = inst(_boss, at=[(0,0,0) for i in FULL], rot=[(0,40*i,0) for i in FULL], group="case", name="tappet_boss")
nose_nut = steel(cyl(5,7,segs=6,axis=y,at=[(256*sin(d2r(144+8*k)),-129,256*cos(d2r(144+8*k))) for k in range(10)])) | group("case")
nose_bearing = steel(cyl(77.9,22,axis=y,at=(0,-262,0),segs=64) | cut(cyl(69,60,axis=y,at=(0,-262,0),segs=64)) | add(cyl(55,22,axis=y,at=(0,-262,0),segs=64) | cut(cyl(45.1,60,axis=y,at=(0,-262,0),segs=48)))) | group("case")
nose_ball = inst(steel(sphere(8.5,segs=20)), at=[(62*sin(d2r(30*k)),-262,62*cos(d2r(30*k))) for k in range(12)], group="case", name="nose_ball")
rear_bearing = bronze(cyl(59.8,24,axis=y,at=(0,100,0),segs=48) | cut(cyl(40.2,60,axis=y,at=(0,100,0),segs=48))) | group("case")

# ---------- rear accessories, mount, plinth ----------
_mag = black(cyl(38,95,axis=y,at=[(-78,350,40),(78,350,40)]) | add(cyl(30,14,axis=y,at=[(-78,402,40),(78,402,40)])))
magnetos = _mag | group("case")
carburettor = headm(box(120,90,110,at=(0,275,185)) | bevel(vertical,10,segs=2) | add(box(150,110,14,at=(0,275,245))) | cut(box(48,70,100,at=(-30,275,240))) | cut(box(48,70,100,at=(30,275,240)))) | group("case")
def dark(m) = m | mat("stand_paint", color=(0.10,0.11,0.13), metallic=0.4, roughness=0.4)
mount = dark(torus(222,15,segs=72,rings=16) | rot(90,0,0) | move(0,262,0)) | group("stand")
_strut = dark(tube([(0,196,218),(0,262,222)], r=11) | add(cyl(20,14,axis=y,at=(0,197,212))))
mount_strut = inst(_strut, at=[(0,0,0) for k in range(6)], rot=[(0,30+60*k,0) for k in range(6)], group="stand", name="mount_strut")
_leg = dark(tube([(165,262,-150),(300,262,-722)], r=20) | add(tube([(205,262,-80),(300,420,-722)], r=15)) | add(box(120,230,14,at=(300,340,-723))))
leg_r = _leg | group("stand")
leg_l = _leg | mirror(x) | group("stand")
crossbar = dark(tube([(-262,262,-560),(262,262,-560)], r=12)) | group("stand")
plinth = box(1000,860,70,at=(0,60,-765)) | bevel(vertical,30,segs=4) | bevel(top_rim,8,segs=2) | mat("walnut", color=(0.30,0.17,0.10), roughness=0.45) | group("stand")
plaque = bronze(box(560,6,50,at=(0,-372,-767))) | group("stand")
def ink(m) = m | mat("engraving", color=(0.08,0.06,0.05), roughness=0.6)
plaque_text = ink(text3d("NINE-CYLINDER RADIAL", height=17, depth=2) | align(x,center,0) | align(y,min,0) | rot(90,0,0) | move(0,-375.5,-764)) | group("stand")
plaque_text2 = ink(text3d("FIRING ORDER 1-3-5-7-9-2-4-6-8", height=11, depth=2) | align(x,center,0) | align(y,min,0) | rot(90,0,0) | move(0,-375.5,-785)) | group("stand")

# ---------- combustion in cylinder 1, spark in cylinder 3 ----------
_fire = revolve([(0,S[0]+57),(76.5,S[0]+55),(76.5,487)] + [(83*sin(d2r(t*6.7)), 455 + 83*cos(d2r(t*6.7))) for t in range(9,-1,-1)], segs=48) | cut(box(400,300,900,at=(0,-149,450)))
combustion = _fire | mat("combustion", color=(1.0,0.48,0.10,0.45), emissive=(1.0,0.35,0.05), emissive_strength=1.5, roughness=0.9) | group("ignition")
spark = icosphere(6,2) | mat("spark", color=(0.75,0.9,1.0), emissive=(0.6,0.85,1.0), emissive_strength=4) | rot(0,0,0) | move(0,78*sin(d2r(50)),455+78*cos(d2r(50))) | rot(0,80,0) | group("ignition")
'''
open('v2.sculta','w').write(s)
EOF
cat > t/r.sh <<'EOF'
#!/bin/zsh
# usage: r.sh vN views...
cd /work
v=$1; shift
for w in "$@"; do npx --no-install sculta-3d eval --strict --scene --view $w --size 1500 --render t/$v-$w.png $v.sculta > t/$v.log 2>&1; echo "$w exit $?"; done
head -1 t/$v.log; grep -iE 'warn|err|instances|line' t/$v.log | cut -c1-900
EOF
chmod +x t/r.sh; t/r.sh v2 front iso`,output:`front exit 0
iso exit 0
OK [473.89ms] parts=24 insts=236 unit=mm
instances: 236 (33 protos: barrel_cut x7 [cylinders], barrel_full x2 [cylinders], base_nut x2 [cylinders], base_nut_cut x7 [cylinders], cover_bolt x4 [cylinders], exhaust_flange x9 [manifolds], exhaust_stub x9 [manifolds], guide x14 [valves], head_cut x7 [cylinders], head_full x2 [cylinders], intake_flange x9 [manifolds], intake_pipe x9 [manifolds], knuckle x8 [rods], liner_cut x7 [cylinders], liner_full x2 [cylinders], link_rod x8 [rods], mount_strut x6 [stand], nose_ball x12 [case], pin x6 [pistons], pin_sec x3 [pistons], piston x6 [pistons], piston_sec x3 [pistons], plug_front x2 [ignition], plug_front_ceramic x2 [ignition], plug_rear x9 [ignition], plug_rear_ceramic x9 [ignition], pushrod_tube x2 [valves], retainer x18 [valves], rocker x14 [valves], tappet_boss x2 [case], valve_ex x9 [valves], valve_in x9 [valves], valve_spring x18 [valves])`},{at:345,kind:`tool`,tool:`Read`,file:`/work/t/v2-iso.png`,images:[{image:`04.webp`,size:[720,720]}]},{at:345,kind:`tool`,tool:`Read`,file:`/work/t/v2-front.png`,images:[{image:`05.webp`,size:[720,720]}]},{at:364,kind:`tool`,tool:`Bash`,input:`cd /work && t/r.sh v2 back | head -2; npx --no-install sculta-3d eval --strict --scene --view front --size 3600 --render t/big.png v2.sculta | head -1; sips -g pixelWidth t/big.png | tail -1; sips -c 1300 1300 --cropOffset 250 1150 t/big.png --out t/crop1.png >/dev/null; sips -c 1300 1300 --cropOffset 1250 1250 t/big.png --out t/crop2.png >/dev/null`,output:`back exit 0
OK [599.80ms] parts=24 insts=236 unit=mm
OK [1671.74ms] parts=24 insts=236 unit=mm
  pixelWidth: 2048`},{at:373,kind:`tool`,tool:`Read`,file:`/work/t/v2-back.png`,images:[{image:`06.webp`,size:[720,720]}]},{at:373,kind:`tool`,tool:`Read`,file:`/work/t/crop1.png`,images:[{image:`07.webp`,size:[720,720]}]},{at:393,kind:`tool`,tool:`Bash`,input:`cd /work && python3 - <<'EOF'
s=open('v2.sculta').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
# section red on the crankcase / nose: paint first, cut last
r("""  | cut([cyl(84.2,100,segs=48,at=(0,0,266)) | rot(0,40*i,0) for i in range(9)])
  | cut(_sector))""","""  | cut([cyl(84.2,100,segs=48,at=(0,0,266)) | rot(0,40*i,0) for i in range(9)])) | cut(_sector)""")
r("(241,112),(262,112)], segs=72) | rot(90,0,0) | cut(_sector))","(241,112),(262,112)], segs=72) | rot(90,0,0)) | cut(_sector)")
# front web: counterweight sawn off just below the journal, red face
import re
s=re.sub(r"_cwf = .*\\n","_cwf = extrude2d([(-60,0),(-88,-90),(88,-90),(60,0)], -84, -32, plane=\\"xz\\")\\n",s)
r("crankshaft = crankst(cyl(36.8","crankshaft = (crankst(cyl(36.8")
r("| add(cyl(13,8,axis=y,at=(0,-68,R),segs=6))) | rot(0,theta,0)","| add(cyl(13,8,axis=y,at=(0,-68,R),segs=6)))\\n  | cut(red(box(400,54.5,200,at=(0,-57.25,-152))))) | rot(0,theta,0)")
r('"crank_steel", color=(0.50,0.53,0.58), metallic=0.85, roughness=0.32','"crank_steel", color=(0.60,0.63,0.69), metallic=0.85, roughness=0.28')
r('"exhaust", color=(0.50,0.34,0.25), metallic=0.75, roughness=0.42','"exhaust", color=(0.44,0.31,0.25), metallic=0.8, roughness=0.4')
r("torus(600,25,","torus(600,22,")
r("(74,188,598)], segs=10), r=21","(74,188,597)], segs=10), r=20")
# cover seam
r("  | add([tilt(cyl(20,46,z0=122),-1)","  | add([tilt(extrude2d(rect2d(66,7,at=(0,213),r=2,segs=2),-95,43,plane=\\"xz\\"),-1), tilt(extrude2d(rect2d(66,7,at=(0,213),r=2,segs=2),-95,43,plane=\\"xz\\"),1)])\\n  | add([tilt(cyl(20,46,z0=122),-1)")
r("(-17,-94,219),(17,-94,219)","(-17,-94,225),(17,-94,225)")
r("plinth = box(1000,860,70,at=(0,60,-765))","plinth = box(880,800,70,at=(0,75,-765))")
r('color=(0.30,0.17,0.10), roughness=0.45','color=(0.20,0.105,0.06), roughness=0.4')
s=s.replace("-372,-767","-327,-767").replace("-375.5,","-330.5,")
r("(1.0,0.48,0.10,0.45), emissive=(1.0,0.35,0.05), emissive_strength=1.5","(1.0,0.42,0.06,0.78), emissive=(1.0,0.30,0.03), emissive_strength=1.2")
s+='''
# ---------- cylinder number tags, rear cover bolts ----------
_tag = bronze(cyl(21,6,axis=y,at=(0,17,594),segs=40) | add(box(10,5,40,at=(0,17,564))))
number_tag = inst(_tag, at=[(0,0,0) for i in range(9)], rot=[(0,40*i,0) for i in range(9)], group="tags", name="number_tag")
def num(i) = ink(text3d("" + (i+1), height=22, depth=2.5) | align(x,center,0) | align(y,center,0) | rot(90,0,0) | move(594*sin(d2r(40*i)), 13.5, 594*cos(d2r(40*i))))
number = num(0) | add([num(i) for i in range(1,9)]) | group("tags")
rear_bolt = steel(cyl(5,8,segs=6,axis=y,at=[(121*sin(d2r(15+30*k)),314,121*cos(d2r(15+30*k))) for k in range(12)])) | group("case")
'''
open('v3.sculta','w').write(s)
EOF
t/r.sh v3 front iso`,output:`front exit 0
iso exit 0
OK [793.66ms] parts=26 insts=245 unit=mm
instances: 245 (34 protos: barrel_cut x7 [cylinders], barrel_full x2 [cylinders], base_nut x2 [cylinders], base_nut_cut x7 [cylinders], cover_bolt x4 [cylinders], exhaust_flange x9 [manifolds], exhaust_stub x9 [manifolds], guide x14 [valves], head_cut x7 [cylinders], head_full x2 [cylinders], intake_flange x9 [manifolds], intake_pipe x9 [manifolds], knuckle x8 [rods], liner_cut x7 [cylinders], liner_full x2 [cylinders], link_rod x8 [rods], mount_strut x6 [stand], nose_ball x12 [case], number_tag x9 [tags], pin x6 [pistons], pin_sec x3 [pistons], piston x6 [pistons], piston_sec x3 [pistons], plug_front x2 [ignition], plug_front_ceramic x2 [ignition], plug_rear x9 [ignition], plug_rear_ceramic x9 [ignition], pushrod_tube x2 [valves], retainer x18 [valves], rocker x14 [valves], tappet_boss x2 [case], valve_ex x9 [valves], valve_in x9 [valves], valve_spring x18 [valves])`},{at:399,kind:`tool`,tool:`Read`,file:`/work/t/v3-iso.png`,images:[{image:`08.webp`,size:[720,720]}]},{at:400,kind:`tool`,tool:`Read`,file:`/work/t/v3-front.png`,images:[{image:`09.webp`,size:[720,720]}]},{at:410,kind:`tool`,tool:`Bash`,input:`cd /work && npx --no-install sculta-3d eval --strict --scene --critique v3.sculta | grep lint | sed -E 's/lint\\[WARN\\|([A-Z_]+)\\]: /\\1 /; s/_[0-9]+(<|:)/\\1/g; s/:.*//' | sort | uniq -c
npx --no-install sculta-3d eval --strict --scene --view iso --size 2048 --render t/big.png v3.sculta | head -1; sips -c 1000 1000 --cropOffset 620 640 t/big.png --out t/c1.png >/dev/null
python3 - <<'EOF'
from math import *
# independent check: brute-force constraint solve by bisection instead of closed form
R,L,rk,l,th=87,340,78,262,radians(55)
C=(R*sin(th),R*cos(th))
def bis(f,a,b):
    for _ in range(200):
        m=(a+b)/2
        if f(a)*f(m)<=0:b=m
        else:a=m
    return a
s0=bis(lambda s:hypot(C[0],s-C[1])-L,C[1],600)
phi=atan2(-C[0],s0-C[1])
out=[s0]
for i in range(1,9):
    a=radians(40*i);K=(C[0]+rk*sin(phi+a),C[1]+rk*cos(phi+a))
    out.append(bis(lambda s:hypot(s*sin(a)-K[0],s*cos(a)-K[1])-l,K[0]*sin(a)+K[1]*cos(a),600))
print([round(x,3) for x in out])
for t in range(0,360): pass
EOF
cat v3.sculta > t/p.sculta; for i in 0 1 2 3 4 5 6 7 8; do echo "_x$i = 1
assert S[$i] < 0, \\"S\\"" > /dev/null; done
npx --no-install sculta-3d eval --scene --json v3.sculta | jq -c '.instances? // keys' | head -c 1500`,output:`1 - plinth
      1 EXTREME_ASPECT number
      1 FLOATING_SHELL exhaust_flange
      1 FLOATING_SHELL leg_l
      1 FLOATING_SHELL magnetos
      1 FLOATING_SHELL nose_bearing
      1 FLOATING_SHELL pushrod_tube
      1 FLOATING_SHELL tappet_boss
      7 GRAZING_GAP barrel_cut<->crankcase
      4 GRAZING_GAP barrel_cut<->head_cut
      2 GRAZING_GAP barrel_full<->crankcase
      1 GRAZING_GAP big_end_bearing<->crankshaft
      1 GRAZING_GAP big_end_bearing<->master_rod
      1 GRAZING_GAP crankcase<->rear_bearing
      1 GRAZING_GAP crankshaft<->nose_bearing
      1 GRAZING_GAP crankshaft<->rear_bearing
      1 GRAZING_GAP nose<->nose_bearing
      9 GRAZING_GAP number<->number_tag
      1 GRAZING_GAP rear_bearing<->rear_ribs
      1 PART_INTERSECTION blower<->carburettor
      9 PART_INTERSECTION blower<->intake_pipe
      1 PART_INTERSECTION blower<->magnetos
      6 PART_INTERSECTION blower<->mount_strut
      1 PART_INTERSECTION blower<->rear_bolt
      1 PART_INTERSECTION carburettor<->mount
      1 PART_INTERSECTION combustion<->plug_rear
      1 PART_INTERSECTION combustion<->valve_ex
      1 PART_INTERSECTION combustion<->valve_in
      4 PART_INTERSECTION cover_bolt<->head_full
      1 PART_INTERSECTION crankcase<->rear_ribs
      1 PART_INTERSECTION crossbar<->exhaust_tail
      1 PART_INTERSECTION crossbar<->leg_l
      1 PART_INTERSECTION crossbar<->leg_r
      9 PART_INTERSECTION exhaust_flange<->exhaust_stub
      7 PART_INTERSECTION exhaust_flange<->head_cut
      2 PART_INTERSECTION exhaust_flange<->head_full
      9 PART_INTERSECTION exhaust_flange<->intake_flange
      9 PART_INTERSECTION exhaust_flange<->intake_pipe
   
... (1,095 文字を省略) ...
   1 PART_INTERSECTION leg_r<->mount
      1 PART_INTERSECTION magnetos<->rear_bolt
      6 PART_INTERSECTION mount<->mount_strut
     12 PART_INTERSECTION nose_ball<->nose_bearing
      2 PART_INTERSECTION nose_nut<->tappet_boss
      1 PART_INTERSECTION nose<->nose_nut
      2 PART_INTERSECTION nose<->pushrod_tube
      2 PART_INTERSECTION nose<->tappet_boss
      1 PART_INTERSECTION plaque<->plinth
      1 PART_INTERSECTION plug_rear<->spark
      2 PART_INTERSECTION pushrod_tube<->tappet_boss
     15 PART_INTERSECTION retainer<->valve_spring
      1 THIN_WALL number
      1 THIN_WALL plaque_text
      1 THIN_WALL plaque_text2
OK [684.06ms] parts=26 insts=245 unit=mm
[382.348, 422.23, 411.675, 357.128, 295.756, 258.487, 251.452, 272.826, 321.072]
["boolean_approximate","diff","elapsed_ms","ok","parts","text","warnings"]`},{at:413,kind:`tool`,tool:`Bash`,input:`cd /work && npx --no-install sculta-3d eval --strict --scene --out t/v3.glb v3.sculta | head -1; ls -la t/v3.glb; python3 - <<'EOF'
import json,struct
from math import *
d=open('t/v3.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n])
out={}
for x in j['nodes']:
    nm=x.get('name','')
    if nm.startswith(('piston','valve_in','link_rod')): 
        t=x.get('translation');
        if t: out[nm]=(round(1000*hypot(t[0],t[1]),3),round(degrees(atan2(t[0],t[1]))%360,2))
print(out)
print(len(j['nodes']),len(j['meshes']),[m['name'] for m in j['materials']])
acc=j['accessors'];tr=0
def tris(m): return sum(acc[p['indices']]['count']//3 for p in j['meshes'][m]['primitives'])
print('tris',sum(tris(x['mesh']) for x in j['nodes'] if 'mesh' in x))
EOF`,output:`OK [564.61ms] parts=26 insts=245 unit=mm
-rw-r--r-- 1 user wheel 3247440 12月 29 13:43 t/v3.glb
{'link_rod_0': (160.421, 42.2), 'link_rod_1': (163.959, 61.1), 'link_rod_2': (147.782, 79.9), 'link_rod_3': (113.869, 98.17), 'link_rod_4': (66.439, 114.32), 'link_rod_5': (13.603, 100.13), 'link_rod_6': (47.516, 351.92), 'link_rod_7': (98.298, 5.67), 'piston_0': (422.23, 40.0), 'piston_1': (411.675, 80.0), 'piston_2': (295.756, 160.0), 'piston_3': (258.487, 200.0), 'piston_4': (272.826, 280.0), 'piston_5': (321.072, 320.0), 'piston_sec_0': (382.348, 0.0), 'piston_sec_1': (357.128, 120.0), 'piston_sec_2': (251.452, 240.0), 'valve_in_0': (523.228, 355.44), 'valve_in_1': (520.546, 35.59), 'valve_in_2': (523.228, 75.44), 'valve_in_3': (523.228, 115.44), 'valve_in_4': (523.228, 155.44), 'valve_in_5': (523.228, 195.44), 'valve_in_6': (517.772, 235.75), 'valve_in_7': (523.228, 275.44), 'valve_in_8': (511.023, 316.15)}
281 57 ['bronze', 'crankcase', 'head_alloy', 'combustion', 'section_red', 'crank_steel', 'stand_paint', 'exhaust', 'barrel_black', 'polished_steel', 'engraving', 'walnut', 'spark', 'aluminium', 'ceramic']
tris 274204`},{at:424,kind:`tool`,tool:`Read`,file:`/work/t/c1.png`,images:[{image:`10.webp`,size:[720,720]}]},{at:425,kind:`tool`,tool:`Bash`,input:`cd /work && npx --no-install sculta-3d eval --strict --scene --json v3.sculta | jq -c '.boolean_approximate,.warnings,.elapsed_ms,.parts[0]'`,error:!0,output:`Exit code 5
jq: error (at <stdin>:1): Cannot index object with number
false
[]
485.33`},{at:439,kind:`tool`,tool:`Bash`,input:`cd /work && python3 - <<'EOF'
import re
s=open('v3.sculta').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
# mirror() already keeps the original, so one part holds both sides
s=re.sub(r"exhaust_flange = inst.*\\n","",s)
r('intake_flange = inst(_pf,','port_flange = inst(_pf | mirror(x),'); r('name="intake_flange"','name="port_flange"')
s=re.sub(r'leg_r = .*\\nleg_l = .*\\n','legs = _leg | mirror(x) | group("stand")\\n',s)
r('_pin = steel(cyl(16.9','''_ring = mat(revolve([(73.2,20.4),(77.3,20.4),(77.3,24.1),(73.2,24.1),(73.2,20.4)],segs=64) | add([revolve([(73.2,z),(77.3,z),(77.3,z+2.5),(73.2,z+2.5),(73.2,z)],segs=64) for z in [29.35,36.35]]), "ring_iron", color=(0.22,0.23,0.25), metallic=0.8, roughness=0.35)
_ring_c = _ring | cut(red(box(200,100,200,at=(0,-50,0))))
ring_sec = inst(_ring_c, at=[(PX[i],0,PZ[i]) for i in SEC], rot=[(0,40*i,0) for i in SEC], group="pistons", name="ring_sec")
ring = inst(_ring, at=[(PX[i],0,PZ[i]) for i in WHO], rot=[(0,40*i,0) for i in WHO], group="pistons", name="ring")
_pin = steel(cyl(16.9''')
r('assert max(S[1]','''assert max(abs(sqrt(sq(PX[1]-KX[1])+sq(PZ[1]-KZ[1]))-l), abs(sqrt(sq(PX[4]-KX[4])+sq(PZ[4]-KZ[4]))-l), abs(sqrt(sq(PX[7]-KX[7])+sq(PZ[7]-KZ[7]))-l)) < 0.000001, "link rods keep their length"
assert max(S[1]''')
r('EX = [lobe(p, 125, 385, 13) for p in PH]','EX = [lobe(p, 125, 385, 13) for p in PH]     # exhaust valve lift, mm')
r('IN = [lobe(p, 335, 595, 14) for p in PH]','IN = [lobe(p, 335, 595, 14) for p in PH]     # intake valve lift, mm')
open('v4.sculta','w').write(s)
EOF
t/r.sh v4 front iso | head -3
for t in 0 20 55 90 130 175 200 240 285 330 365 400 480 560 640 700; do sed "s/^theta = 55 /theta = $t /" v4.sculta > t/th.sculta; echo "$t: $(npx --no-install sculta-3d eval --strict --scene --critique t/th.sculta 2>&1 | grep -E '^OK|ERR|rror|PART_INTERSECTION\\]: [^ ]*(piston|link_rod|pin_|pin<|crankshaft|valve_in|valve_ex)[^ ]*<|<->(piston|link_rod|crankshaft|master_rod|valve_|liner)' | grep -vE 'GRAZING|knuckle|combustion|retainer' | cut -c1-90 | tr '\\n' ';')"; done`,output:`front exit 0
iso exit 0
OK [545.52ms] parts=25 insts=245 unit=mm
0: OK [488.48ms] parts=25 insts=245 unit=mm;
20: OK [675.26ms] parts=25 insts=245 unit=mm;
55: OK [493.90ms] parts=25 insts=245 unit=mm;
90: OK [523.01ms] parts=25 insts=245 unit=mm;
130: OK [572.80ms] parts=25 insts=245 unit=mm;
175: OK [511.13ms] parts=25 insts=245 unit=mm;
200: OK [488.20ms] parts=25 insts=245 unit=mm;
240: OK [1566.57ms] parts=25 insts=245 unit=mm;
285: OK [1031.59ms] parts=25 insts=245 unit=mm;
330: OK [1074.05ms] parts=25 insts=245 unit=mm;
365: OK [553.38ms] parts=25 insts=245 unit=mm;
400: OK [2195.04ms] parts=25 insts=245 unit=mm;
480: OK [1524.55ms] parts=25 insts=245 unit=mm;
560: OK [557.84ms] parts=25 insts=245 unit=mm;
640: OK [519.01ms] parts=25 insts=245 unit=mm;
700: OK [812.92ms] parts=25 insts=245 unit=mm;`},{at:519,kind:`tool`,tool:`Bash`,input:`cd /work && python3 - <<'EOF'
s=open('v4.sculta').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
r("_fire = revolve([(0,S[0]+57),(76.5,S[0]+55)","# (both follow theta: the fire sits in the cylinder on its power stroke, the spark in the next one to fire)\\nFI = [i for i in range(9) if PH[i] < 125][0]\\nSF = S[FI]\\n_fire = revolve([(0,SF+57),(76.5,SF+55)")
r("cut(box(400,300,900,at=(0,-149,450)))\\n","cut(box(400,300,900,at=(0,-149,450))) | rot(0,40*FI,0)\\n")
r("| rot(0,0,0) | move(0,78*sin(d2r(50)),455+78*cos(d2r(50))) | rot(0,80,0)","| move(0,78*sin(d2r(50)),455+78*cos(d2r(50))) | rot(0,40*((FI+2) % 9),0)")
open('v5.sculta','w').write(s)
EOF
t/r.sh v5 front iso | head -4; for t in 0 200 470; do sed "s/^theta = 55 /theta = $t /" v5.sculta > t/th.sculta; npx --no-install sculta-3d eval --strict --scene t/th.sculta 2>&1 | grep -E '^OK|ERR|rror'; done`,output:`front exit 0
iso exit 0
OK [481.16ms] parts=25 insts=245 unit=mm
instances: 245 (35 protos: barrel_cut x7 [cylinders], barrel_full x2 [cylinders], base_nut x2 [cylinders], base_nut_cut x7 [cylinders], cover_bolt x4 [cylinders], exhaust_stub x9 [manifolds], guide x14 [valves], head_cut x7 [cylinders], head_full x2 [cylinders], intake_pipe x9 [manifolds], knuckle x8 [rods], liner_cut x7 [cylinders], liner_full x2 [cylinders], link_rod x8 [rods], mount_strut x6 [stand], nose_ball x12 [case], number_tag x9 [tags], pin x6 [pistons], pin_sec x3 [pistons], piston x6 [pistons], piston_sec x3 [pistons], plug_front x2 [ignition], plug_front_ceramic x2 [ignition], plug_rear x9 [ignition], plug_rear_ceramic x9 [ignition], port_flange x9 [manifolds], pushrod_tube x2 [valves], retainer x18 [valves], ring x6 [pistons], ring_sec x3 [pistons], rocker x14 [valves], tappet_boss x2 [case], valve_ex x9 [valves], valve_in x9 [valves], valve_spring x18 [valves])
OK [477.11ms] parts=25 insts=245 unit=mm
OK [485.05ms] parts=25 insts=245 unit=mm
OK [494.72ms] parts=25 insts=245 unit=mm`},{at:528,kind:`tool`,tool:`Read`,file:`/work/t/v5-iso.png`,images:[{image:`11.webp`,size:[720,720]}]},{at:528,kind:`tool`,tool:`Read`,file:`/work/t/v5-front.png`,images:[{image:`12.webp`,size:[720,720]}]},{at:533,kind:`tool`,tool:`Bash`,input:`cd /work && time npx --no-install sculta-3d eval --strict --scene --out v5.glb v5.sculta | head -1; cp t/v5-iso.png v5-iso.png; cp t/v5-front.png v5-front.png; ls -la *.sculta v5*; wc -l v5.sculta`,output:`OK [495.39ms] parts=25 insts=245 unit=mm
npx --no-install sculta-3d eval --strict --scene --out v5.glb v5.sculta  1.55s user 0.16s system 169% cpu 1.009 total
head -1  0.00s user 0.00s system 0% cpu 0.985 total
-rw-r--r-- 1 user wheel   10145 12月 29 13:40 v1.sculta
-rw-r--r-- 1 user wheel   19304 12月 29 13:41 v2.sculta
-rw-r--r-- 1 user wheel   20039 12月 29 13:42 v3.sculta
-rw-r--r-- 1 user wheel   20676 12月 29 13:43 v4.sculta
-rw-r--r-- 1 user wheel 1412689 12月 29 13:45 v5-front.png
-rw-r--r-- 1 user wheel 1251762 12月 29 13:45 v5-iso.png
-rw-r--r-- 1 user wheel 3297820 12月 29 13:45 v5.glb
-rw-r--r-- 1 user wheel   20853 12月 29 13:44 v5.sculta
-rw-r--r-- 1 user wheel   20853 12月 29 13:44 v5.sculta
246 v5.sculta`},{at:548,kind:`say`,text:`星型 9 気筒エンジンのカットモデルができました。最終版は v5.sculta です。\`eval --strict --scene\` に通り、ビルドは約 0.5 秒 (GLB の書き出しを含むコマンド全体で約 1 秒) でした。ブラウザでの動作は試していません。

**ファイル**
- 最終版: /work/v5.sculta (246 行)
- GLB (約 3.3 MB): /work/v5.glb
- 斜めからの画像 (一番見栄えがします): /work/v5-iso.png
- 正面の画像: /work/v5-front.png
- 途中の版: 同じフォルダの v1.sculta から v4.sculta
- \`t/\` は確認用の画像とテストなので、消してかまいません

**工夫した所**
- **動き**: 実物と同じく、主コンロッド 1 本に副コンロッド 8 本がピンでつながる構造です。クランク角 \`theta\` から全ピストンの位置とロッドの傾きを計算します。別に書いた Python の数値解と、9 本ともピストン位置が 0.001 mm まで一致しました。
- **行程**: 点火順 1-3-5-7-9-2-4-6-8 から、各気筒の行程、吸排気バルブの開き、バネの縮みも決めています。\`theta\` は 55 度で、1 番が燃焼中、3 番が上死点の 25 度手前で点火する瞬間です。
- **\`theta\` の変更**: 数字を変えると、炎と火花の位置も含めて全体が追従します。v4 で 0 度から 700 度までの 16 通りを検査し、ピストン、ロッド、クランク、バルブに意図しない干渉は出ませんでした。v5 で変えたのは炎と火花の位置決めだけで、\`theta\` を 3 通りに変えてビルドが通ることを確認しました。
- **見せ方**: 7 気筒は前半分を切り、断面を博物館のカットモデル風に赤く塗りました。下の 2 気筒と前側ケースの一部は残し、冷却フィンやプッシュロッドの外観と対比させています。ピストンも 3 つは断面にして、ピンとロッドのつながりを見せています。
- **飾り**: 気筒番号の札、銘板付きの木の台、スタンド、背面の補機を付けました。

**版ごとの変更**
- v1: 全体の形と動き。吸気バルブが表示されない、隣り合うピストンが下死点付近でぶつかる、という問題が見つかりました。
- v2: その 2 つを修正し、バネ、プラグ、軸受、台などを追加。
- v3: ケースの断面を赤に直し、番号札を追加し、クランクと台を調整。
- v4: 重複していた部品を整理し、ピストンリングを追加。
- v5: 炎と火花を \`theta\` に連動。

**残っている気になる点**
- 正面の画像には小さな点々が出ます。斜めの画像では目立たず、strict の検査も通るので、形状ではなくプレビュー描画の問題と見ていますが、原因は確かめていません。GLB を別のビューアで見る確認もしていません。
- \`--critique\` を付けると、部品どうしの重なりや狭い隙間の警告が多く出ます。配管とヘッドのように、別部品を重ねて接合している所が中心です。
- 5 番と 6 番は外観を残したので、正面からピストンは見えません。斜め上からは内側が見えます。
- カム機構は省略しました。クランク前側のおもりも、ロッドを見せるために切り落としています。
- 寸法は実在の機種の図面ではなく、大型の星型エンジンを参考に私が決めた値です (ボア 155 mm、ストローク 174 mm)。`},{at:548,kind:`ask`,text:`とてもいい出来。2 か所だけ直して。
1. 1 番気筒の燃焼が、オレンジ色の塊が詰まっているように見える。点火プラグから広がる炎に見えるようにして。
2. 飛行機のエンジンだと一目で分かるように、軸の先にプロペラのハブと、根元の近くで切ったブレードを付けて。中のピストンやコンロッドは隠さないで。
v5 は残して v6 以降に保存し、画像で確かめてから、最終版のファイル名と変えた所を報告して。`},{at:601,kind:`tool`,tool:`Bash`,input:`cd /work && ls; python3 - <<'EOF'
import re
s=open('v5.sculta').read()
i=s.index("_fire = revolve("); j=s.index("spark = icosphere")
print(s[i-300:j+300])
fire='''_bore = cyl(76.4,300,segs=64,z0=SF+56.5) | intersect(cyl(76.4,300,segs=64,z0=300) | cut(cyl(200,200,z0=487)) | add(sphere(83,segs=64,rings=32,at=(0,0,455)) | cut(box(300,300,200,at=(0,0,387)))))
_ph = 487 - SF - 56.5      # height from the piston crown to the bore top
# flame = tongues fanning out from the rear plug tip (0, 58, 505); each layer is shorter and hotter
def tongue(a, len, w, lean) = revolve([(0,0),(w*0.45,len*0.10),(w*0.85,len*0.28),(w,len*0.45),(w*0.82,len*0.64),(w*0.45,len*0.83),(w*0.12,len*0.96),(0,len)], segs=20) | rot(lean,0,0) | rot(0,a,0) | move(0,56,506)
TA = [96,122,148,176,205,232,262]
TL = [66,86,84,74,82,90,68]
TW = [12,16,18,19,18,16,12]
TN = [14,24,8,20,6,22,12]
def flame(k, w) = icosphere(24*k,3,at=(0,54,503)) | add([tongue(TA[n], TL[n]*k, TW[n]*w, TN[n]) for n in range(7)])
flame_outer = flame(1.0,1.0) | intersect(_bore) | mat("flame_outer", color=(1.0,0.30,0.04,0.42), emissive=(1.0,0.22,0.02), emissive_strength=1.0, roughness=0.9) | rot(0,40*FI,0) | group("ignition")
flame_mid = flame(0.74,0.66) | intersect(_bore) | mat("flame_mid", color=(1.0,0.62,0.10,0.65), emissive=(1.0,0.50,0.06), emissive_strength=1.6, roughness=0.9) | rot(0,40*FI,0) | group("ignition")
flame_core = flame(0.46,0.40) | intersect(_bore) | mat("flame_core", color=(1.0,0.95,0.70), emissive=(1.0,0.88,0.50), emissive_strength=3, roughness=0.9) | rot(0,40*FI,0) | group("ignition")
'''
s=s[:i]+fire+s[j:]
s+='''
# ---------- propeller: direct drive, so it turns with the crank; blades sawn off near the root ----------
PROP = theta + PROPOFF
def chord(r) = 26 + 26*clamp((r-125)/85, 0, 1)           # half chord
def thick(r) = 26 - 13*clamp((r-125)/85, 0, 1)           # half thickness
def shape(r) = clamp((r-125)/60, 0, 1)                   # 0 = round shank, 1 = airfoil
def pitch(r) = d2r(62 - 0.05*(r-90))
def bu(r, t) = chord(r)*cos(t)
def bv(r, t) = thick(r)*sin(t)*(1 + shape(r)*0.45*cos(t)) + shape(r)*6*(1 - cos(t)*cos(t))
_blade = loft([(r, [(bu(r,0-2*pi*k/32)*cos(pitch(r)) - bv(r,0-2*pi*k/32)*sin(pitch(r)), 0 - bu(r,0-2*pi*k/32)*sin(pitch(r)) - bv(r,0-2*pi*k/32)*cos(pitch(r))) for k in range(32)]) for r in [60,100,125,140,155,170,185,200,215,230,250,275]])
  | mat("blade_black", color=(0.07,0.075,0.085), metallic=0.3, roughness=0.35)
  | cut(red(box(200,200,100,at=(0,0,CUTR+50))))
PY = 0 - 365
prop_blade = inst(_blade, at=[(0,PY,0) for k in range(3)], rot=[(0,PROP+120*k,0) for k in range(3)], group="propeller", name="prop_blade")
_sock = revolve([(0,20),(33,20),(33,72),(39,74),(39,82),(35,84),(35,90),(39,92),(39,100),(33,103),(0,103)], segs=40)
prop_hub = steel(cyl(56,72,axis=y,segs=64) | add([_sock | rot(0,PROP+120*k,0) for k in range(3)])
  | add(cyl(47,84,axis=y,segs=64)) | cut(cyl(42.3,120,axis=y,at=(0,20,0),segs=48)) | cut(cyl(31,200,axis=y,segs=48))) | move(0,PY,0) | group("propeller")
prop_dome = bronze(revolve([(31,0),(46,0),(46,9),(41,11),(41,40),(38,52),(30,62),(17,69),(0,71),(0,58),(31,46),(31,0)], segs=64) | rot(90,0,0) | move(0,PY-42,0)) | group("propeller")
_hb = steel(cyl(4.5,10,segs=6,axis=y,at=[(49*sin(d2r(a)),-37,49*cos(d2r(a))) for a in [35,60,85]]))
hub_bolt = inst(_hb, at=[(0,PY,0) for k in range(3)], rot=[(0,PROP+120*k,0) for k in range(3)], group="propeller", name="hub_bolt")
'''
for n,off,c in(('t/A',45,235),('t/B',85,235)):
    open(n+'.sculta','w').write(s.replace("PROPOFF",str(off)).replace("CUTR",str(c)))
open('t/tmpl','w').write(s)
EOF
for n in A B; do for w in front iso; do npx --no-install sculta-3d eval --strict --scene --view $w --size 1500 --render t/$n-$w.png t/$n.sculta > t/$n.log 2>&1; echo $n $w $?; grep -vE '^ +tags|^- |^inst|^diff' t/$n.log|cut -c1-400; done; done`,output:`node_modules
package.json
t
v1.sculta
v2.sculta
v3.sculta
v4.sculta
v5-front.png
v5-iso.png
v5.glb
v5.sculta
n(y,min,0) | rot(90,0,0) | move(0,-330.5,-785)) | group("stand")

# ---------- combustion in cylinder 1, spark in cylinder 3 ----------
# (both follow theta: the fire sits in the cylinder on its power stroke, the spark in the next one to fire)
FI = [i for i in range(9) if PH[i] < 125][0]
SF = S[FI]
_fire = revolve([(0,SF+57),(76.5,SF+55),(76.5,487)] + [(83*sin(d2r(t*6.7)), 455 + 83*cos(d2r(t*6.7))) for t in range(9,-1,-1)], segs=48) | cut(box(400,300,900,at=(0,-149,450))) | rot(0,40*FI,0)
combustion = _fire | mat("combustion", color=(1.0,0.42,0.06,0.78), emissive=(1.0,0.30,0.03), emissive_strength=1.2, roughness=0.9) | group("ignition")
spark = icosphere(6,2) | mat("spark", color=(0.75,0.9,1.0), emissive=(0.6,0.85,1.0), emissive_strength=4) | move(0,78*sin(d2r(50)),455+78*cos(d2r(50))) | rot(0,40*((FI+2) % 9),0) | group("ignition")

# ---------- cylinder number tags, rear cover bolts ----------
_tag = bronze(cyl(21,6,axis=y,at=(0,1
A front 1
ERR: line 265: shape(): total macro calls exceed limit (8192). Reuse one _proto mesh with at=[...] or inst() instead of calling a macro per copy
A iso 1
ERR: line 265: shape(): total macro calls exceed limit (8192). Reuse one _proto mesh with at=[...] or inst() instead of calling a macro per copy
B front 1
ERR: line 265: shape(): total macro calls exceed limit (8192). Reuse one _proto mesh with at=[...] or inst() instead of calling a macro per copy
B iso 1
ERR: line 265: shape(): total macro calls exceed limit (8192). Reuse one _proto mesh with at=[...] or inst() instead of calling a macro per copy`},{at:616,kind:`tool`,tool:`Bash`,input:`cd /work && python3 - <<'EOF'
s=open('t/tmpl').read()
i=s.index("def chord(r)"); j=s.index('  | mat("blade_black"')
s=s[:i]+'''BR = [60,100,125,140,155,170,185,200,215,230,250,275]          # stations along the blade
BS = [clamp((r-125)/60, 0, 1) for r in BR]                   # 0 = round shank, 1 = airfoil
BC = [26 + 26*clamp((r-125)/85, 0, 1) for r in BR]           # half chord
BT = [26 - 13*clamp((r-125)/85, 0, 1) for r in BR]           # half thickness
BP = [(62 - 0.05*(r-90))*pi/180 for r in BR]                 # pitch
CT = [cos(2*pi*k/32) for k in range(32)]
ST = [0 - sin(2*pi*k/32) for k in range(32)]
_blade = loft([(BR[n], [(BC[n]*CT[k]*cos(BP[n]) - (BT[n]*ST[k]*(1 + 0.45*BS[n]*CT[k]) + 6*BS[n]*ST[k]*ST[k])*sin(BP[n]),
                         0 - BC[n]*CT[k]*sin(BP[n]) - (BT[n]*ST[k]*(1 + 0.45*BS[n]*CT[k]) + 6*BS[n]*ST[k]*ST[k])*cos(BP[n])) for k in range(32)]) for n in range(12)])
'''+s[j:]
open('t/tmpl','w').write(s)
for n,off,c in(('t/A',45,235),('t/B',85,235)):
    open(n+'.sculta','w').write(s.replace("PROPOFF",str(off)).replace("CUTR",str(c)))
EOF
for n in A B; do for w in front iso; do npx --no-install sculta-3d eval --strict --scene --view $w --size 1500 --render t/$n-$w.png t/$n.sculta > t/$n.log 2>&1; echo $n $w $?; grep -vE '^ +tags|^- |^inst|^diff' t/$n.log|cut -c1-400; done; done`,output:`A front 0
OK [586.37ms] parts=29 insts=251 unit=mm
A iso 0
OK [663.62ms] parts=29 insts=251 unit=mm
B front 0
OK [610.78ms] parts=29 insts=251 unit=mm
B iso 0
OK [618.13ms] parts=29 insts=251 unit=mm`},{at:625,kind:`tool`,tool:`Read`,file:`/work/t/A-front.png`,images:[{image:`13.webp`,size:[720,720]}]},{at:626,kind:`tool`,tool:`Read`,file:`/work/t/A-iso.png`,images:[{image:`14.webp`,size:[720,720]}]},{at:626,kind:`tool`,tool:`Read`,file:`/work/t/B-iso.png`,images:[{image:`15.webp`,size:[720,720]}]},{at:648,kind:`tool`,tool:`Bash`,input:`cd /work && python3 - <<'EOF'
s=open('t/tmpl').read()
i=s.index("_ph = 487"); j=s.index("spark = icosphere")
s=s[:i]+'''# flame = irregular curling tongues that spread from the rear plug tip (0, 58, 505); inner layers are shorter and hotter
TX = [-68,-54,-37,-14,12,34,55,68,-60,30]     # tongue tips
TY = [22,-4,12,-12,4,-10,10,26,34,24]
TZ = [488,455,447,452,444,456,449,480,510,512]
TB = [-20,16,-13,10,-12,14,-15,12,8,-8]       # sideways curl
TR = [15,18,17,20,18,19,17,15,12,12]
def tongue(n, k, w) = sweep(circle2d(TR[n]*w, segs=14), bezier([(0,57,505),(TX[n]*0.35*k+TB[n]*k,57+(TY[n]-57)*0.2*k,505+(TZ[n]-505)*0.45*k),(TX[n]*0.75*k+TB[n]*k,57+(TY[n]-57)*0.7*k,505+(TZ[n]-505)*0.7*k),(TX[n]*k,57+(TY[n]-57)*k,505+(TZ[n]-505)*k)], segs=14), scales=[0.45,0.85,1.0,0.8,0.42,0.06])
def flame(k, w) = ellipsoid(30*k,20*k,24*k) | move(0,50,500) | smooth_add([tongue(n,k,w) for n in range(10)], 7*k, voxel_size=2.6*k)
flame_outer = flame(1.0,1.0) | intersect(_bore) | mat("flame_outer", color=(1.0,0.27,0.03,0.55), emissive=(1.0,0.20,0.02), emissive_strength=1.0, roughness=0.9) | rot(0,40*FI,0) | group("ignition")
flame_mid = flame(0.76,0.72) | intersect(_bore) | mat("flame_mid", color=(1.0,0.62,0.08,0.75), emissive=(1.0,0.50,0.05), emissive_strength=1.6, roughness=0.9) | rot(0,40*FI,0) | group("ignition")
flame_core = flame(0.48,0.5) | intersect(_bore) | mat("flame_core", color=(1.0,0.96,0.72), emissive=(1.0,0.88,0.50), emissive_strength=3, roughness=0.9) | rot(0,40*FI,0) | group("ignition")
'''+s[j:]
open('t/tmpl2','w').write(s)
open('t/C.sculta','w').write(s.replace("PROPOFF","45").replace("CUTR","215"))
EOF
for w in front iso; do npx --no-install sculta-3d eval --strict --scene --view $w --size 2048 --render t/C-$w.png t/C.sculta > t/C.log 2>&1; echo $?; done; grep -E '^OK|ERR|WARN|flame' t/C.log | cut -c1-300
sips -c 520 520 --cropOffset 240 760 t/C-front.png --out t/Cf.png >/dev/null; sips -c 520 520 --cropOffset 180 740 t/C-iso.png --out t/Ci.png >/dev/null`,output:`0
0
OK [1728.84ms] parts=29 insts=251 unit=mm
- flame_core: V=5854 F=11704 WT=ok NM=0 B=0 g=0 vol=27110.924 bbox=[-34.47,23.77,475.57]..[33.11,61.93,513.56] size=[67.58,38.17,37.99]
- flame_mid: V=5677 F=11354 WT=ok NM=0 B=0 g=1 vol=97870.952 bbox=[-54.26,4.26,459.34]..[52.21,66.53,519.62] size=[106.47,62.27,60.27]
- flame_outer: V=5282 F=10560 WT=ok NM=0 B=0 g=0 vol=224586.416 bbox=[-71.01,-12.47,443.71]..[68.86,71.07,524.95] size=[139.87,83.54,81.25]`},{at:657,kind:`tool`,tool:`Read`,file:`/work/t/Cf.png`,images:[{image:`16.webp`,size:[520,520]}]},{at:657,kind:`tool`,tool:`Read`,file:`/work/t/Ci.png`,images:[{image:`17.webp`,size:[520,520]}]},{at:670,kind:`tool`,tool:`Bash`,input:`cd /work && cat > t/fl.py <<'EOF'
s=open('t/tmpl2').read()
i=s.index("TX = ["); j=s.index("spark = icosphere")
s=s[:i]+'''TX = [-70,-44,-10,24,58,-52,46]          # tongue tips
TY = [14,-6,-10,-6,8,24,30]
TZ = [476,446,441,450,464,512,508]
TB = [-16,14,-14,12,-14,6,-6]            # sideways curl
TR = [21,25,26,25,22,15,14]
def tongue(n, k, w) = sweep(circle2d(TR[n]*w, segs=14), bezier([(0,54,502),(TX[n]*0.35*k+TB[n]*k,54+(TY[n]-54)*0.2*k,502+(TZ[n]-502)*0.4*k),(TX[n]*0.8*k+TB[n]*k,54+(TY[n]-54)*0.7*k,502+(TZ[n]-502)*0.75*k),(TX[n]*k,54+(TY[n]-54)*k,502+(TZ[n]-502)*k)], segs=14), scales=[0.6,0.95,1.0,0.9,0.62,0.12])
def flame(k, w, sd) = ellipsoid(40*k,30*k,27*k) | move(0,38+14*(1-k),496) | smooth_add([tongue(n,k,w) for n in range(7)], 12*k, voxel_size=3.6*k) | deform("noise", amount=4*k, scale=0.055/k, octaves=2, seed=sd)
flame_outer = flame(1.0,1.0,3) | intersect(_bore) | smooth(80) | mat("flame_outer", color=(0.98,0.25,0.03,0.6), emissive=(1.0,0.20,0.02), emissive_strength=1.0, roughness=0.9) | rot(0,40*FI,0) | group("ignition")
flame_mid = flame(0.74,0.74,5) | intersect(_bore) | smooth(80) | mat("flame_mid", color=(1.0,0.66,0.08,0.8), emissive=(1.0,0.52,0.05), emissive_strength=1.6, roughness=0.9) | rot(0,40*FI,0) | group("ignition")
flame_core = flame(0.46,0.52,8) | intersect(_bore) | smooth(80) | mat("flame_core", color=(1.0,0.97,0.78), emissive=(1.0,0.90,0.55), emissive_strength=3, roughness=0.9) | rot(0,40*FI,0) | group("ignition")
'''+s[j:]
open('t/D.sculta','w').write(s.replace("PROPOFF","45").replace("CUTR","215"))
EOF
cat > t/f.sh <<'EOF'
cd /work
for w in front iso; do npx --no-install sculta-3d eval --strict --scene --view $w --size 2048 --render t/D-$w.png t/D.sculta > t/D.log 2>&1; echo $?; done; grep -E '^OK|ERR|WARN|flame' t/D.log | cut -c1-300
sips -c 420 420 --cropOffset 240 820 t/D-front.png --out t/Df.png >/dev/null; sips -c 420 420 --cropOffset 210 800 t/D-iso.png --out t/Di.png >/dev/null
EOF
python3 t/fl.py; zsh t/f.sh`,output:`3
3
ERR: line 246: invariant violation on 'flame_outer': self-intersecting surface on result (faces of one shell pass through each other) near (6.328, 15.294, 455.229); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)
Warning: t/D-front.png not a valid file - skipping
Warning: t/D-iso.png not a valid file - skipping`},{at:678,kind:`tool`,tool:`Bash`,input:`cd /work && sed -i '' 's/ | deform("noise", amount=4\\*k, scale=0.055\\/k, octaves=2, seed=sd)//; s/def flame(k, w, sd)/def flame(k, w)/; s/flame(1.0,1.0,3)/flame(1.0,1.0)/; s/flame(0.74,0.74,5)/flame(0.74,0.74)/; s/flame(0.46,0.52,8)/flame(0.46,0.52)/' t/fl.py && python3 t/fl.py && zsh t/f.sh`,output:`0
0
OK [4419.93ms] parts=29 insts=251 unit=mm
- flame_core: V=3650 F=7296 WT=ok NM=0 B=0 g=0 vol=41822.006 bbox=[-36.61,23.48,471.70]..[27.19,63.17,512.66] size=[63.80,39.69,40.96]
- flame_mid: V=3464 F=6924 WT=ok NM=0 B=0 g=0 vol=155565.398 bbox=[-58.06,5.32,454.30]..[43.37,68.37,519.69] size=[101.44,63.05,65.39]
- flame_outer: V=3145 F=6286 WT=ok NM=0 B=0 g=0 vol=361468.563 bbox=[-74.82,-11.80,438.85]..[59.08,73.64,526.82] size=[133.90,85.44,87.97]`},{at:694,kind:`tool`,tool:`Read`,file:`/work/t/Df.png`,images:[{image:`18.webp`,size:[420,420]}]},{at:695,kind:`tool`,tool:`Read`,file:`/work/t/Di.png`,images:[{image:`19.webp`,size:[420,420]}]},{at:695,kind:`tool`,tool:`Bash`,input:`cd /work && for i in 1 2 3 4; do npx --no-install sculta-3d eval --strict --scene t/D.sculta | head -1; done; uptime`,output:`OK [1719.31ms] parts=29 insts=251 unit=mm
OK [1767.29ms] parts=29 insts=251 unit=mm
OK [1416.33ms] parts=29 insts=251 unit=mm
OK [1192.77ms] parts=29 insts=251 unit=mm
 13:49:09  up 5 days 14:47,  15 users,  load average: 83.45, 54.11, 35.04`},{at:710,kind:`tool`,tool:`Bash`,input:`cd /work && sed -i '' 's/0.9,0.62,0.12\\]/0.82,0.45,0.05]/; s/TX = \\[-70,-44,-10,24,58,-52,46\\]/TX = [-72,-46,-12,24,68,-54,52]/; s/TZ = \\[476,446,441,450,464,512,508\\]/TZ = [474,443,438,446,464,513,507]/; s/12\\*k, voxel_size=3.6\\*k/9*k, voxel_size=3.8*k/; s/color=(1.0,0.66,0.08,0.8)/color=(1.0,0.66,0.06,0.5)/; s/color=(1.0,0.97,0.78)/color=(1.0,0.95,0.62)/; s/(0.98,0.25,0.03,0.6)/(0.98,0.27,0.02,0.55)/' t/fl.py && python3 t/fl.py && zsh t/f.sh`,output:`0
0
OK [1088.00ms] parts=29 insts=251 unit=mm
- flame_core: V=3138 F=6272 WT=ok NM=0 B=0 g=0 vol=37478.809 bbox=[-35.80,24.49,472.12]..[31.04,62.63,512.24] size=[66.83,38.14,40.12]
- flame_mid: V=3017 F=6030 WT=ok NM=0 B=0 g=0 vol=139377.833 bbox=[-56.92,6.99,454.00]..[49.70,67.34,518.69] size=[106.62,60.34,64.69]
- flame_outer: V=2787 F=5570 WT=ok NM=0 B=0 g=0 vol=329026.075 bbox=[-74.68,-9.55,438.85]..[66.49,72.34,525.57] size=[141.17,81.89,86.72]`},{at:716,kind:`tool`,tool:`Read`,file:`/work/t/Df.png`,images:[{image:`20.webp`,size:[420,420]}]},{at:717,kind:`tool`,tool:`Read`,file:`/work/t/Di.png`,images:[{image:`21.webp`,size:[420,420]}]},{at:717,kind:`tool`,tool:`Read`,file:`/work/t/D-front.png`,images:[{image:`22.webp`,size:[720,720]}]},{at:728,kind:`tool`,tool:`Bash`,input:`cd /work
for p in 35 52 ; do sed "s/PROP = theta + 45/PROP = theta + $p/" t/D.sculta > t/P$p.sculta; grep -n '^PROP =' t/P$p.sculta; npx --no-install sculta-3d eval --strict --scene --view front --size 2048 --render t/P$p.png t/P$p.sculta | grep -E '^OK|ERR|WARN'; sips -c 700 800 --cropOffset 600 640 t/P$p.png --out t/P$p-c.png >/dev/null; done`,output:`259:PROP = theta + 35
OK [1130.84ms] parts=29 insts=251 unit=mm
259:PROP = theta + 52
OK [1322.53ms] parts=29 insts=251 unit=mm`},{at:728,kind:`tool`,tool:`Read`,file:`/work/t/D-iso.png`,images:[{image:`23.webp`,size:[720,720]}]},{at:736,kind:`tool`,tool:`Read`,file:`/work/t/P35-c.png`,images:[{image:`24.webp`,size:[720,630]}]},{at:736,kind:`tool`,tool:`Read`,file:`/work/t/P52-c.png`,images:[{image:`25.webp`,size:[720,630]}]},{at:743,kind:`tool`,tool:`Bash`,input:`cd /work
sed 's/215/205/g' t/D.sculta | diff t/D.sculta - ; ls v6.sculta 2>/dev/null; rg -n 'TODO|PROPOFF|CUTR' t/D.sculta
sed 's/215/205/g' t/D.sculta > v6.sculta
for w in front iso; do npx --no-install sculta-3d eval --strict --scene --view $w --size 2048 --render v6-$w.png v6.sculta | grep -E '^OK|ERR|WARN'; done
npx --no-install sculta-3d eval --strict --scene --out v6.glb v6.sculta | grep -E '^OK|ERR|WARN'; ls -la v6*
npx --no-install sculta-3d eval --strict --scene --critique v6.sculta > t/v6crit.log 2>&1; echo crit $?; rg -i 'intersect|prop|flame|blade|hub|dome' t/v6crit.log | cut -c1-260 | head -40
rg -n '^theta' v6.sculta
for a in 0 120 200 330 470 640; do sed "s/^theta = .*/theta = $a/" v6.sculta > t/th.sculta; echo "$a $(npx --no-install sculta-3d eval --strict --scene t/th.sculta 2>&1 | grep -E '^OK|ERR|WARN')"; done`,output:`152,153c152,153
< nose = case(revolve([(262,112),(262,126),(250,127),(244,150),(215,190),(160,222),(100,240),(92,250),(92,286),(54,286),(54,275),(78,275),(78,245),(62,245),(62,236),(96,226),(150,209),(205,180),(231,146),(241,112),(262,112)], segs=72) | rot(90,0,0)) | cut(_sector) | group("case")
< blower = case(revolve([(0,118),(228,118),(232,130),(232,185),(215,200),(140,225),(135,232),(135,300),(120,312),(0,312)], segs=72) | rot(-90,0,0) | cut(cyl(56,40,axis=y,at=(0,118,0)))) | group("case")
---
> nose = case(revolve([(262,112),(262,126),(250,127),(244,150),(205,190),(160,222),(100,240),(92,250),(92,286),(54,286),(54,275),(78,275),(78,245),(62,245),(62,236),(96,226),(150,209),(205,180),(231,146),(241,112),(262,112)], segs=72) | rot(90,0,0)) | cut(_sector) | group("case")
> blower = case(revolve([(0,118),(228,118),(232,130),(232,185),(205,200),(140,225),(135,232),(135,300),(120,312),(0,312)], segs=72) | rot(-90,0,0) | cut(cyl(56,40,axis=y,at=(0,118,0)))) | group("case")
260c260
< BR = [60,100,125,140,155,170,185,200,215,230,250,275]          # stations along the blade
---
> BR = [60,100,125,140,155,170,185,200,205,230,250,275]          # stations along the blade
270c270
<   | cut(red(box(200,200,100,at=(0,0,215+50))))
---
>   | cut(red(box(200,200,100,at=(0,0,205+50))))
OK [3092.24ms] parts=29 insts=251 unit=mm
OK [1668.73ms] parts=29 insts=251 unit=mm
OK [1383.50ms] parts=29 insts=251 unit=mm
-rw-r--r-- 1 user wheel 2344855 12月 29 13:49 v6-front.png
-rw-r--r-- 1 user wheel 2071924 12月 29 13:50 v6-iso.png
-rw-r--r-- 1 user wheel 3784632 12月 29 13:50 v6.glb
-rw-r--r-- 1 user wheel   24056 12月 29 13:49 v6.sculta
crit 0
- flame_core: V=3138
... (4,723 文字を省略) ...
nterpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: exhaust_ring<->exhaust_stub_5: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: exhaust_ring<->exhaust_stub_6: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: exhaust_ring<->exhaust_stub_7: parts volumetrically interpenetrate (add clearance or boolean-union)
5:theta = 55            # crank angle, degrees after cylinder 1 firing TDC (cylinder 3 is then 25 deg before TDC: ignition)
0 OK [1123.74ms] parts=29 insts=251 unit=mm
120 OK [1408.86ms] parts=29 insts=251 unit=mm
200 OK [1073.60ms] parts=29 insts=251 unit=mm
330 OK [1707.93ms] parts=29 insts=251 unit=mm
470 OK [1665.26ms] parts=29 insts=251 unit=mm
640 OK [1816.65ms] parts=29 insts=251 unit=mm`},{at:783,kind:`tool`,tool:`Bash`,input:`cd /work
sed 's/at=(0,0,215+50)/at=(0,0,205+50)/; s/voxel_size=3.8\\*k/voxel_size=4.6*k/' t/D.sculta > v7.sculta
diff t/D.sculta v7.sculta; echo ---; diff v5.sculta v7.sculta | grep -c '^<'; diff v5.sculta v7.sculta | grep '^<' | cut -c1-160
uptime
for i in 1 2 3 4 5; do for v in v5 v7; do echo "$v $(npx --no-install sculta-3d eval --strict --scene $v.sculta | grep -E '^OK|ERR|WARN')"; done; done
npx --no-install sculta-3d eval --strict --scene --out v7.glb v7.sculta | grep -E '^OK|ERR|WARN'
for w in front iso; do npx --no-install sculta-3d eval --strict --scene --view $w --size 2048 --render v7-$w.png v7.sculta | grep -E '^OK|ERR|WARN'; done
for v in v5 v7; do npx --no-install sculta-3d eval --strict --scene --critique $v.sculta 2>&1 | grep -E '^lint' | sort > t/$v.lint; done; echo "new lints:"; diff t/v5.lint t/v7.lint | cut -c1-240
for a in 0 80 160 240 320 400 480 560 640; do sed "s/^theta = .*/theta = $a/" v7.sculta > t/th.sculta; npx --no-install sculta-3d eval --strict --scene --critique t/th.sculta 2>&1 > t/th.log; echo "$a $(grep -E '^OK|ERR' t/th.log) $(grep '^lint' t/th.log | grep -E 'prop|hub_bolt|flame|piston|rod' | cut -c1-140)"; done
sips -c 420 420 --cropOffset 240 820 v7-front.png --out t/Df.png >/dev/null`,output:`245c245
< def flame(k, w) = ellipsoid(40*k,30*k,27*k) | move(0,38+14*(1-k),496) | smooth_add([tongue(n,k,w) for n in range(7)], 9*k, voxel_size=3.8*k)
---
> def flame(k, w) = ellipsoid(40*k,30*k,27*k) | move(0,38+14*(1-k),496) | smooth_add([tongue(n,k,w) for n in range(7)], 9*k, voxel_size=4.6*k)
270c270
<   | cut(red(box(200,200,100,at=(0,0,215+50))))
---
>   | cut(red(box(200,200,100,at=(0,0,205+50))))
---
2
< _fire = revolve([(0,SF+57),(76.5,SF+55),(76.5,487)] + [(83*sin(d2r(t*6.7)), 455 + 83*cos(d2r(t*6.7))) for t in range(9,-1,-1)], segs=48) | cut(box(400,300,900
< combustion = _fire | mat("combustion", color=(1.0,0.42,0.06,0.78), emissive=(1.0,0.30,0.03), emissive_strength=1.2, roughness=0.9) | group("ignition")
 13:50:29  up 5 days 14:49,  15 users,  load average: 64.77, 54.40, 36.80
v5 OK [966.25ms] parts=25 insts=245 unit=mm
v7 OK [955.70ms] parts=29 insts=251 unit=mm
v5 OK [774.09ms] parts=25 insts=245 unit=mm
v7 OK [1266.83ms] parts=29 insts=251 unit=mm
v5 OK [513.87ms] parts=25 insts=245 unit=mm
v7 OK [1024.51ms] parts=29 insts=251 unit=mm
v5 OK [502.60ms] parts=25 insts=245 unit=mm
v7 OK [1124.51ms] parts=29 insts=251 unit=mm
v5 OK [563.28ms] parts=25 insts=245 unit=mm
v7 OK [1231.40ms] parts=29 insts=251 unit=mm
OK [1077.45ms] parts=29 insts=251 unit=mm
OK [976.81ms] parts=29 insts=251 unit=mm
OK [901.99ms] parts=29 insts=251 unit=mm
new lints:
58,60d57
< lint[WARN|PART_INTERSECTION]: combustion<->plug_rear_0: parts volumetrically interpenetrate (add clearance or boolean-union)
< lint[WARN|PART_INTERSECTION]: combustion<->valve_ex_0: parts volumetrically interpenetrate (add clearance or boolean-union)
< lint[WARN|PART_INTERSECTION]: combustion<->valve_in_0: parts volumetrically interpenetrate (add clearance or boolean-union)
95a93,97
> lint[WARN|PART_INTERSECTION]: flame_core<->flame_mid: parts volumetrically interpenetrate (add clearance or boolean-union)
...
(全体で 33.1KB。モデルに渡ったのは先頭だけ)`},{at:857,kind:`tool`,tool:`Bash`,input:`cd /work
diff t/v5.lint t/v7.lint | grep '^>' | cut -c1-110
echo; /tmp/bx5wkpqst.txt
grep -oE '^[0-9]+ (OK|ERR)[^(]*unit=mm' $f
grep -oE 'PART_INTERSECTION\\]: [a-z_0-9]+<->[a-z_0-9]+' $f | sed 's/.*: //; s/_[0-9]*<->/<->/; s/_[0-9]*$//' | sort | uniq -c`,output:`> lint[WARN|PART_INTERSECTION]: flame_core<->flame_mid: parts volumetrically interpenetrate (add clearance or 
> lint[WARN|PART_INTERSECTION]: flame_core<->flame_outer: parts volumetrically interpenetrate (add clearance o
> lint[WARN|PART_INTERSECTION]: flame_mid<->flame_outer: parts volumetrically interpenetrate (add clearance or
> lint[WARN|PART_INTERSECTION]: flame_mid<->plug_rear_0: parts volumetrically interpenetrate (add clearance or
> lint[WARN|PART_INTERSECTION]: flame_outer<->plug_rear_0: parts volumetrically interpenetrate (add clearance 
> lint[WARN|PART_INTERSECTION]: hub_bolt_0<->prop_hub: parts volumetrically interpenetrate (add clearance or b
> lint[WARN|PART_INTERSECTION]: hub_bolt_1<->prop_hub: parts volumetrically interpenetrate (add clearance or b
> lint[WARN|PART_INTERSECTION]: hub_bolt_2<->prop_hub: parts volumetrically interpenetrate (add clearance or b
> lint[WARN|PART_INTERSECTION]: prop_blade_0<->prop_hub: parts volumetrically interpenetrate (add clearance or
> lint[WARN|PART_INTERSECTION]: prop_blade_1<->prop_hub: parts volumetrically interpenetrate (add clearance or
> lint[WARN|PART_INTERSECTION]: prop_blade_2<->prop_hub: parts volumetrically interpenetrate (add clearance or

0 OK [918.17ms] parts=29 insts=251 unit=mm
80 OK [895.55ms] parts=29 insts=251 unit=mm
160 OK [897.29ms] parts=29 insts=251 unit=mm
240 OK [1067.69ms] parts=29 insts=251 unit=mm
320 OK [905.49ms] parts=29 insts=251 unit=mm
400 OK [934.66ms] parts=29 insts=251 unit=mm
480 OK [3972.69ms] parts=29 insts=251 unit=mm
560 OK [3074.85ms] parts=29 insts=251 unit=mm
640 OK [1941.62ms] parts=29 insts=251 unit=mm
      1 combustion<->plug_rear
      1 combustion<->valve_ex
      1 combustion<->valve_in
     10 flame_core<->flame_mid
     10 flame_core<->flame_outer
     10 flame_mid<->flame_outer
     10 flame_mid<->plug_rear
     10 flame_outer<->plug_rear
     18 head_full<->pushrod_tube
     30 hub_bolt<->prop_hub
     72 knuckle<->master_rod
     18 nose<->pushrod_tube
     30 prop_blade<->prop_hub
     18 pushrod_tube<->tappet_boss`},{at:858,kind:`tool`,tool:`Read`,file:`/work/v7-front.png`,images:[{image:`28.webp`,size:[720,720]}]},{at:858,kind:`tool`,tool:`Read`,file:`/work/t/Df.png`,images:[{image:`26.webp`,size:[420,420]}]},{at:858,kind:`tool`,tool:`Read`,file:`/work/v7-iso.png`,images:[{image:`27.webp`,size:[720,720]}]},{at:872,kind:`say`,text:`最終版は v7 です。v5 は変更していません。

- スクリプト: /work/v7.sculta
- モデル: /work/v7.glb
- 斜めの画像 (看板向き): /work/v7-iso.png
- 正面の画像: /work/v7-front.png

v6 (v6.sculta, v6.glb, v6-iso.png, v6-front.png) は使わないでください。ブレードの長さを一括置換で変えたときに、クランクケースの寸法まで変わってしまった失敗版です。v7 で直しました。

変えた所 (v5 との比較):
1. 1 番気筒の燃焼: 燃焼室を埋めていた塊をやめ、奥側の点火プラグの先から広がる不揃いな炎の舌にした。淡い黄色の芯、黄、半透明のオレンジの 3 層で、先端はピストンの頭に向かって伸びる。周りに隙間があるので、燃え広がる途中に見える。
2. プロペラ: 軸の先に 3 枚羽根のハブ、真鍮色のドーム、根元の近くで切った黒いブレードを付けた。ブレードにはねじれと翼型の断面があり、切り口はほかの断面と同じ赤。クランク角に連動して回る。

確認したこと:
- \`eval --strict --scene\` に通る。v7 の通常ビルドは 8 回測って 0.9 から 1.3 秒 (v5 は同じ条件で 0.5 から 1.0 秒)。
- クランク角を 0 から 640 度まで 80 度刻みの 9 通りに変えても strict に通り、ピストン、ロッド、プロペラに意図しない干渉の警告はない。ピストンとクランクの計算は v5 のまま。

残っている気になる点:
- 正面から見ると、9 番と 4 番のロッドの根元寄りの一部がブレードに重なる。ピストンは隠れない。斜めからはロッドとクランクがよく見えるが、奥の 7 番気筒の一部がブレードとハブに隠れる。
- 斜めからは、炎の一部が排気バルブの陰になる。
- 測定中はマシンの負荷が高く、干渉チェック付きの実行では 2 回 3 秒を超えた (4.0 秒と 3.1 秒)。ブラウザでのビルド時間は測っていない。
- 正面の画像には v5 と同じ小さな点々が出る。描画側の問題に見えるが、原因は確かめていない。

作業フォルダの t/ には、途中の試作と確認用の画像が残っています。`}]};export{e as default};