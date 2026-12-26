// Line-oriented parsers for PR-body fields. Avoid nested optional regex groups.

export function labeledValue(text: string, name: string): string | null {
  const want = name.toLowerCase();
  for (const raw of text.split("\n")) {
    let line = raw.trim();
    if (line.startsWith("-") || (line.startsWith("*") && !line.startsWith("**"))) {
      line = line.slice(1).trim();
    }
    const m = /^(?:\*\*)?([A-Za-z]+)(?:\*\*)?[ \t]*:[ \t]*(\S.*)$/.exec(line);
    if (m && m[1].toLowerCase() === want) return m[2].trim();
  }
  return null;
}

export function globBullets(text: string): string[] {
  const globs: string[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line.startsWith("-") && !line.startsWith("*")) continue;
    if (line.length < 2 || (line[1] !== " " && line[1] !== "\t")) continue;
    const rest = line.slice(2).trimStart();
    if (!rest.startsWith("`")) continue;
    const end = rest.indexOf("`", 1);
    if (end < 0) continue;
    globs.push(rest.slice(1, end).trim());
  }
  return globs;
}
