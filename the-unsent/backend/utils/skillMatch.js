// Transparent rule-based matching (no AI). Score out of 100:
//   70 pts: share of the idea's required skills the user has
//   20 pts: one of the user's interests appears in the idea's title/category
//   10 pts: the user's professional role mentions a required skill
const norm = (s) => String(s).trim().toLowerCase();

exports.scoreUser = (idea, user) => {
  const required = idea.requiredSkills || [];
  const have = new Set((user.skills || []).map(norm));
  const matchedSkills = required.filter((s) => have.has(norm(s)));
  const text = norm(`${idea.category} ${idea.title}`);
  const interestHit = (user.interests || []).find((i) => i && text.includes(norm(i)));
  const roleHit = user.role && required.some((s) => norm(user.role).includes(norm(s)));

  const score = Math.round((required.length ? matchedSkills.length / required.length : 0) * 70
    + (interestHit ? 20 : 0) + (roleHit ? 10 : 0));
  const reasons = [];
  if (matchedSkills.length) reasons.push(`Has ${matchedSkills.length} of ${required.length} required skills`);
  if (interestHit) reasons.push(`Interested in "${interestHit}"`);
  if (roleHit) reasons.push('Professional role fits');
  return { score, matchedSkills, reasons };
};
