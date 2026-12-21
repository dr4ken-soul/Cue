/**
 * Redaction rules for logs and reports.
 * Query strings and fragments never appear; raw DOM text, prompts and
 * credentials are never recorded by default (APP_BLUEPRINT.md invariant 7-8).
 */

const URL_RE = /https?:\/\/[^\s"'<>]+/g;
const SECRET_RE = /(token|secret|password|api[_-]?key)\s*[:=]\s*[^\s,;]+/gi;

export function redactUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.host}${parsed.pathname}`;
  } catch {
    return "[redacted-url]";
  }
}

export function redactText(text: string): string {
  return text
    .replace(URL_RE, (m) => redactUrl(m))
    .replace(SECRET_RE, (_m, name: string) => `${name}=[redacted]`);
}
