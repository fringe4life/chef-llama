// Minimal glob matcher shared by the PR scripts.
// No "/" in the pattern: match the basename anywhere (gitignore style).
// "**" crosses directories, "*" and "?" stay inside one segment.
export function globToRegExp(pattern: string): RegExp {
  let p = pattern.replace(/^\.\//, "");
  if (!p.includes("/")) p = "**/" + p;
  let re = "";
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === "*") {
      if (p[i + 1] === "*") {
        if (p[i + 2] === "/") {
          re += "(?:.*/)?";
          i += 2;
        } else {
          re += ".*";
          i += 1;
        }
      } else re += "[^/]*";
    } else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^\x24{}()|[\]\\]/g, "\\$&");
  }
  return new RegExp("^" + re + "$");
}

export function matchesAny(path: string, patterns: string[]): string | null {
  const clean = path.replace(/^\.\//, "");
  for (const pat of patterns) if (globToRegExp(pat).test(clean)) return pat;
  return null;
}
