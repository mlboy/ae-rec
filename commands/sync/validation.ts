var SKILL_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var MCP_NAME_RE = /^[a-zA-Z][a-zA-Z0-9_-]*$/;
function isValidSkillSlug(slug) {
  return slug.length > 0 && slug.length <= 48 && SKILL_SLUG_RE.test(slug);
}
function assertValidSkillSlug(slug) {
  if (!isValidSkillSlug(slug)) {
    throw new Error(
      `Invalid Skill slug: ${slug}. Skill slugs may only contain lowercase letters, digits, and non-consecutive hyphens (-), must be at most 48 characters, and must not start or end with a hyphen`
    );
  }
}
function isValidMcpName(name) {
  return name.length >= 2 && name.length <= 64 && MCP_NAME_RE.test(name);
}
function assertValidMcpName(name) {
  if (!isValidMcpName(name)) {
    throw new Error(
      `Invalid MCP name: ${name}. MCP names may only contain letters, digits, underscores, and hyphens, must be 2-64 characters, and must start with a letter`
    );
  }
}
