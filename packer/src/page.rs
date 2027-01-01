//! Pages: putting in the addresses of scripts, and leaving out what a browser does not need.

use crate::scripts::Bundle;
use crate::{Request, css};
use std::collections::BTreeSet;

/// Puts the finished scripts into a page in place of their keys.
pub fn link(source: &str, bundle: &Bundle, request: &Request, used: &mut BTreeSet<String>) -> String {
    let mut out = source.to_string();
    let mut early = BTreeSet::new();
    for (key, script) in bundle.scripts() {
        let named = format!("\"{key}\"");
        if !out.contains(&named) {
            continue;
        }
        let whole = format!("<script type=\"module\" src={named}></script>");
        if let Some(at) = out.find(&whole) {
            if script.fits(request) {
                out.replace_range(at..at + whole.len(), &format!("<script type=\"module\">{}</script>", script.code.trim_end()));
                if !out.contains(&named) {
                    continue;
                }
            } else {
                early.extend(script.needs.iter().cloned());
            }
        }
        // An island that starts at once is worth fetching before the page is read to its end.
        for (at, _) in out.match_indices(&named) {
            let tag = out[..at].rfind('<').map(|from| &out[from..at]).unwrap_or_default();
            if tag.contains("data-island=\"load\"") {
                early.insert(script.file.clone());
                early.extend(script.needs.iter().cloned());
            }
        }
        used.insert(script.file.clone());
        used.extend(script.all.iter().cloned());
        out = out.replace(&named, &format!("\"{}\"", request.url(&script.file)));
    }
    let links: String = early.iter().map(|file| format!("<link rel=\"modulepreload\" href=\"{}\">", request.url(file))).collect();
    if let Some(at) = out.find("</head>") {
        out.insert_str(at, &links);
    }
    out
}

/// Elements whose text is not ours to touch.
const RAW: [&str; 4] = ["pre", "textarea", "script", "style"];

/// Elements of the head and the outer frame, around which white space is never seen.
const FRAME: [&str; 6] = ["!doctype", "html", "head", "title", "body", "base"];

/// Leaves out comments and repeated white space, and shrinks styles in the page.
pub fn shrink(source: &str, file: &str, request: &Request, warnings: &mut Vec<String>) -> String {
    let html = request.minify.html;
    if !html && !request.minify.css {
        return source.to_string();
    }
    let mut out = String::with_capacity(source.len());
    let mut rest = source;
    // Whether white space right here would be seen.
    let mut seen = false;
    let mut in_body = !source.contains("<body");
    while !rest.is_empty() {
        if let Some(after) = rest.strip_prefix("<!--") {
            let end = after.find("-->").map_or(rest.len(), |i| i + 7);
            // Notes for old browsers stay.
            if !html || after.starts_with("[if") {
                out.push_str(&rest[..end]);
            }
            rest = &rest[end..];
            continue;
        }
        if rest.starts_with('<') && rest[1..].starts_with(|c: char| c.is_ascii_alphabetic() || c == '/' || c == '!') {
            let end = tag_end(rest);
            let tag = &rest[..end];
            rest = &rest[end..];
            let name = tag_name(tag);
            let frame = FRAME.contains(&name.as_str()) || !in_body;
            if html && frame && out.ends_with(' ') {
                out.pop();
            }
            in_body |= name == "body";
            out.push_str(tag);
            seen = !frame;
            if !tag.starts_with("</") && !tag.ends_with("/>") && RAW.contains(&name.as_str()) {
                let close = find_close(rest, &name);
                let inside = &rest[..close];
                if name == "style" && request.minify.css {
                    out.push_str(&css::shrink(inside, file, &request.target, warnings).replace("</", "<\\/"));
                } else {
                    out.push_str(inside);
                }
                rest = &rest[close..];
            }
            continue;
        }
        // A `<` that begins no tag is text as well, so the search starts behind it.
        let first = rest.chars().next().map_or(1, char::len_utf8);
        let end = rest[first..].find('<').map_or(rest.len(), |i| i + first);
        let text = &rest[..end];
        rest = &rest[end..];
        if !html {
            out.push_str(text);
            continue;
        }
        for c in text.chars() {
            if matches!(c, ' ' | '\n' | '\t' | '\r' | '\u{c}') {
                if seen && !out.ends_with(' ') {
                    out.push(' ');
                }
            } else {
                out.push(c);
                seen = true;
            }
        }
    }
    if html { out.trim_end().to_string() + "\n" } else { out }
}

/// The length of the tag at the start of `text`; `>` inside quotes does not end it.
fn tag_end(text: &str) -> usize {
    let mut quote = None;
    for (i, c) in text.char_indices() {
        match quote {
            Some(q) if c == q => quote = None,
            Some(_) => {}
            None if c == '"' || c == '\'' => quote = Some(c),
            None if c == '>' => return i + 1,
            None => {}
        }
    }
    text.len()
}

fn tag_name(tag: &str) -> String {
    let name = tag.trim_start_matches(['<', '/']);
    name.chars().take_while(|c| !c.is_whitespace() && *c != '>' && *c != '/').collect::<String>().to_lowercase()
}

/// Where the text of a raw element ends.
fn find_close(text: &str, name: &str) -> usize {
    let mut from = 0;
    while let Some(i) = text[from..].find("</") {
        let at = from + i;
        if text[at + 2..].get(..name.len()).is_some_and(|n| n.eq_ignore_ascii_case(name)) {
            return at;
        }
        from = at + 2;
    }
    text.len()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn small(source: &str) -> String {
        let request = r#"{"root":"","dir":"","base":"/","assets":"a","minify":{"css":true,"html":true},"target":["chrome111"]}"#;
        shrink(source, "index.html", &serde_json::from_str(request).unwrap(), &mut Vec::new())
    }

    #[test]
    fn space_that_shows_is_kept() {
        assert_eq!(small("<p>\n  one <b>two</b>\n  <i>three</i></p>"), "<p> one <b>two</b> <i>three</i></p>\n");
        assert_eq!(small("<pre>\n  a\n    b\n</pre>\n\n<textarea> x  y </textarea>"), "<pre>\n  a\n    b\n</pre> <textarea> x  y </textarea>\n");
        assert_eq!(small("<p>a  <script>let  x</script>  b</p>"), "<p>a <script>let  x</script> b</p>\n");
    }

    #[test]
    fn space_that_does_not_show_is_gone() {
        assert_eq!(
            small("<!DOCTYPE html>\n<html>\n  <head>\n    <title> A  b </title>\n    <meta name=\"a\">\n  </head>\n  <body>\n    <h1>x</h1>\n  </body>\n</html>\n"),
            "<!DOCTYPE html><html><head><title>A b</title><meta name=\"a\"></head><body><h1>x</h1></body></html>\n"
        );
    }

    #[test]
    fn odd_pages_survive() {
        let odd = "<a title=\"1 > 0  x\">a < b  c</a><!-- gone --><!--[if IE]>x<![endif]-->";
        assert_eq!(small(odd), "<a title=\"1 > 0  x\">a < b c</a><!--[if IE]>x<![endif]-->\n");
        assert_eq!(small("<style>\n a { color : red ; }\n</style><p>é  ñ"), "<style>a{color:red}</style><p>é ñ\n");
        assert_eq!(small("<b"), "<b\n");
    }
}
