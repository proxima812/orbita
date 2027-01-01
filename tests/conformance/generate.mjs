// Runs every expression of cases.mjs in Node and writes the answers to
// ../conformance_tests.blood. Run it again after changing cases.mjs:
//
//   node tests/conformance/generate.mjs
//
// Expressions that Node cannot run, or that give a different answer in
// different versions of Node, do not belong in cases.mjs.
import { writeFileSync } from "node:fs";
import { cases } from "./cases.mjs";

process.env.TZ = "UTC";

const answer = (source) => {
  try {
    return JSON.stringify((0, eval)(`(() => { const r = ${source}; return r })()`)) ?? "null";
  } catch (error) {
    throw new Error(`Node cannot run: ${source}\n${error}`);
  }
};

// A raw string of Blood needs more # than any run of # after a quote inside it.
const quote = (text) => {
  let marks = "#";
  while (text.includes('"' + marks)) marks += "#";
  return `r${marks}"${text}"${marks}`;
};

const rows = cases.map((source) => `        (${quote(source)}, ${quote(answer(source))}),`);
writeFileSync(
  new URL("../conformance_tests.blood", import.meta.url),
  `/// Written by tests/conformance/generate.mjs, do not edit. The expressions are in cases.mjs next
/// to it and the answers come from Node.
namespace proximity

fn answers() -> Vec<(str, str)> {
    [
${rows.join("\n")}
    ]
}

test "scripts give the same answers as Node" {
    let wrong = ""
    for (source, want) in answers() {
        let got = eval_js("const r = \${source}")
        if got != want {
            wrong.push("\\n\${source}\\n    want \${want}\\n    got  \${got}")
        }
    }
    assert wrong == ""
}
`,
);
console.log(`${rows.length} answers from Node ${process.version}`);
