// Line-oriented parsers for PR-body fields. Avoid nested optional regex groups.

function stripBullet(line: string): string {
  if (line.startsWith("-") || (line.startsWith("*") && !line.startsWith("**"))) return line.slice(1).trim();
  return line;
}

function fieldParts(line: string): { key: string; value: string } | null {
  if (line.startsWith("**")) line = line.slice(2);
  const colon = line.indexOf(":");
  if (colon < 0) return null;
  let key = line.slice(0, colon).trim();
  if (key.endsWith("**")) key = key.slice(0, -2).trim();
  let value = line.slice(colon + 1);
  if (value.startsWith("**")) value = value.slice(2);
  value = value.trim();
  return value ? { key, value } : null;
}

export function labeledValue(text: string, name: string): string | null {
  const want = name.toLowerCase();
  for (const raw of text.split("\n")) {
    const parts = fieldParts(stripBullet(raw.trim()));
    if (parts && parts.key.toLowerCase() === want) return parts.value;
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
