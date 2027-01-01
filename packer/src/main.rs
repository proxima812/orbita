//! Finishes a site that Proximity has written: bundles the scripts its pages ask for, shrinks
//! scripts, styles and pages, and can compress the result.
//!
//! `proximity-pack <request.json>` reads what to do from the file, changes the folder named in it
//! and answers with one line of JSON. The engine starts it; nobody needs to do so by hand.

mod css;
mod page;
mod scripts;

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::Arc;

/// One script that a page loads.
#[derive(Deserialize)]
pub struct Entry {
    /// What stands in the pages where the address of the script goes.
    pub key: String,
    /// The source file, from the root of the project.
    #[serde(default)]
    pub file: String,
    /// Code written inside a component.
    #[serde(default)]
    pub code: String,
    /// The component that holds `code`, so that its relative imports can be found.
    #[serde(default)]
    pub from: String,
}

#[derive(Deserialize, Default)]
#[serde(default)]
pub struct Minify {
    pub js: bool,
    pub css: bool,
    pub html: bool,
}

#[derive(Deserialize)]
pub struct Request {
    /// The project.
    pub root: PathBuf,
    /// The folder with the finished pages.
    pub dir: PathBuf,
    /// The address the site is published under, such as `/` or `/docs`.
    pub base: String,
    /// The folder for hashed files, inside `dir`.
    pub assets: String,
    #[serde(default)]
    pub entries: Vec<Entry>,
    /// Pages and style sheets that the engine wrote, from `dir`.
    #[serde(default)]
    pub pages: Vec<String>,
    #[serde(default)]
    pub styles: Vec<String>,
    #[serde(default)]
    pub minify: Minify,
    #[serde(default)]
    pub sourcemap: bool,
    #[serde(default)]
    pub target: Vec<String>,
    /// Scripts up to this many bytes are written into the page.
    #[serde(default)]
    pub inline: usize,
    #[serde(default)]
    pub compress: bool,
    #[serde(default)]
    pub env: serde_json::Map<String, serde_json::Value>,
    #[serde(default)]
    pub alias: BTreeMap<String, String>,
}

impl Request {
    /// The address of a file in the finished site.
    pub fn url(&self, file: &str) -> String {
        format!("{}/{file}", self.base.trim_end_matches('/'))
    }

    /// Writes a file named by its content into the assets folder and gives its address.
    pub fn asset(&self, source: &Path, bytes: &[u8]) -> std::io::Result<String> {
        let stem = source.file_stem().unwrap_or_default().to_string_lossy();
        let ext = source.extension().unwrap_or_default().to_string_lossy();
        let file = format!("{}/{stem}.{}.{ext}", self.assets, short_hash(bytes));
        self.write(&file, bytes)?;
        Ok(self.url(&file))
    }

    pub fn write(&self, file: &str, bytes: &[u8]) -> std::io::Result<()> {
        let path = self.dir.join(file);
        if let Some(folder) = path.parent() {
            std::fs::create_dir_all(folder)?;
        }
        std::fs::write(path, bytes)
    }
}

fn short_hash(bytes: &[u8]) -> String {
    const LETTERS: &[u8] = b"0123456789abcdefghijklmnopqrstuvwxyz";
    let mut n = xxhash_rust::xxh3::xxh3_64(bytes);
    let mut out = String::new();
    for _ in 0..8 {
        out.push(LETTERS[(n % 36) as usize] as char);
        n /= 36;
    }
    out
}

/// What went wrong, and where if that is known.
#[derive(Default)]
pub struct Problem {
    pub message: String,
    pub file: String,
    pub line: usize,
    pub column: usize,
}

impl From<String> for Problem {
    fn from(message: String) -> Self {
        Problem { message, ..Default::default() }
    }
}

/// What the engine hears back.
#[derive(Serialize, Default)]
struct Report {
    ok: bool,
    error: String,
    /// The place of the error in the project, when it has one.
    file: String,
    line: usize,
    column: usize,
    warnings: Vec<String>,
    /// Scripts written as files, and their size together.
    scripts: usize,
    script_bytes: usize,
}

fn main() {
    let report = match std::env::args().nth(1).as_deref() {
        Some("--version") => return println!("proximity-pack {}", env!("CARGO_PKG_VERSION")),
        Some(path) => run(Path::new(path)).unwrap_or_else(failed),
        None => Report { error: "proximity-pack is started by `proximity build`".into(), ..Default::default() },
    };
    println!("{}", serde_json::to_string(&report).expect("a report is plain data"));
    std::process::exit(if report.ok { 0 } else { 1 });
}

fn failed(p: Problem) -> Report {
    Report { error: p.message, file: p.file, line: p.line, column: p.column, ..Default::default() }
}

fn run(path: &Path) -> Result<Report, Problem> {
    let text = std::fs::read_to_string(path).map_err(|e| format!("cannot read the request: {e}"))?;
    let mut request: Request = serde_json::from_str(&text).map_err(|e| format!("the request is not understood: {e}"))?;
    let here = std::env::current_dir().map_err(|e| e.to_string())?;
    request.root = scripts::real(&here.join(&request.root));
    request.dir = here.join(&request.dir);
    let request = Arc::new(request);

    let bundle = scripts::bundle(&request)?;
    let mut warnings = bundle.warnings.clone();
    if request.minify.css {
        for file in &request.styles {
            change(&request, file, |source| css::shrink(source, file, &request.target, &mut warnings))?;
        }
    }
    let mut used = BTreeSet::new();
    for file in &request.pages {
        change(&request, file, |source| page::shrink(&page::link(source, &bundle, &request, &mut used), file, &request, &mut warnings))?;
    }
    let (scripts, script_bytes) = bundle.write(&request, &used).map_err(|e| format!("cannot write the scripts: {e}"))?;
    if request.compress {
        compress(&request.dir).map_err(|e| format!("cannot compress the files: {e}"))?;
    }
    warnings.sort();
    warnings.dedup();
    Ok(Report { ok: true, warnings, scripts, script_bytes, ..Default::default() })
}

fn change(request: &Request, file: &str, edit: impl FnOnce(&str) -> String) -> Result<(), String> {
    let source = std::fs::read_to_string(request.dir.join(file)).map_err(|e| format!("cannot read {file}: {e}"))?;
    let done = edit(&source);
    if done != source {
        request.write(file, done.as_bytes()).map_err(|e| format!("cannot write {file}: {e}"))?;
    }
    Ok(())
}

/// Kinds of files that are not compressed already.
const TEXT: [&str; 14] = ["html", "css", "js", "mjs", "json", "svg", "xml", "txt", "map", "wasm", "webmanifest", "ico", "ttf", "otf"];

/// Writes `.gz` and `.br` beside every file worth it.
fn compress(dir: &Path) -> std::io::Result<()> {
    for entry in std::fs::read_dir(dir)? {
        let path = entry?.path();
        if path.is_dir() {
            compress(&path)?;
            continue;
        }
        let ext = path.extension().unwrap_or_default().to_string_lossy().to_lowercase();
        let bytes = if TEXT.contains(&ext.as_str()) { std::fs::read(&path)? } else { continue };
        if bytes.len() < 1024 {
            continue;
        }
        let mut gz = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::best());
        gz.write_all(&bytes)?;
        let mut br = Vec::new();
        let params = brotli::enc::BrotliEncoderParams { quality: 11, ..Default::default() };
        brotli::BrotliCompress(&mut &bytes[..], &mut br, &params)?;
        for (kind, small) in [("gz", gz.finish()?), ("br", br)] {
            if small.len() < bytes.len() {
                std::fs::write(format!("{}.{kind}", path.display()), small)?;
            }
        }
    }
    Ok(())
}
