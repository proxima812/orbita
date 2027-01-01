//! Scripts: everything the pages load, bundled by Rolldown.

use crate::{Entry, Problem, Request, css};
use rolldown::plugin::{
    HookLoadArgs, HookLoadOutput, HookLoadReturn, HookResolveIdArgs, HookResolveIdOutput, HookResolveIdReturn, HookUsage, Plugin, PluginContext,
    SharedLoadPluginContext,
};
use rolldown::{
    Bundler, BundlerOptions, BundlerTransformOptions, Either, InputItem, LegalComments, ModuleType, OutputFormat, Platform, RawMinifyOptions,
    ResolveOptions, SourceMapType,
};
use rolldown_common::Output;
use rolldown_error::{BatchedBuildDiagnostic, DiagnosticOptions};
use std::borrow::Cow;
use std::collections::{BTreeMap, BTreeSet};
use std::path::{Component, Path, PathBuf};
use std::sync::Arc;

pub struct Script {
    /// Where the script is written, from the folder of the site.
    pub file: String,
    pub code: String,
    /// The files it imports at once, directly or not.
    pub needs: BTreeSet<String>,
    /// Those, and the files it may import later.
    pub all: BTreeSet<String>,
}

impl Script {
    /// Whether the script can stand in the page itself.
    pub fn fits(&self, request: &Request) -> bool {
        let code = self.code.to_lowercase();
        self.all.is_empty()
            && !request.sourcemap
            && self.code.len() <= request.inline
            && !["</script", "<!--", "import.meta.url"].iter().any(|bad| code.contains(bad))
    }
}

#[derive(Default)]
pub struct Bundle {
    scripts: BTreeMap<String, Script>,
    files: BTreeMap<String, Vec<u8>>,
    pub warnings: Vec<String>,
}

impl Bundle {
    pub fn scripts(&self) -> impl Iterator<Item = (&String, &Script)> {
        self.scripts.iter()
    }

    /// Writes the files that pages refer to, and says how many scripts there are and their size.
    pub fn write(&self, request: &Request, used: &BTreeSet<String>) -> std::io::Result<(usize, usize)> {
        let (mut count, mut size) = (0, 0);
        for (file, bytes) in &self.files {
            let script = file.strip_suffix(".map").unwrap_or(file);
            if !used.contains(script) {
                continue;
            }
            request.write(file, bytes)?;
            if script == file {
                count += 1;
                size += bytes.len();
            }
        }
        Ok((count, size))
    }
}

/// Gives Rolldown the code inside components, and the styles and other files that scripts import.
struct Sources {
    request: Arc<Request>,
    /// Code inside components, by the path it pretends to have.
    inline: BTreeMap<String, String>,
}

impl std::fmt::Debug for Sources {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str("Sources")
    }
}

/// Files that a script gets the address of.
const FILES: [&str; 20] = [
    "png", "jpg", "jpeg", "gif", "webp", "avif", "svg", "ico", "woff", "woff2", "ttf", "otf", "mp3", "mp4", "webm", "ogg", "wav", "pdf", "wasm", "glb",
];

fn problem(text: String) -> std::io::Error {
    std::io::Error::other(text)
}

impl Plugin for Sources {
    fn name(&self) -> Cow<'static, str> {
        "proximity".into()
    }

    fn register_hook_usage(&self) -> HookUsage {
        HookUsage::ResolveId | HookUsage::Load
    }

    async fn resolve_id(&self, ctx: &PluginContext, args: &HookResolveIdArgs<'_>) -> HookResolveIdReturn {
        if self.inline.contains_key(args.specifier) {
            return Ok(Some(HookResolveIdOutput { id: args.specifier.into(), ..Default::default() }));
        }
        // Addresses of the finished site and of other sites are for the browser to follow.
        if !args.is_entry && (args.specifier.contains("://") || (args.specifier.starts_with('/') && !Path::new(args.specifier).exists())) {
            let external = Some(rolldown_common::ResolvedExternal::Absolute);
            return Ok(Some(HookResolveIdOutput { id: args.specifier.into(), external, ..Default::default() }));
        }
        // `./icon.svg?raw` is found as `./icon.svg`, and keeps its question for `load`.
        if let Some((path, kind @ ("raw" | "url"))) = args.specifier.rsplit_once('?') {
            let found = ctx.resolve(path, args.importer, None).await?.map_err(|e| problem(format!("cannot find `{path}`: {e}")))?;
            return Ok(Some(HookResolveIdOutput { id: format!("{}?{kind}", found.id).into(), ..Default::default() }));
        }
        Ok(None)
    }

    async fn load(&self, _ctx: SharedLoadPluginContext, args: &HookLoadArgs<'_>) -> HookLoadReturn {
        let js = |code: String| Ok(Some(HookLoadOutput { code: code.into(), module_type: Some(ModuleType::Js), ..Default::default() }));
        if let Some(code) = self.inline.get(args.id) {
            return Ok(Some(HookLoadOutput { code: code.as_str().into(), module_type: Some(ModuleType::Ts), ..Default::default() }));
        }
        let (file, kind) = args.id.rsplit_once('?').unwrap_or((args.id, ""));
        let path = Path::new(file);
        let ext = path.extension().unwrap_or_default().to_string_lossy().to_lowercase();
        if kind == "raw" {
            return js(format!("export default {};", css::quoted(&std::fs::read_to_string(path)?)));
        }
        if kind == "url" || FILES.contains(&ext.as_str()) {
            let address = css::quoted(&self.request.asset(path, &std::fs::read(path)?)?);
            // The same object that an import in a component answers.
            return js(if kind == "url" { format!("export default {address};") } else { format!("export default {{ src: {address}, format: {} }};", css::quoted(&ext)) });
        }
        if ext == "css" {
            return js(css::module(&std::fs::read_to_string(path)?, path, &self.request).map_err(problem)?);
        }
        if ext == "ao" || ext == "astro" {
            let text = format!("{} is a component: it runs while the site is built, so a script in the browser cannot import it", path.display());
            return Err(problem(text).into());
        }
        Ok(None)
    }
}

/// Paths are compared as text, and Windows accepts both slashes.
fn slashes(path: &Path) -> String {
    path.to_string_lossy().replace('\\', "/")
}

fn plain(path: &Path) -> PathBuf {
    let mut out = PathBuf::new();
    for part in path.components() {
        match part {
            Component::CurDir => {}
            Component::ParentDir => {
                out.pop();
            }
            other => out.push(other),
        }
    }
    out
}

/// The path without symbolic links in it. The bundler names modules that way, so a project behind
/// a link, such as anything in the temporary folder of macOS, would not be recognised otherwise.
pub fn real(path: &Path) -> PathBuf {
    let Ok(found) = path.canonicalize() else { return path.to_path_buf() };
    // Windows answers in a form that most programs do not expect.
    let text = found.to_string_lossy();
    match (text.strip_prefix(r"\\?\UNC\"), text.strip_prefix(r"\\?\")) {
        (Some(rest), _) => PathBuf::from(format!(r"\\{rest}")),
        (_, Some(rest)) => PathBuf::from(rest),
        _ => found,
    }
}

/// The file that a path without an ending means.
fn with_ending(path: &Path) -> PathBuf {
    if path.is_file() {
        return path.to_path_buf();
    }
    let endings = [".ts", ".tsx", ".js", ".jsx", ".mjs", "/index.ts", "/index.js"];
    let found = endings.iter().map(|end| PathBuf::from(format!("{}{end}", path.display()))).find(|p| p.is_file());
    found.unwrap_or(path.to_path_buf())
}

pub fn bundle(request: &Arc<Request>) -> Result<Bundle, Problem> {
    let mut out = Bundle::default();
    if request.entries.is_empty() {
        return Ok(out);
    }
    let root = plain(&request.root);
    let mut inline = BTreeMap::new();
    // What each entry is called inside the bundle, with its key.
    let mut ids: Vec<(String, String)> = Vec::new();
    let mut input = Vec::new();
    for (n, Entry { key, file, code, from }) in request.entries.iter().enumerate() {
        let path = plain(&root.join(if file.is_empty() { from } else { file }));
        let stem = path.file_stem().unwrap_or_default().to_string_lossy().to_string();
        let id = if file.is_empty() {
            let id = slashes(&path.with_file_name(format!("{stem}.script{n}.ts")));
            inline.insert(id.clone(), code.clone());
            id
        } else {
            slashes(&real(&with_ending(&path)))
        };
        // The marks of parameters, as in `!id.ao`, do not belong in addresses.
        let name = stem.replace(['!', '[', ']', '.'], "");
        input.push(InputItem { name: Some(if name.is_empty() { "script".into() } else { name }), import: id.clone() });
        ids.push((key.clone(), id));
    }

    let mut define: Vec<(String, String)> = request.env.iter().map(|(k, v)| (format!("import.meta.env.{k}"), v.to_string())).collect();
    define.push(("import.meta.env".into(), serde_json::Value::Object(request.env.clone()).to_string()));
    let mode = request.env.get("MODE").and_then(|m| m.as_str()).unwrap_or("production");
    define.push(("process.env.NODE_ENV".into(), css::quoted(mode)));
    // Longer names come first, so that `@ui/icons` wins over `@ui`.
    let alias = request.alias.iter().rev().map(|(name, folder)| (name.trim_end_matches('/').to_string(), vec![Some(slashes(&plain(&root.join(folder))))]));
    let transform = BundlerTransformOptions { target: Some(Either::Right(request.target.clone())), ..Default::default() };
    let options = BundlerOptions {
        input: Some(input),
        cwd: Some(root.clone()),
        dir: Some(request.dir.to_string_lossy().to_string()),
        platform: Some(Platform::Browser),
        format: Some(OutputFormat::Esm),
        entry_filenames: Some(format!("{}/[name].[hash].js", request.assets).into()),
        chunk_filenames: Some(format!("{}/[name].[hash].js", request.assets).into()),
        sourcemap: request.sourcemap.then_some(SourceMapType::File),
        minify: Some(RawMinifyOptions::Bool(request.minify.js)),
        legal_comments: Some(LegalComments::None),
        define: Some(define.into_iter().collect()),
        resolve: Some(ResolveOptions { alias: Some(alias.collect()), ..Default::default() }),
        transform: (!request.target.is_empty()).then_some(transform),
        ..Default::default()
    };
    let runtime = tokio::runtime::Runtime::new().map_err(|e| e.to_string())?;
    let sources = Sources { request: request.clone(), inline };
    let made = runtime.block_on(async {
        let mut bundler = Bundler::with_plugins(options, vec![Plugin::new_shared(sources)])?;
        let made = bundler.generate().await?;
        bundler.close().await?;
        Ok(made)
    });
    let made = made.map_err(|e| explain(e, request, &ids, &root))?;
    out.warnings = made.warnings.iter().map(|w| tidy(&w.to_string(), &root)).collect();

    let mut chunks = BTreeMap::new();
    for output in &made.assets {
        out.files.insert(output.filename().to_string(), output.content_as_bytes().to_vec());
        if let Output::Chunk(chunk) = output {
            chunks.insert(chunk.filename.to_string(), chunk.clone());
        }
    }
    for chunk in chunks.values().filter(|c| c.is_entry) {
        let Some(facade) = &chunk.facade_module_id else { continue };
        let facade = facade.replace('\\', "/");
        let needs = reach(&chunks, &chunk.filename, false);
        let all = reach(&chunks, &chunk.filename, true);
        for (key, _) in ids.iter().filter(|(_, id)| *id == facade) {
            let script = Script { file: chunk.filename.to_string(), code: chunk.code.clone(), needs: needs.clone(), all: all.clone() };
            out.scripts.insert(key.clone(), script);
        }
    }
    for (key, id) in &ids {
        if !out.scripts.contains_key(key) {
            return Err(format!("no script came out of {}", tidy(id, &root)).into());
        }
    }
    Ok(out)
}

/// The files that `from` imports, directly or not.
fn reach(chunks: &BTreeMap<String, Arc<rolldown_common::OutputChunk>>, from: &str, later: bool) -> BTreeSet<String> {
    let mut found = BTreeSet::new();
    let mut waiting = vec![from.to_string()];
    while let Some(file) = waiting.pop() {
        let Some(chunk) = chunks.get(&file) else { continue };
        for next in chunk.imports.iter().chain(chunk.dynamic_imports.iter().filter(|_| later)) {
            if found.insert(next.to_string()) {
                waiting.push(next.to_string());
            }
        }
    }
    found.remove(from);
    found
}

/// The first thing that went wrong, with its place in a file that a person can open.
fn explain(all: BatchedBuildDiagnostic, request: &Request, ids: &[(String, String)], root: &Path) -> Problem {
    let all = all.into_vec();
    let Some(first) = all.first() else { return Problem::from("the scripts cannot be bundled".to_string()) };
    let options = DiagnosticOptions { cwd: root.to_path_buf() };
    let mut out = Problem::from(tidy(&first.to_message_with(&options), root));
    let Some((file, line, column, _)) = first.to_diagnostic_with(&options).get_primary_location() else { return out };
    out.file = tidy(&slashes(Path::new(&file)), root);
    out.line = line;
    out.column = column + 1;
    // Code in a component is counted from the first line of the component.
    let inside = ids.iter().position(|(_, id)| tidy(id, root) == out.file).map(|n| &request.entries[n]);
    if let Some(entry) = inside.filter(|e| e.file.is_empty()) {
        let source = std::fs::read_to_string(root.join(&entry.from)).unwrap_or_default().replace("\r\n", "\n");
        let code = entry.code.replace("\r\n", "\n");
        out.file = entry.from.clone();
        out.line = source.find(&code).map_or(0, |at| {
            if line == 1 {
                out.column += at - source[..at].rfind('\n').map_or(0, |i| i + 1);
            }
            line + source[..at].matches('\n').count()
        });
    }
    out
}

/// Messages name files from the project, not from the disk.
fn tidy(text: &str, root: &Path) -> String {
    let root = format!("{}/", slashes(root));
    text.replace(&root, "").replace(&root.replace('/', "\\"), "")
}
