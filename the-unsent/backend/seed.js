// Demo data. Run: npm run seed  (WIPES users, ideas, collaborations, projects, notifications)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User'), Idea = require('./models/Idea'), Collaboration = require('./models/Collaboration');
const Project = require('./models/Project'), Notification = require('./models/Notification');

if (process.env.NODE_ENV === 'production') { console.error('Refusing to seed in production'); process.exit(1); }

const PASSWORD = 'Password123!'; // demo accounts only
const users = [
  ['Ana Rivera', 'ana@demo.com', 'Full-Stack Developer', ['React', 'Node.js', 'MongoDB', 'Express'], ['education', 'technology']],
  ['Ben Okafor', 'ben@demo.com', 'UI/UX Designer', ['Figma', 'UI Design', 'User Research', 'Branding'], ['lifestyle', 'health']],
  ['Chloe Tan', 'chloe@demo.com', 'Marketer', ['Marketing', 'SEO', 'Content Strategy', 'Social Media'], ['business', 'entertainment']],
  ['Dev Patel', 'dev@demo.com', 'CS Student', ['Python', 'Machine Learning', 'Data Analysis', 'React'], ['health', 'sustainability']],
  ['Elena Rossi', 'elena@demo.com', 'Entrepreneur', ['Business Strategy', 'Fundraising', 'Operations'], ['health', 'business']],
  ['Farid Haddad', 'farid@demo.com', 'Sustainability Engineer', ['IoT', 'Electronics', 'Data Analysis', 'Research'], ['sustainability', 'technology']],
];
// title, short, category, stage, skills, owner index, visibility, problem, solution, audience
const ideas = [
  ['Letters to Future Self', 'A journaling app that delivers your goals back to you months later.', 'Lifestyle', 'Concept', ['React', 'Node.js', 'UI Design'], 1, 'public', 'People set goals and forget them.', 'Scheduled letters with gentle follow-up prompts.', 'Young professionals'],
  ['StudySwap', 'Students trade notes and tutoring hours instead of paying.', 'Education', 'Prototype', ['React', 'Node.js', 'MongoDB', 'Marketing'], 0, 'public', 'Tutoring is expensive for students.', 'A time-credit exchange between peers.', 'University students'],
  ['Quiet Clinic', 'Low-stimulation booking for people with sensory sensitivities.', 'Healthcare', 'Research', ['UI Design', 'User Research', 'Business Strategy'], 4, 'public', 'Clinic visits can be overwhelming.', 'Booking that records sensory needs and adapts the visit.', 'Patients and clinics'],
  ['Neighbourhood Compost Map', 'Map of local compost drop-offs with live capacity.', 'Sustainability', 'MVP', ['React', 'IoT', 'Data Analysis'], 5, 'public', 'People do not know where to compost.', 'Community-maintained map with fill-level sensors.', 'City residents'],
  ['Pitch Practice Partner', 'Practice startup pitches and get structured feedback.', 'Business', 'Concept', ['Machine Learning', 'Python', 'Business Strategy'], 4, 'public', 'First-time founders rarely get honest feedback.', 'Rehearsal tool with a rubric and peer review.', 'Early-stage founders'],
  ['Small Stage', 'Booking platform connecting local musicians with cafes.', 'Entertainment', 'Research', ['React', 'Node.js', 'Marketing', 'Branding'], 2, 'public', 'Local artists struggle to find venues.', 'Marketplace with simple booking and ratings.', 'Musicians and cafe owners'],
  ['Plain Language Contracts', 'Turn freelance contracts into plain-language summaries.', 'Technology', 'Concept', ['Python', 'Machine Learning', 'UI Design'], 3, 'public', 'Freelancers sign contracts they do not understand.', 'Clause highlighting with plain explanations.', 'Freelancers'],
  ['Seasonal Pantry', 'Meal ideas built from what is in season and in your fridge.', 'Lifestyle', 'Prototype', ['React', 'Content Strategy', 'UI Design'], 1, 'public', 'Food waste and meal-planning fatigue.', 'Seasonal ingredient suggestions with quick recipes.', 'Home cooks'],
  ['Campus Energy Dashboard', 'Show students real-time energy use in their halls.', 'Sustainability', 'Concept', ['IoT', 'Electronics', 'React', 'Data Analysis'], 5, 'public', 'Residents never see their energy impact.', 'Live dashboard with friendly hall-vs-hall challenges.', 'University residents'],
  ['Mentor Minutes', 'Ten-minute mentoring sessions with working professionals.', 'Education', 'MVP', ['Node.js', 'Marketing', 'SEO'], 2, 'public', 'Mentorship feels like a big commitment.', 'Short bookable sessions with clear topics.', 'Students and career changers'],
  ['Unfinished Novel Club', 'A private space for my own half-formed app thoughts.', 'Other', 'Concept', ['Writing'], 0, 'private', 'Ideas get lost in notes apps.', 'A personal vault.', 'Myself'],
];

(async () => {
  const mongoUri = process.env.MONGO_URI || process.env.mongourl;
  if (!mongoUri) throw new Error('MONGO_URI is not set. Add your MongoDB connection string to backend/.env.');
  await mongoose.connect(mongoUri);
  await Promise.all([User, Idea, Collaboration, Project, Notification].map((m) => m.deleteMany({})));
  const U = [];
  for (const [name, email, role, skills, interests] of users) U.push(await User.create({ name, email, password: PASSWORD, role, skills, interests, bio: `${role} looking for interesting projects.` }));
  const I = await Idea.insertMany(ideas.map(([title, shortDescription, category, developmentStage, requiredSkills, o, visibility, problem, solution, targetAudience]) => ({
    title, shortDescription, category, developmentStage, requiredSkills, visibility, problem, solution, targetAudience,
    detailedDescription: `${shortDescription} ${solution}`, owner: U[o]._id,
  })));
  // One accepted collaboration + project, one pending request, so dashboards have real data
  const accepted = await Collaboration.create({ idea: I[3]._id, requester: U[3]._id, creator: U[5]._id, message: 'I can build the data analysis side. Happy to help!', status: 'accepted' });
  await Collaboration.create({ idea: I[1]._id, requester: U[2]._id, creator: U[0]._id, message: 'I would love to handle marketing for StudySwap.' });
  await Project.create({ title: I[3].title, description: I[3].shortDescription, idea: I[3]._id, members: [U[5]._id, U[3]._id], progress: 33,
    tasks: [{ title: 'Define sensor data format', status: 'completed' }, { title: 'Build map view', status: 'in-progress', assignee: U[5]._id }, { title: 'Write pilot plan', status: 'todo' }],
    milestones: [{ title: 'Pilot in one neighbourhood', dueDate: new Date(Date.now() + 60 * 864e5) }] });
  await Notification.create([
    { recipient: U[0]._id, sender: U[2]._id, type: 'collab_request', message: 'Chloe Tan wants to collaborate on "StudySwap"' },
    { recipient: U[3]._id, sender: U[5]._id, type: 'collab_accepted', message: 'Farid Haddad accepted your request for "Neighbourhood Compost Map"' },
  ]);
  console.log(`Seeded ${U.length} users, ${I.length} ideas. Log in as ana@demo.com / ${PASSWORD}`);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
