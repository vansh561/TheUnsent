const Collaboration = require('../models/Collaboration');
const Idea = require('../models/Idea');
const Notification = require('../models/Notification');

// POST /api/collaborations  { ideaId, message }  (also used for "Contact Creator")
exports.create = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.body.ideaId);
    if (!idea || idea.visibility !== 'public') { res.status(404); throw new Error('Idea not found'); }
    if (idea.owner.equals(req.user._id)) { res.status(400); throw new Error('You cannot request to collaborate on your own idea'); }
    if (!idea.lookingForCollaborators) { res.status(400); throw new Error('This idea is not looking for collaborators'); }
    if (await Collaboration.exists({ idea: idea._id, requester: req.user._id })) { res.status(400); throw new Error('You already sent a request for this idea'); }
    const collab = await Collaboration.create({ idea: idea._id, requester: req.user._id, creator: idea.owner, message: req.body.message });
    await Notification.create({ recipient: idea.owner, sender: req.user._id, type: 'collab_request', message: `${req.user.name} wants to collaborate on "${idea.title}"` });
    res.status(201).json(collab);
  } catch (err) { next(err); }
};

const list = (field) => async (req, res, next) => {
  try {
    res.json(await Collaboration.find({ [field]: req.user._id }).sort({ createdAt: -1 })
      .populate('idea', 'title category').populate('requester creator', 'name role'));
  } catch (err) { next(err); }
};
exports.received = list('creator'); // incoming
exports.sent = list('requester');   // outgoing

// PUT /api/collaborations/:id/respond  { status: 'accepted' | 'rejected' }  (creator only)
exports.respond = async (req, res, next) => {
  try {
    const collab = await Collaboration.findById(req.params.id).populate('idea', 'title');
    if (!collab) { res.status(404); throw new Error('Request not found'); }
    if (!collab.creator.equals(req.user._id)) { res.status(403); throw new Error('Only the idea creator can respond'); }
    if (collab.status !== 'pending') { res.status(400); throw new Error('This request was already answered'); }
    collab.status = req.body.status;
    await collab.save();
    await Notification.create({
      recipient: collab.requester, sender: req.user._id, type: `collab_${req.body.status}`,
      message: `${req.user.name} ${req.body.status} your request for "${collab.idea.title}"`,
    });
    res.json(collab);
  } catch (err) { next(err); }
};
