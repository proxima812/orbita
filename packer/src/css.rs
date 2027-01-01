//! Styles: shrinking them, writing newer CSS in older words, and styles imported by scripts.

use crate::Request;
use lightningcss::dependencies::{Dependency, DependencyOptions};
use lightningcss::stylesheet::{MinifyOptions, ParserOptions, PrinterOptions, StyleSheet};
use lightningcss::targets::{Browsers, Targets};
use std::cell::RefCell;
use std::collections::HashMap;
use std::path::Path;

thread_local! {
    /// Pages of one site mostly carry the same styles, so each is worked on once.
    static DONE: RefCell<HashMap<String, String>> = RefCell::default();
}

/// `["chrome111", "safari16.4", "es2022"]` as browsers. Names that only matter to scripts are skipped.
pub fn browsers(target: &[String]) -> Targets {
    let mut b = Browsers::default();
    for t in target {
        let split = t.find(|c: char| c.is_ascii_digit()).unwrap_or(t.len());
        let (name, number) = t.split_at(split);
        let mut parts = number.split('.').map(|n| n.parse::<u32>().unwrap_or(0));
        let version = (parts.next().unwrap_or(0) << 16) | (parts.next().unwrap_or(0) << 8) | parts.next().unwrap_or(0);
        let slot = match name {
            "chrome" => &mut b.chrome,
            "edge" => &mut b.edge,
            "firefox" => &mut b.firefox,
            "safari" => &mut b.safari,
            "ios" => &mut b.ios_saf,
            "opera" => &mut b.opera,
            _ => continue,
        };
        *slot = Some(version);
    }
    Targets::from(b)
}

fn parser<'i>(file: &str) -> ParserOptions<'i> {
    ParserOptions { filename: file.to_string(), error_recovery: true, ..Default::default() }
}

/// The same styles in fewer bytes. Styles that cannot be read are kept as they are.
pub fn shrink(source: &str, file: &str, target: &[String], warnings: &mut Vec<String>) -> String {
    if let Some(done) = DONE.with_borrow(|all| all.get(source).cloned()) {
        return done;
    }
    let result = (|| {
        let mut sheet = StyleSheet::parse(source, parser(file)).map_err(|e| e.to_string())?;
        sheet.minify(MinifyOptions { targets: browsers(target), ..Default::default() }).map_err(|e| e.to_string())?;
        let printed = sheet.to_css(PrinterOptions { minify: true, targets: browsers(target), ..Default::default() });
        printed.map(|css| css.code).map_err(|e| e.to_string())
    })();
    let small = result.unwrap_or_else(|e: String| {
        warnings.push(format!("styles in {file} were left as they are: {e}"));
        source.to_string()
    });
    DONE.with_borrow_mut(|all| all.insert(source.to_string(), small.clone()));
    small
}

/// A style sheet that a script imports, as a module that adds it to the page. Files it refers to
/// become files of the site, and sheets it imports become imports of the module.
pub fn module(source: &str, path: &Path, request: &Request) -> Result<String, String> {
    let name = path.display().to_string();
    let mut sheet = StyleSheet::parse(source, parser(&name)).map_err(|e| format!("{name}: {e}"))?;
    sheet.minify(MinifyOptions { targets: browsers(&request.target), ..Default::default() }).map_err(|e| format!("{name}: {e}"))?;
    let printed = sheet
        .to_css(PrinterOptions {
            minify: request.minify.css,
            targets: browsers(&request.target),
            analyze_dependencies: Some(DependencyOptions { remove_imports: true }),
            ..Default::default()
        })
        .map_err(|e| format!("{name}: {e}"))?;
    let mut css = printed.code;
    let mut out = String::new();
    for d in printed.dependencies.unwrap_or_default() {
        match d {
            Dependency::Import(i) => {
                if is_web(&i.url) {
                    return Err(format!("{name}: `@import {}` from another site belongs in the page, as a <link>", i.url));
                }
                if i.media.is_some() || i.supports.is_some() {
                    return Err(format!("{name}: `@import {}` has a condition; put it inside the imported file", i.url));
                }
                let url = if i.url.starts_with(['.', '~']) || i.url.contains('/') { i.url.clone() } else { format!("./{}", i.url) };
                out.push_str(&format!("import {};\n", quoted(url.trim_start_matches('~'))));
            }
            Dependency::Url(u) => {
                let address = if is_web(&u.url) || u.url.starts_with(['/', '#']) || u.url.starts_with("data:") {
                    u.url.clone()
                } else {
                    let plain = u.url.split(['?', '#']).next().unwrap_or_default();
                    let file = path.parent().unwrap_or(Path::new("")).join(plain);
                    let bytes = std::fs::read(&file).map_err(|e| format!("{name} refers to `{}`: {e}", u.url))?;
                    format!("{}{}", request.asset(&file, &bytes).map_err(|e| e.to_string())?, &u.url[plain.len()..])
                };
                css = css.replace(&u.placeholder, &address);
            }
        }
    }
    out.push_str(&format!(
        "const style = document.createElement(\"style\");\nstyle.textContent = {};\ndocument.head.append(style);\n",
        quoted(&css)
    ));
    Ok(out)
}

fn is_web(url: &str) -> bool {
    url.starts_with("//") || url.contains("://")
}

pub fn quoted(text: &str) -> String {
    serde_json::to_string(text).expect("text is plain data")
}
