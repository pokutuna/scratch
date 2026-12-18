(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=Symbol.for(`leanfran.blocks`);function t(){let t=Reflect.get(globalThis,e);if(typeof t==`object`&&t&&Reflect.get(t,`brand`)===`leanfran.blocks`)return t;let n={brand:`leanfran.blocks`,blocks:new Map,models:new Map,current:new Set,recording:null};return Reflect.set(globalThis,e,n),n}function n(e,t){return Object.defineProperty(e,"__leanName",{value:t}),e}var r=Symbol.for(`leanfran.spec`);function i(e,t){return Object.defineProperty(e,r,{value:t}),e}function a(e,t){return BigInt.asUintN(e,t)}function o(e,t){throw TypeError(`leanfran runtime: expected ${e}, got ${typeof t}`)}function s(e){return+!!e}function c(e){return typeof e==`object`&&e&&`tag`in e?e:o(`a constructor object`,e)}function l(e){return typeof e==`bigint`?e:o(`a bigint`,e)}function u(e){return typeof e==`string`?e:o(`a string`,e)}function d(e){return Array.isArray(e)?e:o(`an array`,e)}function f(e){return typeof e==`number`?e:o(`a number`,e)}function p(e){return typeof e==`number`?e:c(e).tag}function m(e){return typeof e==`object`&&!!e&&`rc`in e&&typeof e.rc==`number`&&e.rc>0}function h(e){m(e)&&(e.rc=(e.rc??0)+1)}function g(e){if(!m(e))return;if(e.rc!==1){e.rc=(e.rc??0)-1;return}let t=[e];for(let e=t.pop();e!==void 0;e=t.pop()){e.rc=0;let n=Array.isArray(e)?e:`fields`in e?e.fields:null;if(n!==null)for(let e of n)m(e)&&(e.rc===1?t.push(e):e.rc=(e.rc??0)-1)}}function ee(e,t,n,r){return{tag:e,fields:Array.from({length:t+n}),sdata:r>0?new DataView(new ArrayBuffer(r)):null,rc:1}}function _(e,t,n,r,...i){let a=ee(e,t,n,r);for(let e=0;e<i.length;e++)a.fields[e]=i[e];return a}function v(e,t){return c(e).fields[t]}function te(e,t){return l(c(e).fields[t])}function ne(e,t,n){c(e).fields[t]=n}function y(e){let t=c(e).sdata;return t===null?o(`a constructor with scalar fields`,e):t}function re(e,t){return y(e).getUint8(t)}function ie(e,t){return y(e).getUint16(t,!0)}function ae(e,t){return y(e).getUint32(t,!0)}function oe(e,t){return y(e).getBigUint64(t,!0)}function se(e,t){return y(e).getFloat64(t,!0)}function ce(e,t){return y(e).getFloat32(t,!0)}function le(e,t,n){y(e).setUint8(t,n&255)}function ue(e,t,n){y(e).setUint16(t,n&65535,!0)}function de(e,t,n){y(e).setUint32(t,n>>>0,!0)}function et(e,t,n){y(e).setBigUint64(t,BigInt.asUintN(64,n),!0)}function tt(e,t,n){y(e).setFloat64(t,n,!0)}function nt(e,t,n){y(e).setFloat32(t,Math.fround(n),!0)}new TextEncoder;var rt=new TextDecoder(`utf-8`,{fatal:!1});function it(e){return rt.decode(e)}function at(e){let t=``;return n=>{t+=typeof n==`string`?n:it(n);let r=t.lastIndexOf(`
`);r>=0&&(e(t.slice(0,r)),t=t.slice(r+1))}}function b(e){let t=Error(`${e} is not supported on ${x.target}`);throw t.name=`UnsupportedOperation`,t}var x={target:`browser`,writeStdout:at(e=>console.log(e)),writeStderr:at(e=>console.error(e)),readFd:()=>b(`reading a file descriptor`),writeFd:()=>b(`writing a file descriptor`),openFile:()=>b(`opening a file`),isTty:()=>!1,getenv:()=>void 0,argv:()=>[],exit:()=>b(`exiting the process`),setExitCode:()=>{}};function S(e){return _(0,1,0,0,e)}function ot(e){return _(1,1,0,0,e)}var st=0,ct=1,C=4,lt=10,ut=11,w=16,dt=18;function en(e,t,n,r){let i=e===st||e>=lt&&e<=w?e===lt||e===ut?_(e,2,0,4,t??``,r):_(e,2,0,4,t===null?0:_(1,1,0,0,t),r):_(e,1,0,4,r);return i.sdata?.setUint32(0,n,!0),i}var tn={E2BIG:[14,`argument list too long`],EACCES:[13,`permission denied`],EADDRINUSE:[2,`address already in use`],EADDRNOTAVAIL:[C,`address not available`],EAFNOSUPPORT:[C,`address family not supported`],EAGAIN:[14,`resource temporarily unavailable`],EBADF:[12,`bad file descriptor`],EBUSY:[2,`resource busy or locked`],ECONNABORTED:[13,`software caused connection abort`],ECONNREFUSED:[w,`connection refused`],ECONNRESET:[3,`connection reset by peer`],EDESTADDRREQ:[12,`destination address required`],EEXIST:[st,`file already exists`],EFAULT:[ct,`bad address in system call argument`],EFBIG:[13,`file too large`],EHOSTUNREACH:[w,`host is unreachable`],EILSEQ:[12,`illegal byte sequence`],EINTR:[lt,`interrupted system call`],EINVAL:[12,`invalid argument`],EIO:[5,`i/o error`],EISCONN:[st,`socket is already connected`],EISDIR:[15,`illegal operation on a directory`],ELOOP:[12,`too many symbolic links encountered`],EMFILE:[14,`too many open files`],EMLINK:[14,`too many links`],EMSGSIZE:[14,`message too long`],ENAMETOOLONG:[12,`name too long`],ENETDOWN:[3,`network is down`],ENETUNREACH:[w,`network is unreachable`],ENFILE:[14,`file table overflow`],ENOBUFS:[14,`no buffer space available`],ENODEV:[C,`no such device`],ENOENT:[ut,`no such file or directory`],ENOMEM:[14,`not enough memory`],ENOPROTOOPT:[C,`protocol not available`],ENOSPC:[14,`no space left on device`],ENOSYS:[C,`function not implemented`],ENOTCONN:[12,`socket is not connected`],ENOTDIR:[15,`not a directory`],ENOTEMPTY:[6,`directory not empty`],ENOTSOCK:[12,`socket operation on non-socket`],ENOTTY:[7,`inappropriate ioctl for device`],ENXIO:[w,`no such device or address`],EOPNOTSUPP:[C,`operation not supported on socket`],EPERM:[13,`operation not permitted`],EPIPE:[3,`broken pipe`],EPROTO:[8,`protocol error`],EPROTONOSUPPORT:[8,`protocol not supported`],EPROTOTYPE:[8,`protocol wrong type for socket`],ERANGE:[C,`result too large`],EROFS:[13,`read-only file system`],ESPIPE:[C,`invalid seek`],ESRCH:[w,`no such process`],ETIMEDOUT:[9,`connection timed out`],ETXTBSY:[2,`text file is busy`],EXDEV:[C,`cross-device link not permitted`],ENODATA:[w,`no data available`]};function nn(e){if(!(e instanceof Error))return null;let t=Reflect.get(e,`code`),n=Reflect.get(e,`errno`);return typeof t==`string`&&typeof n==`number`?{code:t,errno:n}:null}function rn(e,t){if(e instanceof Error&&e.name===`UnsupportedOperation`)return function(e){return en(C,null,0,e)}(e.message);let n=nn(e);if(n!==null){let[e,r]=tn[n.code]??[ct,`Unknown system error ${n.errno}`];return en(e,t,-n.errno,r)}return function(e){return _(dt,1,0,0,e)}(String(e instanceof Error?e.message:e))}function an(e){return _(0,6,0,0,...e)}function on(e,t){return an([()=>S(0),e=>S(new Uint8Array),e=>(t(e instanceof Uint8Array?e:o(`a Uint8Array`,e)),S(0)),()=>S(``),e=>(t(u(e)),S(0)),()=>s(x.isTty(e))])}function sn(e){let t=[],n=new Uint8Array(1);for(;x.readFd(e,n)!==0;){let e=n[0]??0;if(t.push(e),e===10)break}return it(Uint8Array.from(t))}function cn(e,t=null){try{return S(e())}catch(e){return ot(rn(e,t))}}on(1,e=>x.writeStdout(e)),on(2,e=>x.writeStderr(e)),an([()=>S(0),e=>cn(()=>function(e,t){let n=new Uint8Array(t),r=x.readFd(e,n);return n.slice(0,r)}(0,Number(e))),e=>S(0),()=>cn(()=>sn(0)),e=>S(0),()=>s(x.isTty(0))]);var T={kind:`nat`},ln={kind:`int`},un={kind:`bool`},dn={kind:`char`},er={kind:`string`},tr={kind:`float`},nr={kind:`float32`},rr={kind:`unit`},ir={kind:`usize`},ar={kind:`isize`};function E(e){return{kind:`uint`,bits:e}}function D(e){return{kind:`sint`,bits:e}}function or(e){return e}var sr=class extends Error{issues;constructor(e){super(e.map(e=>`${e.path.map(String).join(`.`)}: ${e.message}`).join(`
`)),this.name=`LeanValidationError`,this.issues=e}},cr=/[\uD800-\uDFFF]/u,lr=/^-?(?:0|[1-9][0-9]*)$/u,ur=/^(?:0|[1-9][0-9]*)$/u;function O(e){throw TypeError(`leanfran runtime: unknown type descriptor ${JSON.stringify(e)}`)}function k(e){let t=e;for(;t.kind===`ref`;)t=t.get();return t}function A(e){switch(e.kind){case`nat`:return`a natural number (a non-negative bigint or safe integer)`;case`int`:return`an integer (a bigint or safe integer)`;case`uint`:return e.bits===64?`a UInt64 (a bigint)`:`a UInt${e.bits} (an integer number)`;case`sint`:return e.bits===64?`an Int64 (a bigint)`:`an Int${e.bits} (an integer number)`;case`usize`:return`a USize (a bigint)`;case`isize`:return`an ISize (a bigint)`;case`bool`:return`a boolean`;case`char`:return`a Char (a string of one Unicode scalar value)`;case`string`:return`a string without lone surrogates`;case`float`:case`float32`:return`a number`;case`unit`:return`undefined`;case`list`:case`array`:return`an array`;case`option`:return e.absent===`null`?`a value or null`:`a value or undefined`;case`prod`:return`an array of two elements`;case`except`:return`an object { ok: true, value } or { ok: false, error }`;case`fin`:return`a natural number below ${e.bound}`;case`struct`:return`an object ${e.name}`;case`enum`:return`one of ${e.ctors.map(e=>JSON.stringify(e)).join(`, `)}`;case`inductive`:return`a ${e.name} (an object with a constructor name in ${JSON.stringify(e.tagKey)}, or its JSON form)`;case`subtype`:return A(e.base);case`model`:return`a ${e.name}`;case`ref`:return A(e.get())}return O(e)}function j(e,t){return typeof e==`bigint`?e:typeof e==`number`&&Number.isSafeInteger(e)||t&&typeof e==`string`&&lr.test(e)?BigInt(e):null}function dr(e){return typeof e==`number`&&Number.isInteger(e)?BigInt(e):null}function M(e,t,n,r,i,a=!1){if(r&&!n&&(a||typeof e==`string`)&&!(typeof e==`string`&&ur.test(e)))return null;let o=r||i?j(e,i):typeof e==`number`&&Number.isInteger(e)?BigInt(e):null;if(o===null||r&&!i&&typeof e!=`bigint`)return null;let s=BigInt(t),c=n?-(1n<<s-1n):0n,l=n?1n<<s-1n:1n<<s;return o>=c&&o<l?o:null}function N(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function P(e,t){return typeof e!=`object`||!e||!Object.hasOwn(e,t)?{found:!1,value:void 0}:{found:!0,value:Reflect.get(e,t)}}function ei(e){if(typeof e!=`string`)return null;let t=e.codePointAt(0);return t===void 0||String.fromCodePoint(t)!==e||t>=55296&&t<=57343?null:t}function F(e,t){return typeof e==`number`?e:t?typeof e==`bigint`?Number(e):e===`NaN`?NaN:e===`Infinity`?1/0:e===`-Infinity`?-1/0:null:null}function ti(e,t){return e===void 0||t&&N(e)&&Object.keys(e).length===0}function ni(e,t,n){return n?e==null:t===`null`?e===null:e===void 0}function I(e,t,n){return e.fields.map(e=>e.flat?{value:t,path:n}:{value:P(t,e.key).value,path:[...n,e.key]})}function ri(e,t,n){let r=[...n,e.name];return e.positional?e.fields.length===1?[{value:t,path:r}]:!Array.isArray(t)||t.length!==e.fields.length?null:t.map((e,t)=>({value:e,path:[...r,t]})):N(t)?I(e,t,r):null}function ii(e,t,n,r){let i=P(t,e.tagKey);if(N(t)&&typeof i.value==`string`){let r=e.variants.find(e=>e.name===i.value);if(r!==void 0)return{variant:r,inputs:I(r,t,n)}}if(!r)return null;if(typeof t==`string`){let n=e.variants.find(e=>e.name===t&&e.fields.length===0);return n===void 0?null:{variant:n,inputs:[]}}if(!N(t))return null;let a=Object.keys(t),o=a[0];if(a.length!==1||o===void 0)return null;let s=e.variants.find(e=>e.name===o&&e.fields.length!==0);if(s===void 0)return null;let c=ri(s,Reflect.get(t,o),n);return c===null?null:{variant:s,inputs:c}}function ai(e,t,n){switch(t.slot){case`obj`:e.fields[t.at]=n;return;case`usize`:ne(e,t.at,l(n));return;case`u8`:le(e,t.at,f(n));return;case`u16`:ue(e,t.at,f(n));return;case`u32`:de(e,t.at,f(n));return;case`u64`:et(e,t.at,l(n));return;case`f64`:tt(e,t.at,f(n));return;case`f32`:nt(e,t.at,f(n));return;case`none`:return}O(t.slot)}function oi(e,t){switch(t.slot){case`obj`:return v(e,t.at);case`usize`:return te(e,t.at);case`u8`:return re(e,t.at);case`u16`:return ie(e,t.at);case`u32`:return ae(e,t.at);case`u64`:return oe(e,t.at);case`f64`:return se(e,t.at);case`f32`:return ce(e,t.at);case`none`:return 0}return O(t.slot)}function si(e,t){if(e.size===0&&e.usize===0&&e.ssize===0)return e.cidx;let n=ee(e.cidx,e.size,e.usize,e.ssize);return e.fields.forEach((e,r)=>ai(n,e,t[r])),n}function ci(e,t,n,r,i){for(let a of t.invariants)a.decide(...a.args.map(e=>na(n[e])))||i.push({message:`${e}.${a.field}: ${a.prop}`,path:r})}function li(e,t){return e.kind===`struct`?e.name:`${e.name}.${t.name}`}function ui(e){if(typeof e==`string`||typeof e==`number`||typeof e==`symbol`)return e;let t=P(e,`key`).value;return typeof t==`string`||typeof t==`number`||typeof t==`symbol`?t:String(t)}function L(e,t){return typeof e==`object`&&e||typeof e==`function`?Reflect.get(e,t):void 0}function di(e,t){let n=L(e,`~standard`),r=L(n,`validate`);if(typeof r!=`function`)throw TypeError(`leanfran runtime: the model is not a Standard Schema`);let i=Reflect.apply(r,n,[t]);if(i instanceof Promise)throw TypeError(`leanfran runtime: the model's ~standard.validate returned a Promise`);let a=L(i,`issues`);return Array.isArray(a)?{value:void 0,issues:a.map(e=>{let t=L(e,`path`),n=Array.isArray(t)?t:[];return{message:String(L(e,`message`)),path:n.map(ui)}})}:{value:L(i,`value`),issues:null}}function ea(e){let n=t().models.get(e.key);if(n===void 0)throw TypeError(`leanfran runtime: the model ${e.name} (${e.key}) is not registered; the lean(...) block that declares it has not run`);return n}function ta(e,t,n,r){let i=di(ea(e),t);if(i.issues!==null){for(let e of i.issues)r.push({message:e.message,path:[...n,...e.path]});return{ok:!1,value:void 0}}return{ok:!0,value:i.value}}function na(e){return h(e),e}function R(e,t,n,r){let i=()=>{r.issues.push({message:`expected ${A(e)}`,path:n})};switch(e.kind){case`nat`:{let e=r.model===!0?dr(t):j(t,r.json);return e!==null&&e>=0n?e:i()}case`int`:return(r.model===!0?dr(t):j(t,r.json))??i();case`uint`:case`sint`:{let n=M(t,e.bits,e.kind===`sint`,e.bits===64,r.json,r.text);return n===null?i():e.bits===64?n:Number(BigInt.asUintN(e.bits,n))}case`usize`:return M(t,64,!1,!0,r.json,r.text)??i();case`isize`:return M(t,64,!0,!0,r.json)??i();case`bool`:return typeof t==`boolean`?+!!t:i();case`char`:return ei(t)??i();case`string`:return typeof t==`string`&&!cr.test(t)?t:i();case`float`:return F(t,r.json&&r.model!==!0)??i();case`float32`:{let e=F(t,r.json);return e===null?i():Math.fround(e)}case`unit`:return ti(t,r.json)?0:i();case`list`:{if(!Array.isArray(t))return i();let a=t.map((t,i)=>R(e.item,t,[...n,i],r)),o=0;for(let e=a.length-1;e>=0;e--)o=_(1,2,0,0,a[e],o);return o}case`array`:return Array.isArray(t)?t.map((t,i)=>R(e.item,t,[...n,i],r)):i();case`option`:return ni(t,e.absent,r.json)?0:_(1,1,0,0,R(e.item,t,n,r));case`prod`:{if(!Array.isArray(t)||t.length!==2)return i();let a=t;return _(0,2,0,0,R(e.fst,a[0],[...n,0],r),R(e.snd,a[1],[...n,1],r))}case`except`:{let a=P(t,`ok`),o=P(t,`value`),s=P(t,`error`);if(a.value===!0&&o.found)return _(1,1,0,0,R(e.value,o.value,[...n,`value`],r));if(a.value===!1&&s.found)return _(0,1,0,0,R(e.error,s.value,[...n,`error`],r));if(r.json&&N(t)&&Object.keys(t).length===1){if(a.found)return _(1,1,0,0,R(e.value,a.value,[...n,`ok`],r));if(s.found)return _(0,1,0,0,R(e.error,s.value,[...n,`error`],r))}return i()}case`fin`:{let n=j(t,r.json);return n!==null&&n>=0n&&n<e.bound?n:i()}case`struct`:return N(t)?ra(e,e.variant,I(e.variant,t,n),e.trivial,n,r):i();case`enum`:{let n=typeof t==`string`?e.ctors.indexOf(t):-1;return n>=0?n:i()}case`inductive`:{let a=ii(e,t,n,r.json);return a===null?i():ra(e,a.variant,a.inputs,null,n,r)}case`subtype`:{let i=r.issues.length,a=R(e.base,t,n,r);return r.issues.length===i&&!e.invariant.decide(na(a))&&r.issues.push({message:`${e.name}.${e.invariant.field}: ${e.invariant.prop}`,path:n}),a}case`model`:{let i=ta(e,t,n,r.issues);return i.ok?R(e.struct,i.value,n,{json:!0,model:!0,issues:r.issues}):void 0}case`ref`:return R(e.get(),t,n,r)}return O(e)}function ra(e,t,n,r,i,a){let o=a.issues.length,s=t.fields.map((e,t)=>{let r=n[t];return R(e.desc,r?.value,r?.path??i,a)});return a.issues.length===o&&ci(li(e,t),t,s,i,a.issues),r===null?si(t,s):s[r]}function z(e,t,n,r,i){let a=()=>{r.push({message:`expected ${A(e)}`,path:n})};switch(e.kind){case`nat`:case`int`:case`usize`:case`isize`:case`fin`:{let a=r.length,o=R(e,t,n,{json:!0,text:i,issues:r});return r.length===a?e.kind===`fin`&&e.bound<=1n<<32n?Number(l(o)):o:void 0}case`uint`:case`sint`:{let n=M(t,e.bits,e.kind===`sint`,e.bits===64,!0,i);return n===null?a():e.bits===64?n:Number(n)}case`bool`:return typeof t==`boolean`?t:a();case`char`:return ei(t)===null?a():t;case`string`:return typeof t==`string`&&!cr.test(t)?t:a();case`float`:return F(t,!0)??a();case`float32`:{let e=F(t,!0);return e===null?a():Math.fround(e)}case`unit`:return ti(t,!0)?void 0:a();case`list`:case`array`:return Array.isArray(t)?t.map((t,a)=>z(e.item,t,[...n,a],r,i)):a();case`option`:return ni(t,e.absent,!0)?e.absent===`null`?null:void 0:z(e.item,t,n,r,i);case`prod`:{if(!Array.isArray(t)||t.length!==2)return a();let o=t;return[z(e.fst,o[0],[...n,0],r,i),z(e.snd,o[1],[...n,1],r,i)]}case`except`:{let o=P(t,`ok`),s=P(t,`value`),c=P(t,`error`);if(o.value===!0&&s.found)return{ok:!0,value:z(e.value,s.value,[...n,`value`],r,i)};if(o.value===!1&&c.found)return{ok:!1,error:z(e.error,c.value,[...n,`error`],r,i)};if(N(t)&&Object.keys(t).length===1){if(o.found)return{ok:!0,value:z(e.value,o.value,[...n,`ok`],r,i)};if(c.found)return{ok:!1,error:z(e.error,c.value,[...n,`error`],r,i)}}return a()}case`struct`:return N(t)?ia(e,e.variant,I(e.variant,t,n),n,r,i,{}):a();case`enum`:return typeof t==`string`&&e.ctors.includes(t)?t:a();case`inductive`:{let o=ii(e,t,n,!0);return o===null?a():ia(e,o.variant,o.inputs,n,r,i,{[e.tagKey]:o.variant.name})}case`subtype`:{let a=r.length,o=z(e.base,t,n,r,i);if(r.length===a){let t=R(e.base,o,n,{json:!1,issues:r});r.length===a&&!e.invariant.decide(na(t))&&r.push({message:`${e.name}.${e.invariant.field}: ${e.invariant.prop}`,path:n})}return o}case`model`:return ta(e,t,n,r).value;case`ref`:return z(e.get(),t,n,r,i)}return O(e)}function ia(e,t,n,r,i,a,o){let s=i.length,c=t.fields.map((e,t)=>{let o=n[t];return z(e.desc,o?.value,o?.path??r,i,a)});if(i.length===s){if(t.invariants.length!==0){let n=t.fields.map((e,t)=>R(e.desc,c[t],r,{json:!1,issues:i}));if(i.length!==s)return;ci(li(e,t),t,n,r,i)}return aa(t,c,o)}}function aa(e,t,n){let r={...n};return e.fields.forEach((e,n)=>{let i=t[n];e.flat?Object.assign(r,i):(i!==void 0||k(e.desc).kind!==`option`)&&(r[e.key]=i)}),r}function oa(e,t,n,r,i){return aa(e,e.fields.map((e,r)=>V(e.desc,n===null?oi(t,e):r===n?t:0,i)),r)}function B(e,t,n){switch(e.kind){case`nat`:case`int`:if(typeof t!=`bigint`||BigInt(Number(t))===t)return Number(t);if(n)return t;throw RangeError(`leanfran runtime: the integer ${t} of a model is not a number`);case`list`:return Array.isArray(t)?t.map(t=>B(e.item,t,n)):t;case`option`:return t==null?null:B(e.item,t,n);case`struct`:return Object.fromEntries(e.variant.fields.flatMap(e=>{let r=P(t,e.key).value;return e.omitNone&&r==null?[]:[[e.key,B(e.desc,r,n)]]}));case`ref`:return B(e.get(),t,n);default:return t}}function V(e,t,n=!1){switch(e.kind){case`nat`:case`int`:case`usize`:return l(t);case`uint`:return e.bits===64?l(t):f(t);case`sint`:return e.bits===64?BigInt.asIntN(64,l(t)):Number(BigInt.asIntN(e.bits,BigInt(f(t))));case`isize`:return BigInt.asIntN(64,l(t));case`bool`:return f(t)!==0;case`char`:return String.fromCodePoint(f(t));case`string`:return u(t);case`float`:case`float32`:return f(t);case`unit`:return;case`list`:{let r=[],i=t;for(;p(i)===1;){let t=c(i);r.push(V(e.item,t.fields[0],n)),i=t.fields[1]}return r}case`array`:return d(t).map(t=>V(e.item,t,n));case`option`:return p(t)===0?e.absent===`null`?null:void 0:V(e.item,c(t).fields[0],n);case`prod`:{let r=c(t);return[V(e.fst,r.fields[0],n),V(e.snd,r.fields[1],n)]}case`except`:{let r=c(t);return r.tag===1?{ok:!0,value:V(e.value,r.fields[0],n)}:{ok:!1,error:V(e.error,r.fields[0],n)}}case`fin`:return e.bound<=1n<<32n?Number(l(t)):l(t);case`struct`:return oa(e.variant,t,e.trivial,{},n);case`enum`:{let n=f(t),r=e.ctors[n];if(r===void 0)throw TypeError(`leanfran runtime: ${e.name} has no constructor ${n}`);return r}case`inductive`:{let r=p(t),i=e.variants.find(e=>e.cidx===r);if(i===void 0)throw TypeError(`leanfran runtime: ${e.name} has no constructor ${r}`);return oa(i,t,null,{[e.tagKey]:i.name},n)}case`subtype`:return V(e.base,t,n);case`model`:return B(e.struct,V(e.struct,t,n),n);case`ref`:return V(e.get(),t,n)}return O(e)}function sa(e,t,n=!1){let r=[],i=z(e,t,[],r,n);return r.length===0?{value:i}:{issues:r}}function H(e,t,n){let r=[],i=R(e,t,[n],{json:!1,issues:r});if(r.length>0)throw new sr(r);return i}function U(e,t){return V(e,t)}function ca(e,t){return V(e,t,!0)}function la(e){return!(e instanceof Error)||!(`code`in e)?!1:e.code===`EOF`||e.code===`EAGAIN`}var ua=(e,t)=>e===t?e:`[${e}-${t}]`,da=e=>e===0?``:e===1?`[0-9]`:`[0-9]{${e}}`,eo=e=>e.length===1?e[0]??``:`(${e.join(`|`)})`,to=(e,t)=>String.fromCharCode(e.charCodeAt(0)+t);function W(e,t){let n=e.slice(0,1),r=t.slice(0,1);if(n===``)return``;if(n===r)return n+W(e.slice(1),t.slice(1));let i=e.length-1,a=`0`.repeat(i),o=`9`.repeat(i),s=[],c=n,l=r;return e.slice(1)!==a&&(c=to(n,1),s.push(n+W(e.slice(1),o))),t.slice(1)!==o&&(l=to(r,-1)),c<=l&&s.push(ua(c,l)+da(i)),t.slice(1)!==o&&s.push(r+W(a,t.slice(1))),eo(s)}function no(e,t){let n=e<0n?0n:e;if(n>t)return`x^`;let r=[];for(let e=n.toString().length;e<=t.toString().length;e++){let i=e>1&&10n**BigInt(e-1)>n?10n**BigInt(e-1):n,a=10n**BigInt(e)-1n<t?10n**BigInt(e)-1n:t;r.push(W(i.toString(),a.toString()))}return`^${eo(r)}$`}function ro(e){let t=0n,n=2n**64n-1n;for(let[r,i]of Object.entries(e)){let e=BigInt(i);r===`minimum`&&e>t&&(t=e),r===`exclusiveMinimum`&&e+1n>t&&(t=e+1n),r===`maximum`&&e<n&&(n=e),r===`exclusiveMaximum`&&e-1n<n&&(n=e-1n)}return{type:`string`,pattern:no(t,n)}}var io=[`draft-2020-12`,`draft-07`,`openapi-3.0`];function G(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}function ao(e,t,n){return typeof n==`number`?e.startsWith(`max`)||e===`exclusiveMaximum`?t<n:t>n:!0}function oo(e,t){let n=Object.fromEntries(Object.entries(t).map(([e,t])=>[e,Number(t)]));if(Object.keys(n).length===0)return e;if(`$ref`in e||`anyOf`in e||`oneOf`in e||`allOf`in e)return{allOf:[e,n]};let r={...e};for(let[e,t]of Object.entries(n))ao(e,t,r[e])&&(r[e]=t);return r}function so(e,n,r){let i=t().models.get(e),a=G(i)||typeof i==`function`?Reflect.get(i,`~standard`):void 0,o=G(a)?a.jsonSchema:void 0,s=G(o)?o.input:void 0;if(typeof s!=`function`)throw TypeError(`leanfran: the model ${n} (${e}) is not registered as a Standard JSON Schema; the lean(...) block that declares it has not run`);let c=Reflect.apply(s,o,[{target:r}]);if(!G(c))throw TypeError(`leanfran: the JSON Schema of the model ${n} is not an object`);let{$schema:l,...u}=c;return u}function co(e){if(Array.isArray(e))return e.map(co);if(!G(e))return e;let t={};for(let[n,r]of Object.entries(e))n===`exclusiveMinimum`&&typeof r==`number`?(t.minimum=r,t.exclusiveMinimum=!0):n===`exclusiveMaximum`&&typeof r==`number`?(t.maximum=r,t.exclusiveMaximum=!0):t[n]=co(r);return t}function lo(e,t){if(!function(e){return io.includes(e)}(t))throw TypeError(`leanfran: unsupported JSON Schema target ${JSON.stringify(t)} (expected one of ${io.join(`, `)})`);let n=t===`draft-2020-12`?`$defs`:`definitions`,r=new Map,i=new Set,a=[],o=e=>({$ref:`#/${n}/${e}`}),s=(e,t)=>{if(a.includes(e))return i.add(e),o(e);if(r.has(e))return o(e);a.push(e);let n=t();return a.pop(),i.has(e)?(r.set(e,n),o(e)):n},c=e=>t===`openapi-3.0`?{type:`string`,enum:[e]}:{const:e},l=e=>t===`draft-2020-12`?{type:`array`,prefixItems:e,minItems:e.length,maxItems:e.length}:{type:`array`,items:e,minItems:e.length,maxItems:e.length},u=e=>{let t={},n=[];for(let r of e.fields)if(r.flat){let e=u(uo(r.desc));Object.assign(t,e.properties);let i=e.required;if(Array.isArray(i))for(let e of i)typeof e==`string`&&n.push(e)}else t[r.key]=d(r.desc,r.bounds),k(r.desc).kind!==`option`&&n.push(r.key);return{type:`object`,properties:t,required:n,additionalProperties:!1}},d=(e,t)=>{let n=k(e);return n.kind===`uint`&&n.bits===64||n.kind===`usize`?ro(t):oo(f(e),t)},f=e=>{switch(e.kind){case`nat`:return{type:`integer`,minimum:0};case`int`:return{type:`integer`};case`uint`:return e.bits===64?ro({}):{type:`integer`,minimum:0,maximum:2**e.bits-1};case`sint`:return e.bits===64?{type:`integer`,minimum:-(2**63),exclusiveMaximum:2**63}:{type:`integer`,minimum:-(2**(e.bits-1)),maximum:2**(e.bits-1)-1};case`usize`:return ro({});case`isize`:return{type:`integer`,minimum:-(2**63),exclusiveMaximum:2**63};case`fin`:return{type:`integer`,minimum:0,exclusiveMaximum:Number(e.bound)};case`bool`:return{type:`boolean`};case`char`:return{type:`string`,minLength:1,maxLength:1};case`string`:return{type:`string`};case`float`:case`float32`:return{type:`number`};case`unit`:return{type:`object`,additionalProperties:!1};case`list`:case`array`:return{type:`array`,items:f(e.item)};case`option`:{let n=f(e.item);return t===`openapi-3.0`?`type`in n&&!(`$ref`in n)?{...n,nullable:!0}:{allOf:[n],nullable:!0}:{anyOf:[n,{type:`null`}]}}case`prod`:return l([f(e.fst),f(e.snd)]);case`except`:return{oneOf:[{type:`object`,properties:{ok:f(e.value)},required:[`ok`],additionalProperties:!1},{type:`object`,properties:{error:f(e.error)},required:[`error`],additionalProperties:!1}]};case`struct`:return s(e.name,()=>u(e.variant));case`enum`:return s(e.name,()=>({type:`string`,enum:[...e.ctors]}));case`inductive`:return s(e.name,()=>({oneOf:e.variants.map(e=>{if(e.fields.length===0)return c(e.name);let t=e.positional?e.fields.length===1&&e.fields[0]!==void 0?d(e.fields[0].desc,e.fields[0].bounds):l(e.fields.map(e=>d(e.desc,e.bounds))):u(e);return{type:`object`,properties:{[e.name]:t},required:[e.name],additionalProperties:!1}})}));case`subtype`:return s(e.name,()=>d(e.base,e.bounds));case`model`:return s(e.name,()=>so(e.key,e.name,t));case`ref`:return f(e.get())}return function(e){throw TypeError(`leanfran: unknown type descriptor ${JSON.stringify(e)}`)}(e)},p=f(e),m=r.size===0?p:t===`draft-2020-12`?{...p,[n]:Object.fromEntries(r)}:{allOf:[p],[n]:Object.fromEntries(r)},h=t===`openapi-3.0`?co(m):m,g=t===`draft-2020-12`?`https://json-schema.org/draft/2020-12/schema`:t===`draft-07`?`http://json-schema.org/draft-07/schema#`:void 0;if(!G(h))throw TypeError(`leanfran: the generated JSON Schema is not an object`);return g===void 0?{...h}:{$schema:g,...h}}function uo(e){let t=k(e);if(t.kind!==`struct`)throw TypeError(`leanfran: a flattened field is not a structure (${t.kind})`);return t.variant}function es(e){let t=t=>lo(e,t.target);return{"~standard":{version:1,vendor:`leanfran`,validate:t=>sa(e,t),jsonSchema:{input:t,output:t}},desc:e}}function K(e){return es(e)}K(T),K(ln),K(E(8)),K(E(16)),K(E(32)),K(E(64)),K(ir),K(D(8)),K(D(16)),K(D(32)),K(D(64)),K(ar),K(un),K(dn),K(er),K(tr),K(nr),K(rr);function ts(e,t){return l(e)+l(t)}function ns(e,t){let n=l(e),r=l(t);return n>r?n-r:0n}function rs(e,t){return l(e)*l(t)}function is(e,t){return s(l(e)<l(t))}typeof process<`u`&&typeof process.getBuiltinModule==`function`&&function(e){x=e}(function(){let e=null,t=()=>e??=process.getBuiltinModule(`node:fs`),n=null,r=()=>n??=process.getBuiltinModule(`node:tty`);return{target:`node`,writeStdout:e=>{process.stdout.write(e)},writeStderr:e=>{process.stderr.write(e)},readFd:(e,n)=>{try{return t().readSync(e,n,0,n.length,null)}catch(e){if(la(e))return 0;throw e}},writeFd:(e,n)=>{t().writeSync(e,n)},openFile:(e,n)=>t().openSync(e,n),isTty:e=>r().isatty(e),getenv:e=>({})[e],argv:()=>process.argv.slice(2),exit:e=>process.exit(e),setExitCode:e=>{process.exitCode=e}}}()),function(e){let n=t().blocks,r=n.get(e.name);r===void 0?n.set(e.name,[e]):r.push(e)}({name:`spec`,module:`src/spec.ts`,fnv:`32576dd905e4a397`,url:import.meta.url});function as(e){return e*(e+1n)/2n}function os(e){switch(p(e)){case 0:{let t=v(e,0);return rs(t,t)}case 1:return rs(v(e,0),v(e,1));default:throw Error(`no matching case`)}}function ss(e){let t=function(e){return a(64,e)}(e),n=1n,r=ts(t,n),i=rs(t,r);g(r),g(t);let o=function(e,t){return l(e)>>l(t)}(i,n);g(i);let s=function(e){return a(64,l(e))}(o);return g(o),s}function cs(e){let t=0n;switch(function(e,t){return s(l(e)===l(t))}(e,t)){case 1:return t;case 0:{let t=1n,n=ns(e,t),r=cs(n),i=ts(n,t);g(n);let a=ts(r,i);return g(i),g(r),a}default:throw Error(`no matching case`)}}function ls(e,t){let n=v(e,0),r=v(e,1);switch(is(t,n)){case 0:switch(is(r,t)){case 0:return h(t),t;case 1:return h(r),r;default:throw Error(`no matching case`)}case 1:return h(n),n;default:throw Error(`no matching case`)}}var us=(e,t)=>function(e,t){return function(e,t){return s(l(e)<=l(t))}(e,t)}(e,t)!==0,ds=or({kind:`inductive`,name:`Shape`,tagKey:`ctor`,variants:[{name:`square`,cidx:0,size:1,usize:0,ssize:0,positional:!1,fields:[{key:`side`,desc:T,slot:`obj`,at:0,omitNone:!1,flat:!1,bounds:{}}],invariants:[]},{name:`rect`,cidx:1,size:2,usize:0,ssize:0,positional:!1,fields:[{key:`w`,desc:T,slot:`obj`,at:0,omitNone:!1,flat:!1,bounds:{}},{key:`h`,desc:T,slot:`obj`,at:1,omitNone:!1,flat:!1,bounds:{}}],invariants:[]}]}),ec=or({kind:`struct`,name:`Range`,trivial:null,variant:{name:`mk`,cidx:0,size:2,usize:0,ssize:0,positional:!1,fields:[{key:`lo`,desc:T,slot:`obj`,at:0,omitNone:!1,flat:!1,bounds:{}},{key:`hi`,desc:T,slot:`obj`,at:1,omitNone:!1,flat:!1,bounds:{}}],invariants:[{field:`ok`,prop:`lo ≤ hi`,args:[0,1],decide:us}]}}),tc=es(ec),nc=ds,q=T,rc=ec,ic=E(64);n(function(e){return U(q,os(H(nc,e,`arg0`)))},`LeanTsEmbed.spec.spec.area`);function ac(e){return U(q,function(e){return H(q,as(ca(q,e)),`fastSumTo`)}(H(q,e,`arg0`)))}n(ac,`LeanTsEmbed.spec.spec.sumTo`),i(ac,e=>U(q,cs(H(q,e,`arg0`))));function oc(e,t){return U(q,function(e,t){return H(q,function(e,t){return t<e.lo?e.lo:t>e.hi?e.hi:t}(ca(rc,e),ca(q,t)),`clampTs`)}(H(rc,e,`r`),H(q,t,`x`)))}n(oc,`LeanTsEmbed.spec.spec.clamp`),i(oc,(e,t)=>U(q,ls(H(rc,e,`r`),H(q,t,`x`))));function sc(e){return U(ic,ss(function(e){return l(e)}(H(ic,e,`n`))))}n(sc,`LeanTsEmbed.spec.spec.sumToU64`);var cc=`// Code generated by leanfran --lang go (generator 15) from LeanGoEmbed.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f. DO NOT EDIT.

package demo

import (
	"github.com/conao3/leanfran-go"
	"github.com/conao3/leanfran-go/rt"
	"math/big"
)

func init() {
	leanfran.CheckBlock("example.com/leanfran-demo/demo", "1cfc47dbb70887167ce85c9b1dad0adcdf46571926faf37529d2514994d30c2a", "")
}

func Area(a0 Shape) (*big.Int, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	var _lfValidation leanfran.ValidationError
	leanfran.CheckAt(&_lfValidation, _lfCodecShape, a0, "arg0")
	if len(_lfValidation.Issues) != 0 {
		err := &leanfran.ValidationError{Issues: _lfValidation.Issues}
		return leanfran.Zero[*big.Int](), err
	}
	v0 := _lfCodecShape.ToLean(a0)
	defer rt.Lean_dec(v0)
	_lfResult := l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_area(v0)
	defer rt.Lean_dec(_lfResult)
	return _lfCodec0.FromLean(_lfResult), nil
}

func Clamp(a0 Range, a1 *big.Int) (*big.Int, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	var _lfValidation leanfran.ValidationError
	leanfran.CheckAt(&_lfValidation, _lfCodecRange, a0, "r")
	if issue := leanfran.IntegerIssue(a1, true); issue != "" {
		_lfValidation.Add(issue, "x")
	}
	if len(_lfValidation.Issues) != 0 {
		err := &leanfran.ValidationError{Issues: _lfValidation.Issues}
		return leanfran.Zero[*big.Int](), err
	}
	v0 := _lfCodecRange.ToLean(a0)
	defer rt.Lean_dec(v0)
	v1 := _lfCodec0.ToLean(a1)
	defer rt.Lean_dec(v1)
	_lfResult := l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_clamp(v0, v1)
	defer rt.Lean_dec(_lfResult)
	return _lfCodec0.FromLean(_lfResult), nil
}

func SumTo(a0 *big.Int) (*big.Int, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	var _lfValidation leanfran.ValidationError
	if issue := leanfran.IntegerIssue(a0, true); issue != "" {
		_lfValidation.Add(issue, "arg0")
	}
	if len(_lfValidation.Issues) != 0 {
		err := &leanfran.ValidationError{Issues: _lfValidation.Issues}
		return leanfran.Zero[*big.Int](), err
	}
	v0 := _lfCodec0.ToLean(a0)
	defer rt.Lean_dec(v0)
	_lfResult := l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_sumTo(v0)
	defer rt.Lean_dec(_lfResult)
	return _lfCodec0.FromLean(_lfResult), nil
}

func SumToU64(a0 uint64) uint64 {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	v0 := _lfCodec1.ToLean(a0)
	_lfResult := rt.Lean_box(l_LeanGoCsimp_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_sumToU64(rt.Lean_unbox(v0)))
	return _lfCodec1.FromLean(_lfResult)
}

func lfSpecSumToU64(a0 uint64) uint64 {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	v0 := _lfCodec1.ToLean(a0)
	_lfResult := rt.Lean_box(l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_sumToU64___leanfran__spec(rt.Lean_unbox(v0)))
	return _lfCodec1.FromLean(_lfResult)
}

func l_LeanGoCsimp_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_sumToU64(x_1 uint64) uint64 {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	_lfA0 := _lfCodec1.FromLean(rt.Lean_box(x_1))
	_lfR0 := SumToU64Fast(_lfA0)
	return rt.Lean_unbox(_lfCodec1.ToLean(_lfR0))
}

var Handle lfHandle

type lfHandle struct{}

type lfScopedHandle struct {
	scope *leanfran.ValueScope
}

func (lfHandle) In(scope *leanfran.ValueScope) lfScopedHandle {
	return lfScopedHandle{scope: scope}
}

func (lfHandle) Area(a0 leanfran.ValueInput[Shape]) leanfran.Value[leanfran.NatType] {
	return lfScopedHandle{}.Area(a0)
}

func (api lfScopedHandle) Area(a0 leanfran.ValueInput[Shape]) leanfran.Value[leanfran.NatType] {
	inputs := [1]leanfran.ValueUse{a0.Use()}
	op := leanfran.BeginValueOperation(api.scope, inputs[:])
	defer op.End()
	op.Acquire(inputs[:])
	defer rt.Lean_dec(inputs[0].Lean())
	raw := l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_area(inputs[0].Lean())
	return leanfran.WrapValueIn[leanfran.NatType](op, raw)
}

func (lfHandle) Clamp(a0 leanfran.ValueInput[Range], a1 leanfran.ValueInput[leanfran.NatType]) leanfran.Value[leanfran.NatType] {
	return lfScopedHandle{}.Clamp(a0, a1)
}

func (api lfScopedHandle) Clamp(a0 leanfran.ValueInput[Range], a1 leanfran.ValueInput[leanfran.NatType]) leanfran.Value[leanfran.NatType] {
	inputs := [2]leanfran.ValueUse{a0.Use(), a1.Use()}
	op := leanfran.BeginValueOperation(api.scope, inputs[:])
	defer op.End()
	op.Acquire(inputs[:])
	defer rt.Lean_dec(inputs[0].Lean())
	defer rt.Lean_dec(inputs[1].Lean())
	raw := l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_clamp(inputs[0].Lean(), inputs[1].Lean())
	return leanfran.WrapValueIn[leanfran.NatType](op, raw)
}

func (lfHandle) SumTo(a0 leanfran.ValueInput[leanfran.NatType]) leanfran.Value[leanfran.NatType] {
	return lfScopedHandle{}.SumTo(a0)
}

func (api lfScopedHandle) SumTo(a0 leanfran.ValueInput[leanfran.NatType]) leanfran.Value[leanfran.NatType] {
	inputs := [1]leanfran.ValueUse{a0.Use()}
	op := leanfran.BeginValueOperation(api.scope, inputs[:])
	defer op.End()
	op.Acquire(inputs[:])
	defer rt.Lean_dec(inputs[0].Lean())
	raw := l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_sumTo(inputs[0].Lean())
	return leanfran.WrapValueIn[leanfran.NatType](op, raw)
}

func (lfHandle) SumToU64(a0 leanfran.ValueInput[uint64]) leanfran.Value[uint64] {
	return lfScopedHandle{}.SumToU64(a0)
}

func (api lfScopedHandle) SumToU64(a0 leanfran.ValueInput[uint64]) leanfran.Value[uint64] {
	inputs := [1]leanfran.ValueUse{a0.Use()}
	op := leanfran.BeginValueOperation(api.scope, inputs[:])
	defer op.End()
	op.Acquire(inputs[:])
	raw := rt.Lean_box(l_LeanGoCsimp_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_sumToU64(rt.Lean_unbox(inputs[0].Lean())))
	return leanfran.WrapValueIn[uint64](op, raw)
}
`,lc=`// Code generated by leanfran --lang go (generator 15) from LeanGoEmbed.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f. DO NOT EDIT.

package demo

import "github.com/conao3/leanfran-go/rt"

func l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_area(x_1 rt.V) rt.V {
	var x_2 rt.V
	_ = x_2
	var x_3 rt.V
	_ = x_3
	var x_4 rt.V
	_ = x_4
	var x_5 rt.V
	_ = x_5
	var x_6 rt.V
	_ = x_6
	switch rt.Lean_obj_tag(x_1) {
	case 0:
		x_2 = rt.Lean_ctor_get(x_1, 0)
		x_3 = l_Nat_mul(x_2, x_2)
		return x_3
	case 1:
		x_4 = rt.Lean_ctor_get(x_1, 0)
		x_5 = rt.Lean_ctor_get(x_1, 1)
		x_6 = l_Nat_mul(x_4, x_5)
		return x_6
	default:
		rt.Lean_internal_panic_unreachable()
		return rt.V{}
	}
}

func l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_clamp(x_1 rt.V, x_2 rt.V) rt.V {
	var x_3 rt.V
	_ = x_3
	var x_4 rt.V
	_ = x_4
	var x_5 uint8
	_ = x_5
	var x_6 uint8
	_ = x_6
	x_3 = rt.Lean_ctor_get(x_1, 0)
	x_4 = rt.Lean_ctor_get(x_1, 1)
	x_5 = l_Nat_decLt(x_2, x_3)
	switch x_5 {
	case 0:
		x_6 = l_Nat_decLt(x_4, x_2)
		switch x_6 {
		case 0:
			rt.Lean_inc(x_2)
			return x_2
		case 1:
			rt.Lean_inc(x_4)
			return x_4
		default:
			rt.Lean_internal_panic_unreachable()
			return rt.V{}
		}
	case 1:
		rt.Lean_inc(x_3)
		return x_3
	default:
		rt.Lean_internal_panic_unreachable()
		return rt.V{}
	}
}

func l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_sumTo(x_1 rt.V) rt.V {
	var x_2 rt.V
	_ = x_2
	var x_3 uint8
	_ = x_3
	var x_4 rt.V
	_ = x_4
	var x_5 rt.V
	_ = x_5
	var x_6 rt.V
	_ = x_6
	var x_7 rt.V
	_ = x_7
	var x_8 rt.V
	_ = x_8
	x_2 = rt.NatFromUint64(0)
	x_3 = l_Nat_decEq(x_1, x_2)
	switch x_3 {
	case 1:
		return x_2
	case 0:
		x_4 = rt.NatFromUint64(1)
		x_5 = l_Nat_sub(x_1, x_4)
		x_6 = l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_sumTo(x_5)
		x_7 = l_Nat_add(x_5, x_4)
		rt.Lean_dec(x_5)
		x_8 = l_Nat_add(x_6, x_7)
		rt.Lean_dec(x_7)
		rt.Lean_dec(x_6)
		return x_8
	default:
		rt.Lean_internal_panic_unreachable()
		return rt.V{}
	}
}

func l_LeanGoEmbed_B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f_sumToU64___leanfran__spec(x_1 uint64) uint64 {
	var x_2 rt.V
	_ = x_2
	var x_3 rt.V
	_ = x_3
	var x_4 rt.V
	_ = x_4
	var x_5 rt.V
	_ = x_5
	var x_6 rt.V
	_ = x_6
	var x_7 uint64
	_ = x_7
	x_2 = l_UInt64_toNat(x_1)
	x_3 = rt.NatFromUint64(1)
	x_4 = l_Nat_add(x_2, x_3)
	x_5 = l_Nat_mul(x_2, x_4)
	rt.Lean_dec(x_4)
	rt.Lean_dec(x_2)
	x_6 = l_Nat_shiftRight(x_5, x_3)
	rt.Lean_dec(x_5)
	x_7 = l_UInt64_ofNat(x_6)
	rt.Lean_dec(x_6)
	return x_7
}

func l_LeanGoGen_Range_mk_ok__decide(x_1 rt.V, x_2 rt.V) uint8 {
	var x_3 uint8
	_ = x_3
	x_3 = l_Nat_decLe(x_1, x_2)
	return x_3
}

func l_Nat_add(x_1 rt.V, x_2 rt.V) rt.V {
	return rt.Lean_nat_add(x_1, x_2)
}

func l_Nat_decEq(x_1 rt.V, x_2 rt.V) uint8 {
	return rt.Lean_nat_dec_eq(x_1, x_2)
}

func l_Nat_decLe(x_1 rt.V, x_2 rt.V) uint8 {
	return rt.Lean_nat_dec_le(x_1, x_2)
}

func l_Nat_decLt(x_1 rt.V, x_2 rt.V) uint8 {
	return rt.Lean_nat_dec_lt(x_1, x_2)
}

func l_Nat_mul(x_1 rt.V, x_2 rt.V) rt.V {
	return rt.Lean_nat_mul(x_1, x_2)
}

func l_Nat_shiftRight(x_1 rt.V, x_2 rt.V) rt.V {
	return rt.Lean_nat_shiftr(x_1, x_2)
}

func l_Nat_sub(x_1 rt.V, x_2 rt.V) rt.V {
	return rt.Lean_nat_sub(x_1, x_2)
}

func l_UInt64_ofNat(x_1 rt.V) uint64 {
	return rt.Lean_uint64_of_nat(x_1)
}

func l_UInt64_toNat(x_1 uint64) rt.V {
	return rt.Lean_uint64_to_nat(x_1)
}
`,uc=`// Code generated by leanfran --lang go (generator 15) from LeanGoEmbed.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f. DO NOT EDIT.

package demo

import (
	"github.com/conao3/leanfran-go"
	"github.com/conao3/leanfran-go/rt"
	"github.com/conao3/leanfran-go/schema"
	"math/big"
	"sync"
)

var _lfCodecRange leanfran.Codec[Range]
var _lfCodecShape leanfran.Codec[Shape]
var _lfCodec0 leanfran.Codec[*big.Int]
var _lfCodec1 leanfran.Codec[uint64]
var _lfDescRange schema.Desc
var _lfDescShape schema.Desc

var _lfCodecsOnce sync.Once

func _lfBuildCodecs() {
	_lfCodecRange = leanfran.Ref(descRange, toRange, fromRange, checkRange)
	_lfCodecShape = leanfran.Ref(descShape, toShape, fromShape, checkShape)
	_lfCodec0 = leanfran.Big("nat", "")
	_lfCodec1 = leanfran.Fixed[uint64]("uint", 64)
	_lfDescRange = schema.Desc{Name: "Range", Kind: "struct", Variants: []schema.Variant{{Name: "mk", Tag: 0, Objects: 2, ScalarBytes: 0, Trivial: false, Positional: false, Fields: []schema.Field{{Key: "lo", Desc: _lfCodec0.Desc, Slot: "obj", Offset: 0, Flat: false, OmitNone: false, Bounds: nil}, {Key: "hi", Desc: _lfCodec0.Desc, Slot: "obj", Offset: 1, Flat: false, OmitNone: false, Bounds: nil}}}}}
	_lfDescShape = schema.Desc{Name: "Shape", Kind: "inductive", Variants: []schema.Variant{{Name: "square", Tag: 0, Objects: 1, ScalarBytes: 0, Trivial: false, Positional: false, Fields: []schema.Field{{Key: "side", Desc: _lfCodec0.Desc, Slot: "obj", Offset: 0, Flat: false, OmitNone: false, Bounds: nil}}}, {Name: "rect", Tag: 1, Objects: 2, ScalarBytes: 0, Trivial: false, Positional: false, Fields: []schema.Field{{Key: "w", Desc: _lfCodec0.Desc, Slot: "obj", Offset: 0, Flat: false, OmitNone: false, Bounds: nil}, {Key: "h", Desc: _lfCodec0.Desc, Slot: "obj", Offset: 1, Flat: false, OmitNone: false, Bounds: nil}}}}}
}

func init() { _lfCodecsOnce.Do(_lfBuildCodecs) }

func descRange() *schema.Desc { return &_lfDescRange }

func LeanfranCodecRange() leanfran.Codec[Range] {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return _lfCodecRange
}

type Range struct {
	Lo *big.Int
	Hi *big.Int
}

func NewRange(a0 *big.Int, a1 *big.Int) (Range, error) {
	v := Range{Lo: a0, Hi: a1}
	if err := v.Validate(); err != nil {
		return Range{}, err
	}
	return v, nil
}

func toRange(v Range) rt.V {
	r := rt.Lean_alloc_ctor(0, 2, 0)
	rt.Lean_ctor_set(r, 0, _lfCodec0.ToLean(v.Lo))
	rt.Lean_ctor_set(r, 1, _lfCodec0.ToLean(v.Hi))
	return r
}

func fromRange(v rt.V) Range {
	return Range{Lo: _lfCodec0.FromLean(rt.Lean_ctor_get(v, 0)), Hi: _lfCodec0.FromLean(rt.Lean_ctor_get(v, 1))}
}

func checkRange(e *leanfran.ValidationError, v Range) {
	start := len(e.Issues)
	leanfran.CheckAt(e, _lfCodec0, v.Lo, "lo")
	leanfran.CheckAt(e, _lfCodec0, v.Hi, "hi")
	if len(e.Issues) != start {
		return
	}
	if !func() bool {
		d0 := _lfCodec0.ToLean(v.Lo)
		defer rt.Lean_dec(d0)
		d1 := _lfCodec0.ToLean(v.Hi)
		defer rt.Lean_dec(d1)
		return l_LeanGoGen_Range_mk_ok__decide(d0, d1) != 0
	}() {
		e.Add("lo \\xe2\\x89\\xa4 hi", "ok")
	}
}

func (v Range) LeanfranDesc() *schema.Desc { _lfCodecsOnce.Do(_lfBuildCodecs); return descRange() }

func (v Range) Validate() error {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.Validate(_lfCodecRange, v, "Range")
}

func (v Range) MarshalJSON() ([]byte, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.MarshalJSON(_lfCodecRange, v, "Range")
}

func (v Range) JSONSchema(target string) (map[string]any, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return schema.JSONSchema(descRange(), target)
}

func (v *Range) UnmarshalJSON(data []byte) error {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	out, err := leanfran.UnmarshalJSON(_lfCodecRange, data, "Range")
	if err != nil {
		return err
	}
	*v = out
	return nil
}

func descShape() *schema.Desc { return &_lfDescShape }

func LeanfranCodecShape() leanfran.Codec[Shape] {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return _lfCodecShape
}

type Shape interface {
	isShape()
	Validate() error
	MarshalJSON() ([]byte, error)
	JSONSchema(string) (map[string]any, error)
	LeanfranDesc() *schema.Desc
}

type ShapeSquare struct {
	Side *big.Int
}

func (ShapeSquare) isShape() {}

func (v ShapeSquare) LeanfranDesc() *schema.Desc {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return descShape()
}

func (v ShapeSquare) Validate() error {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.Validate(_lfCodecShape, Shape(v), "Shape")
}

func (v ShapeSquare) MarshalJSON() ([]byte, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.MarshalJSON(_lfCodecShape, Shape(v), "Shape")
}

func (v ShapeSquare) JSONSchema(target string) (map[string]any, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return schema.JSONSchema(descShape(), target)
}

func (v *ShapeSquare) UnmarshalJSON(data []byte) error {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	out, err := leanfran.UnmarshalJSON(_lfCodecShape, data, "Shape")
	if err != nil {
		return err
	}
	typed, ok := out.(ShapeSquare)
	if !ok {
		return &leanfran.ValidationError{Issues: []leanfran.Issue{{Message: "unexpected constructor"}}}
	}
	*v = typed
	return nil
}

func toShapeSquare(v ShapeSquare) rt.V {
	r := rt.Lean_alloc_ctor(0, 1, 0)
	rt.Lean_ctor_set(r, 0, _lfCodec0.ToLean(v.Side))
	return r
}

func fromShapeSquare(v rt.V) ShapeSquare {
	return ShapeSquare{Side: _lfCodec0.FromLean(rt.Lean_ctor_get(v, 0))}
}

func checkShapeSquare(e *leanfran.ValidationError, v ShapeSquare) {
	leanfran.CheckAt(e, _lfCodec0, v.Side, "square", "side")
}

type ShapeRect struct {
	W *big.Int
	H *big.Int
}

func (ShapeRect) isShape() {}

func (v ShapeRect) LeanfranDesc() *schema.Desc { _lfCodecsOnce.Do(_lfBuildCodecs); return descShape() }

func (v ShapeRect) Validate() error {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.Validate(_lfCodecShape, Shape(v), "Shape")
}

func (v ShapeRect) MarshalJSON() ([]byte, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.MarshalJSON(_lfCodecShape, Shape(v), "Shape")
}

func (v ShapeRect) JSONSchema(target string) (map[string]any, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return schema.JSONSchema(descShape(), target)
}

func (v *ShapeRect) UnmarshalJSON(data []byte) error {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	out, err := leanfran.UnmarshalJSON(_lfCodecShape, data, "Shape")
	if err != nil {
		return err
	}
	typed, ok := out.(ShapeRect)
	if !ok {
		return &leanfran.ValidationError{Issues: []leanfran.Issue{{Message: "unexpected constructor"}}}
	}
	*v = typed
	return nil
}

func toShapeRect(v ShapeRect) rt.V {
	r := rt.Lean_alloc_ctor(1, 2, 0)
	rt.Lean_ctor_set(r, 0, _lfCodec0.ToLean(v.W))
	rt.Lean_ctor_set(r, 1, _lfCodec0.ToLean(v.H))
	return r
}

func fromShapeRect(v rt.V) ShapeRect {
	return ShapeRect{W: _lfCodec0.FromLean(rt.Lean_ctor_get(v, 0)), H: _lfCodec0.FromLean(rt.Lean_ctor_get(v, 1))}
}

func checkShapeRect(e *leanfran.ValidationError, v ShapeRect) {
	leanfran.CheckAt(e, _lfCodec0, v.W, "rect", "w")
	leanfran.CheckAt(e, _lfCodec0, v.H, "rect", "h")
}

func toShape(v Shape) rt.V {
	switch x := v.(type) {
	case ShapeSquare:
		return toShapeSquare(x)
	case *ShapeSquare:
		return toShapeSquare(*x)
	case ShapeRect:
		return toShapeRect(x)
	case *ShapeRect:
		return toShapeRect(*x)
	}
	rt.Lean_internal_panic("invalid Shape")
	return rt.V{}
}

func fromShape(v rt.V) Shape {
	switch rt.Lean_obj_tag(v) {
	case 0:
		return fromShapeSquare(v)
	case 1:
		return fromShapeRect(v)
	}
	rt.Lean_internal_panic("invalid Shape tag")
	return nil
}

func checkShape(e *leanfran.ValidationError, v Shape) {
	switch x := v.(type) {
	case ShapeSquare:
		checkShapeSquare(e, x)
		return
	case *ShapeSquare:
		if x != nil {
			checkShapeSquare(e, *x)
			return
		}
	case ShapeRect:
		checkShapeRect(e, x)
		return
	case *ShapeRect:
		if x != nil {
			checkShapeRect(e, *x)
			return
		}
	}
	e.Add("expected Shape")
}

func UnmarshalShape(data []byte) (Shape, error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.UnmarshalJSON(_lfCodecShape, data, "Shape")
}

var Value lfValue

type lfValue struct{}

type lfScopedValue struct {
	scope *leanfran.ValueScope
}

func (lfValue) In(scope *leanfran.ValueScope) lfScopedValue {
	return lfScopedValue{scope: scope}
}

func (lfValue) NewNat(v *big.Int) (leanfran.Value[leanfran.NatType], error) {
	return lfScopedValue{}.NewNat(v)
}

func (api lfScopedValue) NewNat(v *big.Int) (leanfran.Value[leanfran.NatType], error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.NewValueIn[leanfran.NatType](api.scope, _lfCodec0, v, "Nat")
}

func (lfValue) ReadNat(v leanfran.Value[leanfran.NatType]) *big.Int {
	return lfScopedValue{}.ReadNat(v)
}

func (api lfScopedValue) ReadNat(v leanfran.Value[leanfran.NatType]) *big.Int {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.ReadValueIn(api.scope, _lfCodec0, v)
}

func (lfValue) NewRange(v Range) (leanfran.Value[Range], error) {
	return lfScopedValue{}.NewRange(v)
}

func (api lfScopedValue) NewRange(v Range) (leanfran.Value[Range], error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.NewValueIn[Range](api.scope, _lfCodecRange, v, "Range")
}

func (lfValue) ReadRange(v leanfran.Value[Range]) Range {
	return lfScopedValue{}.ReadRange(v)
}

func (api lfScopedValue) ReadRange(v leanfran.Value[Range]) Range {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.ReadValueIn(api.scope, _lfCodecRange, v)
}

func (lfValue) NewShape(v Shape) (leanfran.Value[Shape], error) {
	return lfScopedValue{}.NewShape(v)
}

func (api lfScopedValue) NewShape(v Shape) (leanfran.Value[Shape], error) {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.NewValueIn[Shape](api.scope, _lfCodecShape, v, "Shape")
}

func (lfValue) ReadShape(v leanfran.Value[Shape]) Shape {
	return lfScopedValue{}.ReadShape(v)
}

func (api lfScopedValue) ReadShape(v leanfran.Value[Shape]) Shape {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.ReadValueIn(api.scope, _lfCodecShape, v)
}

func (lfValue) NewUInt64(v uint64) leanfran.Value[uint64] {
	return lfScopedValue{}.NewUInt64(v)
}

func (api lfScopedValue) NewUInt64(v uint64) leanfran.Value[uint64] {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.NewUncheckedValueIn[uint64](api.scope, _lfCodec1, v)
}

func (lfValue) ReadUInt64(v leanfran.Value[uint64]) uint64 {
	return lfScopedValue{}.ReadUInt64(v)
}

func (api lfScopedValue) ReadUInt64(v leanfran.Value[uint64]) uint64 {
	_lfCodecsOnce.Do(_lfBuildCodecs)
	return leanfran.ReadValueIn(api.scope, _lfCodec1, v)
}
`,dc=`package demo

// Go で書いた実装を Lean の仕様に結びつける (逆方向)。
// \`leanfran --lang go check\` がこれらの関数を Lean に翻訳し、lean/Proofs/ の証明を検査する。
// sync が生成する leanfran_model_test.go が、同じ仕様に対するランダムテストを実行する。

// SumToU64 は sumToU64 の O(1) 版。先に 2 で割ってから掛けるので、途中の積があふれない。
//
//leanfran:model refines=sumToU64
func SumToU64Fast(n uint64) uint64 {
	if n%2 == 0 {
		return (n / 2) * (n + 1)
	}
	return n * (n/2 + 1)
}

// SumToU64Naive は n*(n+1) が 2^64 を超えるとあふれる。証明は書けず、ランダムテストが反例を見つける。
//
//leanfran:model refines=sumToU64
func SumToU64Naive(n uint64) uint64 {
	return n * (n + 1) / 2
}
`,J=`# Code generated by leanfran --lang python (generator 8) from LeanPythonEmbed.demo.spec.spec. DO NOT EDIT.
# ruff: noqa
__lean_module__ = "LeanPythonEmbed.demo.spec.spec"
from leanfran.runtime import (  # noqa: F401
    Ctor,
    Closure,
    lean_reset,
    lean_reuse,
    lean_apply,
    lean_inc,
    lean_inc_n,
    lean_inc_ret,
    lean_dec,
    lean_obj_tag,
    lean_is_shared,
    lean_mark_persistent,
    lean_internal_panic_unreachable,
    lean_py_extern,
    lean_nat_add,
    lean_nat_dec_eq,
    lean_nat_dec_le,
    lean_nat_dec_lt,
    lean_nat_mul,
    lean_nat_sub,
)
from leanfran import marshal as _m

_B0 = _m.NAT


def l_LeanPythonEmbed_demo_spec_spec_area(x_1):
    __t = lean_obj_tag(x_1)
    if __t == 0:
        x_2 = x_1.objs[0]
        x_3 = lean_nat_mul(x_2, x_2)
        return x_3
    elif __t == 1:
        x_4 = x_1.objs[0]
        x_5 = x_1.objs[1]
        x_6 = lean_nat_mul(x_4, x_5)
        return x_6
    else:
        lean_internal_panic_unreachable()

def l_LeanPythonCsimp_LeanPythonEmbed_demo_spec_spec_sumTo(x_1):
    __f = lean_py_extern("demo.verified", "fast_sum_to")
    if __f is None:
        return l_LeanPythonEmbed_demo_spec_spec_sumTo___leanfran__spec(x_1)
    __a0 = _m.to_py(_B0, x_1)
    return _m.to_lean(_B0, __f(__a0), "fast_sum_to")

def l_LeanPythonEmbed_demo_spec_spec_clamp(x_1, x_2):
    x_3 = x_1.objs[0]
    x_4 = x_1.objs[1]
    x_5 = lean_nat_dec_lt(x_2, x_3)
    __t = x_5
    if __t == 0:
        x_6 = lean_nat_dec_lt(x_4, x_2)
        __t = x_6
        if __t == 0:
            lean_inc(x_2)
            return x_2
        elif __t == 1:
            lean_inc(x_4)
            return x_4
        else:
            lean_internal_panic_unreachable()
    elif __t == 1:
        lean_inc(x_3)
        return x_3
    else:
        lean_internal_panic_unreachable()

def l_LeanPythonGen_Range_mk_ok__decide(x_1, x_2):
    x_3 = lean_nat_dec_le(x_1, x_2)
    return x_3

def l_LeanPythonEmbed_demo_spec_spec_sumTo___leanfran__spec(x_1):
    x_2 = 0
    x_3 = lean_nat_dec_eq(x_1, x_2)
    __t = x_3
    if __t == 1:
        return x_2
    elif __t == 0:
        x_4 = 1
        x_5 = lean_nat_sub(x_1, x_4)
        x_6 = l_LeanPythonEmbed_demo_spec_spec_sumTo___leanfran__spec(x_5)
        x_7 = lean_nat_add(x_5, x_4)
        lean_dec(x_5)
        x_8 = lean_nat_add(x_6, x_7)
        lean_dec(x_7)
        lean_dec(x_6)
        return x_8
    else:
        lean_internal_panic_unreachable()


# Public types and functions

from typing import Annotated  # noqa: E402

from annotated_types import Ge, Gt, Le, Lt, MaxLen, MinLen  # noqa: E402

from leanfran import marshal as _m  # noqa: E402
from leanfran.marshal import Err, Lean, Local, Ok  # noqa: E402
from leanfran.types import Char, Int8, Int16, Int32, Int64, Nat, UInt8, UInt16, UInt32, UInt64  # noqa: E402


class Shape(_m.LeanInductive):
    "Lean \`LeanPythonEmbed.demo.spec.spec.Shape\`."

class Shape_square(_m.LeanModel, Shape):
    side: "Nat"


class Shape_rect(_m.LeanModel, Shape):
    w: "Nat"
    h: "Nat"


_m.register_inductive(Shape, [(Shape_square, _m.CtorInfo("square", 0, 1, False, [_m.FieldInfo("side", _m.Obj(0), _m.NAT)], [], False)), (Shape_rect, _m.CtorInfo("rect", 1, 2, False, [_m.FieldInfo("w", _m.Obj(0), _m.NAT), _m.FieldInfo("h", _m.Obj(1), _m.NAT)], [], False))])


class Range(_m.LeanModel):
    "Lean \`LeanPythonEmbed.demo.spec.spec.Range\`."
    lo: "Nat"
    hi: "Nat"


Range.__lean__ = _m.StructInfo(Range, _m.CtorInfo("mk", 0, 2, False, [_m.FieldInfo("lo", _m.Obj(0), _m.NAT), _m.FieldInfo("hi", _m.Obj(1), _m.NAT)], [_m.Invariant("ok", "lo ≤ hi", l_LeanPythonGen_Range_mk_ok__decide, (0, 1, ))], False), trivial=False)


_D0 = _m.NamedD(globals(), "Shape")
_D1 = _m.LeanType(_D0, "Shape")
_D2 = _m.NAT
_D3 = _m.LeanType(_D2, "Nat")
_D4 = _m.NamedD(globals(), "Range")
_D5 = _m.LeanType(_D4, "Range")


def _pub_area(arg0: "Shape") -> "Nat":
    "Lean \`LeanPythonEmbed.demo.spec.spec.area\`."
    __a0 = _m.to_lean(_D0, arg0, "arg0")
    return _m.to_py(_D2, l_LeanPythonEmbed_demo_spec_spec_area(__a0))


def _pub_area__lean(arg0: "Shape | Lean[Shape]") -> "Lean[Nat]":
    "Lean \`LeanPythonEmbed.demo.spec.spec.area\`, on handles."
    __a0 = _m.lean_arg(_D1, arg0, "arg0")
    _m.give(arg0)
    return _m.handle(_D3, l_LeanPythonEmbed_demo_spec_spec_area(__a0))


def _pub_area__local(arg0: "Shape | Lean[Shape] | Local[Shape]") -> "Local[Nat]":
    "Lean \`LeanPythonEmbed.demo.spec.spec.area\`, on local handles."
    __a0 = _m.local_arg(_D1, arg0, "arg0", False)
    _m.give(arg0)
    __r = l_LeanPythonEmbed_demo_spec_spec_area(__a0)
    _m.local_done(arg0, __a0)
    return _m.local_handle(_D3, __r)


_m.attach(globals(), ["area"], _pub_area, "LeanPythonEmbed.demo.spec.spec.area", _pub_area__lean, {"arg0": _D1}, _D3, _pub_area__local)
def _pub_sumTo(arg0: "Nat") -> "Nat":
    "Lean \`LeanPythonEmbed.demo.spec.spec.sumTo\`."
    __a0 = _m.to_lean(_D2, arg0, "arg0")
    return _m.to_py(_D2, l_LeanPythonCsimp_LeanPythonEmbed_demo_spec_spec_sumTo(__a0))


def _pub_sumTo__lean(arg0: "Nat | Lean[Nat]") -> "Lean[Nat]":
    "Lean \`LeanPythonEmbed.demo.spec.spec.sumTo\`, on handles."
    __a0 = _m.lean_arg(_D3, arg0, "arg0")
    _m.give(arg0)
    return _m.handle(_D3, l_LeanPythonCsimp_LeanPythonEmbed_demo_spec_spec_sumTo(__a0))


def _pub_sumTo__local(arg0: "Nat | Lean[Nat] | Local[Nat]") -> "Local[Nat]":
    "Lean \`LeanPythonEmbed.demo.spec.spec.sumTo\`, on local handles."
    __a0 = _m.local_arg(_D3, arg0, "arg0", False)
    _m.give(arg0)
    __r = l_LeanPythonCsimp_LeanPythonEmbed_demo_spec_spec_sumTo(__a0)
    _m.local_done(arg0, __a0)
    return _m.local_handle(_D3, __r)


def _pub_sumTo__spec(arg0: "Nat") -> "Nat":
    "Lean \`LeanPythonEmbed.demo.spec.spec.sumTo\`, without the Python functions that replace specifications."
    __a0 = _m.to_lean(_D2, arg0, "arg0")
    return _m.to_py(_D2, l_LeanPythonEmbed_demo_spec_spec_sumTo___leanfran__spec(__a0))


_m.attach(globals(), ["sumTo"], _pub_sumTo, "LeanPythonEmbed.demo.spec.spec.sumTo", _pub_sumTo__lean, {"arg0": _D3}, _D3, _pub_sumTo__local, spec=_pub_sumTo__spec)
def _pub_clamp(r: "Range", x: "Nat") -> "Nat":
    "Lean \`LeanPythonEmbed.demo.spec.spec.clamp\`."
    __a0 = _m.to_lean(_D4, r, "r")
    __a1 = _m.to_lean(_D2, x, "x")
    return _m.to_py(_D2, l_LeanPythonEmbed_demo_spec_spec_clamp(__a0, __a1))


def _pub_clamp__lean(r: "Range | Lean[Range]", x: "Nat | Lean[Nat]") -> "Lean[Nat]":
    "Lean \`LeanPythonEmbed.demo.spec.spec.clamp\`, on handles."
    __a0 = _m.lean_arg(_D5, r, "r")
    __a1 = _m.lean_arg(_D3, x, "x")
    _m.give(r, x)
    return _m.handle(_D3, l_LeanPythonEmbed_demo_spec_spec_clamp(__a0, __a1))


def _pub_clamp__local(r: "Range | Lean[Range] | Local[Range]", x: "Nat | Lean[Nat] | Local[Nat]") -> "Local[Nat]":
    "Lean \`LeanPythonEmbed.demo.spec.spec.clamp\`, on local handles."
    __a0 = _m.local_arg(_D5, r, "r", False)
    __a1 = _m.local_arg(_D3, x, "x", False)
    _m.give(r, x)
    __r = l_LeanPythonEmbed_demo_spec_spec_clamp(__a0, __a1)
    _m.local_done(r, __a0)
    _m.local_done(x, __a1)
    return _m.local_handle(_D3, __r)


_m.attach(globals(), ["clamp"], _pub_clamp, "LeanPythonEmbed.demo.spec.spec.clamp", _pub_clamp__lean, {"r": _D5, "x": _D3}, _D3, _pub_clamp__local)
_m.finish(globals())
`,Y=`// Code generated by leanfran --lang typescript (generator 11) from LeanTsEmbed.spec.spec. DO NOT EDIT.
import * as L from "leanfran/runtime"
import type { Obj } from "leanfran/runtime"
import "./spec__spec.block.ts"
import * as $s0 from "../../src/verified.ts"

function l_LeanTsEmbed_spec_spec_area(x_1: Obj): Obj {
  switch (L.lean_tag(x_1)) {
    case 0: {
      const x_2: Obj = L.lean_ctor_get(x_1, 0)
      const x_3: Obj = L.lean_nat_mul(x_2, x_2)
      return x_3
    }
    case 1: {
      const x_4: Obj = L.lean_ctor_get(x_1, 0)
      const x_5: Obj = L.lean_ctor_get(x_1, 1)
      const x_6: Obj = L.lean_nat_mul(x_4, x_5)
      return x_6
    }
    default: {
      throw new Error("no matching case")
    }
  }
}

function l_LeanTsEmbed_spec_spec_sumToU64(x_1: bigint): bigint {
  const x_2: Obj = L.lean_uint64_to_nat(x_1)
  const x_3: Obj = 1n
  const x_4: Obj = L.lean_nat_add(x_2, x_3)
  const x_5: Obj = L.lean_nat_mul(x_2, x_4)
  L.lean_dec(x_4)
  L.lean_dec(x_2)
  const x_6: Obj = L.lean_nat_shift_right(x_5, x_3)
  L.lean_dec(x_5)
  const x_7: bigint = L.lean_uint64_of_nat(x_6)
  L.lean_dec(x_6)
  return x_7
}

function l_LeanTsGen_Range_mk_ok_decide(x_1: Obj, x_2: Obj): number {
  const x_3: number = L.lean_nat_dec_le(x_1, x_2)
  return x_3
}

function l_LeanTsEmbed_spec_spec_sumTo__leanfran_spec(x_1: Obj): Obj {
  const x_2: Obj = 0n
  const x_3: number = L.lean_nat_dec_eq(x_1, x_2)
  switch (x_3) {
    case 1: {
      return x_2
    }
    case 0: {
      const x_4: Obj = 1n
      const x_5: Obj = L.lean_nat_sub(x_1, x_4)
      const x_6: Obj = l_LeanTsEmbed_spec_spec_sumTo__leanfran_spec(x_5)
      const x_7: Obj = L.lean_nat_add(x_5, x_4)
      L.lean_dec(x_5)
      const x_8: Obj = L.lean_nat_add(x_6, x_7)
      L.lean_dec(x_7)
      L.lean_dec(x_6)
      return x_8
    }
    default: {
      throw new Error("no matching case")
    }
  }
}

function l_LeanTsEmbed_spec_spec_clamp__leanfran_spec(x_1: Obj, x_2: Obj): Obj {
  const x_3: Obj = L.lean_ctor_get(x_1, 0)
  const x_4: Obj = L.lean_ctor_get(x_1, 1)
  const x_5: number = L.lean_nat_dec_lt(x_2, x_3)
  switch (x_5) {
    case 0: {
      const x_6: number = L.lean_nat_dec_lt(x_4, x_2)
      switch (x_6) {
        case 0: {
          L.lean_inc(x_2)
          return x_2
        }
        case 1: {
          L.lean_inc(x_4)
          return x_4
        }
        default: {
          throw new Error("no matching case")
        }
      }
    }
    case 1: {
      L.lean_inc(x_3)
      return x_3
    }
    default: {
      throw new Error("no matching case")
    }
  }
}


/** Lean \`LeanTsEmbed.spec.spec.Shape\`. */
export type Shape = { readonly ctor: "square"; readonly side: bigint } | { readonly ctor: "rect"; readonly w: bigint; readonly h: bigint }
/** The JSON form of Lean \`LeanTsEmbed.spec.spec.Shape\`. */
export type ShapeInput = { readonly square: { readonly side: bigint | number | string } } | { readonly rect: { readonly w: bigint | number | string; readonly h: bigint | number | string } }

/** Lean \`LeanTsEmbed.spec.spec.Range\`. */
export type Range = { readonly lo: bigint; readonly hi: bigint }
/** The JSON form of Lean \`LeanTsEmbed.spec.spec.Range\`. */
export type RangeInput = { readonly lo: bigint | number | string; readonly hi: bigint | number | string }


const $v0 = (a0: Obj, a1: Obj): boolean => l_LeanTsGen_Range_mk_ok_decide(a0, a1) !== 0

const $tShape: L.TypeDesc<Shape> = L.typeDesc({ kind: "inductive", name: "Shape", tagKey: "ctor", variants: [{ name: "square", cidx: 0, size: 1, usize: 0, ssize: 0, positional: false, fields: [{ key: "side", desc: L.natDesc, slot: "obj", at: 0, omitNone: false, flat: false, bounds: {} }], invariants: [] }, { name: "rect", cidx: 1, size: 2, usize: 0, ssize: 0, positional: false, fields: [{ key: "w", desc: L.natDesc, slot: "obj", at: 0, omitNone: false, flat: false, bounds: {} }, { key: "h", desc: L.natDesc, slot: "obj", at: 1, omitNone: false, flat: false, bounds: {} }], invariants: [] }] })
const $tRange: L.TypeDesc<Range> = L.typeDesc({ kind: "struct", name: "Range", trivial: null, variant: { name: "mk", cidx: 0, size: 2, usize: 0, ssize: 0, positional: false, fields: [{ key: "lo", desc: L.natDesc, slot: "obj", at: 0, omitNone: false, flat: false, bounds: {} }, { key: "hi", desc: L.natDesc, slot: "obj", at: 1, omitNone: false, flat: false, bounds: {} }], invariants: [{ field: "ok", prop: "lo ≤ hi", args: [0, 1], decide: $v0 }] } })

export const Shape: L.LeanSchema<ShapeInput, Shape> = L.schema<ShapeInput, Shape>($tShape)
export const Range: L.LeanSchema<RangeInput, Range> = L.schema<RangeInput, Range>($tRange)

const $d0: L.TypeDesc<Shape> = $tShape
const $d1: L.TypeDesc<bigint> = L.natDesc
const $d2: L.TypeDesc<Range> = $tRange
const $d3: L.TypeDesc<bigint> = L.uintDesc(64)

function l_LeanTsCsimp_LeanTsEmbed_spec_spec_sumTo(a0: Obj): Obj {
  return L.toLean($d1, $s0.fastSumTo(L.toArgument($d1, a0)), "fastSumTo")
}

function l_LeanTsCsimp_LeanTsEmbed_spec_spec_clamp(a0: Obj, a1: Obj): Obj {
  return L.toLean($d1, $s0.clampTs(L.toArgument($d2, a0), L.toArgument($d1, a1)), "clampTs")
}

/** Lean \`LeanTsEmbed.spec.spec.area : LeanTsEmbed.spec.spec.Shape → Nat\`. */
export function area(arg0: Shape): bigint {
  return L.toTs($d1, l_LeanTsEmbed_spec_spec_area(L.toLean($d0, arg0, "arg0")))
}
L.leanName(area, "LeanTsEmbed.spec.spec.area")

/** Lean \`LeanTsEmbed.spec.spec.sumTo : Nat → Nat\`. */
export function sumTo(arg0: bigint | number): bigint {
  return L.toTs($d1, l_LeanTsCsimp_LeanTsEmbed_spec_spec_sumTo(L.toLean($d1, arg0, "arg0")))
}
L.leanName(sumTo, "LeanTsEmbed.spec.spec.sumTo")
L.leanSpec(sumTo, (arg0: bigint | number): bigint => L.toTs($d1, l_LeanTsEmbed_spec_spec_sumTo__leanfran_spec(L.toLean($d1, arg0, "arg0"))))

/** Lean \`LeanTsEmbed.spec.spec.clamp : LeanTsEmbed.spec.spec.Range → Nat → Nat\`. */
export function clamp(r: Range, x: bigint | number): bigint {
  return L.toTs($d1, l_LeanTsCsimp_LeanTsEmbed_spec_spec_clamp(L.toLean($d2, r, "r"), L.toLean($d1, x, "x")))
}
L.leanName(clamp, "LeanTsEmbed.spec.spec.clamp")
L.leanSpec(clamp, (r: Range, x: bigint | number): bigint => L.toTs($d1, l_LeanTsEmbed_spec_spec_clamp__leanfran_spec(L.toLean($d2, r, "r"), L.toLean($d1, x, "x"))))

/** Lean \`LeanTsEmbed.spec.spec.sumToU64 : UInt64 → UInt64\`. */
export function sumToU64(n: bigint): bigint {
  return L.toTs($d3, l_LeanTsEmbed_spec_spec_sumToU64(L.lean_unbox_uint64(L.toLean($d3, n, "n"))))
}
L.leanName(sumToU64, "LeanTsEmbed.spec.spec.sumToU64")

`,el=`// Lean で書いて証明した仕様。\`leanfran --lang typescript sync\` で src/_lean/spec.ts が生成される
import { lean, type LeanBlock } from "leanfran"

export const block: LeanBlock = lean(
  "spec",
  String.raw\`
/-- 閉区間。証明フィールド ok は TypeScript 側では Standard Schema の検査になる -/
structure Range where
  lo : Nat
  hi : Nat
  ok : lo ≤ hi

def clamp (r : Range) (x : Nat) : Nat :=
  if x < r.lo then r.lo else if r.hi < x then r.hi else x

theorem clamp_mem (r : Range) (x : Nat) : r.lo ≤ clamp r x ∧ clamp r x ≤ r.hi := by
  have := r.ok
  unfold clamp
  split <;> (try split) <;> omega

/-- 引数つきコンストラクタを持つ帰納型は、タグつきユニオンになる -/
inductive Shape where
  | square (side : Nat)
  | rect (w h : Nat)

def area : Shape → Nat
  | .square s => s * s
  | .rect w h => w * h

/-- 1 + 2 + ... + n。素直な再帰で書いた仕様 -/
def sumTo : Nat → Nat
  | 0 => 0
  | n + 1 => sumTo n + (n + 1)

theorem two_mul_sumTo (n : Nat) : 2 * sumTo n = n * (n + 1) := by
  induction n with
  | zero => rfl
  | succ n ih =>
    simp only [sumTo, Nat.mul_add, ih, Nat.add_mul, Nat.mul_one, Nat.one_mul]
    omega

/-- uint64 版の仕様。Nat で計算してから 2^64 で割った余りを取る (go/ と同じ)。
大きな n でも評価できるよう、再帰ではなく閉じた式で書く -/
def sumToU64 (n : UInt64) : UInt64 := (n.toNat * (n.toNat + 1) / 2).toUInt64

theorem sumToU64_eq (n : UInt64) : sumToU64 n = (sumTo n.toNat).toUInt64 := by
  have := two_mul_sumTo n.toNat
  unfold sumToU64
  congr 1
  omega
\`,
)
`,tl=`// TypeScript で書いた実装を Lean の仕様に結びつける (逆方向)。
// \`leanfran --lang typescript check\` がこれらの関数を Lean に翻訳し、lean/Proofs/ の証明を検査する。
// checkModel は同じ仕様に対するランダムテストを実行する。
import type { Nat } from "leanfran/schema"
import { model } from "leanfran/verify"
import * as spec from "./_lean/spec.ts"

/** sumTo の O(1) 版。証明済みになると、生成コード中の sumTo の呼び出しがこの関数に置き換わる */
export function fastSumTo(n: Nat): bigint {
  return (n * (n + 1n)) / 2n
}
model(fastSumTo, { refines: spec.sumTo })

/** ブロックの構造体 Range を引数に取る実装 */
export function clampTs(r: spec.Range, x: Nat): bigint {
  if (x < r.lo) return r.lo
  if (x > r.hi) return r.hi
  return x
}
model(clampTs, { refines: spec.clamp })

/** ループの範囲を 1 つ間違えた版。証明は書けず、checkModel が反例を見つける */
export function buggySumTo(n: Nat): bigint {
  let total = 0n
  for (let i = 0n; i < n; i++) total += i
  return total
}
model(buggySumTo, { refines: spec.sumTo })
`,nl=`https://github.com/pokutuna/scratch/blob/main/20261217-leanfran`;function X(e,t={},...n){let r=document.createElement(e);for(let[e,n]of Object.entries(t))r.setAttribute(e,n);return r.append(...n),r}function Z(e,t){let n=e.split(`
`),r=n.findIndex(e=>t.test(e));if(r<0)return`(${t} が見つからない)`;let i=n[r],a=[i];if(i.trimEnd().endsWith(`{`))for(let e=r+1;e<n.length&&(a.push(n[e]),n[e]!==`}`);e++);else if(i.trimEnd().endsWith(`:`))for(let e=r+1;e<n.length&&(n[e]===``||/^\s/.test(n[e]));e++)a.push(n[e]);return a.join(`
`).trimEnd()}var rl=e=>e.replaceAll(/B6578616d706c652e636f6d2f[0-9a-f]+/g,`B6578…`);function il(e){let t=JSON.parse(e);return Object.values(t.languages).flatMap(e=>e.functions)}var al=[...il(`{
  "format": "leanfran-lock",
  "version": 2,
  "languages": {
    "typescript": {
      "inputs": {
        "compiler": "11/4.35.0",
        "library": "e2f1aa1537d866e13cba46e80c81b049a35e9293c96ee0e0310c097a1ae6e94f",
        "host": "",
        "proofs": "6ed96bd0bd62433faa097bab37d84dad8da7c9912373648d676ad3b2fad55dd2"
      },
      "blocks": [
        {
          "name": "src/spec.ts:spec",
          "source": "src/spec.ts",
          "hash": "d81fb27c71b81c82af9e9ab35153cbb608e5493048c5de0c1da88a07af8fb4ab"
        }
      ],
      "theorems": [],
      "functions": [
        {
          "id": "src/verified.ts:buggySumTo",
          "source": "src/verified.ts",
          "hash": "f0d7c2d058425607507ce55feaf9f58c625a408de4da9f8f18309914f97be1fe",
          "model": "LeanTsModel.verified.buggySumTo",
          "dependencies": [],
          "obligations": [
            {
              "label": "refines",
              "status": "missing"
            }
          ],
          "csimp": [
            {
              "label": "refines",
              "spec": "LeanTsEmbed.spec.spec.sumTo",
              "module": "LeanTsEmbed.spec.spec",
              "extern": "ts:src/verified.ts#buggySumTo(_)"
            }
          ],
          "data": {}
        },
        {
          "id": "src/verified.ts:clampTs",
          "source": "src/verified.ts",
          "hash": "f049b5118d1da8c8559154e5e008c2d1cbe23f5d11289198c6587d85e42d8c95",
          "model": "LeanTsModel.verified.clampTs",
          "dependencies": [],
          "obligations": [
            {
              "label": "refines",
              "status": "proved",
              "axioms": ["propext"],
              "file": "lean/Proofs/Verified.lean",
              "line": 17
            }
          ],
          "csimp": [
            {
              "label": "refines",
              "spec": "LeanTsEmbed.spec.spec.clamp",
              "module": "LeanTsEmbed.spec.spec",
              "extern": "ts:src/verified.ts#clampTs(_,_)"
            }
          ],
          "data": {}
        },
        {
          "id": "src/verified.ts:fastSumTo",
          "source": "src/verified.ts",
          "hash": "9ebde5014e5108af219c78a132106b79cc7cdaba361d843888deb51ae267bb0c",
          "model": "LeanTsModel.verified.fastSumTo",
          "dependencies": [],
          "obligations": [
            {
              "label": "refines",
              "status": "proved",
              "axioms": ["Classical.choice", "Quot.sound", "propext"],
              "file": "lean/Proofs/Verified.lean",
              "line": 6
            }
          ],
          "csimp": [
            {
              "label": "refines",
              "spec": "LeanTsEmbed.spec.spec.sumTo",
              "module": "LeanTsEmbed.spec.spec",
              "extern": "ts:src/verified.ts#fastSumTo(_)"
            }
          ],
          "data": {}
        }
      ]
    }
  }
}
`),...il(`{
  "format": "leanfran-lock",
  "version": 2,
  "languages": {
    "go": {
      "inputs": {
        "compiler": "15/4.35.0",
        "library": "2e50203e272af87130394c258690df13f3fb60bb5ec51f571828981df32ff88c",
        "host": "421692cf9d9a22f2dee8c384eeb1adbf6f59a93637093d4876772921bcecaa7a",
        "proofs": "cac77fef238f96333f5c1b50de16024fc13e128db0ed2a0071946194e1c990ad"
      },
      "blocks": [
        {
          "name": "example.com/leanfran-demo/demo",
          "source": "demo/spec.go",
          "hash": "600b3752a1c56660779087f36a72c500aefec732f6c8a011fbd0f08bef6a3f3a"
        }
      ],
      "theorems": [],
      "functions": [
        {
          "id": "example.com/leanfran-demo/demo.SumToU64Fast",
          "source": "demo/verified.go",
          "hash": "0c82a26734cabf46ff8c205a9494b850775c00efc8e951f8829daef8a5388398",
          "model": "LeanGoModel.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f.SumToU64Fast",
          "dependencies": [],
          "obligations": [
            {
              "label": "refines",
              "status": "proved",
              "axioms": ["Classical.choice", "Quot.sound", "propext"],
              "file": "lean/Proofs/Verified.lean",
              "line": 20
            }
          ],
          "csimp": [
            {
              "label": "refines",
              "spec": "LeanGoEmbed.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f.sumToU64",
              "module": "LeanGoEmbed.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f",
              "extern": "go:example.com/leanfran-demo/demo#SumToU64Fast(uint64)uint64"
            }
          ],
          "data": {}
        },
        {
          "id": "example.com/leanfran-demo/demo.SumToU64Naive",
          "source": "demo/verified.go",
          "hash": "e8b8120c34268edfa114545dc47032b99cc684f07a82aaa0cfb4b0d822f375c2",
          "model": "LeanGoModel.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f.SumToU64Naive",
          "dependencies": [],
          "obligations": [
            {
              "label": "refines",
              "status": "missing"
            }
          ],
          "csimp": [
            {
              "label": "refines",
              "spec": "LeanGoEmbed.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f.sumToU64",
              "module": "LeanGoEmbed.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f",
              "extern": "go:example.com/leanfran-demo/demo#SumToU64Naive(uint64)uint64"
            }
          ],
          "data": {}
        }
      ]
    }
  }
}
`)];function ol(e){return al.find(t=>t.id===e)?.obligations.find(e=>e.label===`refines`)}function sl(e){let t=e>>>0,n=()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296};return{float:n,int:e=>Math.floor(n()*e),u64:()=>BigInt(Math.floor(n()*2**32))<<32n|BigInt(Math.floor(n()*2**32))}}var cl=(1n<<64n)-1n,ll=[0n,1n,2n];for(let e of[8n,16n,31n,32n,33n,53n,63n,64n])for(let t of[-1n,0n,1n]){let n=(1n<<e)+t;n>=0n&&n<=cl&&ll.push(n)}var Q=e=>BigInt.asUintN(64,e),ul=function(e){let t=Reflect.get(e,r);return function(e){return typeof e==`function`}(t)?t:e}(ac),dl=[{key:`fast`,title:`fastSumTo`,lang:`TypeScript`,lockId:`src/verified.ts:fastSumTo`,specName:`sumTo`,impl:as,spec:ul,natOnly:!0,source:Z(tl,/^export function fastSumTo/),sourcePath:`typescript/src/verified.ts`,proofPath:`typescript/lean/Proofs/Verified.lean`,note:`n(n+1)/2 で求める。`},{key:`buggy`,title:`buggySumTo`,lang:`TypeScript`,lockId:`src/verified.ts:buggySumTo`,specName:`sumTo`,impl:function(e){let t=0n;for(let n=0n;n<e;n++)t+=n;return t},spec:ul,natOnly:!0,source:Z(tl,/^export function buggySumTo/),sourcePath:`typescript/src/verified.ts`,proofPath:``,note:`ループの終わりを 1 つ間違えている。`},{key:`u64fast`,title:`SumToU64Fast`,lang:`Go`,lockId:`example.com/leanfran-demo/demo.SumToU64Fast`,specName:`sumToU64`,impl:function(e){return e%2n==0n?Q(e/2n*Q(e+1n)):Q(e*Q(e/2n+1n))},spec:sc,natOnly:!1,source:Z(dc,/^func SumToU64Fast/),sourcePath:`go/demo/verified.go`,proofPath:`go/lean/Proofs/Verified.lean`,note:`先に 2 で割ってから掛けるので途中であふれない。ブラウザでは BigInt.asUintN(64, …) で写した JS 版を動かす。証明は Go の関数を翻訳したものに対して行った。`},{key:`u64naive`,title:`SumToU64Naive`,lang:`Go`,lockId:`example.com/leanfran-demo/demo.SumToU64Naive`,specName:`sumToU64`,impl:function(e){return Q(e*Q(e+1n))/2n},spec:sc,natOnly:!1,source:Z(dc,/^func SumToU64Naive/),sourcePath:`go/demo/verified.go`,proofPath:``,note:`n(n+1) が 2^64 を超えるとあふれる。n ≤ 1000 では起きない。ブラウザでは JS に写した版を動かす。`}];function eu(e,t,n){if(n||t===`small`)return BigInt(e.int(1001));let r=e.float();return r<.35?ll[e.int(ll.length)]:r<.7?e.u64():BigInt(e.int(1001))}function tu(e,t){let n=e,r=0,i=!0;for(;i&&r<2e3;){i=!1;let e=new Set([0n,n/2n]);for(let t=2n;n>>t>0n;t++)e.add(n-(n>>t));e.add(n-1n);for(let a of[...e].filter(e=>e>=0n&&e<n).sort((e,t)=>e<t?-1:1))if(r++,t(a)){n=a,i=!0;break}}return{n,calls:r}}var nu=new Map;function $(e){return e.toString()}async function ru(e){let t=nu.get(e.key),n=document.getElementById(`mode`).value,r=Math.max(1,Math.min(2e3,Number(document.getElementById(`runs`).value)||200)),i=Number(document.getElementById(`seed`).value)||0,a=sl(i*7919+e.key.length);t.button.disabled=!0,t.strip.replaceChildren(),t.result.className=`result`,t.result.textContent=`テスト中…`;let o=t=>e.impl(t)!==e.spec(t),s,c=0;for(let i=0;i<r&&s===void 0;i++){let r=eu(a,n,e.natOnly);c++;let l=o(r);t.strip.append(X(`span`,{class:l?`dot bad`:`dot`,title:`n=${$(r)}`})),l&&(s=r),i%8==7&&await new Promise(requestAnimationFrame)}let l=ol(e.lockId)?.status===`proved`;if(s===void 0)t.result.className=`result ok`,t.result.replaceChildren(X(`strong`,{},`${c} 件の入力で反例なし。`),l?` テストが調べたのはこの入力だけで、全ての n で一致することは証明が保証している。`:` ただし証明はない。調べていない入力で食い違う可能性は残る。`);else{let n=tu(s,o);t.result.className=`result bad`,t.result.replaceChildren(X(`strong`,{},`${c} 件目で反例を見つけた。`),X(`pre`,{class:`out`},`${e.title} [refines]: mismatch (seed ${i}, run ${c-1})
  最初に見つけた入力: n=${$(s)}
  縮めた入力:         n=${$(n.n)}  (${n.calls} 回の呼び出しで縮めた)
  expected (Lean の ${e.specName}): ${$(e.spec(n.n))}
  got (${e.title}):${` `.repeat(Math.max(1,14-e.title.length))}${$(e.impl(n.n))}`))}t.button.disabled=!1}async function iu(){for(let e of dl)await ru(e)}function au(e){return/^\s*-?\d+\s*$/.test(e)?BigInt(e.trim()):e}function ou(){let e=e=>document.getElementById(e).value,t=au(e(`lo`)),n=au(e(`hi`)),r=au(e(`x`)),i=e=>typeof e==`bigint`?`${e}n`:JSON.stringify(e),a=[],o=tc[`~standard`].validate({lo:t,hi:n});a.push(`Range["~standard"].validate({ lo: ${i(t)}, hi: ${i(n)} })`),a.push(o.issues?`  => issues: ${o.issues.map(e=>e.message).join(`, `)}`:`  => ok`),a.push(``),a.push(`clamp({ lo: ${i(t)}, hi: ${i(n)} }, ${i(r)})`);try{let e=oc({lo:t,hi:n},r);a.push(`  => ${e}n`),typeof t==`bigint`&&typeof n==`bigint`&&a.push(`  定理 clamp_mem により、結果は必ず ${t} 以上 ${n} 以下になる`)}catch(e){a.push(`  => throw ${e.name}: ${e.message}`)}let s=document.getElementById(`try-out`);s.textContent=a.join(`
`),s.classList.toggle(`bad`,a.some(e=>e.includes(`issues:`)||e.includes(`throw`)))}(function(){let e=document.getElementById(`targets`);for(let t of dl){let n=ol(t.lockId),r=n?.status===`proved`,i=r?X(`a`,{class:`badge proved`,href:`${nl}/${t.proofPath}`,title:`lean/Proofs の定理を Lean が検査した (leanfran.lock の記録)`},`✓ Lean で証明済み (refines: ${n.status})`):X(`span`,{class:`badge missing`},`証明なし (refines: ${n?.status??`?`})`),a=X(`div`,{class:`strip`,"aria-label":`試した入力。緑は一致、赤は不一致`}),o=X(`div`,{class:`result`},`まだテストしていない`),s=X(`button`,{type:`button`},`テストする`);s.addEventListener(`click`,()=>ru(t));let c=X(`article`,{class:`target ${r?`is-proved`:``}`},X(`div`,{class:`target-head`},X(`h3`,{},t.title,X(`span`,{class:`lang`},t.lang)),i),X(`p`,{class:`meta`},`仕様: Lean の ${t.specName}。${t.note}`),X(`pre`,{class:`src`},t.source),X(`p`,{class:`meta`},X(`a`,{href:`${nl}/${t.sourcePath}`},t.sourcePath)),X(`div`,{class:`test-row`},s,t.natOnly?X(`span`,{class:`meta`},`仕様が再帰なので n ≤ 1000 で試す`):``),a,o);e.append(c),nu.set(t.key,{strip:a,result:o,button:s})}})(),function(){let e=function(e,t,n){let r=e.split(`
`),i=r.findIndex(e=>t.test(e)),a=r.findIndex((e,t)=>t>i&&n.test(e));return r.slice(i,a<0?void 0:a).join(`
`).trimEnd()}(el,/^structure Range/,/^\/-- 引数つき/),t=[Z(J,/^def l_LeanPythonEmbed_demo_spec_spec_clamp\(/),Z(J,/^def l_LeanPythonGen_Range_mk_ok__decide/),Z(J,/^class Range\(/),Z(J,/^Range\.__lean__ = /),Z(J,/^def _pub_clamp\(/)],n=[Z(Y,/^function l_LeanTsEmbed_spec_spec_clamp__leanfran_spec\(/),Z(Y,/^function l_LeanTsGen_Range_mk_ok_decide/),Z(Y,/^export type Range = /),Z(Y,/^const \$tRange: /),Z(Y,/^export const Range: /),Z(Y,/^function l_LeanTsCsimp_LeanTsEmbed_spec_spec_clamp\(/),Z(Y,/^export function clamp\(/)],r=[Z(lc,/^func l_LeanGoEmbed_\w+_clamp\(/),Z(lc,/^func l_LeanGoGen_Range_mk_ok__decide/),Z(uc,/^type Range struct/),Z(uc,/^func NewRange\(/),Z(uc,/^func \(v Range\) Validate\(/),Z(cc,/^func Clamp\(/)].map(rl),i=(e,t,n,r)=>X(`figure`,{class:`code-col`},X(`figcaption`,{},X(`strong`,{},e),` `,X(`a`,{href:`${nl}/${t}`},t)),r?X(`p`,{class:`meta`},r):``,X(`pre`,{class:`src`},n));document.getElementById(`code`).append(i(`Lean`,`typescript/src/spec.ts`,e,`3 言語で同じ内容のブロックを書いた。`),i(`Python`,`python/src/demo/_lean/demo__spec__spec.py`,t.join(`

`),`Lean の IR を書き写した関数、pydantic モデル、公開関数。`),i(`TypeScript`,`typescript/src/_lean/spec__spec.ts`,n.join(`

`),`clamp は証明済みの clampTs に置き換わり、公開関数は l_LeanTsCsimp_… 経由で clampTs を呼ぶ。Lean の定義は …__leanfran_spec として残る。`),i(`Go`,`go/demo/`,r.join(`

`),`B6578… は import path を 16 進にした名前空間 (表示では省略した)。Nat は *big.Int になる。`))}();for(let e of[`lo`,`hi`,`x`])document.getElementById(e).addEventListener(`input`,ou);ou(),document.getElementById(`run-all`).addEventListener(`click`,iu),document.getElementById(`reseed`).addEventListener(`click`,()=>{let e=document.getElementById(`seed`);e.value=String(Math.floor(Math.random()*1e5)),iu()}),document.getElementById(`mode`).addEventListener(`change`,iu),iu();