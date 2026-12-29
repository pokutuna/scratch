var e={model:`claude-opus-5-6`,seconds:1117,tools:74,outputTokens:89115,steps:[{at:0,kind:`ask`,text:"岬に立つ灯台のジオラマを 3D で作って。岩場、灯台守の家、桟橋と小舟、波のある海まで入れて、台座に載った模型のように見せて。\nギャラリーに飾るサンプルなので、見た人が「すごい」と思う出来を目指して。\n\n作業環境:\n- 作業フォルダは /work 。このフォルダの外のファイルは読み書きしない\n- 3D モデリングの CLI `sculta-3d` が入っている。作業フォルダで `npx --no-install sculta-3d` で動く。使い方は `sculta-3d --help`、`sculta-3d spec`、node_modules/sculta-3d/AGENTS.md にある\n- スクリプトは v1.sculta、v2.sculta のように、作り直すたびに新しい番号で保存する。前の版は上書きしない\n- 画像に描画して自分の目で確かめ、納得できるまで直す\n- 最終版は `eval --strict` に通り、ビルドが 3 秒以内に終わること (ブラウザでも動かすため)\n- 終わったら、最終版のファイル名と、工夫した所、残っている気になる点を短く報告して"},{at:3,kind:`tool`,tool:`Bash`,input:`cd /work; ls -la; npx --no-install sculta-3d --help; wc node_modules/sculta-3d/AGENTS.md; cat node_modules/sculta-3d/AGENTS.md`,output:'total 4\ndrwxr-xr-x 4 user wheel 128 12月 29 13:35 .\ndrwxr-xr-x 9 user wheel 288 12月 29 13:35 ..\ndrwxr-xr-x 4 user wheel 128 12月 29 13:35 node_modules\n-rw-r--r-- 1 user wheel  33 12月 29 13:35 package.json\nsculta 0.6.0 (WASM) — pure-Rust headless 3D polyhedral modeling engine for AI agents\n\nUSAGE:\n  sculta eval [--dialect|-d pipe|compact] [--unit|-u UNIT] [--strict|--no-strict] [--json] [--critique] [--profile general|mechanical|print|visual] [--raw-box] [--scene] [--pivot origin|center|base] [--smooth DEG] [--out|-o FILE] [--render PNG] [--draw SVG] [--size PX] [--view quad|front|back|right|left|top|iso] [file|-]\n  sculta lint [--dialect|-d pipe|compact] [--unit|-u UNIT] [--strict|--no-strict] [--json] [--critique] [--profile general|mechanical|print|visual] [--raw-box] [--scene] [--pivot origin|center|base] [--smooth DEG] [--out|-o FILE] [--render PNG] [--draw SVG] [--size PX] [--view quad|front|back|right|left|top|iso] [file|-]\n  sculta render [--dialect|-d pipe|compact] [--unit|-u UNIT] [--strict|--no-strict] [--json] [--critique] [--profile general|mechanical|print|visual] [--raw-box] [--scene] [--pivot origin|center|base] [--smooth DEG] (--out|-o|--render PNG) [--draw SVG] [--size PX] [--view quad|front|back|right|left|top|iso] [file|-]\n  sculta draw [--dialect|-d pipe|compact] [--unit|-u UNIT] [--strict|--no-strict] [--json] [--critique] [--profile general|mechanical|print|visual] [--raw-box] [--scene] [--pivot origin|center|base] [--smooth DEG] (--out|-o|--draw SVG) [--render PNG] [--size PX] [--view quad|front|back|right|left|top|iso] [file|-]\n  sculta inspect [--unit|-u UNIT] [--yup|--no-yup] [--json] <file>\n  sculta spec [--dialec\n... (11,019 文字を省略) ...\nGB in `.glb`).\n- **Exporting for downstream tools:** Use `.glb` for web/Blender/Three.js (glTF 2.0 Y-up, sRGB→linear PBR materials + `alphaMode: "BLEND"` + `KHR_materials_transmission`/`emissive_strength` + LSCM UVs via `unwrap()`; pass `--scene` / `scene: true` for multi-part scenes), analytic B-Rep `.step` (watertight ISO 10303-21 AP214 solid lifting planes, cylinders, cones, spheres, and tori with exact intersection curves; supports multi-solid `--scene`), `.3mf`/`.stl` for 3D printing (model in mm? start the script with `units("mm")` so `.3mf`/`.step` declare millimetres; `.3mf` supports multi-object `--scene`; `.stl`/`.obj` have no unit field and keep model units; `.obj` supports multi-object `o <name>` `--scene`), `.svg` for dimensioned blueprints (supports `--scene` / `scene: true`), and `.blend` via Blender bridge.'},{at:3,kind:`tool`,tool:`Bash`,input:`cd /work; npx --no-install sculta-3d spec`,output:`Sculta-Pipe (Z-up, watertight, default m; scalars persist; # comment, // floor-div):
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
Topics: patterns(multi-part hero props,visual refinement) deform(solidify,deform,map_surface,smooth_add/cut) curves(bezier,nurbs,sweep,rect2d/fillet2d/cut2d) uv(unwrap,tangents,decimate,vcolor) remesh(remesh,repair,bisect,load) scene(group,inst,assert,swing_clear) stdlib(cbore,heatset,snap,gusset,hinge,d_shaft,oring) limits`},{at:9,kind:`tool`,tool:`Bash`,input:`cd /work; for t in patterns deform curves uv remesh scene limits; do echo "=== $t"; npx --no-install sculta-3d spec --topic $t; done; ls -R node_modules/sculta-3d | head -80`,output:`=== patterns
Sculta-Pipe // Modeling Patterns for Complex Multi-Part & Organic/Mechanical Props:
1. Silhouette-first contoured bodies: build side/plan profiles with \`fillet2d([(x,z,r),...], segs=6)\` + \`extrude2d(..., -w/2, w/2, plane="xz")\` (and \`plane="yz"\` for end profiles, or \`intersect()\` two orthogonal profiles for sculpted grips/cases/ergonomic shells) instead of stacking raw boxes.
2. Conformal curved-surface detailing: wrap/project flat detail meshes (knurling, checkering, ribs, bezels, \`text3d\`, vents) onto curved bodies with \`detail | map_surface(target, mode="project"|"wrap"|"radial", offset=-0.2)\` (negative \`offset\` embeds cleanly for \`add\`/\`cut\`).
3. Functional decomposition & material separation: split real-world assemblies into named sub-parts (body, moving/trim hardware, translucent glass/lenses, fasteners) with distinct \`mat(name, color=, metallic=, roughness=)\` finishes and \`group("sub/part")\` hierarchy; use \`inst(proto, at=[...], rot=[...])\` for repeated screws/pins/ticks.
4. Clean parametric reuse: define reusable \`def\` macros, use inline \`a if cond else b\` and nested/filtered comprehensions \`[e for i in range(nx) for j in range(ny) if cond]\` for checker grids, serrations, and radial patterns; keep helpers prefixed with \`_\`.
5. 2–3 pass visual refinement (targeted patches): render \`--strict --critique --profile visual --scene --view quad --size 1024\`, inspect the PNG visually, and patch only the lines that need better proportions, bevels, contacts, or secondary/tertiary detail (do not rewrite the whole file). If \`--critique\` prints no \`lint[...]\` lines, lint is already clean (\`0\` findings) — skip any separate \`sculta l
... (8,370 文字を省略) ...
RCH_HILLCLIMB.md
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
sculta.wasm`},{at:15,kind:`tool`,tool:`Bash`,input:`cd /work; cat node_modules/sculta-3d/docs/reference/language-and-formats.md; cat node_modules/sculta-3d/docs/how-to/transparent-glb-materials.md | head -60; which ffmpeg magick python3 blender`,error:!0,output:'Exit code 1\n# Language, units, and formats reference\n\nAuthoritative specification for Sculta\'s two modeling dialects, semantic selectors, progressive topic extensions, unit system, and import/export formats (`v0.6.0`). For the exact live compiled prompt text, run `sculta spec` or `npx sculta-3d spec`.\n\n## Coordinate system and evaluation rules\n\n- **Axes**: Right-handed Z-up internally. `glTF` (`.glb`) export automatically converts to Y-up (`[x, z, -y]`).\n- **Default unit**: `1.0` equals one meter (`Unit::Meter`) unless overridden by `units("...")`, `--unit`, JS `{ unit }`, or HTTP `unit`.\n- **Export target**: The last assigned or modified part exports by default unless a specific `part` or multi-part `scene` export/render (`scene: true` / `--scene` for `.glb`, `.blend`, `.obj`, `.3mf`, `.stl`, `.step`, `.png`, or `.svg`) is requested.\n- **Variables & scope**: Scalar variables persist across stateful `eval` calls (such as MCP sessions) and roll back with `tx`. Mesh variables prefixed with `_` (for example `_tmp = ...`) stay local to the script and do not pollute `scene.parts` or `scene: true` exports. Use `del("name")` to delete a named part from `scene.parts`.\n- **Comments** start with `#` and run to the end of the line in both dialects. Put one on its own line or after a statement such as `base = box(4, 2, 0.4)  # plate`. Sculta-Pipe keeps a quoted `#` as text, uses `//` for floor division and rejects `/* */` comments.\n- **Undo and rollback** apply to the session. A successful edit creates one undo step for the entire `eval_script` call. Read-only queries and checkpoints leave the undo stack unchanged. If a statement fails or violates st\n... (7,540 文字を省略) ...\nructured `R × C` sweep/loft/sheet, and LSCM UVs with `0` inverted UV triangles. |\n| Analytic B-Rep & quad topology (`extras.sculta_surfaces`, `sculta_tri_surfaces`, `quad_tris`) | Yes | Yes | Preserves analytic surface tags (including revolved `Sphere` and `Torus` arcs) and polygonal quad pairs across Sculta ↔ Hullyeah `.glb` handoffs. |\n| Normals (`NORMAL`) & tangents (`TANGENT`) | Dropped | Recomputed on export | By default, angle-weighted normals smooth edges under 35 degrees. Use `\\| smooth(angle)` or `\\| flat()` on a part. A standalone `smooth(...)` or `flat()` sets the scene default. Primitives with UVs get tangents, including those with imported UVs. Use `\\| unwrap(...)` or `\\| tangents(...)` to generate them. |\n| Vertex colors (`COLOR_0`) | Yes | Yes, for parts that have them | `\\| vcolor(...)` paints per-corner co'},{at:55,kind:`tool`,tool:`Bash`,input:`cd /work; mkdir -p test; which node; 
sed -n '/vcolor/p;/noise/p;/sheet/p;/loft/p;/scatter/p' node_modules/sculta-3d/docs/reference/language-and-formats.md | cut -c1-1500 | head -40
cat > test/a.sculta <<'E'
t = loft([(-3+j*0.5, [(-4+i*0.25, 0.3*sin(i*0.8+j)) for i in range(33)]+[(4,-2),(-4,-2)]) for j in range(13)]) | rot(90,0,0) | move(0,0,0) | mat("w",color=(0.1,0.45,0.55),alpha=0.7) 
bx = box(1,1,3,at=(3,-2,1)) | mat("r",color=(0.8,0.1,0.1))
by = box(1,1,3,at=(-3,2,1)) | vcolor(ramp=[(0,(1,0,0)),(1,(0,1,0)),(2,(0,0,1))])
em = sphere(0.7,at=(0,0,-1)) | mat("e",color=(1,0.8,0.3),emissive=(1,0.7,0.2))
E
time npx --no-install sculta-3d eval --strict --critique --profile visual --scene --render test/a.png --size 1000 --out test/a.glb test/a.sculta`,output:"/opt/homebrew/bin/node\n| `loft` | `loft([(z, [(x, y), ...]), ...])` | Equal-size profiles connect their original corners directly. With different vertex counts, `segs` (default 24, range 8–128) sets the ring size. Shorter profiles gain points along edges, longer ones are resampled by perimeter and may lose corners. Use `exact=true` to reject mismatched counts. |\n| UV coordinates (`TEXCOORD_0`) | Yes | Yes | Imported UVs are kept, with the `KHR_texture_transform` of the material's images applied to them; `\\| unwrap(...)` generates analytic `{Plane, Cylinder, Cone, Sphere, Torus}` (exact polar paper-cone sectors, 6-chart gnomonic Cube-Sphere, 4-quadrant torus strips), structured `R × C` sweep/loft/sheet, and LSCM UVs with `0` inverted UV triangles. |\n| UV coordinates (`TEXCOORD_0`) | Yes | Yes | Imported UVs are kept, with the `KHR_texture_transform` of the material's images applied to them; `\\| unwrap(...)` generates analytic `{Plane, Cylinder, Cone, Sphere, Torus}` (exact polar paper-cone sectors, 6-chart gnomonic Cube-Sphere, 4-quadrant torus strips), structured `R × C` sweep/loft/sheet, and LSCM UVs with `0` inverted UV triangles. |\n| Vertex colors (`COLOR_0`) | Yes | Yes, for parts that have them | `\\| vcolor(...)` paints per-corner colors. Moving, rotating, scaling, `smooth()`, `mirror()`, `decimate()` and booleans (`add`, `cut`, `intersect`) preserve them. Booleans interpolate colors on split faces. Faces from an unpainted part keep their material color. |\nOK [36.05ms] parts=4\n- bx: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=3.000 bbox=[2.50,-2.50,-0.50]..[3.50,-1.50,2.50] size=[1.00,1.00,3.00]\n  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)\n- by: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=3.000 bbox=[-3.50,1.50,-0.50]..[-2.50,2.50,2.50] size=[1.00,1.00,3.00]\n  tags: back(1) bottom(1) front(1) left(1) right(1) top(1)\n- em: V=482 F=512 WT=ok NM=0 B=0 g=0 vol=1.414 bbox=[-0.70,-0.70,-1.70]..[0.70,0.70,-0.30] size=[1.40,1.40,1.40]\n  tags: surface(512)\n- t: V=455 F=422 WT=ok NM=0 B=0 g=0 vol=96.001 bbox=[-4.00,-3.00,-2.00]..[4.00,3.00,0.30] size=[8.00,6.00,2.30]\n  tags: bottom(1) loft(420) top(1)\ndiff: +bx (vol=3.000); +by (vol=3.000); +em (vol=1.414); +t (vol=96.001)\nnpx --no-install sculta-3d eval --strict --critique --profile visual --scene   0.83s user 0.25s system 97% cpu 1.107 total"},{at:59,kind:`tool`,tool:`Read`,file:`/work/test/a.png`,images:[{image:`01.webp`,size:[720,720]}]},{at:99,kind:`tool`,tool:`Bash`,input:`cd /work; cat > view.mjs <<'E'
// 確認用の GLB レンダラ: node view.mjs in.glb out.png yaw pitch dist tx,ty,tz [w h fov]  (Z-up 座標で指定)
import fs from 'fs'; import zlib from 'zlib';
const [,, inp, out, yaw=-45, pitch=25, dist=50, tgt='0,0,3', W0=1200, H0=900, fov=28]=process.argv;
const SS=2, W=W0*SS, H=H0*SS;
const b=fs.readFileSync(inp); const jl=b.readUInt32LE(12); const g=JSON.parse(b.subarray(20,20+jl)); const bin=b.subarray(20+jl+8);
const CT={5121:[Uint8Array,1],5123:[Uint16Array,2],5125:[Uint32Array,4],5126:[Float32Array,4]}, NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
function acc(i){const a=g.accessors[i],v=g.bufferViews[a.bufferView],[T,s]=CT[a.componentType],n=NC[a.type];const st=v.byteStride||s*n,o=(v.byteOffset||0)+(a.byteOffset||0);const r=new T(a.count*n);
 for(let k=0;k<a.count;k++)for(let c=0;c<n;c++){const p=o+k*st+c*s;r[k*n+c]=T===Float32Array?bin.readFloatLE(p):T===Uint32Array?bin.readUInt32LE(p):T===Uint16Array?bin.readUInt16LE(p):bin[p]}
 r.norm=a.normalized?(s===1?255:65535):1;r.n=n;return r}
const mul=(a,b)=>{const r=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r};
function local(n){if(n.matrix)return n.matrix;const t=n.translation||[0,0,0],q=n.rotation||[0,0,0,1],s=n.scale||[1,1,1];const [x,y,z,w]=q;
 return [(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1]}
const P=[],N=[],C=[],M=[];const mats=g.materials||[{}];const cache={};
function walk(i,m){const n=g.nodes[i];m=mul(m,local(n));if(n.mesh!=null)for(const p of g.meshes[n.mesh].primitives){const k=p.attributes.POSITION+'_'+p.indices;const d=cache[k]||={pos:acc(p.attributes.POSITION),nor:acc(p.attributes.NORMAL),idx:p.indices!=null?acc(p.indices):null,col:p.attributes.COLOR_0!=null?acc(p.attributes.COLOR_0):null};
 const cnt=d.idx?d.idx.length:d.pos.length/3;const mt=mats[p.material||0];const bc=mt.pbrMetallicRoughness?.baseColorFactor||[1,1,1,1];
 for(let q=0;q<cnt;q++){const v=d.idx?d.idx[q]:q;const x=d.pos[v*3],y=d.pos[v*3+1],z=d.pos[v*3+2];const X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],Z=m[2]*x+m[6]*y+m[10]*z+m[14];P.push(X,-Z,Y);
  const a=d.nor[v*3],e=d.nor[v*3+1],f=d.nor[v*3+2];let nx=m[0]*a+m[4]*e+m[8]*f,ny=m[1]*a+m[5]*e+m[9]*f,nz=m[2]*a+m[6]*e+m[10]*f;const l=Math.hypot(nx,ny,nz)||1;N.push(nx/l,-nz/l,ny/l);
  const c=[bc[0],bc[1],bc[2]];if(d.col)for(let k=0;k<3;k++)c[k]*=d.col[v*d.col.n+k]/d.col.norm;C.push(...c);if(q%3===0)M.push(mt)}}
 for(const c of n.children||[])walk(c,m)}
for(const r of g.scenes[g.scene||0].nodes)walk(r,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const T=M.length;console.log('tris',T,'nodes',g.nodes.length,'KB',b.length>>10);
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const yr=yaw*Math.PI/180,pr=pitch*Math.PI/180,tg=tgt.split(',').map(Number);const dir=[Math.cos(yr)*Math.cos(pr),Math.sin(yr)*Math.cos(pr),Math.sin(pr)];const eye=tg.map((t,i)=>t+dir[i]*dist);
const F=dir.map(x=>-x),R=norm(cross(F,[0,0,1])),U=cross(R,F),fl=H/2/Math.tan(fov*Math.PI/360);
const sun=norm([0.25,-0.75,0.95]),sr=norm(cross(sun,[0,0,1])),su=cross(sr,sun),SM=3000,ex=22,sm=new Float32Array(SM*SM).fill(-1e9);
function rast(w,h,xs,ys,cb){const x0=Math.max(0,Math.ceil(Math.min(...xs))),x1=Math.min(w-1,Math.floor(Math.max(...xs))),y0=Math.max(0,Math.ceil(Math.min(...ys))),y1=Math.min(h-1,Math.floor(Math.max(...ys)));const ar=(xs[1]-xs[0])*(ys[2]-ys[0])-(xs[2]-xs[0])*(ys[1]-ys[0]);if(!ar)return;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const a=((xs[1]-x)*(ys[2]-y)-(xs[2]-x)*(ys[1]-y))/ar,b=((xs[2]-x)*(ys[0]-y)-(xs[0]-x)*(ys[2]-y))/ar,c=1-a-b;if(a>=-1e-6&&b>=-1e-6&&c>=-1e-6)cb(x,y,a,b,c)}}
const vp=(t,k)=>[P[(t*3+k)*3],P[(t*3+k)*3+1],P[(t*3+k)*3+2]];
const alpha=m=>m.alphaMode==='BLEND'?(m.pbrMetallicRoughness?.baseColorFactor?.[3]??1):1;
for(let t=0;t<T;t++){if(alpha(M[t])<1)continue;const v=[0,1,2].map(k=>vp(t,k)),d=v.map(p=>dot(p,sun));rast(SM,SM,v.map(p=>(dot(p,sr)/ex+1)*SM/2),v.map(p=>(dot(p,su)/ex+1)*SM/2),(x,y,a,b,c)=>{const z=a*d[0]+b*d[1]+c*d[2],i=y*SM+x;if(z>sm[i])sm[i]=z})}
const img=new Float32Array(W*H*3),zb=new Float32Array(W*H).fill(0);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=y/H;img.set([0.62-0.25*t,0.68-0.27*t,0.74-0.27*t],(y*W+x)*3)}
function draw(t){const m=M[t],al=alpha(m),v=[0,1,2].map(k=>vp(t,k)),r=v.map(p=>p.map((c,i)=>c-eye[i])),z=r.map(p=>dot(p,F));if(Math.min(...z)<0.1)return;const xs=r.map((p,i)=>W/2+dot(p,R)/z[i]*fl),ys=r.map((p,i)=>H/2-dot(p,U)/z[i]*fl);
 const em=m.emissiveFactor||[0,0,0],es=m.extensions?.KHR_materials_emissive_strength?.emissiveStrength??1,me=m.pbrMetallicRoughness?.metallicFactor??1,ro=m.pbrMetallicRoughness?.roughnessFactor??1;
 rast(W,H,xs,ys,(x,y,a,b,c)=>{const iz=a/z[0]+b/z[1]+c/z[2],i=y*W+x;if(iz<=zb[i])return;const w=[a/z[0]/iz,b/z[1]/iz,c/z[2]/iz],q=t*9;let n=[0,1,2].map(k=>w[0]*N[q+k]+w[1]*N[q+3+k]+w[2]*N[q+6+k]);n=norm(n);const p=[0,1,2].map(k=>w[0]*v[0][k]+w[1]*v[1][k]+w[2]*v[2][k]),V=norm(p.map((e,k)=>eye[k]-e));if(dot(n,V)<0&&al>=1&&m.doubleSided)n=n.map(e=>-e);
  let sh=0;const px=(dot(p,sr)/ex+1)*SM/2,py=(dot(p,su)/ex+1)*SM/2,dz=dot(p,sun)+0.06;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const ix=Math.round(px+dx*1.3),iy=Math.round(py+dy*1.3);if(ix<0||iy<0||ix>=SM||iy>=SM||sm[iy*SM+ix]<dz)sh+=1/9}
  const nl=Math.max(0,dot(n,sun))*sh,hm=0.5+0.5*n[2],Hh=norm(V.map((e,k)=>e+sun[k])),sp=Math.pow(Math.max(0,dot(n,Hh)),2/(ro*ro*ro*ro+0.002))*(1-ro)*1.2*sh,fr=Math.pow(1-Math.max(0,dot(n,V)),5)*(1-ro)*0.6;
  const o=[0,1,2].map(k=>{const cc=w[0]*C[q+k]+w[1]*C[q+3+k]+w[2]*C[q+6+k];const amb=[0.36,0.42,0.52][k]*hm+[0.2,0.17,0.14][k]*(1-hm);return cc*(1-0.4*me)*(nl*[1.45,1.35,1.18][k]+amb)+(sp+fr)*(me?cc*1.6:1)*[1,0.97,0.9][k]*(me?1.2:0.7)+em[k]*es});
  const A=Math.min(1,al+fr);for(let k=0;k<3;k++)img[i*3+k]=al<1?img[i*3+k]*(1-A)+o[k]*A:o[k];if(al>=1)zb[i]=iz})}
const tr=[];for(let t=0;t<T;t++){if(alpha(M[t])<1){const c=[0,1,2].map(k=>(vp(t,0)[k]+vp(t,1)[k]+vp(t,2)[k])/3);
 const v=[0,1,2].map(k=>vp(t,k)),n=cross(v[1].map((e,i)=>e-v[0][i]),v[2].map((e,i)=>e-v[0][i]));if(dot(n,c.map((e,i)=>eye[i]-e))>0)tr.push([Math.hypot(...c.map((e,i)=>e-eye[i])),t])}else draw(t)}
tr.sort((a,b)=>b[0]-a[0]);for(const [,t] of tr)draw(t);
const o=Buffer.alloc((W0*3+1)*H0);const tm=x=>{x*=0.95;x=x*(2.51*x+0.03)/(x*(2.43*x+0.59)+0.14);return Math.max(0,Math.min(1,x))**(1/2.2)};
for(let y=0;y<H0;y++)for(let x=0;x<W0;x++)for(let k=0;k<3;k++){let s=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++)s+=tm(img[((y*SS+j)*W+x*SS+i)*3+k]);o[y*(W0*3+1)+1+x*3+k]=s/SS/SS*255}
const crc=b=>zlib.crc32(b),ch=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const x=Buffer.concat([Buffer.from(t),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(x));return Buffer.concat([l,x,c])};
const ih=Buffer.alloc(13);ih.writeUInt32BE(+W0,0);ih.writeUInt32BE(+H0,4);ih[8]=8;ih[9]=2;
fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(o)),ch('IEND',Buffer.alloc(0))]));
E
sed -i '' 's/^const SS=2, W=W0\\*SS, H=H0\\*SS;/const SS=2, W=W0*SS, H=H0*SS;/' view.mjs
time node view.mjs test/a.glb test/a2.png -45 25 30 0,0,0 800 600`,output:`tris 1890 nodes 4 KB 51
node view.mjs test/a.glb test/a2.png -45 25 30 0,0,0 800 600  0.70s user 0.04s system 126% cpu 0.582 total`},{at:103,kind:`tool`,tool:`Bash`,input:`cd /work; rg -n -i 'noise|scatter|vcolor|sheet\\(|taper' node_modules/sculta-3d/docs/reference/*.md node_modules/sculta-3d/README.md node_modules/sculta-3d/skills/sculta/SKILL.md node_modules/sculta-3d/llms.txt | cut -c1-900 | head -30
cat > test/b.sculta <<'E'
# cliff test
n=64
_c = loft([(z, [((5+0.5*sin(3*a*2*pi/n)+1.2*noise(cos(a*2*pi/n)*2,sin(a*2*pi/n)*2,z*0.8)-z*0.2)*cos(a*2*pi/n),(5+0.5*sin(3*a*2*pi/n)+1.2*noise(cos(a*2*pi/n)*2,sin(a*2*pi/n)*2,z*0.8)-z*0.2)*sin(a*2*pi/n)) for a in range(n)]) for z in range(8)])
rock = _c | intersect(box(12,8,20)) | vcolor(ramp=[(0,(0.1,0.1,0.1)),(1,(0.3,0.35,0.2)),(4,(0.6,0.5,0.4))]) | flat()
b = icosphere(1,2,at=(9,0,0)) | deform("noise",amount=0.35,scale=0.8,seed=3) | flat()
E
npx --no-install sculta-3d eval --strict --scene --render test/b.png --size 1000 --out test/b.glb test/b.sculta;node view.mjs test/b.glb test/b2.png -45 25 40 0,0,3 800 600`,output:'node_modules/sculta-3d/llms.txt:67:  - `sheet([[(x,y,z),...],...], t=0.02)` (thickened surface through a grid of points)\nnode_modules/sculta-3d/llms.txt:75:- Use `vcolor(color=(0.2,0.5,0.8))` for vertex colors and `tangents()` for tangents. See `sculta spec --topic uv` and `sculta spec --topic scene`.\nnode_modules/sculta-3d/docs/reference/language-and-formats.md:59:| `cone` | `cone(r0, r1, h, segs=32)` | Tapered frustum or cone when `r1=0`. |\nnode_modules/sculta-3d/docs/reference/language-and-formats.md:72:| `sweep` | `sweep(profile2d, path3d, scale_end=1.0, twist=0.0, closed=false)` | Parallel-transport 3D rail sweep with optional taper and twist. |\nnode_modules/sculta-3d/docs/reference/language-and-formats.md:144:| `deform` | `deform` | `solidify(t, offset=-1.0, open_top=false)`, `deform("bend"\\|"twist"\\|"taper", axis=, angle=, factor=, subdivs=)`, `deform("curve", path=, axis=, subdivs=)`, `deform("lattice", corners=[8 Vec3 points in (x,y,z) bit order])`, `smooth_add`/`smooth_cut`/`smooth_intersect` |\nnode_modules/sculta-3d/docs/reference/language-and-formats.md:218:| Vertex colors (`COLOR_0`) | Yes | Yes, for parts that have them | `\\| vcolor(...)` paints per-corner colors. Moving, rotating, scaling, `smooth()`, `mirror()`, `decimate()` and booleans (`add`, `cut`, `intersect`) preserve them. Booleans interpolate colors on split faces. Faces from an unpainted part keep their material color. |\nOK [62.74ms] parts=2\n- b: V=162 F=320 WT=ok NM=0 B=0 g=0 vol=4.122 bbox=[7.99,-1.01,-1.06]..[10.03,1.05,0.99] size=[2.04,2.06,2.05]\n  tags: surface(320)\n- rock: V=426 F=848 WT=ok NM=0 B=0 g=0 vol=477.835 bbox=[-5.73,-4.00,0.00]..[5.78,4.00,7.00] size=[11.52,8.00,7.00]\n  tags: back(56) bottom(36) front(31) loft(668) top(57)\ndiff: +b (vol=4.122); +rock (vol=477.835)\ntris 1168 nodes 2 KB 98'},{at:107,kind:`tool`,tool:`Read`,file:`/work/test/a2.png`,images:[{image:`02.webp`,size:[720,540]}]},{at:108,kind:`tool`,tool:`Read`,file:`/work/test/b2.png`,images:[{image:`03.webp`,size:[720,540]}]},{at:114,kind:`tool`,tool:`Bash`,input:`cd /work; node -e '
const b=require("fs").readFileSync("test/a.glb");const jl=b.readUInt32LE(12);const g=JSON.parse(b.subarray(20,20+jl));const bin=b.subarray(20+jl+8);
console.log(JSON.stringify(g.nodes),JSON.stringify(g.materials));for(const m of g.meshes)for(const p of m.primitives)if(p.attributes.COLOR_0!=null){const a=g.accessors[p.attributes.COLOR_0],v=g.bufferViews[a.bufferView];console.log(JSON.stringify(a),JSON.stringify(v));const o=(v.byteOffset||0)+(a.byteOffset||0);console.log([...bin.subarray(o,o+32)])}'`,output:`[{"extras":{"sculta":{"components":1,"non_manifold_edges":0,"pivot":"origin","size":[1,1,3],"tris":12,"watertight":true}},"mesh":0,"name":"bx"},{"extras":{"sculta":{"components":1,"non_manifold_edges":0,"pivot":"origin","size":[1,1,3],"tris":12,"watertight":true}},"mesh":1,"name":"by"},{"extras":{"sculta":{"components":1,"non_manifold_edges":0,"pivot":"origin","size":[1.4,1.4,1.4],"tris":960,"watertight":true}},"mesh":2,"name":"em"},{"extras":{"sculta":{"components":1,"non_manifold_edges":0,"pivot":"origin","size":[8,6,2.29997355803218],"tris":906,"watertight":true}},"mesh":3,"name":"t"}] [{"name":"r","pbrMetallicRoughness":{"baseColorFactor":[0.6038274168968201,0.010022825561463833,0.010022825561463833,1],"metallicFactor":0,"roughnessFactor":0.5}},{"emissiveFactor":[1,0.4479884207248688,0.03310476243495941],"name":"e","pbrMetallicRoughness":{"baseColorFactor":[1,0.6038274168968201,0.07323896884918213,1],"metallicFactor":0,"roughnessFactor":0.5}},{"alphaMode":"BLEND","name":"w","pbrMetallicRoughness":{"baseColorFactor":[0.010022825561463833,0.17064493894577026,0.2632734179496765,0.699999988079071],"metallicFactor":0,"roughnessFactor":0.5}}]
{"bufferView":5,"componentType":5123,"count":24,"normalized":true,"type":"VEC4"} {"buffer":0,"byteLength":192,"byteOffset":1224,"target":34962}
[
  0,   0,   0,   0, 255, 255, 255, 255, 0,
  0,   0,   0, 255, 255, 255, 255,   0, 0,
  0,   0, 255, 255, 255, 255,   0,   0, 0,
  0, 255, 255, 255, 255
]`},{at:185,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/const mt=mats\\[p.material||0\\];/const mt=p.material==null?{pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.6}}:mats[p.material];/' view.mjs
S="npx --no-install sculta-3d eval --strict --scene"
t(){ echo "--- $1"; printf '%s\\n' "$2" > test/t.sculta; $=S --out test/t.glb test/t.sculta 2>&1 | grep -v tags | cut -c1-260; }
t boxes-at 'a = box(0.2,0.3,0.05,at=[(i*0.21,j*0.31,0) for i in range(20) for j in range(20)])'
t overl-at 'a = box(0.25,0.3,0.05,at=[(i*0.21,j*0.31,0) for i in range(20) for j in range(20)])'
t listrot 'a = [box(0.2,0.3,0.05,rot=(20+3*rand(i,j),0,0),at=(i*0.21,j*0.31,j*0.1)) for i in range(20) for j in range(9)]'
t rotlist 'a = box(0.2,0.3,0.05,at=[(i*0.4,0,0) for i in range(20)],rot=[(i*9,0,0) for i in range(20)])'
t inst 'a = inst(box(0.2,0.3,0.05),at=[(i*0.4,0,0) for i in range(20)],rot=[(i*9,0,0) for i in range(20)])
b = inst(box(0.2,0.3,0.05)|mat("k",color=(1,0,0)),at=[(i*0.4,1,0) for i in range(20)],scale=[(1+i*0.1,1,1) for i in range(20)])'
t nurbs '_o = nurbs([(0,0,0),(5,0,0),(5,5,0),(0,5,0)],segs=20)
a = loft([(z,[(x*(1+z*0.1),y+0.1*noise(x,y,z)) for (x,y,q) in _o]) for z in range(4)])
b = loft([(z,[(x*s,y) for (x,y,q) in _o]) for (z,s) in [(5,1),(6,0.5)]])'
t sheetc 'def w(x,y)=0.3*sin(x)+0.2*noise(x,y)
a = sheet([[(x*0.5,y*0.5,w(x*0.5,y*0.5)) for x in range(20)] for y in range(3)],t=0.03) | mat("f",color=(1,1,1))
b = box(1,1,1,at=(0,0,5)) | mat("wt",color=(1,1,1),alpha=0.5) | vcolor(ramp=[(4,(1,0,0)),(6,(0,1,0))])
c = text3d("CAPE LIGHT - 1887",height=1,depth=0.1)'
node -e 'const b=require("fs").readFileSync("test/t.glb");const jl=b.readUInt32LE(12);const g=JSON.parse(b.subarray(20,20+jl));console.log(JSON.stringify(g.materials))'
t bignoise 'a = loft([(-9+j*0.4,[(-12+i*0.35,0.2*sin(i*0.35*2+j)+0.1*noise(i*0.3,j*0.3)) for i in range(69)]+[(11.8,-3),(-12,-3)]) for j in range(46)]) | rot(90,0,0)'`,output:`--- boxes-at
OK [40.44ms] parts=1
- a: V=3200 F=2400 WT=ok NM=0 B=0 g=0 vol=1.200 bbox=[-0.10,-0.15,-0.03]..[4.09,6.04,0.03] size=[4.19,6.19,0.05]
diff: +a (vol=1.200)
--- overl-at
OK [269.22ms] parts=1
- a: V=3200 F=6320 WT=ok NM=0 B=0 g=0 vol=1.272 bbox=[-0.12,-0.15,-0.03]..[4.12,6.04,0.03] size=[4.24,6.19,0.05]
diff: +a (vol=1.272)
--- listrot
WARN: line 1: 'a' holds a list of meshes; a list is not a part and is not exported. Combine it into one part with a = union([...]), or call it _a if it is only a helper.
ERR: operation failed: cannot export empty scene to GLB
--- rotlist
ERR: line 1: box(): expected 3-tuple (x, y, z)
--- inst
OK [18.74ms] parts=0 insts=20
instances: 20 (1 proto: inst x20)
--- nurbs
OK [21.64ms] parts=2
- a: V=84 F=65 WT=ok NM=0 B=0 g=0 vol=51.470 bbox=[0.00,0.03,0.00]..[4.88,5.05,3.00] size=[4.88,5.03,3.00]
- b: V=42 F=23 WT=ok NM=0 B=0 g=0 vol=11.144 bbox=[0.00,0.00,5.00]..[3.75,5.00,6.00] size=[3.75,5.00,1.00]
diff: +a (vol=51.470); +b (vol=11.144)
--- sheetc
OK [35.79ms] parts=3
- a: V=120 F=118 WT=ok NM=0 B=0 g=0 vol=0.301 bbox=[-0.00,-0.00,-0.25]..[9.50,1.00,0.43] size=[9.51,1.00,0.68]
- b: V=8 F=6 WT=ok NM=0 B=0 g=0 vol=1.000 bbox=[-0.50,-0.50,4.50]..[0.50,0.50,5.50] size=[1.00,1.00,1.00]
- c: V=928 F=696 WT=ok NM=0 B=0 g=0 vol=0.373 bbox=[-7.21,-0.50,0.00]..[7.21,0.50,0.10] size=[14.42,0.99,0.10]
diff: +a (vol=0.301); +b (vol=1.000); +c (vol=0.373)
[{"name":"f","pbrMetallicRoughness":{"baseColorFactor":[1,1,1,1],"metallicFactor":0,"roughnessFactor":0.5}},{"alphaMode":"BLEND","name":"wt","pbrMetallicRoughness":{"baseColorFactor":[1,1,1,0.5],"metallicFactor":0,"roughnessFactor":0.5}}]
--- bignoise
OK [62.10ms] parts=1
- a: V=3266 F=3197 WT=ok NM=0 B=0 g=0 vol=1306.849 bbox=[-12.00,-9.00,-3.00]..[11.80,9.00,0.28] size=[23.80,18.00,3.28]
diff: +a (vol=1306.849)`},{at:196,kind:`tool`,tool:`Bash`,input:`cd /work; 
S="npx --no-install sculta-3d eval --strict --scene"
t(){ echo "--- $1"; printf '%s\\n' "$2" > test/t.sculta; $=S --out test/t.glb test/t.sculta 2>&1 | grep -v tags | cut -c1-260; }
t union 'a = union([box(0.2,0.3,0.05,rot=(20+3*rand(i,j),0,0),at=(i*0.21,j*0.31,j*0.1)) for i in range(20) for j in range(9)])'
t union-ov 'a = union([box(0.25,0.36,0.05,rot=(20+3*rand(i,j),0,0),at=(i*0.21,j*0.31,j*0.1)) for i in range(20) for j in range(9)])'
t ico 'a = union([icosphere(0.5,1,at=(i*0.8,0,0)) | scale(1,1+0.2*i,1) for i in range(9)]) | deform("noise",amount=0.2,scale=1) | flat()
_p = icosphere(1,2)|deform("noise",amount=0.35,scale=0.8,seed=3)|flat()|mat("r",color=(.4,.4,.4))
g1 = inst(_p,name="rk",at=[(i,5,0) for i in range(9)],rot=[(i*40,i*30,0) for i in range(9)],scale=[(1+.1*i,1,1) for i in range(9)])'
node -e 'const b=require("fs").readFileSync("test/t.glb");const jl=b.readUInt32LE(12);const g=JSON.parse(b.subarray(20,20+jl));console.log(JSON.stringify(g).slice(0,3000))'`,output:`--- union
OK [48.98ms] parts=1
- a: V=1440 F=1584 WT=ok NM=0 B=0 g=0 vol=0.540 bbox=[-0.10,-0.15,-0.08]..[4.09,2.63,0.88] size=[4.19,2.78,0.96]
diff: +a (vol=0.540)
--- union-ov
ERR: eval: invariant violation on 'scene': SCULTA_BOOLEAN_APPROXIMATE: Boolean used a shifted tool. Maximum measured vertex displacement=9.315438493e-4 model units. Output error can be larger, and contact or topology may change. Failing seam near (2.126, 1.085
--- ico
ERR: line 1: invariant violation on 'a': self-intersecting surface on result (faces of one shell pass through each other) near (0.327, -0.247, -0.204); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)
{"accessors":[{"bufferView":0,"componentType":5126,"count":4320,"max":[4.090000152587891,0.8812659382820129,0.14948397874832153],"min":[-0.10000000149011612,-0.08149499446153641,-2.6294875144958496],"type":"VEC3"},{"bufferView":1,"componentType":5126,"count":4320,"type":"VEC3"},{"bufferView":2,"componentType":5123,"count":6480,"type":"SCALAR"}],"asset":{"extras":{"sculta_unit":"m","sculta_version":"0.6.0","sculta_yup":true},"generator":"sculta-core 0.6.0","version":"2.0"},"bufferViews":[{"buffer":0,"byteLength":51840,"byteOffset":0,"target":34962},{"buffer":0,"byteLength":51840,"byteOffset":51840,"target":34962},{"buffer":0,"byteLength":12960,"byteOffset":103680,"target":34963}],"buffers":[{"byteLength":116640}],"meshes":[{"extras":{"sculta_surfaces":[{"k":"plane","n":[-1,0,0],"o":[-0.1,0,0],"x":[0,0.9274624780481904,0.3739162363587732]},{"k":"plane","n":[0,-0.3739162363587732,0.9274624780481904],"o":[0,-0.05608743545381597,0.13911937170722857],"x":[0,-0.92746247804819
... (1,183 文字を省略) ...
[0,0.9294021985485386,0.36906849409444736]},{"k":"plane","n":[-1,0,0],"o":[-0.1,0.2,-0.62],"x":[0,0.9256223789102715,0.378448426685182]},{"k":"plane","n":[0,-0.378448426685182,0.9256223789102715],"o":[0,0.14323273599722272,-0.4811566431634592],"x":[0,-0.9256223789102715,-0.378448426685182]},{"k":"plane","n":[0,0.9256223789102715,0.378448426685182],"o":[0,0.2231405594727568,-0.6105387893328704],"x":[0,-0.378448426685182,0.9256223789102715]},{"k":"plane","n":[0,-0.9256223789102715,-0.378448426685182],"o":[0,0.17685944052724323,-0.6294612106671296],"x":[0,0.378448426685182,-0.9256223789102715]},{"k":"plane","n":[0,0.378448426685182,-0.9256223789102715],"o":[0,0.2567672640027773,-0.7588433568365407],"x":[0,0.9256223789102715,0.378448426685182]},{"k":"plane","n":[-1,0,0],"o":[-0.1,0.30000000000000004,-0.93],"x":[0,0.92914988769`},{at:277,kind:`tool`,tool:`Bash`,input:`cd /work; cat > v1.sculta <<'E'
# 岬の灯台ジオラマ (Z-up, 台座 24 x 18, 海面 z=0)
# ---------- 地形 ----------
_o = nurbs([(-16,15,0),(-16,-0.6,0),(-13,-0.4,0),(-10.5,-1.3,0),(-8,-0.8,0),(-5.6,-0.2,0),(-3.4,-0.5,0),(-1,-1.9,0),(2,-2.4,0),(4.6,-2.2,0),(7.2,-0.9,0),(8.3,1.4,0),(7.6,3.6,0),(5.2,5.1,0),(2.6,5.7,0),(0.4,7.2,0),(-1.2,9.4,0),(-2.4,12,0),(-4,15,0)],segs=104)
_box = box(24,18,14,at=(0,0,3.8))
def dx(x,y,z)=0.75*noise(x*0.75,y*0.75,z*0.45,1)+0.3*noise(x*2.1,y*2.1,z*1.4,5)
def dy(x,y,z)=0.75*noise(x*0.75,y*0.75,z*0.45,2)+0.3*noise(x*2.1,y*2.1,z*1.4,6)
rock = loft([(z,[(-4+(x+4)*s+0.75*noise(x*0.75,y*0.75,z*0.45,1)+0.35*noise(x*2.1,y*2.1,z*1.4,5), 5+(y-5)*s+0.75*noise(x*0.75,y*0.75,z*0.45,2)+0.35*noise(x*2.1,y*2.1,z*1.4,6)) for (x,y,q) in _o]) for (z,s) in [(-3.2,1.2),(-2,1.15),(-1,1.11),(-0.35,1.08),(0.15,1.07),(0.32,1.035),(0.95,1.03),(1.1,1.0),(1.8,0.995),(1.95,1.015),(2.6,1.005),(2.75,0.975),(3.45,0.97),(3.6,0.985),(4.1,0.98),(4.3,0.95)]]) | intersect(_box) | mat("rock",color=(1,1,1),roughness=0.95) | vcolor(ramp=[(-3.2,(0.17,0.2,0.2)),(-0.2,(0.16,0.19,0.17)),(0.25,(0.25,0.27,0.2)),(0.5,(0.42,0.38,0.31)),(1.0,(0.56,0.49,0.40)),(1.8,(0.50,0.42,0.34)),(2.0,(0.70,0.61,0.49)),(2.7,(0.64,0.54,0.43)),(3.4,(0.55,0.46,0.37)),(3.7,(0.74,0.65,0.53)),(4.2,(0.62,0.52,0.40))]) | flat()
grass = loft([(z,[(-4+(x+4)*s+0.75*noise(x*0.75,y*0.75,1.9,1)+0.3*noise(x*1.7,y*1.7,3,8)*s, 5+(y-5)*s+0.75*noise(x*0.75,y*0.75,1.9,2)+0.3*noise(x*1.7,y*1.7,3,9)*s) for (x,y,q) in _o]) for (z,s) in [(4.08,0.985),(4.3,0.992),(4.45,0.96),(4.54,0.86),(4.6,0.65),(4.62,0.3)]]) | intersect(_box) | mat("grass",color=(1,1,1),roughness=1) | vcolor(ramp=[(4.05,(0.36,0.33,0.16)),(4.3,(0.44,0.52,0.20)),(4.5,(0.42,0.58,0.24)),(4.62,(0.36,0.55,0.25))]) | smooth(40)
seabed = loft([(-9+j*0.9,[(-12+i*0.8,-2.55+0.35*noise(i*0.4,j*0.4)+0.12*sin(i*1.7+j)) for i in range(31)]+[(12,-3.2),(-12,-3.2)]) for j in range(21)]) | rot(90,0,0) | mat("sand",color=(0.66,0.58,0.42),roughness=1)
_rk = icosphere(1,2) | deform("noise",amount=0.45,scale=0.9,seed=3) | flat() | mat("boulder",color=(0.43,0.39,0.33),roughness=0.95)
_rk2 = icosphere(1,1) | deform("noise",amount=0.4,scale=1.1,seed=8) | flat() | mat("wetrock",color=(0.23,0.24,0.21),roughness=0.6)
stack = inst(_rk,name="stack",at=[(10,2.6,0.1),(10.3,2.3,1.1),(9.3,-1.9,0),(-1.2,-3,0),(6.6,-2.9,0.1),(8.9,4.6,0)],rot=[(0,0,20),(20,0,80),(0,10,140),(5,0,200),(0,0,300),(0,0,45)],scale=[(1.1,0.9,1.9),(0.6,0.6,1.1),(0.8,0.65,0.8),(0.9,0.7,0.6),(1.1,0.8,0.9),(0.9,0.8,0.7)])
skerry = inst(_rk2,name="skerry",at=[(8+0.9*cos(i*1.3)+rand(i,3)*1.6,-2.3+rand(i,4)*8,-0.1) for i in range(14)]+[(-2.6+rand(i,5)*9,-2.6-rand(i,6)*0.9,-0.12) for i in range(14)]+[(3.2+rand(i,7)*6,6.0+rand(i,9)*1.6,-0.1) for i in range(7)],rot=[(i*50,i*37,i*71) for i in range(35)],scale=[(0.22+0.3*rand(i,1),0.2+0.25*rand(i,2),0.2+0.25*rand(i,3)) for i in range(35)])
# ---------- 海 ----------
def w(x,y)=0.42*pow(0.5+0.5*sin(1.45*(-0.55*x+0.83*y)+1.6*noise(x*0.2,y*0.2)),1.8)-0.18+0.07*sin(2.3*x+1.1*y)*noise(x*0.5,y*0.5,3)+0.05*noise(x*1.4,y*1.4,7)
sea = loft([(-8.97+j*0.39,[(-11.97+i*0.342,0.42*pow(0.5+0.5*sin(1.45*(-0.55*(-11.97+i*0.342)+0.83*(8.97-j*0.39))+1.6*noise((-11.97+i*0.342)*0.2,(8.97-j*0.39)*0.2)),1.8)-0.18+0.07*sin(2.3*(-11.97+i*0.342)+1.1*(8.97-j*0.39))*noise((-11.97+i*0.342)*0.5,(8.97-j*0.39)*0.5,3)+0.05*noise((-11.97+i*0.342)*1.4,(8.97-j*0.39)*1.4,7)) for i in range(71)]+[(11.97,-3.1),(-11.97,-3.1)]) for j in range(47)]) | rot(90,0,0) | mat("sea",color=(1,1,1),alpha=0.8,roughness=0.12) | vcolor(ramp=[(-3.1,(0.02,0.15,0.24)),(-0.3,(0.04,0.33,0.42)),(0.05,(0.08,0.45,0.52)),(0.3,(0.45,0.78,0.76))]) | smooth(70)
_foam = mat(box(1,1,1),"foam",color=(0.95,0.98,0.98),roughness=0.9)
_ib = box(23.9,17.9,4)
foam = sheet([[(-4+(x+4)*s+0.7*noise(x*0.75,y*0.75,0,1)+k*noise(x*2.6,y*2.6,1), 5+(y-5)*s+0.7*noise(x*0.75,y*0.75,0,2)+k*noise(x*2.6,y*2.6,2), w(-4+(x+4)*s+0.7*noise(x*0.75,y*0.75,0,1)+k*noise(x*2.6,y*2.6,1),5+(y-5)*s+0.7*noise(x*0.75,y*0.75,0,2)+k*noise(x*2.6,y*2.6,2))+0.03) for (x,y,q) in _o] for (s,k) in [(1.04,0),(1.09,0.2),(1.13,0.7)]],t=0.04) | intersect(_ib) | mat("foam",color=(0.95,0.98,0.98),roughness=0.9) | smooth(60)
# ---------- 台座 ----------
plinth = loft([(z,rect2d(24+2*d,18+2*d,r=0.25,segs=4)) for (z,d) in [(-5.4,0.75),(-5.25,0.85),(-4.75,0.85),(-4.6,0.7),(-4.5,0.55),(-4.0,0.5),(-3.55,0.5),(-3.45,0.42),(-3.4,0.3),(-3.18,0.3),(-3.1,0.2)]]) | mat("walnut",color=(0.27,0.15,0.085),roughness=0.38)
plate = extrude2d(rect2d(6.6,0.62,r=0.12),0,0.06) | rot(90,0,0) | move(0,-9.48,-4.05) | mat("brass",color=(0.83,0.64,0.30),metallic=0.95,roughness=0.28)
plate_text = text3d("CAPE STRATA LIGHT",height=0.3,depth=0.05) | rot(90,0,0) | move(0,-9.53,-4.05) | mat("engrave",color=(0.12,0.08,0.05),roughness=0.6)
# ---------- 灯台 ----------
tx=3.7
ty=1.7
tz=4.5
def R(h)=0.86+0.56*pow(max(0,1-h/8.4),1.5)
def band(a,n)=revolve([(0,a)]+[(R(a+0.3*(j//4))-(0.028 if j%4==0 or j%4==3 else 0),a+0.3*(j//4)+(0 if j%4==0 else 0.025 if j%4==1 else 0.275 if j%4==2 else 0.3)) for j in range(4*n)]+[(0,a+0.3*n)],segs=48)
tower_white = union([band(0,7),band(4.2,7)|move(0,0,0.0)]) | move(tx,ty,tz) | mat("limewash",color=(0.93,0.91,0.86),roughness=0.8)
tower_red = union([band(2.1,7),band(6.3,7)]) | move(tx,ty,tz) | mat("signalred",color=(0.72,0.12,0.09),roughness=0.6)
_stone = box(1,1,1)
tower_foot = revolve([(0,-0.5),(2.0,-0.5),(2.0,0.1),(1.93,0.16),(1.72,0.16),(1.72,0.4),(1.65,0.46),(0,0.46)],segs=16) | move(tx,ty,tz) | mat("granite",color=(0.52,0.50,0.47),roughness=0.9) | flat()
gallery = revolve([(0,8.3),(0.9,8.3),(1.0,8.42),(1.02,8.5),(1.12,8.62),(1.42,8.7),(1.46,8.74),(1.46,8.84),(1.42,8.87),(0,8.87)],segs=48) | move(tx,ty,tz) | mat("limewash",color=(0.93,0.91,0.86),roughness=0.8)
_corb = extrude2d([(0.8,8.05),(0.95,8.1),(1.3,8.6),(1.3,8.72),(0.8,8.72)],-0.05,0.05,plane="xz") | mat("iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5)
corbel = inst(_corb,name="corbel",at=[(tx,ty,tz) for i in range(16)],rot=[(0,0,i*22.5) for i in range(16)])
_iron = mat(box(1,1,1),"iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5)
gal_rail = torus(1.36,0.022,segs=48,rings=6,at=[(0,0,9.42),(0,0,9.24),(0,0,9.06)]) | move(tx,ty,tz) | mat("iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5)
gal_post = cyl(0.02,0.58,segs=6,at=[(1.36*cos(2*pi*i/24),1.36*sin(2*pi*i/24),9.15) for i in range(24)]) | move(tx,ty,tz) | mat("iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5)
lan_base = revolve([(0,8.85),(0.8,8.85),(0.8,8.95),(0.74,9.0),(0.74,9.38),(0.82,9.44),(0.82,9.5),(0,9.5)],segs=32) | move(tx,ty,tz) | mat("signalred",color=(0.72,0.12,0.09),roughness=0.6)
_h = tube([(0.72*cos(2*pi*i/60),0.72*sin(2*pi*i/60),9.48+1.24*i/10) for i in range(11)],r=0.018,segs=5) | mat("iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5)
_h2 = tube([(0.72*cos(-2*pi*i/60),0.72*sin(-2*pi*i/60),9.48+1.24*i/10) for i in range(11)],r=0.018,segs=5) | mat("iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5)
astra = inst(_h,name="astra",at=[(tx,ty,tz) for i in range(12)],rot=[(0,0,i*30) for i in range(12)])
astrb = inst(_h2,name="astrb",at=[(tx,ty,tz) for i in range(12)],rot=[(0,0,i*30) for i in range(12)])
lan_glass = cyl(0.7,1.22,segs=32,at=(tx,ty,tz+10.11)) | mat("glass",color=(0.75,0.9,0.95),alpha=0.18,roughness=0.05)
lens = revolve([(0,9.65)]+[((0.30+0.13*sin(pi*(j//2+0.5)/11))+(0.055 if j%2==0 else 0),9.68+0.08*(j//2)+(0.01 if j%2==0 else 0.07)) for j in range(22)]+[(0,10.6)],segs=24) | move(tx,ty,tz) | mat("lens",color=(1,0.86,0.5),emissive=(1,0.72,0.28),roughness=0.1) | flat()
lens_ped = revolve([(0,9.45),(0.32,9.45),(0.3,9.52),(0.12,9.56),(0.12,9.62),(0.36,9.64),(0.36,9.69),(0,9.69)],segs=24) | move(tx,ty,tz) | mat("brass",color=(0.83,0.64,0.30),metallic=0.95,roughness=0.28)
roof = revolve([(0,10.66),(0.92,10.66),(0.95,10.7),(0.95,10.76),(0.86,10.82),(0.62,11.08),(0.42,11.35),(0.26,11.5),(0.2,11.56),(0.2,11.72),(0.27,11.75),(0.27,11.79),(0.14,11.9),(0.07,11.94),(0,11.94)],segs=32) | move(tx,ty,tz) | mat("signalred",color=(0.72,0.12,0.09),roughness=0.6)
_rib = tube([(0.95,0,10.77),(0.86,0,10.83),(0.62,0,11.09),(0.42,0,11.36),(0.24,0,11.53)],r=0.022,segs=5) | mat("iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5)
roofrib = inst(_rib,name="roofrib",at=[(tx,ty,tz) for i in range(8)],rot=[(0,0,i*45) for i in range(8)])
vane = union([cyl(0.018,1.1,segs=6,at=(0,0,12.4)),sphere(0.09,segs=12,at=(0,0,12.0)),box(0.8,0.02,0.025,at=(0,0,12.62)),extrude2d([(0.36,12.52),(0.6,12.62),(0.36,12.74)],-0.012,0.012,plane="xz"),extrude2d([(-0.3,12.6),(-0.55,12.48),(-0.48,12.62),(-0.55,12.78),(-0.3,12.65)],-0.012,0.012,plane="xz")]) | rot(0,0,25) | move(tx,ty,tz) | mat("brass",color=(0.83,0.64,0.30),metallic=0.95,roughness=0.28)
def arch(a,h)=[(-a,0),(a,0)]+[(a*cos(pi*i/8),h+a*sin(pi*i/8)) for i in range(9)]
_win = union([extrude2d(arch(0.21,0.42),-0.2,0.06,plane="yz")|mat("granite",color=(0.52,0.50,0.47),roughness=0.9),extrude2d(arch(0.14,0.42),-0.1,0.075,plane="yz")|move(0,0,0.06)|mat("warmglow",color=(1,0.82,0.45),emissive=(0.9,0.55,0.18),roughness=0.3),box(0.1,0.02,0.5,at=(0.04,0,0.32))|mat("iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5),box(0.1,0.27,0.02,at=(0.041,0,0.34))|mat("iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5),box(0.3,0.5,0.06,at=(0,0,-0.03))|mat("granite",color=(0.52,0.50,0.47),roughness=0.9)])
towerwin = inst(_win,name="towerwin",at=[(tx+R(h)*cos(a*pi/180),ty+R(h)*sin(a*pi/180),tz+h) for (h,a) in [(2.9,-62),(4.9,-28),(6.9,-55),(4.0,80),(6.0,120),(3.0,175)]],rot=[(0,0,a) for a in [-62,-28,-55,80,120,175]])
_door = union([extrude2d(arch(0.42,0.95),-0.35,0.12,plane="yz")|mat("granite",color=(0.52,0.50,0.47),roughness=0.9),extrude2d(arch(0.3,0.95),-0.1,0.15,plane="yz")|mat("seapaint",color=(0.09,0.30,0.36),roughness=0.5),sphere(0.03,segs=8,at=(0.17,0.2,0.6))|mat("brass",color=(0.83,0.64,0.30),metallic=0.95,roughness=0.28)])
door = inst(_door,name="towerdoor",at=[(tx+1.42*cos(-100*pi/180),ty+1.42*sin(-100*pi/180),tz+0.42)],rot=[(0,0,-100)])
steps = [box(0.5-0.12*i,1.2-0.2*i,0.15,at=(1.95-0.06*i,0,0.05+0.15*i)) for i in range(3)]
E
sed -i '' 's/^steps = \\(.*\\)$/towersteps = union([box(0.7-0.2*i,1.3-0.2*i,0.151,at=(2.0-0.1*i,0,0.05+0.15*i)) for i in range(3)]) | rot(0,0,-100) | move(tx,ty,tz) | mat("granite",color=(0.52,0.50,0.47),roughness=0.9)/' v1.sculta
cat > r.sh <<'E'
#!/bin/zsh
# usage: r.sh vN -> out/vN.glb と画像
v=$1; mkdir -p out
npx --no-install sculta-3d eval --strict --scene --out out/$v.glb --render out/$v-quad.png --size 1400 $v.sculta 2>&1 | grep -E 'OK|ERR|WARN|WT=(bad|no|FAIL)|instances' | cut -c1-700
E
chmod +x r.sh; ./r.sh v1 && node view.mjs out/v1.glb out/v1.png -52 24 62 0,0,4 1200 900`,error:!0,output:`Exit code 1
ERR: line 8: invariant violation on 'grass': self-intersecting surface on result (faces of one shell pass through each other) near (-7.019, 2.633, 4.610); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)
node:fs:782
  return binding.open(
                 ^

Error: ENOENT: no such file or directory, open 'out/v1.glb'
    at Object.openSync (node:fs:782:18)
    at Object.readFileSync (node:fs:628:35)
    at file:///work/view.mjs:5:12
    at #evaluateSync (node:internal/modules/esm/module_job:702:24)
    at ModuleJobSync.runSync (node:internal/modules/esm/module_job:717:43)
    at node:internal/modules/esm/loader:383:11
    at TracingChannel.traceSync (node:diagnostics_channel:557:14)
    at ModuleLoader.importForEntryPoint (node:internal/modules/esm/loader:372:21)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:184:34)
    at node:internal/main/run_main_module:33:47 {
  errno: -2,
  code: 'ENOENT',
  syscall: 'open',
  path: 'out/v1.glb'
}

Node.js v26.12.0`},{at:283,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' '/^grass/s/+0.75\\*noise(x\\*0.75,y\\*0.75,1.9,\\([12]\\))/+s*s*0.75*noise(x*0.75,y*0.75,1.9,\\1)/g; /^grass/s/3,\\([89]\\))\\*s/3,\\1)*s*s*s/g' v1.sculta; ./r.sh v1 && node view.mjs out/v1.glb out/v1.png -52 24 62 0,0,4 1200 900`,error:!0,output:`Exit code 1
ERR: line 19: invariant violation on 'foam': non-manifold result (WT=false, CW=false, NM=0, NMV=0, B=0, NaN=0); at (-11.950, -0.939, 0.105) [8 bad edges, coplanar at x=-11.950; extend cutter/overlap past x=-11.950 by +0.445] (auto-rolled back)
node:fs:782
  return binding.open(
                 ^

Error: ENOENT: no such file or directory, open 'out/v1.glb'
    at Object.openSync (node:fs:782:18)
    at Object.readFileSync (node:fs:628:35)
    at file:///work/view.mjs:5:12
    at #evaluateSync (node:internal/modules/esm/module_job:702:24)
    at ModuleJobSync.runSync (node:internal/modules/esm/module_job:717:43)
    at node:internal/modules/esm/loader:383:11
    at TracingChannel.traceSync (node:diagnostics_channel:557:14)
    at ModuleLoader.importForEntryPoint (node:internal/modules/esm/loader:372:21)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:184:34)
    at node:internal/main/run_main_module:33:47 {
  errno: -2,
  code: 'ENOENT',
  syscall: 'open',
  path: 'out/v1.glb'
}

Node.js v26.12.0`},{at:291,kind:`tool`,tool:`Bash`,input:`cd /work; python3 --version; node - <<'E'
const fs=require('fs');let s=fs.readFileSync('v1.sculta','utf8');
s=s.replace(/^foam = .*$/m,()=>{const X='max(-11.9,-4+(x+4)*s+0.7*noise(x*0.75,y*0.75,0,1)+k*noise(x*2.6,y*2.6,1))',Y='min(8.9,5+(y-5)*s+0.7*noise(x*0.75,y*0.75,0,2)+k*noise(x*2.6,y*2.6,2))';
return \`foam = sheet([[(\${X},\${Y},w(\${X},\${Y})+0.03) for (x,y,q) in _o if x>-12.2 and y<8.6] for (s,k) in [(1.04,0),(1.09,0.2),(1.13,0.7)]],t=0.04) | mat("foam",color=(0.95,0.98,0.98),roughness=0.9) | smooth(60)\`}).replace(/^_ib.*\\n/m,'').replace(/^_foam.*\\n/m,'');fs.writeFileSync('v1.sculta',s)
E
./r.sh v1 && node view.mjs out/v1.glb out/v1.png -52 24 62 0,0,4 1200 900`,error:!0,output:`Exit code 1
Python 3.15.2
ERR: line 17: invariant violation on 'foam': self-intersecting surface on result (faces of one shell pass through each other) near (-11.760, -0.924, 0.116); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)
node:fs:782
  return binding.open(
                 ^

Error: ENOENT: no such file or directory, open 'out/v1.glb'
    at Object.openSync (node:fs:782:18)
    at Object.readFileSync (node:fs:628:35)
    at file:///work/view.mjs:5:12
    at #evaluateSync (node:internal/modules/esm/module_job:702:24)
    at ModuleJobSync.runSync (node:internal/modules/esm/module_job:717:43)
    at node:internal/modules/esm/loader:383:11
    at TracingChannel.traceSync (node:diagnostics_channel:557:14)
    at ModuleLoader.importForEntryPoint (node:internal/modules/esm/loader:372:21)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:184:34)
    at node:internal/main/run_main_module:33:47 {
  errno: -2,
  code: 'ENOENT',
  syscall: 'open',
  path: 'out/v1.glb'
}

Node.js v26.12.0`},{at:298,kind:`tool`,tool:`Bash`,input:"cd /work; node - <<'E'\nconst fs=require('fs');let s=fs.readFileSync('v1.sculta','utf8');\nconst S='(s+k*max(0,0.45+noise(x*1.9,y*1.9,1)))';\ns=s.replace(/^foam = .*$/m,()=>{const X=`max(-11.9,-4+(x+4)*${S}+0.7*noise(x*0.75,y*0.75,0,1))`,Y=`min(8.9,5+(y-5)*${S}+0.7*noise(x*0.75,y*0.75,0,2))`;\nreturn `foam = sheet([[(${X},${Y},w(${X},${Y})+0.03) for (x,y,q) in _o if x>-11.6 and y<8.4 and y>-9] for (s,k) in [(1.02,0),(1.05,0.05),(1.07,0.1)]],t=0.04) | mat(\"foam\",color=(0.95,0.98,0.98),roughness=0.9) | smooth(60)`});fs.writeFileSync('v1.sculta',s)\nE\n./r.sh v1 && node view.mjs out/v1.glb out/v1.png -52 24 62 0,0,4 1200 900",output:`OK [282.94ms] parts=21 insts=96
instances: 96 (8 protos: astra x12, astrb x12, corbel x16, roofrib x8, skerry x35, stack x6, towerdoor x1, towerwin x6)
WARN: tube: segs=5 clamped to 6 (supported range 6..=64) | tube: segs=5 clamped to 6 (supported range 6..=64) | tube: segs=5 clamped to 6 (supported range 6..=64)
tris 42868 nodes 117 KB 1432`},{at:305,kind:`tool`,tool:`Read`,file:`/work/out/v1.png`,images:[{image:`04.webp`,size:[720,540]}]},{at:306,kind:`tool`,tool:`Read`,file:`/work/out/v1-quad.png`,images:[{image:`05.webp`,size:[720,720]}]},{at:393,kind:`tool`,tool:`Bash`,input:`cd /work; cat > v2.sculta <<'E'
# 岬の灯台ジオラマ (Z-up, 台座 24 x 18, 海面 z=0, 1 単位 = 約 2 m)
# ---------- 素材 ----------
def iron(m)=mat(m,"iron",color=(0.10,0.11,0.12),metallic=0.6,roughness=0.5)
def lime(m)=mat(m,"limewash",color=(0.93,0.91,0.86),roughness=0.8)
def red(m)=mat(m,"signalred",color=(0.72,0.12,0.09),roughness=0.55)
def brass(m)=mat(m,"brass",color=(0.83,0.64,0.30),metallic=0.95,roughness=0.28)
def granite(m)=mat(m,"granite",color=(0.52,0.50,0.47),roughness=0.9)
def teal(m)=mat(m,"seapaint",color=(0.09,0.32,0.38),roughness=0.5)
def glow(m)=mat(m,"warmglow",color=(1,0.82,0.45),emissive=(0.9,0.55,0.18),roughness=0.3)
def wood(m)=mat(m,"driftwood",color=(0.50,0.40,0.30),roughness=0.9)
def darkwood(m)=mat(m,"tarredwood",color=(0.24,0.18,0.13),roughness=0.9)
def white(m)=mat(m,"whitepaint",color=(0.95,0.94,0.90),roughness=0.6)
def rope(m)=mat(m,"rope",color=(0.72,0.60,0.40),roughness=0.95)
def foamy(m)=mat(m,"foam",color=(0.95,0.98,0.98),roughness=0.9)
# ---------- 地形 ----------
_o = nurbs([(-16,15,0),(-16,-0.6,0),(-13,-0.4,0),(-10.5,-1.3,0),(-8,-0.8,0),(-5.6,-0.2,0),(-3.4,-0.5,0),(-1,-1.9,0),(2,-2.4,0),(4.6,-2.2,0),(7.2,-0.9,0),(8.3,1.4,0),(7.6,3.6,0),(5.2,5.1,0),(2.6,5.7,0),(0.4,7.2,0),(-1.2,9.4,0),(-2.4,12,0),(-4,15,0)],segs=104)
_box = box(24,18,16,at=(0,0,4.8))
# 地面の高さ: 灯台側が小高い丘、奥も少し高い
def g(x,y)=3.1+1.5/(1+pow(2.72,-1.5*x))+0.9/(1+pow(2.72,6.5-y))+0.2*noise(x*0.35,y*0.35)
rock = loft([(0,[(-4+(x+4)*s+0.75*noise(x*0.75,y*0.75,z*0.45,1)+0.35*noise(x*2.1,y*2.1,z*1.4,5), 5+(y-5)*s+0.75*noise(x*0.75,y*0.75,z*0.45,2)+0.35*noise(x*2.1,y*2.1,z*1.4,6)) for (x,y,q) in _o]) for (z,s) in [(-3.2,1.2)]]+[(1,[(0,0)])]) if false else box(1,1,1)
E
cat > test/z.sculta <<'E'
_o = [(0,0),(4,0),(4,4),(0,4)]
a = sheet([[(x*s,y*s,z+x*0.1) for (x,y) in _o] for (z,s) in [(0,1),(1,0.8),(2,0.7)]],t=0.05,closed=true)
E
npx --no-install sculta-3d eval --strict --scene --out test/z.glb test/z.sculta
npx --no-install sculta-3d eval --strict --scene --out test/z.glb - <<'E'
a = loft([(0,[(0,0),(1,0),(1,1),(0,1)]),(1,[(0,0),(1,0),(1,1),(0,1)])]) | deform("lattice",corners=[(0,0,0),(1,0,0),(0,1,0),(1,1,0),(0,0,1),(1,0,2),(0,1,1),(1,1,1)])
E
rg -n -i 'loft' node_modules/sculta-3d/docs/reference/language-and-formats.md | cut -c1-1200|head; strings node_modules/sculta-3d/wasm/sculta.wasm | rg -i 'loft|vcolor|deform\\(' | cut -c1-400 | head -30`,output:`OK [23.05ms] parts=1
- a: V=24 F=24 WT=ok NM=0 B=0 g=1 vol=1.076 bbox=[-0.02,-0.02,-0.01]..[4.02,4.02,2.41] size=[4.03,4.03,2.42]
  tags: back(8) front(8) rim(8)
diff: +a (vol=1.076)
OK [41.14ms] parts=1
- a: V=386 F=768 WT=ok NM=0 B=0 g=0 vol=1.249 bbox=[0.00,0.00,0.00]..[1.00,1.00,2.00] size=[1.00,1.00,2.00]
  tags: bottom(128) loft(512) top(128)
diff: +a (vol=1.249)
69:| \`loft\` | \`loft([(z, [(x, y), ...]), ...])\` | Equal-size profiles connect their original corners directly. With different vertex counts, \`segs\` (default 24, range 8–128) sets the ring size. Shorter profiles gain points along edges, longer ones are resampled by perimeter and may lose corners. Use \`exact=true\` to reject mismatched counts. |
215:| UV coordinates (\`TEXCOORD_0\`) | Yes | Yes | Imported UVs are kept, with the \`KHR_texture_transform\` of the material's images applied to them; \`\\| unwrap(...)\` generates analytic \`{Plane, Cylinder, Cone, Sphere, Torus}\` (exact polar paper-cone sectors, 6-chart gnomonic Cube-Sphere, 4-quadrant torus strips), structured \`R × C\` sweep/loft/sheet, and LSCM UVs with \`0\` inverted UV triangles. |
:: deform('lattice') requires exactly 8 corner points, got 
+: deform('lattice') missing 8 corner points
?: deform('shear'): specify either 'factor' or 'angle', not both
vcolor: ramp stop 
vcolor: ramp stop 
,: deform('curve') missing path=[(x,y,z),...]
!: deform('noise') missing amount=
 (use | deform("
-loft requires distinct section elevations (z=
-: each loft section must be (z, [(x,y), ...])
unknown loft interp '
)vcolor: ramp needs at least 2 stops (got 
J: deform('shear'): angle must be strictly between -89 and 89 degrees (got 
,deform('n
... (626 文字を省略) ...
..],...],t=0.02,closed=false) gear(z,m=,h=,bore=)
Topics: patterns(multi-part hero props,visual refinement) deform(solidify,deform,map_surface,smooth_add/cut) curves(bezier,nurbs,sweep,rect2d/fillet2d/cut2d) uv(unwrap,tangents,decimate,vcolor) remesh(remesh,repair,bisect,load) scene(group,inst,assert,swing_clear) stdlib(cbore,heatset,snap,gusset,hinge,d_shaft,oring) limits# Formal GBNF (llama.cpp / XGrammar / vLLM) Constrained-Decoding Grammar fo
             | "unwrap" | "uv" | "tangents" | "decal_anchor" | "anchor" | "vcolor" | "bake_color" | "remesh" | "bisect" | "imprint" | "pivot" | "group"
loft produces at least two rings
loft exact=true requires all cross-section profiles to have the same vertex count
loft section z elevation must be finiteloft requires at least 2 (z, profile) sectionsloft profile has zero perimeter`},{at:436,kind:`tool`,tool:`Bash`,input:"cd /work; node - <<'E'\nconst fs=require('fs');\nlet s=fs.readFileSync('v2.sculta','utf8');s=s.slice(0,s.indexOf('# 地面の高さ'));\nconst v1=fs.readFileSync('v1.sculta','utf8');const line=n=>v1.split('\\n').find(l=>l.startsWith(n));\n// 海面の高さ (桟橋の周りは波を弱める)\nconst W=(x,y)=>`(0.42*pow(0.5+0.5*sin(1.45*(-0.55*${x}+0.83*${y})+1.6*noise(${x}*0.2,${y}*0.2)),1.8)-0.16)*(1-0.85*pow(2.72,-((${x}+3.4)*(${x}+3.4)+(${y}+5.4)*(${y}+5.4))/5))+0.07*sin(2.3*${x}+1.1*${y})*noise(${x}*0.5,${y}*0.5,3)+0.06*noise(${x}*1.4,${y}*1.4,7)`;\nconst px=(sx,z,a='0.35',k='')=>`-4+(x+4)*s+${k}0.75*noise(x*0.75,y*0.75,${z}*0.45,1)+${k}${a}*noise(x*2.1,y*2.1,${z}*1.4,5)`;\nconst py=(sx,z,a='0.35',k='')=>`5+(y-5)*s+${k}0.75*noise(x*0.75,y*0.75,${z}*0.45,2)+${k}${a}*noise(x*2.1,y*2.1,${z}*1.4,6)`;\ns+=`# 地面の高さ: 手前左 (桟橋側) が低く、灯台の立つ先端と奥が高い\ndef g(x,y)=2.7+1.8*(x+12)/20.2+1.2*(y+2.7)/11.7-0.5*(x+12)/20.2*(y+2.7)/11.7+0.1*noise(x*0.5,y*0.5)\nrock_base = loft([(z,[(${px(0,'z')}, ${py(0,'z')}) for (x,y,q) in _o]) for (z,s) in [(-3.2,1.22),(-1.4,1.13),(-0.35,1.085),(0.12,1.075),(0.34,1.045)]]) | intersect(_box) | mat(\"rock\",color=(1,1,1),roughness=0.95) | vcolor(ramp=[(-3.2,(0.17,0.2,0.2)),(-0.2,(0.13,0.16,0.14)),(0.12,(0.22,0.26,0.17)),(0.36,(0.36,0.34,0.27))]) | flat()\nrock_upper = loft([(z,[(${px(0,'z')}, ${py(0,'z')}) for (x,y,q) in _o]) for (z,s) in [(0.3,1.03),(0.95,1.02),(1.05,0.995),(1.7,0.99),(1.82,1.012),(2.35,1.0),(2.47,0.973),(3.05,0.97),(3.17,0.988),(3.6,0.98),(4,0.95)]]) | intersect(_box) | mat(\"rock\",color=(1,1,1),roughness=0.95) | vcolor(ramp=[(0.3,(0.34,0.32,0.26)),(0.5,(0.44,0.38,0.31)),(1.0,(0.58,0.49,0.39)),(1.65,(0.52,0.43,0.34)),(1.85,(0.71,0.61,0.48)),(2.4,(0.66,0.55,0.43)),(3.0,(0.55,0.45,0.36)),(3.2,(0.74,0.64,0.51)),(3.65,(0.60,0.49,0.37)),(4,(0.36,0.27,0.18))]) | deform(\"lattice\",corners=[@@]) | flat()\ngrass = sheet([[(max(-11.99,-4+(x+4)*s+f*0.75*noise(x*0.75,y*0.75,1.7,1)+f*0.3*noise(x*1.7,y*1.7,3,8)), min(8.99,5+(y-5)*s+f*0.75*noise(x*0.75,y*0.75,1.7,2)+f*0.3*noise(x*1.7,y*1.7,3,9)), g(-4+(x+4)*s,5+(y-5)*s)+d) for (x,y,q) in _o] for (s,f,d) in [(0.955,1,-0.3),(0.985,1,-0.2),(0.985,1,-0.04),(0.95,0.95,0.05),(0.86,0.6,0.07),(0.7,0.3,0.06),(0.5,0.1,0.05),(0.3,0,0.05),(0.05,0,0.05)]],t=0.05,closed=true)`;\ns+=` | mat(\"grass\",color=(1,1,1),roughness=1) | vcolor(ramp=[(2.4,(0.50,0.50,0.22)),(3.2,(0.42,0.56,0.23)),(4.0,(0.33,0.52,0.22)),(4.6,(0.46,0.56,0.25)),(5.2,(0.36,0.52,0.24))]) | smooth(50)\\n`;\ns+=line('seabed')+'\\n'+line('_rk ')+'\\n'+line('_rk2')+'\\n'+line('stack')+'\\n'+line('skerry')+'\\n';\ns+=`# ---------- 海 ----------\\ndef w(x,y)=${W('x','y')}\\n`;\ns+=`sea = loft([(-j*0.4,[(x,${W('x','y')}) for x in _sx]+[(11.97,-0.45),(11.97,-3.1),(-11.97,-3.1),(-11.97,-0.45)]) for (j,y) in _sy]) | rot(90,0,0)`.replace('-j*0.4','-y')+` | mat(\"sea\",color=(1,1,1),alpha=0.8,roughness=0.12) | vcolor(ramp=[(-3.1,(0.02,0.15,0.24)),(-0.3,(0.04,0.33,0.42)),(0.05,(0.08,0.45,0.52)),(0.3,(0.45,0.78,0.76))]) | smooth(70)\\n`;\ns=s.replace('sea = loft','_sx = [-11.97+i*0.36203 for i in range(67)]+[11.97]\\n_sy = [(j,8.97-j*0.39) for j in range(47)]\\nsea = loft');\ns+=line('foam')+'\\n';\ns+=v1.slice(v1.indexOf('# ---------- 台座'),v1.indexOf('# ---------- 灯台')); \nlet t=v1.slice(v1.indexOf('# ---------- 灯台'));\nt=t.replace('tz=4.5','tz=4.42').replace(/0\\.3\\*\\(j\\/\\/4\\)/g,'0.42*(j//4)').replace(/R\\(a\\+0\\.42/g,'R(a+0.42').replace('0.275 if j%4==2 else 0.3','0.395 if j%4==2 else 0.42').replace('a+0.3*n','a+0.42*n').replace(/band\\(([\\d.]+),7\\)/g,'band($1,5)').replace('|move(0,0,0.0)','');\ns+=t+'\\n';\n// 素材の重複指定をマクロへ\nconst M={iron:'iron',limewash:'lime',signalred:'red',brass:'brass',granite:'granite'};\nfs.writeFileSync('v2.sculta',s);\nE\nsed -i '' 's/@@/(-12,-2.7,0.3),(8.2,-2.7,0.3),(-12,9,0.3),(8.2,9,0.3),(-12,-2.7,2.7),(8.2,-2.7,4.5),(-12,9,3.9),(8.2,9,5.2)/' v2.sculta\nnpx --no-install sculta-3d eval --strict --scene v2.sculta 2>&1 | cut -c1-300 | head -40",output:`ERR: line 22: invariant violation on 'grass': self-intersecting surface on result (faces of one shell pass through each other) near (-12.007, 0.205, 2.630); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)`},{at:440,kind:`tool`,tool:`Bash`,input:`cd /work; node - <<'E'
const fs=require('fs');let s=fs.readFileSync('v2.sculta','utf8').split('\\n').map(l=>l.startsWith('grass')?l.replace('(max(-11.99,-4+','(-4+').replace('3,8)), min(8.99,5+','3,8), 5+').replace('3,9)), g(','3,9), g(').replace('closed=true) |','closed=true) | intersect(_box) |'):l).join('\\n');fs.writeFileSync('v2.sculta',s)
E
npx --no-install sculta-3d eval --strict --scene v2.sculta 2>&1 | cut -c1-300 | head -90`,output:`OK [375.38ms] parts=22 insts=96
- foam: V=504 F=502 WT=ok NM=0 B=0 g=0 vol=1.405 bbox=[-11.90,-3.31,-0.19]..[10.51,8.90,0.38] size=[22.42,12.21,0.56]
  tags: back(166) front(166) rim(170)
- gal_post: V=288 F=192 WT=ok NM=0 B=0 g=0 vol=0.014 bbox=[2.32,0.32,13.28]..[5.08,3.08,13.86] size=[2.76,2.75,0.58]
  tags: bottom(24) side(144) top(24)
- gal_rail: V=864 F=864 WT=ok NM=0 B=0 g=3 vol=0.032 bbox=[2.32,0.32,13.46]..[5.08,3.08,13.86] size=[2.76,2.76,0.40]
  tags: surface(864)
- gallery: V=386 F=432 WT=ok NM=0 B=0 g=0 vol=2.555 bbox=[2.24,0.24,12.72]..[5.16,3.16,13.29] size=[2.92,2.92,0.57]
  tags: cap(96) profile(336)
- grass: V=1798 F=3596 WT=ok NM=0 B=0 g=1 vol=9.138 bbox=[-12.00,-1.86,2.63]..[8.12,9.00,4.90] size=[20.12,10.86,2.27]
  tags: back(1613) front(1554) left(41) rim(388)
- lan_base: V=194 F=224 WT=ok NM=0 B=0 g=0 vol=1.182 bbox=[2.88,0.88,13.27]..[4.52,2.52,13.92] size=[1.64,1.64,0.65]
  tags: cap(64) profile(160)
- lan_glass: V=64 F=34 WT=ok NM=0 B=0 g=0 vol=1.866 bbox=[3.00,1.00,13.92]..[4.40,2.40,15.14] size=[1.40,1.40,1.22]
  tags: bottom(1) side(32) top(1)
- lens: V=530 F=552 WT=ok NM=0 B=0 g=0 vol=0.469 bbox=[3.22,1.21,14.07]..[4.19,2.19,15.02] size=[0.97,0.97,0.95]
  tags: cap(48) profile(504)
- lens_ped: V=146 F=168 WT=ok NM=0 B=0 g=0 vol=0.053 bbox=[3.34,1.34,13.87]..[4.06,2.06,14.11] size=[0.72,0.72,0.24]
  tags: cap(48) profile(120)
- plate: V=72 F=38 WT=ok NM=0 B=0 g=0 vol=0.245 bbox=[-3.30,-9.54,-4.36]..[3.30,-9.48,-3.74] size=[6.60,0.06,0.62]
  tags: bottom(1) side(36) top(1)
- plate_text: V=1088 F=816 WT=ok NM=0 B=0 g=0 vol=0.019 bbox=[-2.16,-9.58,-4.20]..[2.16,-9.53,-3.90] size=[4.33,0.05,0.30]
  tags: back(136)
... (1,323 文字を省略) ...
: cap(192) profile(1824)
- tower_white: V=1924 F=2016 WT=ok NM=0 B=0 g=0 vol=18.401 bbox=[2.28,0.28,4.42]..[5.12,3.12,10.72] size=[2.84,2.84,6.30]
  tags: cap(192) profile(1824)
- towersteps: V=25 F=46 WT=ok NM=0 B=0 g=0 vol=0.260 bbox=[2.65,-0.73,4.39]..[4.05,0.19,4.85] size=[1.40,0.92,0.45]
  tags: back(6) bottom(2) front(6) left(12) right(6) top(14)
- vane: V=204 F=404 WT=ok NM=0 B=0 g=0 vol=0.00539 bbox=[3.20,1.46,16.27]..[4.25,1.96,17.37] size=[1.05,0.51,1.10]
  tags: back(8) bottom(10) front(8) side(80) surface(288) top(10)
instances: 96 (8 protos: astra x12, astrb x12, corbel x16, roofrib x8, skerry x35, stack x6, towerdoor x1, towerwin x6)
diff: +22 parts
WARN: tube: segs=5 clamped to 6 (supported range 6..=64) | tube: segs=5 clamped to 6 (supported range 6..=64) | tube: segs=5 clamped to 6 (supported range 6..=64)`},{at:446,kind:`tool`,tool:`Bash`,input:`cd /work; sed '/^rock_upper/s/ | deform("lattice".*\\]) |/ |/' v2.sculta > test/nolat.sculta; npx --no-install sculta-3d eval --strict --scene test/nolat.sculta 2>&1 | grep -A0 rock_upper: | cut -c1-200
sed -i '' '/^rock_upper/s/\\]) | flat()$/],subdivs=1) | flat()/' v2.sculta;  npx --no-install sculta-3d eval --strict --scene v2.sculta 2>&1 | grep -A0 rock_upper: | cut -c1-200`,output:`- rock_upper: V=1000 F=1996 WT=ok NM=0 B=0 g=0 vol=636.213 bbox=[-12.00,-2.17,0.30]..[8.95,9.00,4.00] size=[20.95,11.17,3.70]
- rock_upper: V=15970 F=31936 WT=ok NM=0 B=0 g=0 vol=648.443 bbox=[-12.00,-2.70,0.30]..[8.20,9.00,4.80] size=[20.20,11.70,4.50]`},{at:459,kind:`tool`,tool:`Bash`,input:`cd /work; node - <<'E'
const fs=require('fs');let s=fs.readFileSync('v2.sculta','utf8').split('\\n').map(l=>{
 if(l.startsWith('rock_upper'))l=l.replace(/8\\.2,/g,'8.95,').replace(/-2\\.7,/g,'-2.17,').replace('],subdivs=1) | flat()','],subdivs=1) | deform("noise",amount=0.1,scale=1.6,octaves=3,seed=4) | flat()');
 if(l.startsWith('def g('))l=l.replace(/\\/20\\.2/g,'/20.95').replace(/y\\+2\\.7\\)\\/11\\.7/g,'y+2.17)/11.17');
 return l}).join('\\n');fs.writeFileSync('v2.sculta',s)
E
grep -n "lattice" v2.sculta | grep -o 'corners.*'; grep "^def g" v2.sculta
cat >> v2.sculta <<'E'
# ---------- 灯台守の家 (原点で組んで移動: 正面 -Y) ----------
hx=-5.0
hy=4.5
hz=3.98
def H(m)=move(m,hx,hy,hz)
house_base = box(4.8,2.9,0.9,at=(0,0,-0.37)) | H | granite
house_wall = extrude2d([(-1.35,0),(1.35,0),(1.35,1.4),(0,2.65),(-1.35,1.4)],-2.3,2.3,plane="yz") | H | lime
E
npx --no-install sculta-3d eval --strict --scene v2.sculta 2>&1 | grep -E "house|ERR|OK" | cut -c1-300`,output:`corners=[(-12,-2.17,0.3),(8.95,-2.17,0.3),(-12,9,0.3),(8.95,9,0.3),(-12,-2.17,2.7),(8.95,-2.17,4.5),(-12,9,3.9),(8.95,9,5.2)],subdivs=1) | deform("noise",amount=0.1,scale=1.6,octaves=3,seed=4) | flat()
def granite(m)=mat(m,"granite",color=(0.52,0.50,0.47),roughness=0.9)
def glow(m)=mat(m,"warmglow",color=(1,0.82,0.45),emissive=(0.9,0.55,0.18),roughness=0.3)
def g(x,y)=2.7+1.8*(x+12)/20.95+1.2*(y+2.17)/11.17-0.5*(x+12)/20.95*(y+2.17)/11.17+0.1*noise(x*0.5,y*0.5)
ERR: line 21: invariant violation on 'rock_upper': self-intersecting surface on result (faces of one shell pass through each other) near (-11.994, -0.093, 1.746); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)`},{at:505,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/deform("noise",amount=0.1,scale=1.6,octaves=3,seed=4)/deform("noise",amount=0.05,scale=1.2,octaves=2,seed=4)/' v2.sculta
sed -i '' '/^house_/d' v2.sculta
cat >> v2.sculta <<'E'
house_base = H(box(4.8,2.9,1.0,at=(0,0,-0.4))) | mat("granite",color=(0.52,0.50,0.47),roughness=0.9)
house_wall = H(extrude2d([(-1.35,0),(1.35,0),(1.35,1.4),(0,2.65),(-1.35,1.4)],-2.3,2.3,plane="yz")) | mat("limewash",color=(0.93,0.91,0.86),roughness=0.8)
_quoin = granite(box(0.34,0.34,0.17))
quoin = inst(_quoin,name="quoin",at=[(hx+sx*(2.17-0.05*(k%2)),hy+sy*(1.22-0.05*((k+1)%2)),hz+0.2+0.2*k) for sx in [-1,1] for sy in [-1,1] for k in range(6)])
def slope(m,s)=m | rot(42.8*s,0,0) | move(0,0,2.72)
roof_under = H(union([box(5.0,0.1,0.1,at=(0,0,2.7))]+[slope(box(4.96,2.16,0.05,at=(0,-1.1*s,-0.03)),s) for s in [1,-1]])) | mat("slate_dark",color=(0.13,0.15,0.18),roughness=0.8)
slates_f = H(slope(union([box(0.285,0.25,0.03,rot=(-6-4*rand(i,j),0,0),at=(-2.36+0.3*i+(0.07 if j%2==0 else -0.07),-0.16-0.262*j,0.03+0.012*rand(i,j,2))) for j in range(8) for i in range(17)]),1)) | mat("slate",color=(0.27,0.32,0.38),roughness=0.65)
slates_b = H(slope(union([box(0.285,0.25,0.03,rot=(6+4*rand(i,j,5),0,0),at=(-2.36+0.3*i+(0.07 if j%2==0 else -0.07),0.16+0.262*j,0.03+0.012*rand(i,j,2))) for j in range(8) for i in range(17)]),-1)) | mat("slate",color=(0.27,0.32,0.38),roughness=0.65)
ridge = H(cyl(0.085,0.4,segs=10,axis=x,at=[(-2.28+0.415*i,0,2.77) for i in range(12)])) | mat("terracotta",color=(0.66,0.30,0.18),roughness=0.85)
chimney = H(union([box(0.5,0.62,1.5,at=[(-1.75,0,2.75),(1.75,0,2.75)]),box(0.6,0.72,0.1,at=[(-1.75,0,3.52),(1.75,0,3.52)]),cone(0.1,0.075,0.3,segs=10,at=[(-1.75,-0.15,3.7),(-1.75,0.16,3.7),(1.75,-0.15,3.7),(1.75,0.16,3.7)])])) | mat("terracotta",color=(0.66,0.30,0.18),roughness=0.85)
_hwin = union([white(box(0.62,0.12,0.74)),glow(box(0.48,0.14,0.6)),white(box(0.03,0.16,0.62)),white(box(0.5,0.16,0.03,at=(0,0,0.06))),granite(box(0.78,0.24,0.07,at=(0,0,-0.4))),teal(box(0.24,0.1,0.72,at=[(-0.45,0,0),(0.45,0,0)]))])
housewin = inst(_hwin,name="housewin",at=[(hx-1.45,hy-1.37,hz+0.75),(hx+1.45,hy-1.37,hz+0.75),(hx+2.32,hy,hz+0.75),(hx-1.2,hy+1.37,hz+0.75),(hx+1.2,hy+1.37,hz+0.75)],rot=[(0,0,0),(0,0,0),(0,0,90),(0,0,180),(0,0,180)])
attic = H(cyl(0.24,0.1,segs=20,axis=x,at=(2.33,0,1.95))) | mat("whitepaint",color=(0.95,0.94,0.90),roughness=0.6)
attic_glow = H(cyl(0.17,0.1,segs=20,axis=x,at=(2.35,0,1.95))) | mat("warmglow",color=(1,0.82,0.45),emissive=(0.9,0.55,0.18),roughness=0.3)
_hdoor = union([white(box(0.74,0.12,1.22,at=(0,0,0.61))),teal(box(0.56,0.16,1.1,at=(0,0,0.55))),brass(sphere(0.03,segs=8,at=(0.18,-0.09,0.5)))])
housedoor = inst(_hdoor,name="housedoor",at=[(hx,hy-1.37,hz+0.1)],rot=[(0,0,0)])
porch = H(union([box(0.07,0.07,1.45,at=[(-0.55,-2.0,0.72),(0.55,-2.0,0.72)]),box(1.3,0.08,0.08,at=(0,-2.0,1.47)),box(0.07,0.72,0.07,at=[(-0.55,-1.66,1.46),(0.55,-1.66,1.46)])])) | mat("whitepaint",color=(0.95,0.94,0.90),roughness=0.6)
porch_roof = H(extrude2d([(-0.82,1.46),(0,1.92),(0.82,1.46),(0.82,1.54),(0,2.02),(-0.82,1.54)],1.28,2.2,plane="xz") | mirror(y)) | mat("slate",color=(0.27,0.32,0.38),roughness=0.65)
porch_step = H(union([box(1.3,0.75,0.3,at=(0,-1.72,-0.05)),box(1.0,0.3,0.4,at=(0,-2.2,-0.2))])) | mat("granite",color=(0.52,0.50,0.47),roughness=0.9)
# 物置と薪
shed = H(extrude2d([(-0.9,-0.4),(0.9,-0.4),(0.9,1.35),(-0.9,0.95)],-3.6,-2.41,plane="yz")) | mat("driftwood",color=(0.50,0.40,0.30),roughness=0.9)
shed_roof = H(box(1.4,2.1,0.07,rot=(12.5,0,0),at=(-3.02,0,1.22))) | mat("signalred",color=(0.72,0.12,0.09),roughness=0.55)
shed_door = H(union([box(0.6,0.06,0.95,at=(-3.0,-0.92,0.45)),box(0.05,0.1,0.95,at=(-3.0,-0.92,0.45))])) | mat("seapaint",color=(0.09,0.32,0.38),roughness=0.5)
logs = H(cyl(0.075,0.5,segs=8,axis=y,at=[(2.75+0.16*i+0.08*(k%2),-0.95,-0.12+0.142*k) for k in range(5) for i in range(5)])) | mat("log",color=(0.62,0.46,0.28),roughness=0.95)
# 庭
pickets = box(0.075,0.03,0.5,at=[(x,1.35,g(x,1.35)+0.27) for x in [hx-2.7+0.16*i for i in range(35)] if abs(x-hx)>0.45]) | mat("whitepaint",color=(0.95,0.94,0.90),roughness=0.6)
pickets_s = box(0.03,0.075,0.5,at=[(x,y,g(x,y)+0.27) for x in [hx-2.78,hx+2.82] for y in [1.42+0.16*i for i in range(9)]]) | mat("whitepaint",color=(0.95,0.94,0.90),roughness=0.6)
picket_rail = union([tube([(hx+a+b*i/5,1.375,g(hx+a+b*i/5,1.35)+z) for i in range(6)],r=0.018) for (a,b) in [(-2.75,2.25),(0.5,2.28)] for z in [0.16,0.4]]) | mat("whitepaint",color=(0.95,0.94,0.90),roughness=0.6)
_bush = icosphere(1,2) | deform("noise",amount=0.35,scale=1.6,seed=5) | flat() | mat("bush",color=(0.20,0.38,0.17),roughness=1)
bush = inst(_bush,name="bush",at=[(x,y,g(x,y)+0.12) for (x,y) in [(-7.3,2.6),(-6.5,2.75),(-3.6,2.7),(-2.6,2.65),(-2.0,5.9),(-9.6,4.2),(5.9,2.9),(0.6,4.4),(1.2,4.6),(-10.9,2.4)]],scale=[(0.42,0.3,0.32),(0.3,0.26,0.26),(0.36,0.28,0.3),(0.34,0.28,0.26),(0.5,0.5,0.4),(0.5,0.4,0.36),(0.35,0.3,0.24),(0.5,0.4,0.36),(0.3,0.3,0.25),(0.4,0.5,0.3)])
def bloom(n,s)=icosphere(0.055,1,at=[(x,y,g(x,y)+0.2) for (x,y) in [(hx-2.5+5*rand(i,s),1.6+0.75*rand(i,s+1)) for i in range(n)] if abs(x-hx)>0.6])
flower_r = bloom(16,11) | mat("poppy",color=(0.86,0.22,0.16),roughness=0.7)
flower_y = bloom(16,23) | mat("gorse",color=(0.96,0.78,0.20),roughness=0.7)
flower_w = bloom(16,37) | mat("daisy",color=(0.96,0.94,0.96),roughness=0.7)
# 草むら
def tuft(n,s,r,h)=cone(r,0,h,segs=4,at=[(x,y,g(x,y)+h/2) for (x,y) in [(-11.7+rand(i,s)*17.5,-0.6+rand(i,s+1)*9.3) for i in range(n)] if (y>0.9 or x>1.2) and y<8.2-max(0,x+1.5)*0.65 and (abs(x-hx)>3.9 or y>6.2) and (x-3.7)*(x-3.7)+(y-1.7)*(y-1.7)>5 and x<6.2])
tuft_a = tuft(230,41,0.05,0.26) | mat("grassblade",color=(0.40,0.58,0.22),roughness=1)
tuft_b = tuft(200,53,0.045,0.36) | mat("drygrass",color=(0.66,0.62,0.30),roughness=1)
# 風に曲がった松
_trunk = tube([(0,0,-0.2),(-0.05,0,0.5),(-0.25,0.05,1.0),(-0.62,0.08,1.4),(-1.15,0.1,1.65)],r=0.085) | mat("bark",color=(0.33,0.23,0.16),roughness=1)
_leaf = icosphere(1,2) | deform("noise",amount=0.4,scale=1.5,seed=12) | flat() | mat("pine",color=(0.13,0.30,0.18),roughness=1)
_trees = [(-9.6,6.7,1.25,8),(-8.3,7.9,1.05,-14),(-10.7,7.9,0.95,20),(-10.9,5.0,0.9,-5),(-0.4,5.9,0.85,12)]
trunk = inst(_trunk,name="trunk",at=[(x,y,g(x,y)) for (x,y,k,a) in _trees],rot=[(0,0,a) for (x,y,k,a) in _trees],scale=[(k,k,k) for (x,y,k,a) in _trees])
_lv = [(-0.35,0.05,1.45,0.55,0.5,0.26),(-0.85,0.25,1.75,0.72,0.52,0.28),(-1.35,-0.05,1.85,0.7,0.5,0.25),(-1.85,0.15,1.9,0.5,0.36,0.18),(-0.8,-0.4,1.5,0.5,0.34,0.2)]
leaf = inst(_leaf,name="leaf",at=[(x+k*(lx*cos(a*pi/180)-ly*sin(a*pi/180)),y+k*(lx*sin(a*pi/180)+ly*cos(a*pi/180)),g(x,y)+k*lz) for (x,y,k,a) in _trees for (lx,ly,lz,p,q,r) in _lv],rot=[(0,0,a+30*rand(p,k)) for (x,y,k,a) in _trees for (lx,ly,lz,p,q,r) in _lv],scale=[(k*p,k*q,k*r) for (x,y,k,a) in _trees for (lx,ly,lz,p,q,r) in _lv])
# 小道と崖際のロープ柵
path = cyl(0.21,0.24,segs=7,at=[(x+0.12*noise(x*3,y*3,1),y+0.16*noise(x*3,y*3,2),g(x,y)-0.02) for (x,y,q) in nurbs([(-9.3,0.0,0),(-8.4,0.7,0),(-6.5,0.5,0),(-5.0,0.9,0),(-3.2,0.8,0),(-1.2,0.5,0),(0.8,0.0,0),(2.2,-0.7,0),(3.2,-0.9,0)],segs=25)]) | mat("pathstone",color=(0.70,0.64,0.52),roughness=0.95) | flat()
path_h = cyl(0.21,0.24,segs=7,at=[(hx+0.05*(-1 if i%2==0 else 1),1.32+0.47*i,g(hx,1.32+0.47*i)-0.02) for i in range(2)]) | mat("pathstone",color=(0.70,0.64,0.52),roughness=0.95) | flat()
_edge = [(-4+(x+4)*0.925+0.7*noise(x*0.75,y*0.75,1.7,1),5+(y-5)*0.925+0.7*noise(x*0.75,y*0.75,1.7,2)) for (x,y,q) in _o if x>-8.6 and x<9 and y<4.2]
railpost = cyl(0.045,0.7,segs=8,at=[(x,y,g(x,y)+0.3) for (x,y) in _edge]) | mat("whitepaint",color=(0.95,0.94,0.90),roughness=0.6)
railrope = tube([(x,y,g(x,y)+0.55) for (x,y) in _edge],r=0.022) | mat("rope",color=(0.72,0.60,0.40),roughness=0.95)
# ---------- 崖の階段と桟橋 ----------
st_top = box(0.95,1.9,0.08,at=(-9.4,-1.35,3.0)) | mat("driftwood",color=(0.50,0.40,0.30),roughness=0.9)
stair = box(0.2,0.85,0.05,at=[(-8.82+0.215*i,-1.9,2.87-0.128*i) for i in range(15)]) | mat("driftwood",color=(0.50,0.40,0.30),roughness=0.9)
stringer = box(3.85,0.06,0.16,rot=(0,30.8,0),at=[(-7.28,-2.36,1.92),(-7.28,-1.44,1.92)]) | mat("tarredwood",color=(0.24,0.18,0.13),roughness=0.9)
st_post = union([cyl(0.055,z+0.75+2.6,segs=8,at=(x,y,(z+0.75-2.6)/2)) for (x,z) in [(-9.8,3.0),(-8.95,3.0),(-7.7,2.18),(-6.5,1.46)] for y in [-2.36]]) | mat("tarredwood",color=(0.24,0.18,0.13),roughness=0.9)
st_rail = tube([(-9.85,-2.36,3.7),(-8.95,-2.36,3.7),(-5.75,-2.36,1.78)],r=0.03) | mat("tarredwood",color=(0.24,0.18,0.13),roughness=0.9)
deck = box(1.34,0.165,0.06,at=[(-4.95+0.05*(rand(i,2)-0.5),-1.45-0.19*i,0.92+0.012*rand(i,4)) for i in range(35)]) | mat("driftwood",color=(0.50,0.40,0.30),roughness=0.9)
beams = box(0.1,6.6,0.14,at=[(-5.4,-4.65,0.81),(-4.5,-4.65,0.81)]) | mat("tarredwood",color=(0.24,0.18,0.13),roughness=0.9)
piles = union([cyl(0.1,4.0 if (k==3 or k==1) else 3.4,segs=10,at=(-4.95+0.74*s,-2.2-1.8*k,(-0.6 if (k==3 or k==1) else -0.9))) for k in range(4) for s in [-1,1]]) | mat("tarredwood",color=(0.24,0.18,0.13),roughness=0.9)
braces = union([box(1.75,0.05,0.09,rot=(0,28*(1 if k%2==0 else -1),0),at=(-4.95,-2.2-1.8*k+0.13,0.35)) for k in range(4)]) | mat("tarredwood",color=(0.24,0.18,0.13),roughness=0.9)
E
./r.sh v2`,output:`ERR: line 21: invariant violation on 'rock_upper': self-intersecting surface on result (faces of one shell pass through each other) near (2.969, 6.679, 0.335); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)`},{at:511,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/ | deform("noise",amount=0.05,scale=1.2,octaves=2,seed=4)/ | decimate(0.2)/' v2.sculta; ./r.sh v2`,output:`ERR: line 82: cannot redefine built-in 'slope'`},{at:519,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/slope(/pitch(/g' v2.sculta; ./r.sh v2;  ./r.sh v2`,output:`ERR: line 84: rand(): takes at most 2 positional argument(s), got 3; keywords: i, seed
ERR: line 84: rand(): takes at most 2 positional argument(s), got 3; keywords: i, seed`},{at:526,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/rand(i,j,5)/rand(i+20*j,5)/g;s/rand(i,j,2)/rand(i+20*j,2)/g;s/rand(i,j)/rand(i+20*j,1)/g' v2.sculta; ./r.sh v2; sed -i '' 's/^stringer = box(3.85,0.06,0.16,rot=(0,30.8,0),at=\\[\\(.*\\),\\((-7.28,-1.44,1.92)\\)\\])/stringer = union([box(3.85,0.06,0.16,rot=(0,30.8,0),at=p) for p in [\\1,\\2]])/' v2.sculta;  ./r.sh v2`,output:`ERR: line 122: rand(): i must be a whole number from -2^32 to 2^32, such as a loop index or a literal seed
ERR: line 122: rand(): i must be a whole number from -2^32 to 2^32, such as a loop index or a literal seed`},{at:531,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/rand(p,k)/rand(floor(p*100+k*40),3)/' v2.sculta; ./r.sh v2`,output:`OK [705.90ms] parts=59 insts=166
instances: 166 (14 protos: astra x12, astrb x12, bush x10, corbel x16, housedoor x1, housewin x5, leaf x25, quoin x24, roofrib x8, skerry x35, stack x6, towerdoor x1, towerwin x6, trunk x5)
WARN: tube: segs=5 clamped to 6 (supported range 6..=64) | tube: segs=5 clamped to 6 (supported range 6..=64) | tube: segs=5 clamped to 6 (supported range 6..=64)`},{at:535,kind:`tool`,tool:`Bash`,input:`cd /work; node view.mjs out/v2.glb out/v2.png -52 24 66 0,0,4 1300 1000;node view.mjs out/v2.glb out/v2b.png -60 28 30 -5,1,3 1300 900`,output:`tris 75950 nodes 225 KB 3339
tris 75950 nodes 225 KB 3339`},{at:552,kind:`tool`,tool:`Read`,file:`/work/out/v2.png`,images:[{image:`06.webp`,size:[720,554]}]},{at:553,kind:`tool`,tool:`Read`,file:`/work/out/v2b.png`,images:[{image:`07.webp`,size:[720,498]}]},{at:613,kind:`tool`,tool:`Bash`,input:`cd /work; node - <<'E'
const fs=require('fs');let s=fs.readFileSync('v2.sculta','utf8');
const sub=(a,b)=>{if(!(a instanceof RegExp?a.test(s):s.includes(a)))throw new Error('no match '+a);s=s.replace(a,b)};
// 岩: 色の縞を地層の傾きに合わせる
let ramp=s.match(/^rock_upper.*? \\| (vcolor\\(ramp=\\[.*?\\]\\)) \\| deform/m)[1];
sub(\` | \${ramp} | deform\`,' | deform');
sub('decimate(0.2) | flat()',()=>\`decimate(0.25) | rot(0,2.8,0) | rot(-3.1,0,0) | vcolor(ramp=[(0.3,(0.32,0.31,0.26)),(0.55,(0.42,0.37,0.31)),(1.05,(0.55,0.46,0.37)),(1.2,(0.68,0.57,0.44)),(1.75,(0.62,0.50,0.38)),(1.9,(0.78,0.68,0.53)),(2.35,(0.74,0.63,0.48)),(2.5,(0.52,0.42,0.33)),(3.0,(0.58,0.47,0.36)),(3.15,(0.80,0.71,0.56)),(3.6,(0.70,0.59,0.45)),(3.85,(0.40,0.29,0.19)),(4.2,(0.34,0.25,0.16))]) | rot(3.1,0,0) | rot(0,-2.8,0) | flat()\`);
sub('(-12,-2.17,2.7),(8.95,-2.17,4.5),(-12,9,3.9),(8.95,9,5.2)','(-12,-2.17,2.58),(8.95,-2.17,4.38),(-12,9,3.78),(8.95,9,5.08)');
// g をインライン化 (マクロ呼び出しの上限対策)
const X='(-4+(x+4)*s)',Y='(5+(y-5)*s)';
sub(/, g\\(-4\\+\\(x\\+4\\)\\*s,5\\+\\(y-5\\)\\*s\\)\\+d\\)/,\`, 2.7+1.8*(\${X}+12)/20.95+1.2*(\${Y}+2.17)/11.17-0.5*(\${X}+12)/20.95*(\${Y}+2.17)/11.17+0.1*noise(\${X}*0.5,\${Y}*0.5)+d)\`);
// 海: 断面の色を波の色と分ける
sub(/for \\(j,y\\) in _sy\\]\\) \\| rot\\(90,0,0\\) \\| mat\\("sea",color=\\(1,1,1\\),alpha=0.8,roughness=0.12\\) \\| vcolor\\(ramp=\\[.*?\\]\\) \\| smooth\\(70\\)/,\`for (j,y) in _sy]) | mat("sea",color=(1,1,1),alpha=0.82,roughness=0.12) | vcolor(axis=y,ramp=[(-3.1,(0.02,0.15,0.24)),(-0.45,(0.03,0.27,0.37)),(-0.12,(0.04,0.34,0.43)),(0.08,(0.08,0.45,0.52)),(0.3,(0.40,0.75,0.74))]) | vcolor(axis=y,faces=top,ramp=[(-3.1,(0.02,0.15,0.24)),(-0.3,(0.05,0.37,0.45))]) | vcolor(axis=y,faces=bottom,ramp=[(-3.1,(0.02,0.15,0.24)),(-0.3,(0.05,0.37,0.45))]) | rot(90,0,0) | smooth(70)\`);
// 泡
sub('for (s,k) in [(1.02,0),(1.05,0.05),(1.07,0.1)]','for (s,k) in [(1.02,0),(1.04,0.05),(1.045,0.1)]');s=s.replace(/max\\(0,0\\.45\\+noise\\(x\\*1\\.9,y\\*1\\.9,1\\)\\)/g,'max(0,0.35+1.3*noise(x*2.3,y*2.3,1))');
// 柵
sub('_o = nurbs([','_ctrl = [');sub('(-4,15,0)],segs=104)','(-4,15,0)]\\n_o = nurbs(_ctrl,segs=104)\\n_o2 = nurbs(_ctrl,segs=60)');
sub('for (x,y,q) in _o if x>-8.6 and x<9 and y<4.2]','for (x,y,q) in _o2 if x>-8.6 and x<9 and y<4.4]');
sub('(2.75+0.16*i+0.08*(k%2),-0.95,-0.12+0.142*k)','(2.75+0.16*i+0.08*(k%2),-0.75,0.14+0.142*k)');
// 岩礁
sub(/^_rk = .*$/m,'_rk = icosphere(1,1) | deform("noise",amount=0.5,scale=0.9,seed=3) | flat() | mat("boulder",color=(0.47,0.41,0.33),roughness=0.95)');
sub(/^stack = .*$/m,\`stack = inst(_rk,name="stack",at=[(9.3,-1.9,0),(-1.2,-3,0),(6.6,-2.9,0.1),(8.9,4.6,0),(10.9,3.6,0),(7.9,-2.6,0)],rot=[(0,10,140),(5,0,200),(0,0,300),(0,0,45),(30,0,10),(20,40,0)],scale=[(0.8,0.65,0.9),(0.9,0.7,0.6),(1.0,0.75,0.9),(0.9,0.8,0.7),(0.6,0.5,0.6),(0.5,0.5,0.5)])
seastack = loft([(z,[(10.1+0.12*z+r*(1+0.28*noise(cos(i*pi/11)*1.3,sin(i*pi/11)*1.3,z*0.5)+0.12*(i%2))*cos(i*pi/11), 1.9+0.85*r*(1+0.28*noise(cos(i*pi/11)*1.3,sin(i*pi/11)*1.3,z*0.5+7)+0.12*(i%2))*sin(i*pi/11)) for i in range(22)]) for (z,r) in [(-3,1.7),(-0.3,1.3),(0.2,1.22),(0.35,1.0),(1.0,0.95),(1.1,0.78),(1.75,0.8),(1.85,0.9),(2.4,0.82),(2.5,0.66),(3.0,0.62),(3.25,0.4)]]) | mat("rock",color=(1,1,1),roughness=0.95) | vcolor(ramp=[(-3,(0.15,0.18,0.17)),(0,(0.13,0.16,0.14)),(0.3,(0.27,0.28,0.2)),(0.6,(0.44,0.38,0.31)),(1.1,(0.68,0.57,0.44)),(1.75,(0.62,0.50,0.38)),(1.9,(0.78,0.68,0.53)),(2.4,(0.74,0.63,0.48)),(2.55,(0.55,0.44,0.34)),(3,(0.60,0.50,0.38)),(3.25,(0.85,0.83,0.76))]) | flat()\`);
s=s.replace(/segs=5\\) \\|/g,'segs=6) |');
s+=\`# 白波: うねりの峰に沿って置く
def crest(m,u)=(1.5708+6.2832*m-1.6*noise((0.8336*u-0.5525*(1.5708+6.2832*m)/1.4435)*0.2,(0.5525*u+0.8336*(1.5708+6.2832*m)/1.4435)*0.2))/1.4435
def capline(m,u0,u1,b)=[(0.8336*u-0.5525*v,0.5525*u+0.8336*v,w(0.8336*u-0.5525*v,0.5525*u+0.8336*v)+0.025) for (u,v) in [(u0+(u1-u0)*i/13,crest(m,u0+(u1-u0)*i/13)+b*(0.02+(0.10+0.12*noise(i*0.9,m*3,b))*sin(pi*i/13))) for i in range(14)]]
def cap(m,u0,u1)=sheet([capline(m,u0,u1,-1),capline(m,u0,u1,1)],t=0.03)
whitecap = union([cap(-2,-3.6,1.2),cap(-2,3.0,7.2),cap(-1,-9.4,-6.2),cap(-3,3.2,6.0),cap(1,9.4,12.2),cap(0,-12.4,-9.8)]) | mat("foam",color=(0.95,0.98,0.98),roughness=0.9) | smooth(60)
_drop = icosphere(1,1) | mat("foam",color=(0.95,0.98,0.98),roughness=0.9)
splash = inst(_drop,name="splash",at=[(8.6+0.9*(rand(i,1)-0.3)+0.5*rand(i,2),-0.9+1.5*(rand(i,3)-0.5),0.15+1.5*rand(i,4)*rand(i,5)) for i in range(34)],scale=[(0.04+0.09*rand(i,6),0.04+0.09*rand(i,6),0.05+0.12*rand(i,6)) for i in range(34)])
# ---------- 小舟 ----------
def hb(t)=0.34+0.5*t-0.62*t*t-0.19*t*t*t*t
def hg(t)=0.40+0.20*t*t+0.05*(1-t)*(1-t)
def hk(t)=0.02+0.30*pow(max(0,t-0.6)/0.4,2)
def bw(m)=m | rot(90,0,0) | move(0,1.35,0) | rot(3,0,14) | move(-3.15,-5.5,w(-3.15,-5.5)-0.10)
def station(t,b,gz,k)=(2.8*t,[(b*cos(pi*i/8),gz-(gz-k)*pow(sin(pi*i/8),0.7)) for i in range(9)]+[((b-0.035)*cos(pi*(8-i)/8),gz-(gz-k-0.04)*pow(sin(pi*(8-i)/8),0.7)) for i in range(9)])
boat_hull = bw(loft([station(t,hb(t),hg(t),hk(t)) for t in [0,0.12,0.25,0.4,0.55,0.7,0.82,0.92,1]])) | mat("boatwhite",color=(0.94,0.93,0.88),roughness=0.45) | smooth(50)
E\`.replace(/\\nE$/,'\\n');
fs.writeFileSync('v3.sculta',s);
E
./r.sh v3`,output:`ERR: line 155: invariant violation on 'boat_hull': self-intersecting surface on result (faces of one shell pass through each other) near (-2.810, -6.863, 0.414); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)`},{at:654,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/-0.19\\*t\\*t\\*t\\*t/-0.15*t*t*t*t/' v3.sculta
cat >> v3.sculta <<'E'
boat_transom = bw(loft([(z,[(0.99*hb(0)*cos(pi*i/12),0.455-(0.44)*pow(sin(pi*i/12),0.7)) for i in range(13)]) for z in [-0.015,0.04]])) | mat("varnish",color=(0.55,0.31,0.14),roughness=0.4)
boat_sole = bw(extrude2d([(hb(t)-0.05,2.8*t) for t in [0.02,0.2,0.4,0.6,0.76]]+[(0.05-hb(t),2.8*t) for t in [0.76,0.6,0.4,0.2,0.02]],0.15,0.19) | rot(-90,0,0) | mirror(y) | move(0,0.0,0)) | mat("varnish",color=(0.55,0.31,0.14),roughness=0.4)
boat_gunwale = bw(union([tube([(k*hb(t),hg(t)+0.005,2.8*t) for t in [0,0.12,0.25,0.4,0.55,0.7,0.82,0.92,1]],r=0.032) for k in [-1,1]])) | mat("seapaint",color=(0.09,0.32,0.38),roughness=0.5)
boat_thwart = bw(union([box(2*hb(t)-0.07,0.035,0.24,at=(0,0.33,2.8*t)) for t in [0.14,0.42,0.68]])) | mat("varnish",color=(0.55,0.31,0.14),roughness=0.4)
boat_oar = bw(union([union([cyl(0.022,2.0,segs=8,at=(x,0.42+0.05*k,1.15)),box(0.12,0.02,0.45,at=(x,0.42+0.05*k,2.3))]) for (x,k) in [(-0.12,0),(0.13,0.4)]])) | mat("driftwood",color=(0.50,0.40,0.30),roughness=0.9)
# 桟橋の小物
mooring = tube(bezier([(-3.85,-6.72,0.62),(-4.0,-6.95,0.25),(-4.15,-7.3,0.7),(-4.21,-7.6,1.2)],segs=14),r=0.018) | mat("rope",color=(0.72,0.60,0.40),roughness=0.95)
ropewrap = torus(0.115,0.022,segs=16,rings=6,at=[(-4.21,-7.6,1.17),(-4.21,-7.6,1.215),(-4.21,-4.0,1.17),(-4.21,-4.0,1.215),(-5.69,-7.6,1.2)]) | mat("rope",color=(0.72,0.60,0.40),roughness=0.95)
coil = union([torus(0.2-0.02*i,0.03,segs=18,rings=6,at=(-5.3,-6.2,0.985+0.045*i)) for i in range(3)]) | mat("rope",color=(0.72,0.60,0.40),roughness=0.95)
_crate = union([wood(box(0.42,0.42,0.36))]+[darkwood(box(0.46,0.46,0.05,at=(0,0,z))) for z in [-0.16,0.16]]+[darkwood(box(0.05,0.46,0.3,at=(x,0,0))) for x in [-0.16,0.16]])
crate = inst(_crate,name="crate",at=[(-5.25,-3.0,1.14),(-5.2,-3.55,1.14),(-5.24,-3.2,1.52)],rot=[(0,0,8),(0,0,-12),(0,0,24)],scale=[(1,1,1),(1,1,1),(0.85,0.85,0.85)])
_barrel = union([revolve([(0,0),(0.16,0),(0.2,0.12),(0.215,0.25),(0.2,0.38),(0.16,0.5),(0,0.5)],segs=16)|mat("varnish",color=(0.55,0.31,0.14),roughness=0.4),iron(cyl(0.213,0.03,segs=16,at=(0,0,0.13))),iron(cyl(0.213,0.03,segs=16,at=(0,0,0.37)))])
barrel = inst(_barrel,name="barrel",at=[(-4.55,-2.5,0.95),(hx-2.0,hy-1.65,hz-0.06)],rot=[(0,0,0),(0,0,30)])
_lamp = union([iron(cyl(0.035,1.5,segs=8,at=(0,0,0.75))),iron(tube([(0,0,1.45),(0.02,0,1.6),(0.15,0,1.66),(0.28,0,1.6)],r=0.02)),iron(cone(0.12,0.03,0.09,segs=8,at=(0.28,0,1.58))),glow(cyl(0.065,0.16,segs=8,at=(0.28,0,1.46))),iron(cyl(0.08,0.03,segs=8,at=(0.28,0,1.37)))])
lamp = inst(_lamp,name="lamp",at=[(-5.5,-7.7,0.9),(hx-0.95,hy-3.0,hz-0.2)],rot=[(0,0,0),(0,0,-20)])
_ringw = torus(0.17,0.05,segs=24,rings=8)
lifering = _ringw | rot(0,90,0) | move(-4.07,-4.0,0.86) | mat("lifering",color=(0.90,0.36,0.12),roughness=0.6)
ladder = union([box(0.05,0.05,2.2,at=[(-4.2,-6.35,0.3),(-4.2,-5.95,0.3)]),box(0.04,0.4,0.04,at=[(-4.2,-6.15,-0.2+0.25*i) for i in range(5)])]) | mat("tarredwood",color=(0.24,0.18,0.13),roughness=0.9)
# 灯台守
_keeper = union([darkwood(cyl(0.05,0.3,segs=8,at=[(-0.06,0,0.15),(0.06,0,0.15)])),mat(cone(0.17,0.09,0.42,segs=14,at=(0,0,0.45)),"oilskin",color=(0.95,0.72,0.12),roughness=0.5),mat(capsule(0.04,0.22),"oilskin",color=(0.95,0.72,0.12),roughness=0.5)|rot(0,25,0)|move(-0.15,0,0.5),mat(capsule(0.04,0.22),"oilskin",color=(0.95,0.72,0.12),roughness=0.5)|rot(0,-50,0)|move(0.16,0,0.56),mat(sphere(0.085,segs=14,at=(0,0,0.74)),"skin",color=(0.85,0.62,0.48),roughness=0.7),mat(cone(0.14,0.03,0.12,segs=14,at=(0,0.02,0.83)),"oilskin",color=(0.95,0.72,0.12),roughness=0.5)])
keeper = inst(_keeper,name="keeper",at=[(-4.95,-6.9,0.95)],rot=[(0,0,40)],scale=[(1.1,1.1,1.1)])
# 物干し
line_post = box(0.05,0.05,1.3,at=[(-1.75,3.9,g(-1.75,3.9)+0.5),(0.75,3.1,g(0.75,3.1)+0.5)]) | mat("whitepaint",color=(0.95,0.94,0.90),roughness=0.6)
line_rope = tube(bezier([(-1.75,3.9,g(-1.75,3.9)+1.1),(-0.5,3.5,g(-0.5,3.5)+0.95),(0.75,3.1,g(0.75,3.1)+1.1)],segs=10),r=0.012) | mat("rope",color=(0.72,0.60,0.40),roughness=0.95)
def cloth(t,wd,h)=sheet([[(-1.75+2.5*(t+wd*i/5)+0.1*j*j*0.3,3.9-0.8*(t+wd*i/5)+0.035*j*sin(i*2.1+t*9)+0.03*j*j,g(-0.5,3.5)+1.02-h*j/3) for i in range(6)] for j in range(4)],t=0.015)
cloth_w = union([cloth(0.12,0.2,0.62),cloth(0.66,0.18,0.55)]) | mat("linen",color=(0.96,0.95,0.92),roughness=0.9) | smooth(60)
cloth_b = cloth(0.37,0.12,0.42) | mat("denim",color=(0.24,0.38,0.58),roughness=0.9) | smooth(60)
cloth_r = cloth(0.53,0.09,0.34) | mat("poppy",color=(0.86,0.22,0.16),roughness=0.7) | smooth(60)
# 浮標
buoy_z = w(7.6,-6.6)
buoy = union([red(revolve([(0,-0.35),(0.4,-0.35),(0.5,-0.1),(0.5,0.14),(0.42,0.22),(0,0.22)],segs=24)),white(cone(0.34,0.2,0.5,segs=20,at=(0,0,0.45))),red(cone(0.2,0.12,0.45,segs=20,at=(0,0,0.91))),iron(cyl(0.16,0.04,segs=16,at=(0,0,1.14))),glow(cyl(0.07,0.16,segs=12,at=(0,0,1.22))),iron(cone(0.11,0.02,0.09,segs=12,at=(0,0,1.33)))]) | rot(9,-7,0) | move(7.6,-6.6,buoy_z+0.02)
buoy_foam = torus(0.53,0.05,segs=24,rings=6) | scale(1,1,0.6) | rot(4,-3,0) | move(7.6,-6.6,buoy_z+0.02) | mat("foam",color=(0.95,0.98,0.98),roughness=0.9)
# カモメ
def feather(m)=mat(m,"gullwhite",color=(0.96,0.96,0.95),roughness=0.7)
def grey(m)=mat(m,"gullgrey",color=(0.55,0.59,0.64),roughness=0.7)
def beak(m)=mat(m,"beak",color=(0.95,0.62,0.12),roughness=0.6)
_gull = union([feather(ellipsoid(0.2,0.085,0.085,at=(0,0,0.16))),feather(sphere(0.062,segs=12,at=(0.17,0,0.265))),beak(cone(0.022,0.004,0.09,segs=6,rot=(0,90,0),at=(0.25,0,0.26))),grey(ellipsoid(0.17,0.05,0.055,rot=(0,12,0),at=(-0.06,0.05,0.18))),grey(ellipsoid(0.17,0.05,0.055,rot=(0,12,0),at=(-0.06,-0.05,0.18))),beak(cyl(0.01,0.12,segs=6,at=[(0,0.03,0.05),(0,-0.03,0.05)]))])
gull = inst(_gull,name="gull",at=[(10.5,1.85,3.24),(-5.69,-7.6,1.4),(-5.69,-4.0,1.4),(6.7,-2.95,0.88),(hx+0.6,hy,hz+2.84),(9.4,-1.85,0.75)],rot=[(0,0,-70),(0,0,-60),(0,0,200),(0,0,-20),(0,0,-90),(0,0,-120)])
_wing = extrude2d([(-0.10,0),(0.09,0),(0.10,0.3),(-0.02,0.72),(-0.08,0.70),(-0.10,0.35)],-0.012,0.012)
_flygull = union([feather(ellipsoid(0.24,0.08,0.075)),feather(sphere(0.06,segs=12,at=(0.23,0,0.025))),beak(cone(0.022,0.004,0.09,segs=6,rot=(0,90,0),at=(0.31,0,0.015))),grey(_wing|rot(18,0,0)|move(0.03,0.03,0.03)),grey(_wing|mirror(y)|rot(-18,0,0)|move(0.03,-0.03,0.03)),feather(extrude2d([(-0.18,-0.03),(-0.36,-0.09),(-0.36,0.09),(-0.18,0.03)],-0.01,0.01))])
flygull = inst(_flygull,name="flygull",at=[(8.6,-1.0,8.6),(9.8,0.8,7.2),(0.2,-1.2,8.8)],rot=[(12,-8,120),(-14,-6,150),(10,-6,70)],scale=[(1.25,1.25,1.25),(1.1,1.1,1.1),(1.2,1.2,1.2)])
E
./r.sh v3`,output:`ERR: line 182: invariant violation on 'cloth_b': self-intersecting surface on result (faces of one shell pass through each other) near (-0.486, 3.825, 4.852); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)`},{at:663,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/0.035\\*j\\*sin(i\\*2.1+t\\*9)/0.12*wd*j*sin(i*1.4+t*9)/' v3.sculta
./r.sh v3 && { node view.mjs out/v3.glb out/v3.png -52 24 66 0,0,4 1300 1000;node view.mjs out/v3.glb out/v3b.png -40 28 24 -4,-3,2 1300 900; }`,output:`OK [1369.00ms] parts=79 insts=217
instances: 217 (21 protos: astra x12, astrb x12, barrel x2, bush x10, corbel x16, crate x3, flygull x3, gull x6, housedoor x1, housewin x5, keeper x1, lamp x2, leaf x25, quoin x24, roofrib x8, skerry x35, splash x34, stack x6, towerdoor x1, towerwin x6, trunk x5)
tris 109450 nodes 296 KB 4034
tris 109450 nodes 296 KB 4034`},{at:696,kind:`tool`,tool:`Read`,file:`/work/out/v3.png`,images:[{image:`08.webp`,size:[720,554]}]},{at:697,kind:`tool`,tool:`Read`,file:`/work/out/v3b.png`,images:[{image:`09.webp`,size:[720,498]}]},{at:715,kind:`tool`,tool:`Bash`,input:`cd /work; node view.mjs out/v3.glb out/a.png 60 25 66 0,0,4 1000 800;node view.mjs out/v3.glb out/b.png -150 22 60 0,0,4 1000 800; node view.mjs out/v3.glb out/c.png -45 12 22 4,1.7,11 1000 900; node view.mjs out/v3.glb out/d.png -30 14 26 6,0,2 1100 800`,output:`tris 109450 nodes 296 KB 4034
tris 109450 nodes 296 KB 4034
tris 109450 nodes 296 KB 4034
tris 109450 nodes 296 KB 4034`},{at:738,kind:`tool`,tool:`Read`,file:`/work/out/a.png`,images:[{image:`10.webp`,size:[720,576]}]},{at:738,kind:`tool`,tool:`Read`,file:`/work/out/b.png`,images:[{image:`11.webp`,size:[720,576]}]},{at:739,kind:`tool`,tool:`Read`,file:`/work/out/c.png`,images:[{image:`12.webp`,size:[720,648]}]},{at:739,kind:`tool`,tool:`Read`,file:`/work/out/d.png`,images:[{image:`13.webp`,size:[720,524]}]},{at:778,kind:`tool`,tool:`Bash`,input:`cd /work; cp v3.sculta v4.sculta; node - <<'E'
const fs=require('fs');let s=fs.readFileSync('v4.sculta','utf8');
const sub=(a,b)=>{if(!(a instanceof RegExp?a.test(s):s.includes(a)))throw new Error('no match '+a);s=s.replace(a,b)};
sub('decimate(0.25)','decimate(0.2,faces=loft)');
sub('[(-3.2,(0.17,0.2,0.2)),(-0.2,(0.13,0.16,0.14))','[(-3.2,(0.27,0.25,0.22)),(-1.2,(0.20,0.21,0.18)),(-0.2,(0.13,0.16,0.14))');
sub('(-12+i*0.8,-2.55','(-11.985+i*0.799,-2.55');sub('[(12,-3.2),(-12,-3.2)]','[(11.985,-3.2),(-11.985,-3.2)]');s=s.replace(/\\(-9\\+j\\*0\\.9,/,'(-8.985+j*0.8985,');
sub(/^_rk = .*$/m,\`def crag(sd,n)=loft([(z,[(r*(0.72+0.5*rand(i,sd)+0.12*rand(i+9*k,sd+1))*cos(2*pi*(i+0.35*rand(i,sd+2))/n)+0.12*z,r*(0.72+0.5*rand(i,sd)+0.12*rand(i+9*k,sd+1))*sin(2*pi*(i+0.35*rand(i,sd+2))/n)) for i in range(n)]) for (k,z,r) in [(0,-1.2,1.05),(1,-0.1,1.1),(2,0.35,0.95),(3,0.75,0.72),(4,0.95,0.42)]])
_rk = crag(4,8) | flat() | mat("boulder",color=(0.50,0.43,0.34),roughness=0.95)\`);
sub(/^_rk2 = .*$/m,'_rk2 = crag(21,7) | flat() | mat("wetrock",color=(0.25,0.26,0.22),roughness=0.6)');
s=s.replace(/0\\.12\\*\\(i%2\\)/g,'0.3*rand(i,3)-0.12');
sub('(3.25,(0.85,0.83,0.76))','(3.25,(0.76,0.70,0.58))');sub('(10.5,1.85,3.24)','(10.45,1.9,3.24)');
sub(/^splash = .*$/m,\`splash = inst(_drop,name="splash",at=[(8.35+0.55*a*cos(b)+0.25*a,-1.35+0.8*a*sin(b),0.15+1.5*h*(1-0.55*a)) for (a,b,h) in [(rand(i,2),6.28*rand(i,3),pow(rand(i,4),1.4)) for i in range(48)]],scale=[(0.022+0.045*rand(i,6),0.022+0.045*rand(i,6),0.03+0.07*rand(i,6)) for i in range(48)])\`);
sub(/^boat_sole = bw\\((.*)\\) \\| mat/m,(m,x)=>\`boat_sole = bw(extrude2d([(hb(t)-0.05,2.8*t) for t in [0.02,0.2,0.4,0.6,0.76]]+[(0.05-hb(t),2.8*t) for t in [0.76,0.6,0.4,0.2,0.02]],-0.19,-0.15) | rot(90,0,0) | mirror(z) | mirror(z)) | mat\`);
sub('cap(-1,-9.4,-6.2)','cap(-1,7.4,9.6)');sub('cap(1,9.4,12.2)','cap(1,6.1,7.7),cap(0,9.6,13.2)');sub('cap(-2,3.0,7.2)','cap(-2,2.6,8.4)');
sub('_crate = union([wood(','_crate = union([mat(');sub('0.36))]+[dark','0.36),"pinecrate",color=(0.68,0.52,0.32),roughness=0.9)]+[dark');s=s.replace(/darkwood\\(box\\(0\\.46/g,'wood(box(0.46').replace('darkwood(box(0.05,0.46,0.3','wood(box(0.05,0.46,0.3');
sub('[(-0.10,0),(0.09,0),(0.10,0.3),(-0.02,0.72),(-0.08,0.70),(-0.10,0.35)]','[(-0.09,0),(0.09,0),(0.13,0.24),(0.05,0.42),(-0.10,0.62),(-0.07,0.4),(-0.05,0.24)]');
sub(/^flygull = .*$/m,\`_fg = [(7.9,-0.6,10.4,125,12),(9.3,1.2,8.6,150,-14),(9.6,-1.4,7.0,110,8)]
flygull = inst(_flygull,name="flygull",at=[(x,y,z) for (x,y,z,a,b) in _fg],rot=[(b,-8,a) for (x,y,z,a,b) in _fg],scale=[(1.25,1.25,1.25) for i in range(3)])
gullwire = union([tube(bezier([(10.1+0.12*k,1.7+0.2*k,2.9),(11.3,1.4+0.4*k,z*0.6),(x+0.4,y,z-0.8),(x,y,z-0.05)],segs=16),r=0.012) for (k,x,y,z) in [(0,7.9,-0.6,10.4),(1,9.3,1.2,8.6),(-1,9.6,-1.4,7.0)]]) | mat("wire",color=(0.62,0.64,0.66),metallic=0.9,roughness=0.3)
# 旗・ベンチ・菜園
flagpole = union([cyl(0.035,3.4,segs=10,at=(6.5,1.2,g(6.5,1.2)+1.6)),sphere(0.07,segs=10,at=(6.5,1.2,g(6.5,1.2)+3.33))]) | mat("whitepaint",color=(0.95,0.94,0.90),roughness=0.6)
def flagpart(a,b)=sheet([[(6.45-0.15*i,1.2+0.09*sin(i*1.0+0.5*z)*min(1,i/3),g(6.5,1.2)+z-0.012*i) for i in range(10)] for z in [a,a+(b-a)/2,b]],t=0.014)
flag_w = flagpart(2.75,3.2) | mat("linen",color=(0.96,0.95,0.92),roughness=0.9) | smooth(60)
flag_b = flagpart(2.33,2.75) | mat("denim",color=(0.24,0.38,0.58),roughness=0.9) | smooth(60)
bench = union([box(0.95,0.3,0.05,at=(0,0,0.27)),box(0.95,0.04,0.22,at=(0,0.16,0.46)),box(0.06,0.3,0.4,at=[(-0.38,0,0.06),(0.38,0,0.06)])]) | rot(0,0,8) | move(0.7,1.5,g(0.7,1.5)) | mat("signalred",color=(0.72,0.12,0.09),roughness=0.55)
soil = box(0.42,1.5,0.2,at=[(hx-1.6+0.6*i,7.4,g(hx-1.6+0.6*i,7.4)+0.03) for i in range(5)]) | mat("soil",color=(0.27,0.18,0.11),roughness=1)
veg = icosphere(0.11,1,at=[(hx-1.6+0.6*i,6.85+0.27*j,g(hx-1.6+0.6*i,7.4)+0.18) for i in range(5) for j in range(5)]) | mat("cabbage",color=(0.45,0.66,0.32),roughness=0.9) | flat()\`);
fs.writeFileSync('v4.sculta',s);
E
./r.sh v4 && { node view.mjs out/v4.glb out/v4.png -52 24 66 0,0,4 1300 1000;node view.mjs out/v4.glb out/b.png -150 22 60 0,0,4 1000 800;  node view.mjs out/v4.glb out/d.png -40 20 30 5,-2,3 1200 900; }`,error:!0,output:`Exit code 1
ERR: line 23: unknown identifier 'loft'
node:fs:782
  return binding.open(
                 ^

Error: ENOENT: no such file or directory, open 'out/v4.glb'
    at Object.openSync (node:fs:782:18)
    at Object.readFileSync (node:fs:628:35)
    at file:///work/view.mjs:5:12
    at #evaluateSync (node:internal/modules/esm/module_job:702:24)
    at ModuleJobSync.runSync (node:internal/modules/esm/module_job:717:43)
    at node:internal/modules/esm/loader:383:11
    at TracingChannel.traceSync (node:diagnostics_channel:557:14)
    at ModuleLoader.importForEntryPoint (node:internal/modules/esm/loader:372:21)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:184:34)
    at node:internal/main/run_main_module:33:47 {
  errno: -2,
  code: 'ENOENT',
  syscall: 'open',
  path: 'out/v4.glb'
}

Node.js v26.12.0
node:fs:782
  return binding.open(
                 ^

Error: ENOENT: no such file or directory, open 'out/v4.glb'
    at Object.openSync (node:fs:782:18)
    at Object.readFileSync (node:fs:628:35)
    at file:///work/view.mjs:5:12
    at #evaluateSync (node:internal/modules/esm/module_job:702:24)
    at ModuleJobSync.runSync (node:internal/modules/esm/module_job:717:43)
    at node:internal/modules/esm/loader:383:11
    at TracingChannel.traceSync (node:diagnostics_channel:557:14)
    at ModuleLoader.importForEntryPoint (node:internal/modules/esm/loader:372:21)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:184:34)
    at node:internal/main/run_main_module:33:47 {
  errno: -2,
  code: 'ENOENT',
  syscall: 'open',
  path: 'out/v4.glb'
}

Node.js v26.12.0
node:fs:782
  return binding.open(
                 ^

Error: ENOENT: no such file or directory, open 'out/v4.glb'
    at Object.openSync (node:fs:782:18)
    at Object.readFileSync (node:fs:628:35)
    at file:///work/view.mjs:5:12
    at #evaluateSync (node:internal/modules/esm/module_job:702:24)
    at ModuleJobSync.runSync (node:internal/modules/esm/module_job:717:43)
    at node:internal/modules/esm/loader:383:11
    at TracingChannel.traceSync (node:diagnostics_channel:557:14)
    at ModuleLoader.importForEntryPoint (node:internal/modules/esm/loader:372:21)
    at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:184:34)
    at node:internal/main/run_main_module:33:47 {
  errno: -2,
  code: 'ENOENT',
  syscall: 'open',
  path: 'out/v4.glb'
}

Node.js v26.12.0`},{at:786,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/decimate(0.2,faces=loft)/decimate(0.15,faces=front) | decimate(0.15,faces=right) | decimate(0.1,faces=top) | decimate(0.1,faces=bottom)/' v4.sculta
cat > views.sh <<'E'
#!/bin/zsh
v=$1
node view.mjs out/$v.glb out/$v.png -52 24 66 0,0,4 1300 1000;node view.mjs out/$v.glb out/b.png -150 22 60 0,0,4 1000 800 >/dev/null;  node view.mjs out/$v.glb out/d.png -40 20 30 5,-2,3 1200 900 >/dev/null
E
chmod +x views.sh; ./r.sh v4; ls out/v4.glb && ./views.sh v4`,error:!0,output:`Exit code 2
ERR: line 23: | decimate(): expected number (usage: decimate(ratio=0.5, faces=))
ls: cannot access 'out/v4.glb': No such file or directory`},{at:791,kind:`tool`,tool:`Bash`,input:`cd /work; for f in 'ratio=0.2,faces=front' '0.2,faces="front"' '0.2,faces=[front]' '0.2,faces=sides' 'faces=front,ratio=0.2' '0.2,front'; do echo "$f: "; echo "a = sphere(1) | decimate($f)" | npx --no-install sculta-3d eval --strict --scene - 2>&1 | grep -E 'ERR|V=' ; done; grep -n -i 'decimate' -r node_modules/sculta-3d/docs/reference node_modules/sculta-3d/llms.txt | cut -c1-600`,output:'ratio=0.2,faces=front: \nERR: line 1: | decimate(): expected number (usage: decimate(ratio=0.5, faces=))\n0.2,faces="front": \nERR: line 1: | decimate(): expected number (usage: decimate(ratio=0.5, faces=))\n0.2,faces=[front]: \nERR: line 1: | decimate(): expected number (usage: decimate(ratio=0.5, faces=))\n0.2,faces=sides: \nERR: line 1: | decimate(): expected number (usage: decimate(ratio=0.5, faces=))\nfaces=front,ratio=0.2: \nERR: line 1: | decimate(): expected number (usage: decimate(ratio=0.5, faces=))\n0.2,front: \nERR: line 1: | decimate(): takes at most 1 positional argument(s), got 2; keywords: ratio, faces, target_faces (usage: decimate(ratio=0.5, faces=))\nnode_modules/sculta-3d/llms.txt:71:  - Modeling: `bevel(edges, w, segs=1)` (`vertical|top_rim|bottom_rim|outer_rim|sharp|all`), `shell(t, open_top=true)`, `extrude(faces, d)`, `inset(faces, amt, depth=0)` (`top|bottom|sides|all`), `subsurf(levels=1, crease=false)`, `mirror(x|y|z)`, `pattern_linear(n, step)` / `array(n, step)`, `pattern_radial(n, r=, axis=z)` / `radial(n, r=, axis=z)`, `map_surface(target, mode="project"|"wrap"|"radial", offset=0)`, `decimate(ratio=0.5, faces=)`, `remesh(voxel_size=0.0)`\nnode_modules/sculta-3d/docs/reference/apis.md:100:| `POST /v1/process` | JSON `{ asset_base64, input_format?, output_format?, size?, yup?, scale?, center_z0?, decimate?, target_faces?, unit? }` | `scale` accepts a uniform number or `[sx, sy, sz]`; `target_faces` works with or without `decimate`. Returns binary mesh/render (`output_format` defaults to `"glb"`) + `X-Sculta-*` headers. |\nnode_modules/sculta-3d/docs/reference/language-and-formats.md:146:| `uv` | `uv`, `normals` | `smooth(angle=35, weighted=true)`, `flat()`, `unwrap(angle=45, margin=0.01)`, `decimate(ratio=0.5, faces=)` |\nnode_modules/sculta-3d/docs/reference/language-and-formats.md:218:| Vertex colors (`COLOR_0`) | Yes | Yes, for parts that have them | `\\| vcolor(...)` paints per-corner colors. Moving, rotating, scaling, `smooth()`, `mirror()`, `decimate()` and booleans (`add`, `cut`, `intersect`) preserve them. Booleans interpolate colors on split faces. Faces from an unpainted part keep their material color. |'},{at:799,kind:`tool`,tool:`Bash`,input:`cd /work; sed -i '' 's/decimate(0.15,faces=front) | decimate(0.15,faces=right) | decimate(0.1,faces=top) | decimate(0.1,faces=bottom) | //' v4.sculta;./r.sh v4; ls out/v4.glb && ./views.sh v4`,output:`OK [520.76ms] parts=86 insts=231
instances: 231 (21 protos: astra x12, astrb x12, barrel x2, bush x10, corbel x16, crate x3, flygull x3, gull x6, housedoor x1, housewin x5, keeper x1, lamp x2, leaf x25, quoin x24, roofrib x8, skerry x35, splash x48, stack x6, towerdoor x1, towerwin x6, trunk x5)
out/v4.glb
tris 137914 nodes 317 KB 6421`},{at:832,kind:`tool`,tool:`Read`,file:`/work/out/v4.png`,images:[{image:`14.webp`,size:[720,554]}]},{at:833,kind:`tool`,tool:`Read`,file:`/work/out/b.png`,images:[{image:`15.webp`,size:[720,576]}]},{at:833,kind:`tool`,tool:`Read`,file:`/work/out/d.png`,images:[{image:`16.webp`,size:[720,540]}]},{at:857,kind:`tool`,tool:`Bash`,input:`cd /work; cp v4.sculta v5.sculta; node - <<'E'
const fs=require('fs');let s=fs.readFileSync('v5.sculta','utf8');
const sub=(a,b)=>{if(!(a instanceof RegExp?a.test(s):s.includes(a)))throw new Error('no match '+a);s=s.replace(a,b)};
sub(' | mirror(z) | mirror(z)','');sub(',1.28,2.2,plane="xz") | mirror(y))',',-2.2,-1.28,plane="xz"))');
sub('grey(_wing|mirror(y)|rot(-18,0,0)','grey(_wingr|rot(-18,0,0)');
sub('\\n_flygull','\\n_wingr = extrude2d([(-0.09,0),(0.09,0),(0.13,-0.24),(0.05,-0.42),(-0.10,-0.62),(-0.07,-0.4),(-0.05,-0.24)],-0.012,0.012)\\n_flygull');
sub('alpha=0.82','alpha=0.87');
sub('(-3.2,(0.27,0.25,0.22)),(-1.2,(0.20,0.21,0.18))','(-3.2,(0.40,0.35,0.28)),(-1.2,(0.27,0.26,0.21))');
s=s.replace(/6\\.5,1\\.2/g,'6.9,2.6').replace('6.45-0.15*i,1.2+','6.85-0.13*i,2.6+');
// 泡: 岸の細い帯と、少し離れた切れ切れの筋
const f=s.match(/^foam = .*$/m)[0];
let a=f.replace('[(1.02,0),(1.04,0.05),(1.045,0.1)]','[(1.02,0),(1.034,0.035),(1.036,0.075)]').replace(/0\\.35\\+1\\.3\\*noise\\(x\\*2\\.3,y\\*2\\.3,1\\)/g,'0.15+1.7*noise(x*2.6,y*2.6,1)');
let b=f.replace('foam =','foam_line =').replace('[(1.02,0),(1.04,0.05),(1.045,0.1)]','[(1.083,0),(1.0855,0.05)]').replace(/0\\.35\\+1\\.3\\*noise\\(x\\*2\\.3,y\\*2\\.3,1\\)/g,'1.5*noise(x*1.7,y*1.7,4)').replace(/\\+0\\.7\\*noise\\(x\\*0\\.75,y\\*0\\.75,0,([12])\\)/g,'+0.7*noise(x*0.75,y*0.75,0,$1)+0.35*noise(x*1.3,y*1.3,2,$1)');
sub(f,()=>a+'\\n'+b);
s+=\`# 野の花
meadow = icosphere(0.045,1,at=[(x,y,g(x,y)+0.13) for (x,y) in [(-11.6+rand(i,71)*17,0.9+rand(i,72)*7) for i in range(110)] if y<8.2-max(0,x+1.5)*0.65 and (abs(x-hx)>3.9 or y>6.2) and (x-3.7)*(x-3.7)+(y-1.7)*(y-1.7)>5 and x<6]) | mat("daisy",color=(0.96,0.94,0.96),roughness=0.7)
\`;
fs.writeFileSync('v5.sculta',s);
E
./r.sh v5 && ls out/v5.glb && { node view.mjs out/v5.glb out/a.png -35 30 20 -3.5,-3.5,1.5 1200 900; node view.mjs out/v5.glb out/b.png -35 16 19 -4,3,5 1200 800; node view.mjs out/v5.glb out/d.png -40 20 30 6,-2,3 1200 900; }`,output:`OK [762.22ms] parts=88 insts=231
instances: 231 (21 protos: astra x12, astrb x12, barrel x2, bush x10, corbel x16, crate x3, flygull x3, gull x6, housedoor x1, housewin x5, keeper x1, lamp x2, leaf x25, quoin x24, roofrib x8, skerry x35, splash x48, stack x6, towerdoor x1, towerwin x6, trunk x5)
out/v5.glb
tris 141750 nodes 319 KB 6695
tris 141750 nodes 319 KB 6695
tris 141750 nodes 319 KB 6695`},{at:894,kind:`tool`,tool:`Read`,file:`/work/out/a.png`,images:[{image:`17.webp`,size:[720,540]}]},{at:895,kind:`tool`,tool:`Read`,file:`/work/out/b.png`,images:[{image:`18.webp`,size:[720,480]}]},{at:896,kind:`tool`,tool:`Read`,file:`/work/out/d.png`,images:[{image:`19.webp`,size:[720,540]}]},{at:896,kind:`tool`,tool:`Read`,file:`/work/out/v5-quad.png`,images:[{image:`20.webp`,size:[720,720]}]},{at:921,kind:`tool`,tool:`Bash`,input:`cd /work; cp v5.sculta v6.sculta; node - <<'E'
const fs=require('fs');let s=fs.readFileSync('v6.sculta','utf8');
const sub=(a,b)=>{if(!(a instanceof RegExp?a.test(s):s.includes(a)))throw new Error('no match '+a);s=s.replace(a,b)};
sub(/bezier\\(\\[\\(-3\\.85.*?\\],segs=14\\)/,'bezier([(-2.86,-6.78,0.47),(-3.1,-7.3,0.12),(-3.8,-7.5,0.5),(-4.21,-7.6,1.2)],segs=16)');
sub('+0.1*j*j*0.3,','+0.012*j*j,');sub('+0.03*j*j,','+0.01*j*j,');
sub('mat(cone(0.14,0.03,0.12,segs=14,at=(0,0.02,0.83)),"oilskin",color=(0.95,0.72,0.12),roughness=0.5)','mat(ellipsoid(0.098,0.098,0.09,at=(0,0,0.79)),"oilskin",color=(0.95,0.72,0.12),roughness=0.5),mat(cyl(0.15,0.02,segs=16,rot=(14,0,0),at=(0,0.025,0.785)),"oilskin",color=(0.95,0.72,0.12),roughness=0.5)');
s=s.replace('[(1.083,0),(1.0855,0.05)]','[(1.105,0),(1.108,0.045)]');
sub('color=(0.66,0.58,0.42)','color=(0.58,0.55,0.42)');sub('alpha=0.87','alpha=0.89');
sub('[(-9.6,6.7,1.25,8),(-8.3,7.9,1.05,-14),(-10.7,7.9,0.95,20),(-10.9,5.0,0.9,-5)','[(-8.9,6.8,1.25,8),(-7.5,8.0,1.0,-14),(-9.8,8.1,0.9,14),(-9.8,5.0,0.9,-5)');
sub('meadow = icosphere(0.045','meadow = icosphere(0.032');
sub('cyl(0.022,2.0,segs=8,at=(x,0.42+0.05*k,1.15))','cyl(0.022,1.8,segs=8,at=(x,0.42+0.05*k,1.0))');sub('box(0.12,0.02,0.45,at=(x,0.42+0.05*k,2.3))','box(0.12,0.02,0.42,at=(x,0.42+0.05*k,2.02))');
fs.writeFileSync('v6.sculta',s);
E
./r.sh v6 && ls out/v6.glb && { node view.mjs out/v6.glb out/v6.png -50 22 64 0,0,4.6 1400 1100; node view.mjs out/v6.glb out/a.png -25 26 12 -3.8,-5.5,1 1200 800; node view.mjs out/v6.glb out/b.png 25 22 24 -1,4,4.5 1200 800; node view.mjs out/v6.glb out/d.png -40 6 9 3.7,1.7,14.6 900 900; }
npx --no-install sculta-3d eval --strict --critique --profile visual --scene v6.sculta | grep -E "lint" | cut -c1-260 | head -60`,output:`ERR: line 38: invariant violation on 'foam_line': self-intersecting surface on result (faces of one shell pass through each other) near (1.005, 8.839, -0.125); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)
ls: cannot access 'out/v6.glb': No such file or directory
ERR: line 38: invariant violation on 'foam_line': self-intersecting surface on result (faces of one shell pass through each other) near (1.005, 8.839, -0.125); reduce bevel/shell/solidify thickness or widen overlap/clearance (auto-rolled back)`},{at:931,kind:`tool`,tool:`Bash`,input:`cd /work; grep -nE '^foam' v6.sculta; for p in '(1.095,0),(1.0975,0.05)' '(1.083,0),(1.0855,0.05)' '(1.09,0),(1.0925,0.045)'; do sed "s/\\[(1.105,0),(1.108,0.045)\\]/[$p]/" v6.sculta > test/f.sculta; echo "$p"; npx --no-install sculta-3d eval --strict --scene test/f.sculta 2>&1 | grep -E '^(ERR|OK)' | cut -c1-200; done`,output:`37:foam = sheet([[(max(-11.9,-4+(x+4)*(s+k*max(0,0.15+1.7*noise(x*2.6,y*2.6,1)))+0.7*noise(x*0.75,y*0.75,0,1)),min(8.9,5+(y-5)*(s+k*max(0,0.15+1.7*noise(x*2.6,y*2.6,1)))+0.7*noise(x*0.75,y*0.75,0,2)),w(max(-11.9,-4+(x+4)*(s+k*max(0,0.15+1.7*noise(x*2.6,y*2.6,1)))+0.7*noise(x*0.75,y*0.75,0,1)),min(8.9,5+(y-5)*(s+k*max(0,0.15+1.7*noise(x*2.6,y*2.6,1)))+0.7*noise(x*0.75,y*0.75,0,2)))+0.03) for (x,y,q) in _o if x>-11.6 and y<8.4 and y>-9] for (s,k) in [(1.02,0),(1.034,0.035),(1.036,0.075)]],t=0.04) | mat("foam",color=(0.95,0.98,0.98),roughness=0.9) | smooth(60)
38:foam_line = sheet([[(max(-11.9,-4+(x+4)*(s+k*max(0,1.5*noise(x*1.7,y*1.7,4)))+0.7*noise(x*0.75,y*0.75,0,1)+0.35*noise(x*1.3,y*1.3,2,1)),min(8.9,5+(y-5)*(s+k*max(0,1.5*noise(x*1.7,y*1.7,4)))+0.7*noise(x*0.75,y*0.75,0,2)+0.35*noise(x*1.3,y*1.3,2,2)),w(max(-11.9,-4+(x+4)*(s+k*max(0,1.5*noise(x*1.7,y*1.7,4)))+0.7*noise(x*0.75,y*0.75,0,1)+0.35*noise(x*1.3,y*1.3,2,1)),min(8.9,5+(y-5)*(s+k*max(0,1.5*noise(x*1.7,y*1.7,4)))+0.7*noise(x*0.75,y*0.75,0,2)+0.35*noise(x*1.3,y*1.3,2,2)))+0.03) for (x,y,q) in _o if x>-11.6 and y<8.4 and y>-9] for (s,k) in [(1.105,0),(1.108,0.045)]],t=0.04) | mat("foam",color=(0.95,0.98,0.98),roughness=0.9) | smooth(60)
(1.095,0),(1.0975,0.05)
OK [741.17ms] parts=88 insts=231
(1.083,0),(1.0855,0.05)
OK [1146.64ms] parts=88 insts=231
(1.09,0),(1.0925,0.045)
OK [623.16ms] parts=88 insts=231`},{at:941,kind:`tool`,tool:`Bash`,input:`cd /work; sed 's/\\[(1.105,0),(1.108,0.045)\\]/[(1.095,0),(1.0975,0.05)]/' v6.sculta > v7.sculta
./r.sh v7 && ls out/v7.glb && { node view.mjs out/v7.glb out/v7.png -50 22 64 0,0,4.6 1400 1100; node view.mjs out/v7.glb out/a.png -25 26 12 -3.8,-5.5,1 1200 800; node view.mjs out/v7.glb out/b.png 25 22 24 -1,4,4.5 1200 800; node view.mjs out/v7.glb out/d.png -40 6 9 3.7,1.7,14.6 900 900; }
npx --no-install sculta-3d eval --strict --critique --profile visual --scene v7.sculta | grep -iE "lint|warn|critique" | cut -c1-260 | head -40`,output:`OK [870.37ms] parts=88 insts=231
instances: 231 (21 protos: astra x12, astrb x12, barrel x2, bush x10, corbel x16, crate x3, flygull x3, gull x6, housedoor x1, housewin x5, keeper x1, lamp x2, leaf x25, quoin x24, roofrib x8, skerry x35, splash x48, stack x6, towerdoor x1, towerwin x6, trunk x5)
out/v7.glb
tris 142626 nodes 319 KB 6712
tris 142626 nodes 319 KB 6712
tris 142626 nodes 319 KB 6712
tris 142626 nodes 319 KB 6712
- plinth: V=220 F=202 WT=ok NM=0 B=0 g=0 vol=1111.370 bbox=[-12.85,-9.85,-5.40]..[12.85,9.85,-3.10] size=[25.70,19.70,2.30]
lint[WARN|FLOATING_SHELL]: bench: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: boat_gunwale: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: boat_oar: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: boat_thwart: 3 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: braces: 4 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: chimney: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|FLOATING_SHELL]: cloth_w: 2 disconnected shells in one part (overlap/union or split into named parts)
lint[WARN|THIN_WALL]: foam: paper-thin geometry (wall_proxy=0.0015 < 0.0030)
lint[WARN|THIN_WALL]: foam_line: paper-thin geometry (wall_proxy=0.0014 < 0.0030)
lint[WARN|THIN_WALL]: grass: paper-thin geometry (wall_proxy=0.0021 < 0.0030)
lint[WARN|FLOATING_SHELL]: gullwire: 3 disconnected shells in one part (overlap/union 
... (2,189 文字を省略) ...
-union)
lint[WARN|PART_INTERSECTION]: astra_0<->astrb_4: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: astra_1<->astrb_1: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: astra_1<->astrb_2: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: astra_1<->astrb_3: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: astra_1<->astrb_4: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: astra_1<->astrb_5: parts volumetrically interpenetrate (add clearance or boolean-union)
lint[WARN|PART_INTERSECTION]: astra_10<->astrb_0: parts volumetrically interpenetrate (add clearance or boolean-union)`},{at:974,kind:`tool`,tool:`Read`,file:`/work/out/v7.png`,images:[{image:`21.webp`,size:[720,566]}]},{at:974,kind:`tool`,tool:`Read`,file:`/work/out/a.png`,images:[{image:`22.webp`,size:[720,480]}]},{at:975,kind:`tool`,tool:`Read`,file:`/work/out/b.png`,images:[{image:`23.webp`,size:[720,480]}]},{at:975,kind:`tool`,tool:`Read`,file:`/work/out/d.png`,images:[{image:`24.webp`,size:[720,720]}]},{at:979,kind:`tool`,tool:`Bash`,input:`cd /work; grep -nE 'boat|_hull|hb\\(' v7.sculta | cut -c1-700`,output:`152:def hb(t)=0.34+0.5*t-0.62*t*t-0.15*t*t*t*t
157:boat_hull = bw(loft([station(t,hb(t),hg(t),hk(t)) for t in [0,0.12,0.25,0.4,0.55,0.7,0.82,0.92,1]])) | mat("boatwhite",color=(0.94,0.93,0.88),roughness=0.45) | smooth(50)
158:boat_transom = bw(loft([(z,[(0.99*hb(0)*cos(pi*i/12),0.455-(0.44)*pow(sin(pi*i/12),0.7)) for i in range(13)]) for z in [-0.015,0.04]])) | mat("varnish",color=(0.55,0.31,0.14),roughness=0.4)
159:boat_sole = bw(extrude2d([(hb(t)-0.05,2.8*t) for t in [0.02,0.2,0.4,0.6,0.76]]+[(0.05-hb(t),2.8*t) for t in [0.76,0.6,0.4,0.2,0.02]],-0.19,-0.15) | rot(90,0,0)) | mat("varnish",color=(0.55,0.31,0.14),roughness=0.4)
160:boat_gunwale = bw(union([tube([(k*hb(t),hg(t)+0.005,2.8*t) for t in [0,0.12,0.25,0.4,0.55,0.7,0.82,0.92,1]],r=0.032) for k in [-1,1]])) | mat("seapaint",color=(0.09,0.32,0.38),roughness=0.5)
161:boat_thwart = bw(union([box(2*hb(t)-0.07,0.035,0.24,at=(0,0.33,2.8*t)) for t in [0.14,0.42,0.68]])) | mat("varnish",color=(0.55,0.31,0.14),roughness=0.4)
162:boat_oar = bw(union([union([cyl(0.022,1.8,segs=8,at=(x,0.42+0.05*k,1.0)),box(0.12,0.02,0.42,at=(x,0.42+0.05*k,2.02))]) for (x,k) in [(-0.12,0),(0.13,0.4)]])) | mat("driftwood",color=(0.50,0.40,0.30),roughness=0.9)`},{at:980,kind:`tool`,tool:`Bash`,input:`cd /work; node view.mjs out/v7.glb out/a.png 0 12 5 -3.1,-5.4,0.3 1200 800; node view.mjs out/v7.glb out/b.png 10 60 5 -3.1,-5.4,0.3 1000 800`,output:`tris 142626 nodes 319 KB 6712
tris 142626 nodes 319 KB 6712`},{at:1e3,kind:`tool`,tool:`Read`,file:`/work/out/a.png`,images:[{image:`25.webp`,size:[720,480]}]},{at:1e3,kind:`tool`,tool:`Read`,file:`/work/out/b.png`,images:[{image:`26.webp`,size:[720,576]}]},{at:1001,kind:`tool`,tool:`Bash`,input:`cd /work; sed -n 150,157p v7.sculta`,output:`splash = inst(_drop,name="splash",at=[(8.35+0.55*a*cos(b)+0.25*a,-1.35+0.8*a*sin(b),0.15+1.5*h*(1-0.55*a)) for (a,b,h) in [(rand(i,2),6.28*rand(i,3),pow(rand(i,4),1.4)) for i in range(48)]],scale=[(0.022+0.045*rand(i,6),0.022+0.045*rand(i,6),0.03+0.07*rand(i,6)) for i in range(48)])
# ---------- 小舟 ----------
def hb(t)=0.34+0.5*t-0.62*t*t-0.15*t*t*t*t
def hg(t)=0.40+0.20*t*t+0.05*(1-t)*(1-t)
def hk(t)=0.02+0.30*pow(max(0,t-0.6)/0.4,2)
def bw(m)=m | rot(90,0,0) | move(0,1.35,0) | rot(3,0,14) | move(-3.15,-5.5,w(-3.15,-5.5)-0.10)
def station(t,b,gz,k)=(2.8*t,[(b*cos(pi*i/8),gz-(gz-k)*pow(sin(pi*i/8),0.7)) for i in range(9)]+[((b-0.035)*cos(pi*(8-i)/8),gz-(gz-k-0.04)*pow(sin(pi*(8-i)/8),0.7)) for i in range(9)])
boat_hull = bw(loft([station(t,hb(t),hg(t),hk(t)) for t in [0,0.12,0.25,0.4,0.55,0.7,0.82,0.92,1]])) | mat("boatwhite",color=(0.94,0.93,0.88),roughness=0.45) | smooth(50)`},{at:1014,kind:`tool`,tool:`Bash`,input:`cd /work; node - <<'E'
const fs=require('fs');let s=fs.readFileSync('v7.sculta','utf8');
const sub=(a,b)=>{if(!s.includes(a))throw new Error('no match '+a);s=s.replace(a,()=>b)};
sub('w(-3.15,-5.5)-0.10)','w(-3.15,-5.5)-0.06)');
sub('boat_hull =','# 船底の内側の幅 (高さ z での半幅)\\ndef hw(t,z)=(hb(t)-0.05)*sqrt(max(0.01,1-pow(min(1,(hg(t)-z)/(hg(t)-hk(t)-0.04)),2.857)))-0.012\\nboat_hull =');
sub('[(hb(t)-0.05,2.8*t) for t in [0.02,0.2,0.4,0.6,0.76]]+[(0.05-hb(t),2.8*t) for t in [0.76,0.6,0.4,0.2,0.02]],-0.19,-0.15)','[(hw(t,0.17),2.8*t) for t in [0.02,0.12,0.25,0.4,0.55,0.7,0.8,0.84]]+[(0-hw(t,0.17),2.8*t) for t in [0.84,0.8,0.7,0.55,0.4,0.25,0.12,0.02]],-0.21,-0.17)');
sub('box(2*hb(t)-0.07,0.035,0.24,at=(0,0.33,2.8*t))','box(2*hw(t+0.045,0.31),0.035,0.24,at=(0,0.33,2.8*t))');
sub('(0.99*hb(0)*cos(pi*i/12),0.455-(0.44)*','(0.95*hb(0)*cos(pi*i/12),0.45-(0.41)*');
fs.writeFileSync('v8.sculta',s);
E
./r.sh v8 && ls out/v8.glb && { node view.mjs out/v8.glb out/a.png 0 12 5 -3.1,-5.4,0.3 1200 800; node view.mjs out/v8.glb out/b.png 10 60 5 -3.1,-5.4,0.3 1000 800; }`,output:`OK [465.46ms] parts=88 insts=231
instances: 231 (21 protos: astra x12, astrb x12, barrel x2, bush x10, corbel x16, crate x3, flygull x3, gull x6, housedoor x1, housewin x5, keeper x1, lamp x2, leaf x25, quoin x24, roofrib x8, skerry x35, splash x48, stack x6, towerdoor x1, towerwin x6, trunk x5)
out/v8.glb
tris 142650 nodes 319 KB 6714
tris 142650 nodes 319 KB 6714`},{at:1034,kind:`tool`,tool:`Read`,file:`/work/out/a.png`,images:[{image:`27.webp`,size:[720,480]}]},{at:1034,kind:`tool`,tool:`Read`,file:`/work/out/b.png`,images:[{image:`28.webp`,size:[720,576]}]},{at:1040,kind:`tool`,tool:`Bash`,input:`cd /work; sed -e 's/rot(3,0,14)/rot(0.8,0,14)/' -e 's/w(-3.15,-5.5)-0.06)/w(-3.15,-5.5)-0.03)/' -e 's/(-2.86,-6.78,0.47)/(-2.86,-6.78,0.55)/' v8.sculta > v9.sculta
./r.sh v9 && ls -l out/v9.glb && { node view.mjs out/v9.glb out/a.png -25 40 8 -3.3,-5.6,0.3 1200 800; node view.mjs out/v9.glb out/v9.png -50 22 64 0,0,4.6 1400 1100; }; for i in 1 2 3; do npx --no-install sculta-3d eval --strict --scene v9.sculta | grep -E '^(OK|ERR)'; done; git -C . status --short 2>/dev/null | head -3; ls`,output:`OK [947.23ms] parts=88 insts=231
instances: 231 (21 protos: astra x12, astrb x12, barrel x2, bush x10, corbel x16, crate x3, flygull x3, gull x6, housedoor x1, housewin x5, keeper x1, lamp x2, leaf x25, quoin x24, roofrib x8, skerry x35, splash x48, stack x6, towerdoor x1, towerwin x6, trunk x5)
-rw-r--r-- 1 user wheel 6876084 12月 29 13:53 out/v9.glb
tris 142650 nodes 319 KB 6714
tris 142650 nodes 319 KB 6714
OK [626.58ms] parts=88 insts=231
OK [550.27ms] parts=88 insts=231
OK [533.16ms] parts=88 insts=231
node_modules
out
package.json
r.sh
test
v1.sculta
v2.sculta
v3.sculta
v4.sculta
v5.sculta
v6.sculta
v7.sculta
v8.sculta
v9.sculta
view.mjs
views.sh`},{at:1067,kind:`tool`,tool:`Read`,file:`/work/out/a.png`,images:[{image:`29.webp`,size:[720,480]}]},{at:1067,kind:`tool`,tool:`Read`,file:`/work/out/v9.png`,images:[{image:`30.webp`,size:[720,566]}]},{at:1072,kind:`tool`,tool:`Bash`,input:`cd /work; awk '{print} /^boat_transom/{print "boat_stem = bw(box(0.14,0.36,0.07,at=(0,0.47,2.79))) | mat(\\"varnish\\",color=(0.55,0.31,0.14),roughness=0.4)"}' v9.sculta > v10.sculta
./r.sh v10 && ls -l out/v10.glb && { node view.mjs out/v10.glb out/a.png -35 25 5 -3,-6.2,0.3 1000 700; node view.mjs out/v10.glb out/v10.png -50 22 64 0,0,4.6 1400 1100; }; for i in 1 2 3; do npx --no-install sculta-3d eval --strict --scene v10.sculta | grep -E '^(OK|ERR)'; done`,output:`OK [550.02ms] parts=89 insts=231
instances: 231 (21 protos: astra x12, astrb x12, barrel x2, bush x10, corbel x16, crate x3, flygull x3, gull x6, housedoor x1, housewin x5, keeper x1, lamp x2, leaf x25, quoin x24, roofrib x8, skerry x35, splash x48, stack x6, towerdoor x1, towerwin x6, trunk x5)
-rw-r--r-- 1 user wheel 6878920 12月 29 13:54 out/v10.glb
tris 142662 nodes 320 KB 6717
tris 142662 nodes 320 KB 6717
OK [965.43ms] parts=89 insts=231
OK [721.84ms] parts=89 insts=231
OK [960.50ms] parts=89 insts=231`},{at:1105,kind:`tool`,tool:`Read`,file:`/work/out/a.png`,images:[{image:`31.webp`,size:[720,504]}]},{at:1117,kind:`say`,text:`灯台のジオラマが完成しました。最終版は v10 です。

**ファイル**
- 最終版スクリプト: /work/v10.sculta
- GLB: /work/out/v10.glb
- 全景画像: /work/out/v10.png
- 4 面図: /work/out/v10-quad.png

**確認結果**
- \`eval --strict\` に 4 回通し、ビルド時間は 0.55〜0.97 秒でした (この Mac の CLI で計測)。
- 89 パーツ、インスタンス 231 個、約 14.3 万三角形、GLB は約 6.9 MB です。
- ブラウザでの動作と速度は確認していません。画像は CLI の描画と、作業フォルダに自作したレンダラ view.mjs で見ています。ギャラリーのビューアでは色や透明感が違って見える可能性があります。

**版の経緯** (ギャラリーに載せる場合の参考)
- v1: 地形、海、台座、灯台
- v2: 家、木、柵、階段、桟橋を追加
- v3: 小舟、灯台守、カモメ、浮標、白波などを追加し、崖の色を地層の傾きに合わせた
- v4: 岩の形、しぶき、白波を直し、旗、ベンチ、菜園を追加
- v5: 泡、カモメの翼、海底の色を調整し、野の花を追加
- v6: 係留ロープと灯台守の帽子などを調整。波打ち際の泡が自己交差し、**strict に通らない失敗版**
- v7: v6 の泡を直した版
- v8〜v10: 小舟の仕上げ。船底の板の突き抜け、舟の中に見えていた海面、船首の隙間を直した

前の版は上書きせず、すべて残しています。

**工夫した所**
- 海を台座の縁で切り取った半透明のブロックにして、水中の杭、海底の砂、波の断面が見えるようにしました。銘板付きの木の台座と合わせて、模型らしく見せています。
- 崖は傾いた地層の縞にし、水際は藻の色に変えています。
- 灯台には、ひだのあるレンズ、斜め格子のガラス、回廊の手すり、風見を付けました。
- 近くで見ても楽しめるように、黄色い合羽の灯台守、オールを積んだ小舟、物干し、薪、菜園を置きました。飛ぶカモメは模型のように細いワイヤーで支えています。

**残っている気になる点**
- 台座の左端と奥で切った崖の断面は、縞がぼやけて暗めです。正面からはほとんど見えません。
- 白波と岸の泡は単色の薄い板なので、近づくと平らに見えます。
- \`--critique\` を付けると、薄い形状、離れた部品、部品どうしの重なりの警告が多数出ます (v7 で確認)。瓦、草、格子など意図した作りによるものが中心と見ていますが、全件は確認していません。strict の合否には影響しません。`}]};export{e as default};