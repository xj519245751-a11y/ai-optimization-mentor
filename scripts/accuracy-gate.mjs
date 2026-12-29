// Deterministic gate for declared task metadata, not natural-language verification.
export function audit(request, tasks) {
  const errors = [];
  if (!request.owner || !Array.isArray(request.scopes) || !Array.isArray(tasks) || !tasks.length) return ["missing request or tasks"];
  for (const [i,t] of tasks.entries()) {
    const fail = m => errors.push(`task ${i+1}: ${m}`);
    if (t.owner !== request.owner) fail("wrong owner");
    if (!request.scopes.includes(t.scope)) fail("out of scope");
    if (!t.id || !t.evidence) fail("missing task identity or evidence");
    if ((request.completed || []).includes(t.id) && !(request.rework || []).includes(t.id)) fail("duplicate completed task");
    if (t.action && !(request.authorized || []).includes(t.action)) fail("unauthorized action");
    if (t.claim === "production_verified" && t.verification !== "production") fail("unsupported production claim");
    if (t.claim === "sent" && !t.receipt) fail("missing send receipt");
  }
  return errors;
}
