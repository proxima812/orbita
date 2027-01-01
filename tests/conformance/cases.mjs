// One case per line. Each runs in Node to produce the expected value; see generate.mjs.
export const cases = String.raw`
1 + 2 * 3 - 4 / 2
2 ** 3 ** 2
(-2) ** 2
7 % -3
-7 % 3
5.5 % 2
0.1 * 3
1 / 3
1e21 + 1
123456789012345680000
0.000001234
1.005 * 1000
0xff + 0b11 + 0o17
1_000_000
1 / 0
-1 / 0
0 / 0
~~7.9
~~-7.9
5 & 6 | 1 ^ 3
1 << 31
-16 >> 2
-1 >>> 0
-1 >>> 28
"5" * "2"
"5" + 2 - 1
+"  12  "
+""
+"abc"
+"0x1f"
+true + +null
+[]
+[5]
1 < 2 < 3
3 > 2 > 1
"a" < "b"
"10" < "9"
"10" < 9
null >= 0
undefined == 0
null == 0
"" == 0
"1" == 1
[1] == 1
NaN != NaN
typeof null
typeof undefined
typeof []
typeof (() => 1)
typeof NaN
void 0 === undefined
!!"" || !!"0"
null ?? 0 ?? 1
0 || null || "x"
1 && 2 && 3
(1, 2, 3)
true ? 1 : false ? 2 : 3
((a, b = a + 1, ...c) => [a, b, c])(1)
((a, b = a + 1, ...c) => [a, b, c])(1, 2, 3, 4)
(({ a = 1, b: { c } = { c: 2 } } = {}) => [a, c])()
(([a, , b = 3, ...r]) => [a, b, r])([1, 2, undefined, 4, 5])
(() => ({}))()
(() => { let x = 1; { let x = 2; } return x })()
(() => { var r = []; for (var i = 0; i < 3; i++) { r.push(() => i) } return r.map((f) => f()) })()
(() => { let r = []; for (let i = 0; i < 3; i++) { r.push(() => i) } return r.map((f) => f()) })()
(() => { let n = 0; do { n++ } while (n < 5); return n })()
(() => { let s = 0; for (const [k, v] of Object.entries({ a: 1, b: 2 })) s += v; return s })()
(() => { outer: for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) { if (j === 1) continue outer; if (i === 2) break outer; } } return "ok" })()
(() => { try { null.x } catch (e) { return e instanceof TypeError } })()
(() => { try { return 1 } finally { } })()
(() => { try { throw { code: 5 } } catch ({ code }) { return code } })()
(() => { switch (3) { case 1: return "a"; default: return "d"; case 3: return "c" } })()
(() => { switch (9) { case 1: return "a"; default: { } case 3: return "fell" } })()
(() => { let a = 1, b = 2; [a, b] = [b, a]; return [a, b] })()
(() => { const o = {}; o.a ??= 1; o.a ||= 2; o.a &&= 3; return o })()
(() => { let o = { n: 1 }; o.n++; ++o.n; o["n"] += 5; return o.n })()
(() => { const o = { a: 1, b: 2 }; delete o.a; return o })()
(() => { let i = 0; const a = [i++, i++, ++i]; return a })()
(() => { const f = (n) => n <= 1 ? 1 : n * f(n - 1); return f(10) })()
[..."héllo"].length
"abc"[1]
"abc".at(-1)
"abc"[9] === undefined
"Hello".charAt(9)
"Hello".charCodeAt(1)
"abcdef".slice(-3, -1)
"abcdef".substring(4, 1)
"abcdef".substr(-3, 2)
"a,b,,c".split(",")
"a,b,c".split(",", 2)
"abc".split("")
"".split(",")
"".split("")
"aXbX".split("X")
"a1b22c".split(/\d+/)
"a1b2".split(/(\d)/)
"  x ".trimStart() + "|"
"  x ".trimEnd() + "|"
"abc".padEnd(6, "12")
"abc".padStart(2)
"abcabc".indexOf("c", 3)
"abcabc".lastIndexOf("b")
"abc".includes("")
"abc".startsWith("b", 1)
"abc".endsWith("b", 2)
"a-b-c".replace("-", "$&$&")
"a-b-c".replaceAll("-", "+")
"aaa".replace(/a/g, (m, i) => i)
"John Smith".replace(/(\w+)\s(\w+)/, "$2, $1")
"2024-05-06".replace(/(?<y>\d+)-(?<m>\d+)/, "$<m>/$<y>")
"x".concat(1, null)
"abc".localeCompare("abd")
"ß".toUpperCase()
"İstanbul".toLowerCase().length > 0
"a\tb\\n".length
"\u0041\x42\u{43}"
"test123abc".match(/\d+/)[0]
"a1b2".match(/[a-z]\d/g)
"nothing".match(/\d/)
[..."a1b2".matchAll(/([a-z])(\d)/g)].map((m) => m[1] + m[2])
"a1b2".search(/\d/)
/^[\w.]+@[\w.]+$/.test("a.b@c.de")
/a.c/s.test("a\nc")
/(\d+)-\1/.test("12-12")
/a/gi.source
String(/a\/b/g)
/x/g.flags
"abc".match(/b/).index
/(?<n>\d)/.exec("a5").groups.n
[1, 2, 3].join()
[1, null, undefined, 2].join("-")
[[1, 2], [3]].join(";")
[3, 1, 2].sort()
[10, 9, 1].sort()
[10, 9, 1].sort((a, b) => a - b)
["b", undefined, "a"].sort()
[{ n: 2, k: "a" }, { n: 1, k: "b" }, { n: 2, k: "c" }].sort((a, b) => a.n - b.n).map((x) => x.k)
[1, 2, 3].reverse()
[1, 2, 3, 4].slice(-2)
[1, 2, 3, 4].slice(1, -1)
(() => { const a = [1, 2, 3, 4]; const r = a.splice(-2, 1, "x", "y"); return [a, r] })()
(() => { const a = [1, 2]; a.length = 1; a[3] = 4; return [a.length, a[2] === undefined] })()
(() => { const a = [1]; a.unshift(0, 5); a.shift(); return [a, a.push(9), a.pop()] })()
[1, 2, 3].indexOf(4)
[NaN].includes(NaN)
[NaN].indexOf(NaN)
[1, 2, 3].findLast((x) => x < 3)
[1, 2, 3].findLastIndex((x) => x < 3)
[1, 2, 3].findIndex((x) => x > 5)
[1, [2, [3, [4]]]].flat(Infinity)
[1, 2].flatMap((x) => [x, x * 2])
[1, 2, 3].reduce((a, b) => a + b)
[1, 2, 3].reduceRight((a, b) => a + "-" + b)
[0, 1, 2].fill(7, 1)
Array.from("abc", (c) => c + c)
Array.from(new Map([[1, 2]]))
Array.from({ length: 2, 0: "a", 1: "b" })
Array.of(7, 8)
Array(3).length
[...Array(3).keys()]
new Array(2).fill(0)
[...[1, 2].entries()]
[3, 1].toSorted()
[1, 2, 3].toSpliced(1, 1)
[1, 2, 3].with(1, 9)
[1, 2, 3].at(-1)
Array.isArray([])
[1, 2, 3, 4].some((x) => x > 3) && [1, 2].every(Boolean)
["1", "2", "3"].map(Number)
["a", "b"].map((x, i, all) => x + i + all.length)
Object.keys({ b: 1, a: 2, 1: 3, 0: 4 })
Object.values({ a: 1, b: [2] })
Object.entries("ab")
Object.fromEntries([["a", 1], ["b", 2]])
Object.fromEntries(new Map([["a", 1]]))
Object.assign({ a: 1 }, null, { b: 2 }, { a: 3 })
({ a: 1, ...null, ...{ b: 2 }, ..."hi" })
({ "a-b": 1, 2: 3, ["x" + 1]: 4 })
({ f() { return this.x }, x: 5 }).f()
"a" in { a: undefined }
"length" in []
({ a: 1 }).hasOwnProperty("a")
Object.hasOwn({ a: 1 }, "b")
({}).toString()
({ a: { b: null } }).a?.b?.c
({ a: 1 })?.["a"]
undefined?.x.y.z
(null)?.[0]
({ f: null }).f?.()
Object.keys([5, 6])
Object.entries({ a: 1 }).length
Object.is(-0, 0)
Object.is(NaN, NaN)
new Map([["a", 1], ["b", 2]]).size
[...new Map([["a", 1]]).entries()]
[...new Map([["a", 1], ["b", 2]]).values()]
(() => { const m = new Map(); m.set("x", 1).set("y", 2); m.delete("x"); let s = ""; m.forEach((v, k) => { s += k + v }); return s })()
(() => { let s = 0; for (const [k, v] of new Map([["a", 1], ["b", 2]])) s += v; return s })()
[...new Set([3, 1, 3, 2])]
new Set([1, 2]).has(2)
new Set("hello").size
Math.max(1, 5, 3)
Math.max()
Math.min(...[4, 2, 8])
Math.round(2.5)
Math.round(-2.5)
Math.round(-0.4)
Math.trunc(-4.7)
Math.sign(-3)
Math.hypot(3, 4)
Math.floor(-1.5)
Math.ceil(1.2)
Math.cbrt(27)
Math.log2(8)
Math.abs(-5)
(1234.5678).toFixed(2)
(0.5).toFixed(0)
(1.45).toFixed(1)
(1e21).toFixed(2)
(255).toString(2)
(1234567.891).toLocaleString("en-US")
(1234567.891).toLocaleString("en-US", { maximumFractionDigits: 0 })
(5).toString().padStart(3, "0")
(1234.5678).toPrecision(6)
(12).toExponential(1)
Number("12px")
Number("")
Number(null)
Number([])
Number(true)
Number("1e3")
Number.isInteger(5.0)
Number.isSafeInteger(2 ** 53)
Number.EPSILON > 0
Number.MAX_SAFE_INTEGER
parseInt("42px")
parseInt("0x1A")
parseInt("101", 2)
parseInt("")
parseFloat("3.14abc")
parseFloat(".5")
parseFloat("-1.5e3x")
["1", "2", "3"].map(parseInt)
isNaN("abc")
isFinite("5")
String(null) + String([1, [2, 3]]) + String({})
String(-0)
Boolean([]) && !Boolean("")
JSON.stringify({ a: [1, "x", null, undefined, () => 1], b: undefined, c: NaN })
JSON.stringify("q\"\u2028\n")
JSON.stringify([new Date(0)])
JSON.stringify({ a: 1, b: 2, c: 3 }, ["a", "c"])
JSON.stringify({ a: 1, b: "x" }, (k, v) => typeof v === "number" ? v * 2 : v)
JSON.stringify([], null, 2)
JSON.stringify({ a: { } }, null, "\t")
JSON.stringify({ toJSON() { return 5 } })
JSON.parse("[1,2,{\"a\":null}]")
JSON.parse(" \"\\u0041\" ")
(() => { try { JSON.parse("{bad}") } catch (e) { return "threw" } })()
(() => { try { JSON.parse("{'a':1}") } catch (e) { return "threw" } })()
encodeURIComponent("a b&c/д")
encodeURI("https://x.y/a b?q=д#h")
decodeURIComponent("%D0%B4%20x")
new Date(0).toISOString()
new Date("2024-02-30T00:00:00Z").getTime()
new Date("2024-05-01").getTime()
new Date("2024-05-01T10:00:00+02:00").toISOString()
new Date(Date.UTC(2024, 11, 31)).toISOString()
Date.UTC(2024, 0)
new Date("2024-05-01").toJSON()
new Date("nope").getTime()
String(new Date("nope"))
new Date("2024-05-05T00:00:00Z").getUTCDay()
new Date("2024-01-31") > new Date("2024-01-30")
(() => { const d = new Date("2024-01-31T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString() })()
new Date("2024-03-05").toLocaleDateString("en-US", { timeZone: "UTC" })
new Date("2024-03-05").toLocaleDateString("en-US", { timeZone: "UTC", dateStyle: "long" })
new Date("2024-03-05").toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "short", day: "numeric" })
new Date("2024-03-05").toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" })
new Date("2024-03-05").toLocaleDateString("en-US", { timeZone: "UTC", month: "2-digit", day: "2-digit", year: "numeric" })
new Date("2024-03-05").toLocaleDateString("ru-RU", { timeZone: "UTC", day: "numeric", month: "long" })
new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long" }).format(new Date("2024-03-05"))
new Intl.NumberFormat("en-US").format(12345.6)
new URL("https://a.b:8080/c/d?x=1&y=2#h").pathname
new URL("../e", "https://a.b/c/d/f").href
new URL("https://a.b/?x=1&y=2").searchParams.get("y")
new URL("/p?q=1", "https://a.b").search
new Error("boom").message
String(new Error("boom"))
((s, ...v) => s.raw.join("|") + v.join(","))${"`"}a${"$"}{1}b${"$"}{2}c${"`"}
${"`"}a${"$"}{[1, 2]}${"$"}{null}${"`"}
${"`"}line1
line2${"`"}.length
structuredClone({ a: [1] }).a
[1, 2, 3].map((x) => { return { x } })
[..."ab"].map((c) => ({ [c]: c.charCodeAt() }))
[["a", 1], ["b", 2]].map(([k, v]) => ${"`"}${"$"}{k}=${"$"}{v}${"`"}).join("&")
Object.entries(["x", "y"].reduce((m, c) => ({ ...m, [c]: (m[c] || 0) + 1 }), {}))
[1, 2, 3, 4, 5].filter((n, i, a) => a.indexOf(n) === i && n % 2).length
((n) => n > 5 ? "big" : "small")(6)
[5, 1, 10].toSorted((a, b) => a - b).at(0)
"The Quick Fox".toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
"one two three".split(" ").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")
Math.ceil("word ".repeat(450).trim().split(/\s+/).length / 200)
(-1 >>> 24) + (5 >>> 1)
(() => { let n = -1; n >>>= 28; n <<= 2; return n })()
(() => { let n = 0; a: for (const x of [1, 2, 3]) for (const y of [1, 2, 3]) { if (y === 2) continue a; if (x === 3) break a; n += x * 10 + y } return n })()
(() => { let n = 0; a: while (true) { do { n++; if (n > 5) break a } while (true) } return n })()
(() => { done: { if (true) break done; return 1 } return 2 })()
(() => { if (true) { var x = 5 } return x })()
(() => { for (var i = 0; i < 3; i++) { } return i })()
(() => { var x = 1; var x; return x })()
(() => { for (var k of ["a", "b"]) { var last = k } return [k, last] })()
String.raw${"`"}C:\new\${"$"}{1 + 1}\t${"`"}
((s, ...v) => [s, s.raw, v])${"`"}\n${"$"}{1}${"`"}
((s) => s.raw[0])${"`"}\u0041${"`"}
"a.b.c".lastIndexOf(".", 2)
"canal".lastIndexOf("a", -5)
"abc".lastIndexOf("")
"x-1-2".replace(/(\d)-(\d)/, "$2$1$3$$$'$${"`"}")
"abc".replace("b", (m, at, all) => m + at + all)
"a1b2".replace(/(?<l>[a-z])(\d)/g, (...a) => JSON.stringify(a[a.length - 1]) + a[3])
"aBc".replace(/b/i, "[$&]")
"a,b;c".split(/[,;]/, 2)
"abc".split(/(?:)/u)
"2024-01-02".split(/-/).map(Number)
(() => { const re = /\d/g; const out = []; let m; while ((m = re.exec("a1b2")) !== null) out.push([m[0], m.index, re.lastIndex]); return out })()
(() => { const re = /a/g; return [re.test("aa"), re.test("aa"), re.test("aa"), re.lastIndex] })()
[..."x=1;y=2".matchAll(/(?<k>\w)=(?<v>\d)/g)].map((m) => [m.groups.k, m.groups.v, m.index])
/^\p{L}+$/u.test("Привет")
"Привет мир".replace(/[^a-zа-яё]+/gi, "-")
"été".normalize("NFD").replace(/[\u0300-\u036f]/g, "")
"é".normalize("NFD").length + "e\u0301".normalize().length
"йё".normalize("NFD").normalize("NFC") === "йё"
["b", "a", "C", "B", "é", "e", "f", "Z"].sort((a, b) => a.localeCompare(b))
["ёлка", "ель", "жук", "Енот", "яма", "йод", "игра"].sort((a, b) => a.localeCompare(b, "ru"))
["a10", "a2", "a1"].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
"a".localeCompare("A")
"résumé".localeCompare("resume")
"a".localeCompare("á", "en", { sensitivity: "base" })
["_x", "-x", "1", "a", " b", "$"].sort((a, b) => a.localeCompare(b))
["b", "a"].sort(new Intl.Collator("en").compare)
(2.5).toFixed(0)
(-1.5).toFixed(0)
(1.255).toFixed(2)
(0).toFixed(2)
(0.000001).toFixed(7)
(123.456).toPrecision(4)
(0.00001234).toPrecision(2)
(1e-7).toPrecision(2)
(123456).toPrecision(2)
(5).toPrecision(3)
(255).toString(36)
(-255).toString(16)
(12345).toExponential()
(0).toExponential(2)
1e300 * 1e10
5e-324 > 0
0.1 + 0.7
100 / 3
4.35 * 100
1.1 * 1.1
123456789.123456789
(25).toString(2).padStart(8, "0")
parseInt("0b1")
parseInt("-0x10")
parseInt("12", 1)
parseInt("zz", 36)
parseFloat("-.5e-2abc")
parseFloat("Infinityx")
parseFloat("1.2.3")
Number("-Infinity")
Number(" \n")
Number("1,5")
Number(new Date(5))
Number([1, 2])
[1, 2, 3].includes(4)
new Set([NaN, NaN]).size
new Map([[NaN, 1]]).get(NaN)
[..."abc"].findLast((c) => c < "c")
[5, 1, 4].findLastIndex((x) => x > 9)
[1, 2, 3, 4].toSpliced(1, 2, "a", "b", "c")
(() => { const a = [1, 2]; a.name = "x"; return [a, a.name, a.length, Object.keys(a)] })()
(() => { const m = new Map([[1, 2]]); m.tag = "t"; return [m.size, m.tag, [...m]] })()
(() => { const a = []; a[2] = 1; a.length = 5; return a.length })()
(() => { const a = [1, 2, 3]; for (const i in a) if (i === "1") return typeof i })()
(() => { const r = []; for (const k in { b: 1, 2: 1, a: 1, 1: 1 }) r.push(k); return r })()
(() => { const o = { 10: "a", 9: "b" }; o["01"] = "c"; o[-1] = "d"; o[1.5] = "e"; return Object.keys(o) })()
Object.assign({}, "ab", [7])
Object.assign([1, 2], [3])
Object.entries([7, 8])
Object.values("hi")
Object.values(new Map([[1, 2]]))
Object.hasOwn([1], 0)
Object.hasOwn({ a: undefined }, "a")
1 in [5, 6]
2 in [5, 6]
"b" in { a: 1 }
Object.is(0, -0)
Object.is("a", "a")
Object.groupBy([1, 2, 3], (n) => n % 2 ? "odd" : "even")
JSON.stringify({ u: new URL("https://a.b/c"), r: /x/g, m: new Map([[1, 2]]), s: new Set([1]), e: new Error("x"), d: new Date(NaN) })
JSON.stringify({ a: { b: 1, c: 2 }, b: 3 }, ["a", "b"])
JSON.stringify({ a: 1, b: [1, { c: 2 }] }, null, 2)
JSON.stringify({ a: 1 }, (k, v) => k === "a" ? undefined : v)
JSON.stringify([{ toJSON: (k) => "k" + k }])
JSON.stringify("é😀\u0007")
JSON.stringify(undefined) === undefined
JSON.stringify(() => 1) === undefined
JSON.stringify({ 2: "b", 1: "a" })
JSON.parse("{\"b\":1,\"1\":2}")
JSON.parse("1e3")
(() => { try { JSON.parse("[1,]") } catch (e) { return "threw" } })()
(() => { try { JSON.parse("{\"a\":1} x") } catch (e) { return "threw" } })()
(() => { try { JSON.parse("") } catch (e) { return "threw" } })()
(() => { try { JSON.parse("undefined") } catch (e) { return "threw" } })()
(() => { try { JSON.parse("1+1") } catch (e) { return "threw" } })()
(() => { try { JSON.parse("{\"a\":f()}") } catch (e) { return "threw" } })()
(() => { const a = { n: { m: [1, new Date(3)] } }; const b = structuredClone(a); b.n.m[0] = 9; return [a, b, b.n.m[1] instanceof Date] })()
new URL("https://EXAMPLE.com:443/a/./b/../c?x=1 2#z").href
new URL("https://a.b").href
new URL("https://a.b/п?q=я#ё").href
new URL("https://a.b:8080/x").host + new URL("https://a.b:8080/x").port + new URL("http://a.b/x").protocol
new URL("c", "https://a.b/x/y?q#h").href
new URL("?z=1", "https://a.b/x/y?q#h").href
new URL("#z", "https://a.b/x/y?q#h").href
new URL("//c.d/e", "https://a.b/x").href
new URL("/x?u=https://q.w/e", "https://a.b").pathname
new URL("../../../e", "https://a.b/c/d").href
new URL("./", "https://a.b/c/d").href
(() => { const u = new URL("https://a.b/c"); u.searchParams.set("q", "a b&c"); u.searchParams.append("q", "д"); u.hash = "top"; return u.href })()
(() => { const u = new URL("https://a.b/c?x=1&y=2"); u.pathname = "/d e"; u.search = "?k=v&k=w"; return [u.href, u.searchParams.getAll("k"), u.searchParams.has("x")] })()
(() => { const u = new URL("https://a.b/c?x=1&y=2&x=3"); u.searchParams.delete("x"); return String(u) })()
new URLSearchParams({ text: "Привет, мир!", url: "https://a.b/?c=d" }).toString()
String(new URLSearchParams([["a", 1], ["b", "x y"]]))
[...new URLSearchParams("?a=1&b=2&a=3&c")]
Object.fromEntries(new URLSearchParams("a=1&b=%20+"))
(() => { const p = new URLSearchParams("b=2&a=1&b=1"); p.sort(); p.set("a", 5); return p.toString() })()
new URLSearchParams("a=1").get("z")
Date.UTC(2024, 1, 30)
Date.UTC(2024, 12)
Date.UTC(2024)
new Date(2024, 0, 31, 12).getTime()
String(new Date(0)).slice(0, 34)
new Date(0).toDateString()
new Date(0).toUTCString()
(() => { const d = new Date("2024-01-31T10:20:30.400Z"); d.setMonth(1); d.setHours(25, 61); return d.toISOString() })()
(() => { const d = new Date("2024-02-29T00:00:00Z"); d.setFullYear(2023); d.setMilliseconds(-1); return d.toISOString() })()
(() => { const d = new Date(0); d.setMonth(12, 0); d.setSeconds(5, 6); d.setMinutes(1); return [d.toISOString(), d.setTime(7)] })()
new Date("x").getFullYear()
new Date("x").toLocaleDateString()
new Date("x") + ""
new Date("2024-05-01T10:00:00.5Z").getTime()
new Date("2024-05-01T10:00Z").getTime()
new Date("2024-05-01T10:00:00.123+0530").getTime()
new Date("2024-05-01T10:00-03:00").getTime()
new Date("2024").getTime()
new Date("2024-05").getTime()
new Date("May 1, 2024 10:00 UTC").getTime()
new Date("Wed, 01 May 2024 10:00:00 GMT").getTime()
new Date("Wed, 01 May 2024 10:00:00 +0300").getTime()
new Date("2024-13-01").getTime()
new Date(new Date(5)).getTime()
new Date(2020, 1, 29) - new Date(2020, 1, 28)
Math.hypot(1, 2, 2)
[Math.imul(3, 4), Math.imul(-5, 12), Math.imul(0xffffffff, 5), Math.imul(2654435769, 2654435769)]
(() => { let a = 42; const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }; return [next(), next(), next()] })()
Math.round(0.49999999999999994)
Math.round(1.5) + Math.round(-1.5)
Math.atan(1) * 4
Math.max(..."12a")
Math.min(1, "0")
["one", "few", "many"].map((x, i) => new Intl.PluralRules("ru").select([1, 3, 11][i]))
[0, 1, 2, 5, 21, 1.5].map((n) => new Intl.PluralRules("ru").select(n))
[0, 1, 2].map((n) => new Intl.PluralRules("en").select(n))
[1, 2].map(new Intl.NumberFormat("en-US", { minimumFractionDigits: 1 }).format)
typeof Intl + typeof Map + typeof new Map() + typeof /x/ + typeof Intl.NumberFormat
/x/ instanceof RegExp && new URL("https://a.b") instanceof URL && !({} instanceof URL)
[1, "a", null].map((x) => typeof x)
[[1, 2], [3, 4]].map(([a, b]) => ({ a, b }))
((a, { b, ...rest }) => [a, b, rest])(1, { b: 2, c: 3, d: 4 })
[3, 2, 1].sort().concat([4], 5)
isNaN(undefined) && !isNaN("") && isFinite(null)
"b".codePointAt() + "€".charCodeAt(0)
"x".repeat(0) + "ab".repeat(2.9)
"%41%zz".length
"title-case me".replace(/\b\w/g, (c) => c.toUpperCase())
"snake_case_word".replace(/_(\w)/g, (_, c) => c.toUpperCase())
"a\r\nb\nc".split(/\r?\n/)
"  many   spaces ".trim().split(/\s+/)
"<b>x</b>".replace(/<[^>]+>/g, "")
"1234567.891".replace(/\B(?=(\d{3})+(?!\d))/g, ",")
`.trim().split(/\n(?!line2)/);

// Every way a page is likely to show a date, in the languages Proximity knows.
const moments = ["2024-03-05T09:05:07Z", "2023-12-31T15:00:00Z", "2024-09-10T00:30:00Z", "2024-05-01T12:00:00Z"];
const dates = [
  "", "dateStyle: 'full'", "dateStyle: 'long'", "dateStyle: 'medium'", "dateStyle: 'short'",
  "dateStyle: 'medium', timeStyle: 'short'", "dateStyle: 'long', timeStyle: 'short'", "timeStyle: 'medium'", "timeStyle: 'long'",
  "year: 'numeric', month: 'long', day: 'numeric'", "year: 'numeric', month: 'short', day: 'numeric'",
  "year: 'numeric', month: '2-digit', day: '2-digit'", "year: 'numeric', month: 'numeric', day: 'numeric'",
  "weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'", "weekday: 'short', day: 'numeric', month: 'short'",
  "weekday: 'long', day: 'numeric', month: 'long'", "weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'",
  "month: 'long', year: 'numeric'", "month: 'short', year: 'numeric'", "month: 'long', day: 'numeric'", "month: 'short', day: 'numeric'",
  "month: 'numeric', day: 'numeric'", "month: '2-digit', year: 'numeric'", "month: 'long'", "month: 'short'", "year: 'numeric'", "year: '2-digit'", "day: 'numeric'", "day: '2-digit'",
  "month: 'numeric'", "weekday: 'long'", "weekday: 'short'",
  "hour: 'numeric', minute: '2-digit'", "hour: '2-digit', minute: '2-digit'", "hour: '2-digit', minute: '2-digit', hour12: false", "hour: 'numeric', minute: '2-digit', second: '2-digit'",
  "month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'", "year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'",
  "hour: 'numeric', minute: '2-digit', timeZoneName: 'short'",
];
const locales = ["en-US", "en-GB", "ru-RU"];
for (const locale of locales) {
  for (const [i, options] of dates.entries()) {
    const at = [moments[i % moments.length], moments[(i + 1) % moments.length]];
    const all = `{ timeZone: "UTC"${options ? ", " + options : ""} }`;
    for (const how of ["toLocaleDateString", "toLocaleString", "toLocaleTimeString"]) {
      if (/Style/.test(options) && how !== "toLocaleString") continue;
      cases.push(`${JSON.stringify(at)}.map((d) => new Date(d).${how}("${locale}", ${all}))`);
    }
  }
}

// And every way to show a number.
const numbers = "[0, 7, 1234.5, -98765.4321, 0.125, 1.005, 2.5, 1e9, 999.995]";
const shapes = [
  "", "maximumFractionDigits: 0", "maximumFractionDigits: 1", "minimumFractionDigits: 2", "minimumFractionDigits: 2, maximumFractionDigits: 2", "minimumFractionDigits: 4", "useGrouping: false",
  "minimumIntegerDigits: 2", "style: 'percent'", "style: 'percent', maximumFractionDigits: 1",
  ...["USD", "EUR", "GBP", "RUB", "JPY", "CHF", "UAH", "KZT", "CNY"].map((c) => `style: 'currency', currency: '${c}'`), "style: 'currency', currency: 'USD', maximumFractionDigits: 0",
];
for (const locale of ["en-US", "ru-RU"]) for (const shape of shapes) cases.push(`${numbers}.map((n) => n.toLocaleString("${locale}", { ${shape} }))`);

