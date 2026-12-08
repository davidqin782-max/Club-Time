const STORAGE_KEY = 'club-time-clubs-v1';
const PROFILE_KEY = 'club-time-search-profile-v1';
const SETTINGS_KEY = 'club-time-settings-v1';
const LESSONS_KEY = 'club-time-lessons-v1';
const LESSON_PROGRESS_KEY = 'club-time-lesson-progress-v1';
const AUTH_KEY = 'club-time-local-auth-v1';
const SESSION_KEY = 'club-time-local-session-v1';

const starterClubs = [
  { id: 'sample-art', name: 'Creative Makers', summary: 'A welcoming place to try art, crafts, and small creative projects.', conclusion: 'I am a welcoming place to try art, crafts, and small creative projects.', whoItsFor: 'Students who like making things or want to try something new.', activities: ['Mini art projects', 'Creative challenges', 'Show-and-tell'], timeOfDay: 'Not provided yet', days: 'Not provided yet', duration: 'Not provided yet', classroom: 'Not provided yet', meetingInfo: 'Meeting details should be confirmed with the school.', tags: ['art', 'creative', 'beginner'], unverified: false, approvalStatus: 'approved', sample: true },
  { id: 'sample-coding', name: 'Build with Code', summary: 'Practice problem-solving by making small games and helpful web projects.', conclusion: 'I help students practice problem-solving by making small games and helpful web projects.', whoItsFor: 'Students curious about coding, design, or technology.', activities: ['Beginner coding', 'Project planning', 'Peer help'], timeOfDay: 'Not provided yet', days: 'Not provided yet', duration: 'Not provided yet', classroom: 'Not provided yet', meetingInfo: 'Meeting details should be confirmed with the school.', tags: ['coding', 'technology', 'projects'], unverified: false, approvalStatus: 'approved', sample: true }
];

const starterLessons = [
  { id: 'lesson-web-basics', title: 'Build your first webpage', subject: 'Coding', description: 'Learn the three building blocks of a webpage and make a tiny profile card.', tone: 'fun', blocks: [
    { type: 'text', title: 'Start here', body: 'A webpage is made from structure (HTML), style (CSS), and behavior (JavaScript). In this lesson, you will make a tiny profile card.' },
    { type: 'code', title: 'Try it: a profile card', language: 'html', code: '<h2>Hello, Club Time!</h2>\n<p>I am learning by building.</p>' },
    { type: 'quiz', title: 'Quick check', question: 'Which language gives a webpage its structure?', options: ['HTML', 'CSS', 'JavaScript'], answer: 0 }
  ], sample: true, createdBy: 'Club Time Officials' },
  { id: 'lesson-study-plan', title: 'Make a study plan that sticks', subject: 'Learning skills', description: 'Turn a big goal into small, doable steps and choose a time to practice.', tone: 'serious', blocks: [
    { type: 'text', title: 'Small steps work', body: 'Pick one clear goal, break it into 15–30 minute actions, and give each action a place on your calendar.' },
    { type: 'checklist', title: 'Plan it', items: ['Write one clear goal', 'Choose the next tiny action', 'Pick a practice time', 'Reflect on what worked'] }
  ], sample: true, createdBy: 'Club Time Officials' }
];

function loadClubs() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) && saved.length ? saved : starterClubs;
  } catch { return starterClubs; }
}

function saveClubs(clubs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clubs));
}

function loadSearchProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY));
    return {
      interests: Array.isArray(saved?.interests) ? saved.interests.slice(0, 12) : [],
      searchedClubIds: Array.isArray(saved?.searchedClubIds) ? saved.searchedClubIds.slice(0, 20) : []
    };
  } catch { return { interests: [], searchedClubIds: [] }; }
}

function saveSearchProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify({
    interests: profile.interests.slice(0, 12),
    searchedClubIds: profile.searchedClubIds.slice(0, 20)
  }));
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return {
      username: typeof saved?.username === 'string' ? saved.username.slice(0, 40) : '',
      school: typeof saved?.school === 'string' ? saved.school.slice(0, 120) : '',
      address: typeof saved?.address === 'string' ? saved.address.slice(0, 160) : '',
      interests: typeof saved?.interests === 'string' ? saved.interests.slice(0, 200) : '',
      language: typeof saved?.language === 'string' ? saved.language.slice(0, 60) : 'English',
      preferredTime: typeof saved?.preferredTime === 'string' ? saved.preferredTime.slice(0, 60) : '',
      profilePicture: typeof saved?.profilePicture === 'string' ? saved.profilePicture : ''
    };
  } catch { return { username: '', school: '', address: '', interests: '', preferredTime: '' }; }
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({
    username: String(settings.username || '').trim().slice(0, 40),
    school: String(settings.school || '').trim().slice(0, 120),
    address: String(settings.address || '').trim().slice(0, 160),
    interests: String(settings.interests || '').trim().slice(0, 200),
    language: String(settings.language || 'English').trim().slice(0, 60),
    preferredTime: String(settings.preferredTime || '').trim().slice(0, 60),
    profilePicture: String(settings.profilePicture || '').slice(0, 700000)
  }));
}

function loadLocalAuth() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_KEY));
    return saved && typeof saved.username === 'string' && typeof saved.passwordHash === 'string' ? { username: saved.username.slice(0, 40), passwordHash: saved.passwordHash } : null;
  } catch { return null; }
}

async function hashPassword(password) {
  const data = new TextEncoder().encode(String(password));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

function saveLocalAuth(username, passwordHash) {
  localStorage.setItem(AUTH_KEY, JSON.stringify({ username: String(username || '').trim().slice(0, 40), passwordHash: String(passwordHash || '') }));
}

function hasLocalSession() {
  return localStorage.getItem(SESSION_KEY) === 'active';
}

function setLocalSession(active) {
  if (active) localStorage.setItem(SESSION_KEY, 'active');
  else localStorage.removeItem(SESSION_KEY);
}

function rememberSearch(query, matchedClubs = []) {
  const cleanQuery = String(query || '').trim().toLowerCase().slice(0, 80);
  if (cleanQuery.length < 2) return;
  const profile = loadSearchProfile();
  profile.interests = [cleanQuery, ...profile.interests.filter(item => item !== cleanQuery)];
  profile.searchedClubIds = [...matchedClubs.map(club => club.id), ...profile.searchedClubIds]
    .filter((id, index, ids) => id && ids.indexOf(id) === index);
  saveSearchProfile(profile);
}

function addClub(club) {
  const clubs = loadClubs();
  const savedClub = { ...club, id: `club-${Date.now()}`, approvalStatus: 'pending', savedAt: new Date().toISOString() };
  saveClubs([savedClub, ...clubs]);
  return savedClub;
}

function deleteClub(id) {
  const remaining = loadClubs().filter(club => club.id !== id);
  saveClubs(remaining);
  return remaining;
}

function resetClubs() { saveClubs(starterClubs); return starterClubs; }

function loadLessons() {
  try {
    const saved = JSON.parse(localStorage.getItem(LESSONS_KEY));
    return Array.isArray(saved) && saved.length ? saved : starterLessons;
  } catch { return starterLessons; }
}

function saveLessons(lessons) { localStorage.setItem(LESSONS_KEY, JSON.stringify(lessons.slice(0, 40))); }

function addLesson(lesson) {
  const savedLesson = { ...lesson, id: `lesson-${Date.now()}`, createdAt: new Date().toISOString(), createdBy: lesson.createdBy || 'You' };
  const lessons = loadLessons();
  saveLessons([savedLesson, ...lessons]);
  return savedLesson;
}

function loadLessonProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(LESSON_PROGRESS_KEY));
    return { users: Array.isArray(saved?.users) ? saved.users.filter(user => user && typeof user.name === 'string').map(user => ({ name: user.name.slice(0, 40), completedLessonIds: Array.isArray(user.completedLessonIds) ? user.completedLessonIds.slice(0, 200) : [] })) : [] };
  } catch { return { users: [] }; }
}

function saveLessonProgress(progress) { localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(progress)); }

function recordLessonCompletion(name, lessonId) {
  const progress = loadLessonProgress();
  const safeName = String(name || 'You').trim().slice(0, 40) || 'You';
  let user = progress.users.find(entry => entry.name === safeName);
  if (!user) { user = { name: safeName, completedLessonIds: [] }; progress.users.push(user); }
  const alreadyCompleted = user.completedLessonIds.includes(lessonId);
  if (!alreadyCompleted && lessonId) user.completedLessonIds.push(String(lessonId));
  saveLessonProgress(progress);
  return { progress, added: !alreadyCompleted };
}
