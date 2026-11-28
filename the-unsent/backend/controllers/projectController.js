const Project = require('../models/Project');
const Idea = require('../models/Idea');
const Collaboration = require('../models/Collaboration');

const isMember = (project, user) => project.members.some((m) => (m._id || m).equals(user._id));
const progressOf = (tasks) => (tasks.length ? Math.round((tasks.filter((t) => t.status === 'completed').length / tasks.length) * 100) : 0);

// POST /api/projects  { ideaId, title?, description? }
// Allowed only after at least one collaboration on the idea was accepted.
exports.create = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.body.ideaId);
    if (!idea) { res.status(404); throw new Error('Idea not found'); }
    const accepted = await Collaboration.find({ idea: idea._id, status: 'accepted' });
    const isOwner = idea.owner.equals(req.user._id);
    const isAccepted = accepted.some((c) => c.requester.equals(req.user._id));
    if (!isOwner && !isAccepted) { res.status(403); throw new Error('Only the owner or an accepted collaborator can start a project'); }
    if (!accepted.length) { res.status(400); throw new Error('Accept at least one collaboration request first'); }
    if (await Project.exists({ idea: idea._id })) { res.status(400); throw new Error('A project already exists for this idea'); }
    const project = await Project.create({
      title: req.body.title || idea.title, description: req.body.description || idea.shortDescription,
      idea: idea._id, members: [idea.owner, ...accepted.map((c) => c.requester)],
    });
    res.status(201).json(project);
  } catch (err) { next(err); }
};

// GET /api/projects  (projects I belong to)
exports.list = async (req, res, next) => {
  try {
    res.json(await Project.find({ members: req.user._id }).sort({ createdAt: -1 }).select('-tasks').populate('idea', 'title'));
  } catch (err) { next(err); }
};

// GET /api/projects/:id  (members only)
exports.get = async (req, res, next) => {
  try {
    const p = await Project.findById(req.params.id).populate('members', 'name role').populate('idea', 'title');
    if (!p || !isMember(p, req.user)) { res.status(404); throw new Error('Project not found'); }
    res.json(p);
  } catch (err) { next(err); }
};

// PUT /api/projects/:id  { title?, description?, tasks?, milestones? }  (members only)
exports.update = async (req, res, next) => {
  try {
    const p = await Project.findById(req.params.id);
    if (!p || !isMember(p, req.user)) { res.status(404); throw new Error('Project not found'); }
    ['title', 'description', 'milestones'].forEach((f) => { if (req.body[f] !== undefined) p[f] = req.body[f]; });
    if (Array.isArray(req.body.tasks)) {
      // Assignees must be project members
      p.tasks = req.body.tasks.map((t) => ({ ...t, assignee: p.members.some((m) => String(m) === String(t.assignee)) ? t.assignee : undefined }));
    }
    p.progress = progressOf(p.tasks);
    res.json(await p.save());
  } catch (err) { next(err); }
};
