// Idea DNA: a RULE-BASED analysis (no AI, no external data).
// It checks what the submission contains and applies fixed guidelines.
// It does NOT score originality or provide any legal protection.
const CHALLENGES = {
  Technology: ['Competing with established products', 'Technical scalability and security', 'Keeping users engaged after launch'],
  Education: ['Proving measurable learning outcomes', 'Reaching schools or learners affordably', 'Content quality and accuracy'],
  Healthcare: ['Privacy and health-data regulation', 'Clinical validation and trust', 'Slow adoption by institutions'],
  Business: ['Validating willingness to pay', 'Customer acquisition cost', 'Building a repeatable sales channel'],
  Sustainability: ['Proving real environmental impact', 'Cost versus existing alternatives', 'Supply-chain or partner dependence'],
  Entertainment: ['Hit-driven, unpredictable demand', 'Content rights and licensing', 'Retaining audiences'],
  Lifestyle: ['Low switching costs for users', 'Building habit and retention', 'Standing out in a crowded space'],
  Other: ['Defining a clear target user', 'Validating real demand', 'Choosing a sustainable model'],
};
const ROADMAP = {
  Concept: ['Interview 5-10 potential users', 'Write a one-page problem and solution brief', 'Sketch the core user flow', 'Recruit the first collaborator'],
  Research: ['Review existing alternatives', 'Define the smallest useful feature set', 'Create wireframes', 'Plan a prototype'],
  Prototype: ['Test the prototype with real users', 'Fix the top usability problems', 'Define MVP scope', 'Set up analytics'],
  MVP: ['Launch to a small pilot group', 'Collect feedback weekly', 'Define a success metric', 'Plan a pricing or growth experiment'],
  Launched: ['Review usage data', 'Prioritise retention improvements', 'Explore new segments', 'Document processes for scaling'],
};
const STOP = new Set(['the', 'a', 'an', 'for', 'and', 'of', 'to', 'in', 'on', 'with', 'app', 'platform']);

exports.generateDna = (idea) => {
  const checks = [
    ['a detailed description', idea.detailedDescription], ['a clear problem statement', idea.problem],
    ['a proposed solution', idea.solution], ['a target audience', idea.targetAudience],
    ['required skills', idea.requiredSkills?.length],
  ];
  const missing = checks.filter(([, v]) => !v).map(([n]) => n);
  const stageIdx = ['Concept', 'Research', 'Prototype', 'MVP', 'Launched'].indexOf(idea.developmentStage);
  const readiness = Math.round(((checks.length - missing.length) / checks.length) * 60 + (stageIdx / 4) * 40);
  const keywords = idea.title.toLowerCase().split(/\W+/).filter((w) => w.length > 2 && !STOP.has(w));

  return {
    method: 'rule-based',
    disclaimer: 'Automatically generated from the fields you filled in using fixed rules. It is a thinking aid, not market research, an originality check, or legal protection.',
    feasibility: {
      readinessScore: readiness,
      summary: readiness >= 70 ? 'Well described and fairly advanced.' : readiness >= 40 ? 'A reasonable starting point with gaps to fill.' : 'Early-stage: add more detail to sharpen it.',
      missing: missing.map((m) => `Add ${m}`),
    },
    targetMarket: idea.targetAudience || `Not specified. Consider who in the ${idea.category} space feels this problem most.`,
    skillsRequired: idea.requiredSkills || [],
    challenges: CHALLENGES[idea.category] || CHALLENGES.Other,
    roadmap: ROADMAP[idea.developmentStage] || ROADMAP.Concept,
    similarConcepts: {
      note: 'No database of existing products is used. Try these searches yourself:',
      searchTerms: [`${keywords.slice(0, 3).join(' ')} alternatives`, `${idea.category.toLowerCase()} ${keywords[0] || 'startup'} competitors`, `${keywords.slice(0, 2).join(' ')} startup`],
    },
  };
};
