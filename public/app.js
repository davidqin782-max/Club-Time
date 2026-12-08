const form = document.querySelector('#club-form');
const clubName = document.querySelector('#club-name');
const description = document.querySelector('#description');
const timeOfDay = document.querySelector('#time-of-day');
const days = document.querySelector('#days');
const duration = document.querySelector('#duration');
const classroom = document.querySelector('#classroom');
const clubDifficulty = document.querySelector('#club-difficulty');
const school = document.querySelector('#school');
const address = document.querySelector('#address');
const publishButton = document.querySelector('#publish-button');
const status = document.querySelector('#status');
const settingsForm = document.querySelector('#settings-form');
const username = document.querySelector('#username');
const profileSchool = document.querySelector('#profile-school');
const profileAddress = document.querySelector('#profile-address');
const favoriteInterests = document.querySelector('#favorite-interests');
const language = document.querySelector('#language');
const languageButton = document.querySelector('#language-button');
const languageMenu = document.querySelector('#language-menu');
const preferredTime = document.querySelector('#preferred-time');
const profilePicture = document.querySelector('#profile-picture');
const profilePicturePreview = document.querySelector('#profile-picture-preview');
const settingsStatus = document.querySelector('#settings-status');
const signOut = document.querySelector('#sign-out');
const welcomeScreen = document.querySelector('#welcome-screen');
const welcomeSignup = document.querySelector('#welcome-signup');
const welcomeSignin = document.querySelector('#welcome-signin');
const authScreen = document.querySelector('#auth-screen');
const authBack = document.querySelector('#auth-back');
const authTitle = document.querySelector('#auth-title');
const authIntro = document.querySelector('#auth-intro');
const authForm = document.querySelector('#auth-form');
const authUsername = document.querySelector('#auth-username');
const authPassword = document.querySelector('#auth-password');
const authConfirmField = document.querySelector('#auth-confirm-field');
const authConfirmPassword = document.querySelector('#auth-confirm-password');
const authSubmit = document.querySelector('#auth-submit');
const authStatus = document.querySelector('#auth-status');
const authSwitchPrompt = document.querySelector('#auth-switch-prompt');
const authSwitch = document.querySelector('#auth-switch');
const search = document.querySelector('#search');
const clubsElement = document.querySelector('#clubs');
const count = document.querySelector('#club-count');
const emptyState = document.querySelector('#empty-state');
const clubPagination = document.querySelector('#club-pagination');
const searchForm = document.querySelector('#search-form');
const semanticButton = document.querySelector('#semantic-button');
const searchStatus = document.querySelector('#search-status');
const recommendationClubs = document.querySelector('#recommendation-clubs');
const recommendationCount = document.querySelector('#recommendation-count');
const recommendationStatus = document.querySelector('#recommendation-status');
const recommendationEmpty = document.querySelector('#recommendation-empty');
const clubQuizForm = document.querySelector('#club-quiz-form');
const quizSubjects = document.querySelector('#quiz-subjects');
const clubQuizQuestions = document.querySelector('#club-quiz-questions');
const clubQuizResult = document.querySelector('#club-quiz-result');
const clubQuizClubs = document.querySelector('#club-quiz-clubs');
const resetClubQuiz = document.querySelector('#reset-club-quiz');
const deleteModal = document.querySelector('#delete-modal');
const confirmTitle = document.querySelector('#confirm-title');
const confirmCopy = document.querySelector('#confirm-copy');
const cancelDelete = document.querySelector('#cancel-delete');
const confirmDelete = document.querySelector('#confirm-delete');
const safetyModal = document.querySelector('#safety-modal');
const closeSafety = document.querySelector('#close-safety');
const pageSections = document.querySelectorAll('[data-page-section]');
const pageLinks = document.querySelectorAll('[data-page-link]');
let clubs = loadClubs();
let aiMatches = null;
let pendingDeleteId = null;
let activePage = null;
let pageTransitionTimer = null;
let currentClubPage = 1;
const CLUBS_PER_PAGE = 4;
const savedSettings = loadSettings();
const DEFAULT_PROFILE_PICTURE = 'unicorn-settings.png';
const APPROVED_PROFILE_ASSETS = new Set([DEFAULT_PROFILE_PICTURE, 'club-time-icon-white.png']);
username.value = savedSettings.username;
profileSchool.value = savedSettings.school;
profileAddress.value = savedSettings.address;
favoriteInterests.value = savedSettings.interests;
language.value = LANGUAGE_CODES[savedSettings.language] ? savedSettings.language : 'English';
updateLanguageButton();
applyLanguage(language.value);
preferredTime.value = savedSettings.preferredTime;
let currentProfilePicture = savedSettings.profilePicture || DEFAULT_PROFILE_PICTURE;

let authMode = 'signup';
welcomeScreen.hidden = Boolean(loadLocalAuth() && hasLocalSession());
authScreen.hidden = true;

function updateLanguageButton() {
  languageButton.firstChild.textContent = `${language.value} `;
}

languageButton.addEventListener('click', () => {
  languageMenu.hidden = !languageMenu.hidden;
  languageButton.setAttribute('aria-expanded', String(!languageMenu.hidden));
});
languageMenu.addEventListener('click', event => {
  const choice = event.target.closest('[data-language]');
  if (!choice) return;
  language.value = choice.dataset.language;
  updateLanguageButton();
  languageMenu.hidden = true;
  languageButton.setAttribute('aria-expanded', 'false');
});

function validProfilePicture(dataUrl = '') {
  return APPROVED_PROFILE_ASSETS.has(dataUrl) || (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUrl) && dataUrl.length <= 700000);
}

function creatorPictureFor(club) { return club.sample ? 'club-time-icon-white.png' : (validProfilePicture(club.creatorProfilePicture) ? club.creatorProfilePicture : DEFAULT_PROFILE_PICTURE); }
function creatorNameFor(club) { return club.sample ? 'Club Time Officials' : (club.creatorName || 'Club creator'); }

function showProfilePicturePreview(dataUrl) {
  if (!validProfilePicture(dataUrl)) { profilePicturePreview.hidden = true; profilePicturePreview.removeAttribute('src'); return; }
  profilePicturePreview.src = dataUrl;
  profilePicturePreview.hidden = false;
}

showProfilePicturePreview(currentProfilePicture);

function clubCatalog() {
  return clubs.map(club => ({ id: club.id, name: club.name, summary: club.summary, whoItsFor: club.whoItsFor, tags: club.tags, school: club.school, address: club.address }));
}

function localRecommendations(profile) {
  const interestText = profile.interests.join(' ');
  return clubs.map(club => ({ club, score: (matchesSearch(club, interestText) ? 3 : 0) + (profile.searchedClubIds.includes(club.id) ? 2 : 0) }))
    .filter(item => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 5).map(item => item.club.id);
}

function setPage(page) {
  pageLinks.forEach(link => { link.classList.toggle('active', link.dataset.pageLink === page); });
  if (activePage === page) return;
  const nextSections = [...pageSections].filter(section => section.dataset.pageSection === page);
  if (activePage === null) {
    pageSections.forEach(section => { section.hidden = section.dataset.pageSection !== page; });
    activePage = page;
    if (page === 'recommendations') loadRecommendations();
    return;
  }
  const currentSections = [...pageSections].filter(section => !section.hidden);
  currentSections.forEach(section => section.classList.add('page-exit-down'));
  clearTimeout(pageTransitionTimer);
  pageTransitionTimer = setTimeout(() => {
    currentSections.forEach(section => { section.hidden = true; section.classList.remove('page-exit-down'); });
    nextSections.forEach(section => { section.hidden = false; section.classList.add('page-enter-up'); });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pageTransitionTimer = setTimeout(() => nextSections.forEach(section => section.classList.remove('page-enter-up')), 420);
  }, 240);
  activePage = page;
  if (page === 'recommendations') loadRecommendations();
}

function updateAuthMode() {
  const signup = authMode === 'signup';
  authTitle.textContent = signup ? 'Create your account' : 'Sign in to Club Time';
  authIntro.textContent = signup ? 'Make a username and password to keep your Club Time profile on this computer.' : 'Enter the local username and password saved on this computer.';
  authConfirmField.hidden = !signup;
  authConfirmPassword.required = signup;
  authPassword.autocomplete = signup ? 'new-password' : 'current-password';
  authConfirmPassword.value = '';
  authSubmit.innerHTML = signup ? 'Create account <span>→</span>' : 'Sign in <span>→</span>';
  authSwitchPrompt.textContent = signup ? 'Already have a local account?' : 'Need a local account?';
  authSwitch.textContent = signup ? 'Sign in' : 'Sign up';
  authStatus.textContent = '';
  authStatus.className = 'status';
}

function openLocalProfile(mode) {
  authMode = mode;
  updateAuthMode();
  welcomeScreen.hidden = true;
  authScreen.hidden = false;
  authUsername.value = mode === 'signin' && loadLocalAuth() ? loadLocalAuth().username : '';
  authPassword.value = '';
  authUsername.focus();
}

welcomeSignup.addEventListener('click', () => openLocalProfile('signup'));
welcomeSignin.addEventListener('click', () => openLocalProfile('signin'));
authBack.addEventListener('click', () => { authScreen.hidden = true; welcomeScreen.hidden = false; });
authSwitch.addEventListener('click', () => { authMode = authMode === 'signup' ? 'signin' : 'signup'; updateAuthMode(); authUsername.focus(); });
authForm.addEventListener('submit', async event => {
  event.preventDefault();
  const cleanUsername = authUsername.value.trim();
  const password = authPassword.value;
  if (cleanUsername.length < 2) { authStatus.className = 'status error'; authStatus.textContent = 'Use a username with at least 2 characters.'; return; }
  if (password.length < 8) { authStatus.className = 'status error'; authStatus.textContent = 'Use a password with at least 8 characters.'; return; }
  if (authMode === 'signup' && password !== authConfirmPassword.value) { authStatus.className = 'status error'; authStatus.textContent = 'The passwords do not match.'; return; }
  authSubmit.disabled = true;
  try {
    const passwordHash = await hashPassword(password);
    const existing = loadLocalAuth();
    if (authMode === 'signup') {
      if (existing) { authStatus.className = 'status error'; authStatus.textContent = 'A local account already exists. Sign in or use the switch below.'; return; }
      saveLocalAuth(cleanUsername, passwordHash);
    } else if (!existing || existing.username !== cleanUsername || existing.passwordHash !== passwordHash) {
      authStatus.className = 'status error'; authStatus.textContent = 'That username or password is not correct on this computer.'; return;
    }
    setLocalSession(true);
    username.value = cleanUsername;
    saveSettings({ username: cleanUsername, school: profileSchool.value, address: profileAddress.value, interests: favoriteInterests.value, language: language.value, preferredTime: preferredTime.value, profilePicture: currentProfilePicture });
    authScreen.hidden = true;
    setPage('find');
    history.replaceState(null, '', '#find');
  } catch { authStatus.className = 'status error'; authStatus.textContent = 'This browser could not create the local password safely. Try again.'; }
  finally { authSubmit.disabled = false; }
});

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[character]));
}

function matchesSearch(club, query) {
  const words = `${club.name} ${club.summary} ${club.whoItsFor} ${club.school || ''} ${club.address || ''} ${(club.tags || []).join(' ')}`.toLowerCase().split(/\W+/).filter(Boolean);
  return query.split(/\s+/).filter(Boolean).every(part => words.some(word => word.includes(part) || part.includes(word)));
}

function clubCardMarkup(club) {
  return `<article class="club-card">
      <div class="card-top"><span class="club-badge creator-badge"><img class="creator-badge-image" src="${escapeHtml(creatorPictureFor(club))}" alt="${escapeHtml(creatorNameFor(club))} profile picture" /></span><div class="card-actions"><span class="unverified">${club.approvalStatus === 'pending' || (!club.sample && !club.approvalStatus) ? 'Awaiting adult approval' : club.sample ? 'Approved sample' : 'Unverified'}</span>${club.sample ? '' : `<button class="delete-button" type="button" data-delete-id="${escapeHtml(club.id)}">Delete</button>`}</div></div>
      <div class="creator-profile"><span>Creator username: ${escapeHtml(creatorNameFor(club))}</span></div>
      <h3>${escapeHtml(club.name)}</h3><p class="summary">${escapeHtml(club.summary)}</p><div class="difficulty-badge">Difficulty: ${escapeHtml(club.difficulty || 'Not provided yet')}</div>
      ${club.approvalStatus === 'pending' || (!club.sample && !club.approvalStatus) ? '<div class="approval-note">A school adult must approve this club before students should rely on its details.</div>' : ''}
      <div class="conclusion"><span>Club conclusion</span><p>${escapeHtml(club.conclusion || `I am ${club.name}: ${club.summary}`)}</p></div>
      ${club.originalDescription ? `<div class="original-description"><span>Publisher wrote</span><p>${escapeHtml(club.originalDescription)}</p></div>` : ''}
      <div class="location-details"><div><span>School</span><strong>${escapeHtml(club.school || 'Not provided yet')}</strong></div><div><span>School address</span><strong>${escapeHtml(club.address || 'Not provided yet')}</strong></div></div>
      <div class="fit"><span>Good for</span><strong>${escapeHtml(club.whoItsFor)}</strong></div>
      <div class="activities"><span>Try</span><div>${(club.activities || []).map(item => `<span class="pill">${escapeHtml(item)}</span>`).join('')}</div></div>
      <div class="meeting-details"><div><span>Time of day</span><strong>${escapeHtml(club.timeOfDay || 'Not provided yet')}</strong></div><div><span>Day(s)</span><strong>${escapeHtml(club.days || 'Not provided yet')}</strong></div><div><span>How long</span><strong>${escapeHtml(club.duration || 'Not provided yet')}</strong></div><div><span>Classroom</span><strong>${escapeHtml(club.classroom || 'Not provided yet')}</strong></div></div>
    </article>`;
}

function bindCardHover(container) {
  container.querySelectorAll('.club-card').forEach(card => {
    card.addEventListener('pointerenter', () => card.classList.add('card-hovered'));
    card.addEventListener('pointerleave', () => card.classList.remove('card-hovered'));
  });
}

function renderClubs() {
  const term = search.value.trim().toLowerCase();
  const allVisible = aiMatches ? aiMatches.map(id => clubs.find(club => club.id === id)).filter(Boolean) : clubs.filter(club => !term || matchesSearch(club, term));
  const totalPages = Math.max(1, Math.ceil(allVisible.length / CLUBS_PER_PAGE));
  currentClubPage = Math.min(currentClubPage, totalPages);
  const visible = allVisible.slice((currentClubPage - 1) * CLUBS_PER_PAGE, currentClubPage * CLUBS_PER_PAGE);
  count.textContent = `${allVisible.length} ${allVisible.length === 1 ? 'club' : 'clubs'}${totalPages > 1 ? ` · page ${currentClubPage} of ${totalPages}` : ''}`;
  clubsElement.innerHTML = visible.map(clubCardMarkup).join('');
  bindCardHover(clubsElement);
  clubPagination.innerHTML = totalPages > 1 ? `<button type="button" class="page-arrow" data-club-page="${Math.max(1, currentClubPage - 1)}" aria-label="Previous club page" ${currentClubPage === 1 ? 'disabled' : ''}>←</button>${Array.from({ length: totalPages }, (_, index) => { const page = index + 1; return `<button type="button" class="page-number${page === currentClubPage ? ' active' : ''}" data-club-page="${page}" aria-label="Club page ${page}" aria-current="${page === currentClubPage ? 'page' : 'false'}">${page}</button>`; }).join('')}<button type="button" class="page-arrow" data-club-page="${Math.min(totalPages, currentClubPage + 1)}" aria-label="Next club page" ${currentClubPage === totalPages ? 'disabled' : ''}>→</button>` : '';
  emptyState.hidden = allVisible.length > 0;
}

function renderRecommendations(ids) {
  const visible = ids.map(id => clubs.find(club => club.id === id)).filter(Boolean);
  recommendationCount.textContent = `${visible.length} ${visible.length === 1 ? 'club' : 'clubs'}`;
  recommendationClubs.innerHTML = visible.map(clubCardMarkup).join('');
  bindCardHover(recommendationClubs);
  recommendationEmpty.hidden = visible.length > 0;
}

const QUIZ_TYPES = {
  creative: { title: 'Creative makers', description: 'Try art, crafts, design, or a club where you can make something original.', tags: ['art', 'creative', 'design', 'maker'] },
  coding: { title: 'Coding and technology', description: 'Try coding, robotics, games, or projects that turn ideas into working solutions.', tags: ['coding', 'technology', 'projects', 'robotics'] },
  service: { title: 'Leadership and service', description: 'Try a club where you can help people, organize ideas, and make a difference at school.', tags: ['service', 'leadership', 'community', 'helping'] },
  sports: { title: 'Sports and active life', description: 'Try a club that gets you moving, practicing with a team, or exploring the outdoors.', tags: ['sports', 'fitness', 'outdoors', 'team'] }
};

const QUIZ_QUESTIONS = {
  creative: [{ question: 'Which tag creates the largest heading in HTML?', options: ['<h1>', '<p>', '<img>', '<br>'], answer: 0 }, { question: 'Which tool is commonly used to mix colors?', options: ['A ruler', 'A paint palette', 'A calculator', 'A stopwatch'], answer: 1 }, { question: 'What is a good first step for a design project?', options: ['Copy everything', 'Choose a goal', 'Skip planning', 'Delete your ideas'], answer: 1 }],
  coding: [{ question: 'Which language gives a webpage its structure?', options: ['HTML', 'CSS', 'JavaScript', 'SQL'], answer: 0 }, { question: 'What does a loop help a program do?', options: ['Repeat steps', 'Change a screen color only', 'Turn off the computer', 'Print a book'], answer: 0 }, { question: 'What is debugging?', options: ['Finding and fixing problems', 'Decorating a keyboard', 'Deleting every file', 'Writing a report'], answer: 0 }],
  service: [{ question: 'What is a helpful way to lead a group?', options: ['Listen to people', 'Ignore ideas', 'Do everything alone', 'Hide the plan'], answer: 0 }, { question: 'What does teamwork mean?', options: ['Working toward a shared goal', 'Competing with teammates', 'Avoiding communication', 'Choosing no goal'], answer: 0 }, { question: 'What should a service project start with?', options: ['Understanding a need', 'Guessing everything', 'Spreading rumors', 'Skipping permission'], answer: 0 }],
  sports: [{ question: 'Why is warming up useful?', options: ['It prepares your body', 'It ends practice', 'It replaces water', 'It guarantees a win'], answer: 0 }, { question: 'What helps a team improve?', options: ['Practice and communication', 'Blaming teammates', 'Skipping rules', 'Never resting'], answer: 0 }, { question: 'What is a healthy practice habit?', options: ['Drink water and listen to your body', 'Ignore pain', 'Never take breaks', 'Skip instructions'], answer: 0 }]
};

let selectedQuizSubject = '';

function renderQuizQuestions(subject) {
  clubQuizQuestions.innerHTML = QUIZ_QUESTIONS[subject].map((item, index) => `<fieldset><legend>${index + 1}. ${escapeHtml(item.question)}</legend>${item.options.map((option, optionIndex) => `<label><input type="radio" name="quiz-question-${index}" value="${optionIndex}" required /> ${escapeHtml(option)}</label>`).join('')}</fieldset>`).join('');
}

quizSubjects.addEventListener('click', event => {
  const button = event.target.closest('[data-quiz-subject]'); if (!button) return;
  selectedQuizSubject = button.dataset.quizSubject; quizSubjects.querySelectorAll('button').forEach(item => item.classList.toggle('active', item === button)); renderQuizQuestions(selectedQuizSubject); clubQuizForm.hidden = false; clubQuizResult.hidden = true; clubQuizClubs.hidden = true;
});

function showQuizResults(score, total) {
  const scores = Object.fromEntries(Object.keys(QUIZ_TYPES).map(type => [type, 0])); scores[selectedQuizSubject] = score;
  const topTypes = [QUIZ_TYPES[selectedQuizSubject]];
  const percent = Math.round((score / total) * 100); const grade = percent >= 80 ? 'Great start!' : percent >= 60 ? 'Nice effort!' : 'Keep exploring!';
  clubQuizResult.innerHTML = `<div class="quiz-result-heading"><span class="eyebrow">Step 3 · Your grade</span><h3>${grade} ${percent}% (${score}/${total})</h3><p class="quiz-grade-copy">Here are some club types related to your subject. A quiz score is just a starting point—try what interests you.</p></div>${topTypes.map(type => `<article class="quiz-type-card"><span class="block-kind">Try this</span><h4>${escapeHtml(type.title)}</h4><p>${escapeHtml(type.description)}</p></article>`).join('')}`;
  clubQuizResult.hidden = false;
  const tags = topTypes.flatMap(type => type.tags);
  const matches = clubs.filter(club => (club.tags || []).some(tag => tags.includes(String(tag).toLowerCase()))).slice(0, 4);
  clubQuizClubs.innerHTML = matches.map(clubCardMarkup).join('');
  clubQuizClubs.hidden = matches.length === 0;
  bindCardHover(clubQuizClubs);
  resetClubQuiz.hidden = false;
}

clubQuizForm.addEventListener('submit', event => {
  event.preventDefault();
  const questions = QUIZ_QUESTIONS[selectedQuizSubject]; const score = questions.reduce((total, question, index) => total + (Number(clubQuizForm.querySelector(`input[name="quiz-question-${index}"]:checked`)?.value) === question.answer ? 1 : 0), 0);
  showQuizResults(score, questions.length);
});
resetClubQuiz.addEventListener('click', () => { selectedQuizSubject = ''; clubQuizForm.reset(); clubQuizForm.hidden = true; clubQuizQuestions.innerHTML = ''; clubQuizResult.hidden = true; clubQuizClubs.hidden = true; quizSubjects.querySelectorAll('button').forEach(button => button.classList.remove('active')); });

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.checkValidity()) { form.reportValidity(); status.className = 'status error'; status.textContent = 'Please fill in every box before publishing.'; return; }
  const text = `Club name: ${clubName.value.trim()}\nDescription: ${description.value.trim()}\nTime of day: ${timeOfDay.value.trim()}\nDay(s): ${days.value.trim()}\nDuration: ${duration.value.trim()}\nClassroom: ${classroom.value.trim()}\nDifficulty: ${clubDifficulty.value}`;
  publishButton.disabled = true; status.className = 'status thinking'; status.textContent = 'Thinking…';
  try {
    const response = await fetch('/api/organize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ description: text, school: school.value.trim(), address: address.value.trim() }) });
    const club = await response.json();
    if (!response.ok) {
      if (club.blocked) { safetyModal.hidden = false; return; }
      throw new Error(club.error?.message || club.error || 'Something went wrong.');
    }
    const creatorSettings = loadSettings();
    clubs = [addClub({ ...club, difficulty: clubDifficulty.value, creatorName: creatorSettings.username || 'Club creator', creatorProfilePicture: creatorSettings.profilePicture }), ...clubs]; renderClubs(); form.reset(); clubDifficulty.value = 'Beginner'; status.className = 'status success'; status.textContent = 'Published! Your club is now awaiting adult approval.'; setPage('find');
    setTimeout(() => document.querySelector('.clubs-section').scrollIntoView({ behavior: 'smooth', block: 'start' }), 260);
  } catch (error) { status.className = 'status error'; status.textContent = error.message; }
  finally { publishButton.disabled = false; }
});

function handleClubCardClick(event) {
  const button = event.target.closest('[data-delete-id]');
  if (!button) return;
  pendingDeleteId = button.dataset.deleteId;
  confirmTitle.textContent = 'Are you sure?';
  confirmCopy.textContent = 'This will remove the club from this computer\'s saved list.';
  confirmDelete.textContent = 'Yes, continue';
  deleteModal.hidden = false;
}

clubsElement.addEventListener('click', handleClubCardClick);
recommendationClubs.addEventListener('click', handleClubCardClick);

cancelDelete.addEventListener('click', () => { pendingDeleteId = null; deleteModal.hidden = true; });
closeSafety.addEventListener('click', () => { safetyModal.hidden = true; description.focus(); });
pageLinks.forEach(link => link.addEventListener('click', event => { event.preventDefault(); setPage(link.dataset.pageLink); history.replaceState(null, '', `#${link.dataset.pageLink}`); }));
confirmDelete.addEventListener('click', () => {
  if (confirmDelete.textContent === 'Yes, continue') {
    confirmTitle.textContent = 'Are you for real?';
    confirmCopy.textContent = 'The club will be deleted and cannot be restored from this screen.';
    confirmDelete.textContent = 'Yes, delete it';
    return;
  }
  clubs = deleteClub(pendingDeleteId); aiMatches = null; deleteModal.hidden = true; pendingDeleteId = null; renderClubs(); status.className = 'status success'; status.textContent = 'The club was deleted from this computer.';
});
signOut.addEventListener('click', () => {
  setLocalSession(false);
  authMode = 'signin';
  updateAuthMode();
  authScreen.hidden = true;
  welcomeScreen.hidden = false;
  history.replaceState(null, '', '#find');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

search.addEventListener('input', () => {
  aiMatches = null;
  currentClubPage = 1;
  const query = search.value.trim();
  if (query.length >= 2) rememberSearch(query, clubs.filter(club => matchesSearch(club, query.toLowerCase())));
  searchStatus.textContent = 'Type normally for an instant search, or use Find with AI to search by meaning.';
  renderClubs();
});
searchForm.addEventListener('submit', async event => {
  event.preventDefault();
  const query = search.value.trim();
  if (query.length < 2) { searchStatus.textContent = 'Type an interest or activity first.'; return; }
  currentClubPage = 1;
  rememberSearch(query, clubs.filter(club => matchesSearch(club, query.toLowerCase())));
  semanticButton.disabled = true; semanticButton.innerHTML = 'Thinking…'; searchStatus.textContent = 'AI is looking for similar meanings…';
  try {
    const response = await fetch('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, clubs }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message || result.error || 'Something went wrong.');
    aiMatches = result.ids; renderClubs(); searchStatus.textContent = aiMatches.length ? `AI found ${aiMatches.length} club${aiMatches.length === 1 ? '' : 's'} that may fit “${query}”.` : `AI could not find a close match for “${query}”.`;
  } catch (error) {
    aiMatches = null;
    renderClubs();
    const localCount = clubs.filter(club => !query || matchesSearch(club, query.toLowerCase())).length;
    searchStatus.textContent = localCount ? `AI is unavailable, so these ${localCount} local match${localCount === 1 ? '' : 'es'} are shown.` : error.message;
  }
  finally { semanticButton.disabled = false; semanticButton.innerHTML = 'Find with AI <span>→</span>'; }
});
profilePicture.addEventListener('change', () => {
  const file = profilePicture.files?.[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 500 * 1024) {
    profilePicture.value = '';
    settingsStatus.className = 'status error';
    settingsStatus.textContent = 'Choose a PNG, JPG, or WEBP image no larger than 500 KB.';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (!validProfilePicture(reader.result)) { settingsStatus.className = 'status error'; settingsStatus.textContent = 'That image could not be used.'; return; }
    currentProfilePicture = reader.result;
    showProfilePicturePreview(currentProfilePicture);
  };
  reader.readAsDataURL(file);
});
settingsForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!username.value.trim()) {
    settingsStatus.className = 'status error';
    settingsStatus.textContent = 'Choose a username so Club Time can save your local profile.';
    username.focus();
    return;
  }
  saveSettings({ username: username.value, school: profileSchool.value, address: profileAddress.value, interests: favoriteInterests.value, language: language.value, preferredTime: preferredTime.value, profilePicture: currentProfilePicture });
  applyLanguage(language.value);
  welcomeScreen.hidden = true;
  settingsStatus.className = 'status success';
  settingsStatus.textContent = 'Your settings were saved on this computer.';
});
async function loadRecommendations() {
  const profile = loadSearchProfile();
  if (!profile.interests.length) { recommendationStatus.textContent = 'Search for a few interests first, then come back here.'; renderRecommendations([]); return; }
  recommendationStatus.textContent = 'Thinking…';
  try {
    const response = await fetch('/api/recommend', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ interests: profile.interests, searchedClubIds: profile.searchedClubIds, clubs: clubCatalog() }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message || result.error || 'Recommendations are unavailable.');
    renderRecommendations(result.ids); recommendationStatus.textContent = result.ids.length ? 'These clubs may fit your interests.' : 'No close club matches yet.';
  } catch (error) {
    const localIds = localRecommendations(profile); renderRecommendations(localIds);
    recommendationStatus.textContent = localIds.length ? 'These local matches are shown because AI is unavailable.' : error.message;
  }
}
document.querySelector('#reset-button').addEventListener('click', () => { clubs = resetClubs(); search.value = ''; aiMatches = null; renderClubs(); status.className = 'status'; status.textContent = ''; searchStatus.textContent = 'Type normally for an instant search, or use Find with AI to search by meaning.'; });
clubPagination.addEventListener('click', event => {
  const button = event.target.closest('[data-club-page]');
  if (!button || button.disabled) return;
  currentClubPage = Number(button.dataset.clubPage) || 1;
  renderClubs();
  clubsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
setPage(location.hash === '#publish' ? 'publish' : location.hash === '#recommendations' ? 'recommendations' : location.hash === '#lessons' ? 'lessons' : location.hash === '#studio' ? 'studio' : location.hash === '#settings' ? 'settings' : location.hash === '#safety' ? 'safety' : 'find');
renderClubs();

// Learning workspace: lessons are local-first, while the AI coach can draft new blocks.
const lessonLibrary = document.querySelector('#lesson-library');
const lessonViewer = document.querySelector('#lesson-viewer');
const lessonSearch = document.querySelector('#lesson-search');
const lessonCount = document.querySelector('#lesson-count');
const lessonLeaderboardList = document.querySelector('#lesson-leaderboard-list');
const lessonsSection = document.querySelector('#lessons');
const lessonToolbar = document.querySelector('.lesson-toolbar');
const lessonTitle = document.querySelector('#lesson-title');
const lessonSubject = document.querySelector('#lesson-subject');
const lessonDescription = document.querySelector('#lesson-description');
const lessonCanvas = document.querySelector('#lesson-canvas');
const canvasTitle = document.querySelector('#canvas-title');
const blockCount = document.querySelector('#block-count');
const studioStatus = document.querySelector('#studio-status');
const aiForm = document.querySelector('#ai-form');
const aiRequest = document.querySelector('#ai-request');
const aiMessages = document.querySelector('#ai-messages');
const aiToneBadge = document.querySelector('#ai-tone-badge');
const viewerPreviewTitle = document.querySelector('#viewer-preview-title');
const viewerPreviewStep = document.querySelector('#viewer-preview-step');
const viewerScreen = document.querySelector('#viewer-screen');
const runLesson = document.querySelector('#run-lesson');
const studioLessonList = document.querySelector('#studio-lesson-list');
const newStudioLessonButton = document.querySelector('#new-studio-lesson');
const studioBackToLibrary = document.querySelector('#studio-back-to-library');
const publishLessonButton = document.querySelector('#publish-lesson');
let lessons = loadLessons();
let studioBlocks = [];
let studioTone = 'serious';
let viewerBlockIndex = 0;
let draggedStudioIndex = null;
let studioEditingId = null;
let studioEditing = false;

function lessonBlock(block, editable = false, index = 0) {
  const title = escapeHtml(block.title || 'Untitled block');
  if (editable) {
    if (block.type === 'quiz') return `<article class="studio-block" draggable="true" data-block-index="${index}"><div class="block-top"><span class="drag-handle" draggable="true" title="Drag to reorder">⋮⋮</span><span class="block-kind">Quiz</span><button type="button" class="remove-block" data-remove-block="${index}">Remove</button></div><input data-block-field="title" value="${title}" placeholder="Quiz title" /><input data-block-field="question" value="${escapeHtml(block.question || '')}" placeholder="Question" /><div class="quiz-options">${(block.options || ['', '', '', '']).map((option, optionIndex) => `<input data-block-option="${optionIndex}" value="${escapeHtml(option)}" placeholder="Answer ${String.fromCharCode(65 + optionIndex)}" />`).join('')}</div><label class="correct-answer-label">Which answer is right?<select data-block-field="answer">${(block.options || ['', '', '', '']).map((option, optionIndex) => `<option value="${optionIndex}" ${Number(block.answer) === optionIndex ? 'selected' : ''}>${String.fromCharCode(65 + optionIndex)}${option ? ` — ${escapeHtml(option)}` : ''}</option>`).join('')}</select></label></article>`;
    if (block.type === 'checklist') return `<article class="studio-block" draggable="true" data-block-index="${index}"><div class="block-top"><span class="drag-handle" draggable="true" title="Drag to reorder">⋮⋮</span><span class="block-kind">Checklist</span><button type="button" class="remove-block" data-remove-block="${index}">Remove</button></div><input data-block-field="title" value="${title}" placeholder="Checklist title" /><textarea data-block-field="items" rows="4" placeholder="One step per line">${escapeHtml((block.items || []).join('\n'))}</textarea></article>`;
    if (block.type === 'image') return `<article class="studio-block" draggable="true" data-block-index="${index}"><div class="block-top"><span class="drag-handle" draggable="true" title="Drag to reorder">⋮⋮</span><span class="block-kind">Image</span><button type="button" class="remove-block" data-remove-block="${index}">Remove</button></div><input data-block-field="title" value="${title}" placeholder="Image title" /><input data-block-field="alt" value="${escapeHtml(block.alt || '')}" placeholder="Describe the image" /><label class="image-upload-label" for="studio-image-${index}">Upload your image<input id="studio-image-${index}" type="file" data-block-image accept="image/png,image/jpeg,image/webp" /></label>${block.image ? `<img class="studio-image-preview" src="${block.image}" alt="${escapeHtml(block.alt || '')}" />` : '<div class="image-empty">Choose a PNG, JPG, or WEBP image.</div>'}</article>`;
    if (block.type === 'code') return `<article class="studio-block" draggable="true" data-block-index="${index}"><div class="block-top"><span class="drag-handle" draggable="true" title="Drag to reorder">⋮⋮</span><span class="block-kind">Live code</span><button type="button" class="remove-block" data-remove-block="${index}">Remove</button></div><input data-block-field="title" value="${title}" placeholder="Code block title" /><textarea class="code-editor" data-block-field="code" rows="7" spellcheck="false" placeholder="Type HTML here; the preview updates automatically">${escapeHtml(block.code || '')}</textarea><div class="code-preview" data-code-preview="${index}"></div></article>`;
    return `<article class="studio-block" draggable="true" data-block-index="${index}"><div class="block-top"><span class="drag-handle" draggable="true" title="Drag to reorder">⋮⋮</span><span class="block-kind">Text</span><button type="button" class="remove-block" data-remove-block="${index}">Remove</button></div><input data-block-field="title" value="${title}" placeholder="Text block title" /><textarea data-block-field="body" rows="5" placeholder="Explain the idea in your own words">${escapeHtml(block.body || '')}</textarea></article>`;
  }
  if (block.type === 'quiz') return `<article class="lesson-block lesson-quiz"><span class="block-kind">Quick check</span><h3>${title}</h3><p>${escapeHtml(block.question || '')}</p><div class="lesson-answers">${(block.options || []).map((option, optionIndex) => `<button type="button" data-answer="${optionIndex}" data-correct="${optionIndex === Number(block.answer)}">${escapeHtml(option)}</button>`).join('')}</div><div class="answer-feedback" aria-live="polite"></div></article>`;
  if (block.type === 'checklist') return `<article class="lesson-block"><span class="block-kind">Try it</span><h3>${title}</h3><div class="lesson-checklist">${(block.items || []).map(item => `<label><input type="checkbox" /> <span>${escapeHtml(item)}</span></label>`).join('')}</div></article>`;
  if (block.type === 'image') return `<article class="lesson-block lesson-image-block"><span class="block-kind">Visual</span><h3>${title}</h3>${block.image ? `<img class="lesson-image" src="${block.image}" alt="${escapeHtml(block.alt || title)}" />` : '<p>This image block is waiting for a picture from its creator.</p>'}</article>`;
  if (block.type === 'code') return `<article class="lesson-block" data-code-preview-source="${escapeHtml(block.code || '')}"><span class="block-kind">Interactive example</span><h3>${title}</h3><p>Explore the example below.</p><div class="code-preview"></div></article>`;
  return `<article class="lesson-block"><span class="block-kind">Lesson note</span><h3>${title}</h3><p>${escapeHtml(block.body || '')}</p></article>`;
}

function renderStudio() {
  document.querySelector('#studio').classList.toggle('studio-editing', studioEditing);
  canvasTitle.textContent = lessonTitle.value.trim() || 'Untitled lesson';
  blockCount.textContent = `${studioBlocks.length} ${studioBlocks.length === 1 ? 'block' : 'blocks'}`;
  lessonCanvas.innerHTML = studioBlocks.length ? studioBlocks.map((block, index) => lessonBlock(block, true, index)).join('') : '<div class="canvas-empty"><span>✦</span><h3>Your lesson starts here</h3><p>Choose a block from the toolbox, or ask the AI coach to create one for you.</p></div>';
  renderCodePreviews(lessonCanvas);
  renderStudioLessonList();
  renderViewerPreview();
}

function renderCodePreviews(container) {
  container.querySelectorAll('.lesson-block, .studio-block').forEach(card => {
    const code = card.querySelector('[data-block-field="code"]')?.value ?? card.dataset.codePreviewSource;
    const preview = card.querySelector('.code-preview');
    if (!preview || code === undefined) return;
    preview.innerHTML = '';
    const frame = document.createElement('iframe'); frame.setAttribute('sandbox', 'allow-scripts'); frame.className = 'code-frame'; frame.title = 'Automatic code preview'; frame.srcdoc = code; preview.appendChild(frame);
  });
}

function renderViewerPreview(reset = false) {
  viewerPreviewTitle.textContent = lessonTitle.value.trim() || 'Untitled lesson';
  if (reset) viewerBlockIndex = 0;
  if (!studioBlocks.length) {
    viewerPreviewStep.textContent = 'Ready to run';
    viewerScreen.innerHTML = '<div class="viewer-empty"><span>▶</span><h3>Your learner view appears here</h3><p>Add blocks, then press Run lesson to preview it from the beginning.</p></div>';
    return;
  }
  viewerBlockIndex = Math.min(viewerBlockIndex, studioBlocks.length - 1);
  const progress = ((viewerBlockIndex + 1) / studioBlocks.length) * 100;
  viewerPreviewStep.textContent = `Block ${viewerBlockIndex + 1} of ${studioBlocks.length}`;
  viewerScreen.innerHTML = `<div class="viewer-lesson-progress"><span style="width:${progress}%"></span></div><div class="viewer-block">${lessonBlock(studioBlocks[viewerBlockIndex])}</div><div class="viewer-controls"><button type="button" id="viewer-prev" ${viewerBlockIndex === 0 ? 'disabled' : ''}>← Previous</button><button type="button" id="viewer-next" ${viewerBlockIndex === studioBlocks.length - 1 ? 'disabled' : ''}>Next →</button></div>`;
  renderCodePreviews(viewerScreen);
}

function renderLessonLibrary() {
  const query = lessonSearch.value.trim().toLowerCase();
  const visible = lessons.filter(lesson => !query || `${lesson.title} ${lesson.subject} ${lesson.description}`.toLowerCase().includes(query));
  lessonCount.textContent = `${visible.length} ${visible.length === 1 ? 'lesson' : 'lessons'}`;
  lessonLibrary.innerHTML = visible.length ? visible.map(lesson => `<article class="lesson-card"><div class="lesson-card-top"><span class="lesson-subject">${escapeHtml(lesson.subject || 'Learning')}</span><span class="lesson-block-total">${lesson.blocks.length} blocks</span></div><h3>${escapeHtml(lesson.title)} ${lesson.published ? '<span class="published-badge">Published</span>' : ''}</h3><p>${escapeHtml(lesson.description || 'A Club Time lesson.')}</p><div class="lesson-card-footer"><span>${escapeHtml(lesson.createdBy || 'Club Time creator')}</span><button type="button" data-open-lesson="${escapeHtml(lesson.id)}">Open lesson →</button></div></article>`).join('') : '<p class="empty">No lessons match yet. Try another search or make one in Lessons Studio.</p>';
}

function renderLessonLeaderboard() {
  const ranked = loadLessonProgress().users.map(user => ({ ...user, completedCount: user.completedLessonIds.length })).sort((left, right) => right.completedCount - left.completedCount || left.name.localeCompare(right.name));
  lessonLeaderboardList.innerHTML = ranked.length ? ranked.slice(0, 10).map((user, index) => `<div class="leaderboard-row"><span class="leaderboard-rank">${index + 1}</span><strong>${escapeHtml(user.name)}</strong><span>${user.completedCount} ${user.completedCount === 1 ? 'lesson' : 'lessons'}${index === 0 ? ' · 🏆 Champion' : ''}</span></div>`).join('') : '<p class="leaderboard-empty">No lessons completed yet. Open a lesson and mark it complete to start.</p>';
}

function currentUsername() {
  return (loadLocalAuth()?.username || loadSettings().username || 'You').trim() || 'You';
}

function renderStudioLessonList() {
  if (!studioLessonList) return;
  const owner = currentUsername();
  const editableLessons = lessons.filter(lesson => !lesson.sample && (lesson.createdBy === owner || lesson.createdBy === 'You'));
  studioLessonList.innerHTML = editableLessons.length ? editableLessons.map(lesson => `<div class="studio-lesson-row ${lesson.id === studioEditingId ? 'active' : ''}" data-edit-lesson="${escapeHtml(lesson.id)}"><div><strong>${escapeHtml(lesson.title || 'Untitled lesson')} ${lesson.published ? '<span class="published-badge">Published</span>' : ''}</strong><span>${escapeHtml(lesson.subject || 'Learning')} · ${lesson.blocks.length} blocks · Saved for ${escapeHtml(owner)}</span></div><button type="button">Open lesson →</button></div>`).join('') : '<p class="studio-library-empty">No saved lessons yet for this username. Choose a template above or make a new lesson.</p>';
}

function openLesson(lesson) {
  if (!lesson) return;
  lessonsSection.classList.add('lesson-open'); lessonToolbar.hidden = true;
  lessonViewer.hidden = false;
  const currentLearner = loadSettings().username || 'You';
  const completed = loadLessonProgress().users.some(user => user.name === currentLearner && user.completedLessonIds.includes(lesson.id));
  lessonViewer.innerHTML = `<div class="lesson-viewer-heading"><button type="button" class="text-button" id="close-lesson">← Back to lessons</button><span class="lesson-subject">${escapeHtml(lesson.subject || 'Learning')}</span><h2>${escapeHtml(lesson.title)}</h2><p>${escapeHtml(lesson.description || '')}</p><div class="lesson-completion"><button type="button" class="complete-lesson" data-complete-lesson="${escapeHtml(lesson.id)}" ${completed ? 'disabled' : ''}>${completed ? 'Completed ✓' : 'Mark lesson complete'}</button><span>Complete it once to count it on the leaderboard.</span></div></div>${lesson.blocks.map(block => lessonBlock(block)).join('')}`;
  renderCodePreviews(lessonViewer);
  lessonLibrary.hidden = true;
  document.querySelector('#close-lesson').addEventListener('click', () => { lessonViewer.hidden = true; lessonLibrary.hidden = false; lessonToolbar.hidden = false; lessonsSection.classList.remove('lesson-open'); });
}

function newStudioLesson() {
  setPage('studio'); history.replaceState(null, '', '#studio');
  studioEditing = true;
  studioEditingId = null; lessonTitle.value = ''; lessonSubject.value = ''; lessonDescription.value = ''; studioBlocks = []; studioTone = 'serious';
  document.querySelectorAll('.tone-button').forEach(button => button.classList.toggle('active', button.dataset.tone === studioTone));
  aiToneBadge.textContent = 'Serious'; renderStudio();
}

const lessonTemplates = {
  quiz: { title: 'Quick quiz lesson', subject: 'Learning skills', description: 'A short lesson with notes and a quiz learners can grade.', tone: 'fun', blocks: [{ type: 'text', title: 'Start with one idea', body: 'Explain the main idea in a few clear sentences. Add an example learners can remember.' }, { type: 'quiz', title: 'Check your understanding', question: 'What is the most important idea from this lesson?', options: ['The main idea', 'A random detail', 'Something unrelated', 'I am not sure yet'], answer: 0 }] },
  study: { title: 'Study guide', subject: 'Learning skills', description: 'Break a subject into a simple explanation, steps, and a reflection.', tone: 'serious', blocks: [{ type: 'text', title: 'What to learn', body: 'Write the key concept here and explain it in student-friendly language.' }, { type: 'checklist', title: 'Practice steps', items: ['Read the key idea', 'Try one example', 'Explain it in your own words', 'Reflect on what still feels confusing'] }] },
  project: { title: 'Project lesson', subject: 'Projects', description: 'Guide learners through a small project from idea to reflection.', tone: 'fun', blocks: [{ type: 'text', title: 'Project goal', body: 'Describe what learners will make, investigate, or share by the end.' }, { type: 'checklist', title: 'Build it', items: ['Choose a focused idea', 'Make a first version', 'Ask for feedback', 'Improve and share'] }, { type: 'text', title: 'Reflect', body: 'What worked? What would you try differently next time?' }] }
};

function useLessonTemplate(templateName) {
  const template = lessonTemplates[templateName];
  if (!template) return;
  studioEditing = true;
  studioEditingId = null;
  lessonTitle.value = template.title;
  lessonSubject.value = template.subject;
  lessonDescription.value = template.description;
  studioTone = template.tone;
  studioBlocks = JSON.parse(JSON.stringify(template.blocks));
  document.querySelectorAll('.tone-button').forEach(button => button.classList.toggle('active', button.dataset.tone === studioTone));
  aiToneBadge.textContent = studioTone === 'fun' ? 'Fun' : 'Serious';
  studioStatus.className = 'status success';
  studioStatus.textContent = 'Template loaded. Edit it, then save your lesson.';
  renderStudio();
}

function addStudioBlock(type, data = {}) {
  const defaults = { text: { type, title: 'New lesson note', body: 'Write an explanation, example, or story here.' }, image: { type, title: 'A helpful picture', alt: '', image: '' }, quiz: { type, title: 'Quick check', question: 'What should learners remember?', options: ['The first idea', 'A different idea', 'Another idea', 'One more idea'], answer: 0 }, code: { type, title: 'Try it yourself', code: '<h2>Hello, learner!</h2>\n<p>Edit this code and run it.</p>' }, checklist: { type, title: 'Steps to try', items: ['Choose a goal', 'Try one small step', 'Reflect on what you learned'] } };
  studioBlocks.push({ ...defaults[type], ...data }); renderStudio();
}

function editStudioLesson(lesson) {
  if (!lesson) return;
  studioEditing = true;
  studioEditingId = lesson.id; lessonTitle.value = lesson.title || ''; lessonSubject.value = lesson.subject || ''; lessonDescription.value = lesson.description || ''; studioTone = lesson.tone || 'serious'; studioBlocks = JSON.parse(JSON.stringify(lesson.blocks || []));
  document.querySelectorAll('.tone-button').forEach(button => button.classList.toggle('active', button.dataset.tone === studioTone));
  aiToneBadge.textContent = studioTone === 'fun' ? 'Fun' : 'Serious'; setPage('studio'); history.replaceState(null, '', '#studio'); renderStudio();
}

document.querySelectorAll('[data-add-block]').forEach(button => button.addEventListener('click', () => addStudioBlock(button.dataset.addBlock)));
document.querySelectorAll('.tone-button').forEach(button => button.addEventListener('click', () => { studioTone = button.dataset.tone; document.querySelectorAll('.tone-button').forEach(item => item.classList.toggle('active', item === button)); aiToneBadge.textContent = studioTone === 'fun' ? 'Fun' : 'Serious'; }));
lessonTitle.addEventListener('input', () => { canvasTitle.textContent = lessonTitle.value.trim() || 'Untitled lesson'; renderViewerPreview(); });
lessonSearch.addEventListener('input', renderLessonLibrary);
lessonLibrary.addEventListener('click', event => { const button = event.target.closest('[data-open-lesson]'); if (button) openLesson(lessons.find(lesson => lesson.id === button.dataset.openLesson)); });
studioLessonList.addEventListener('click', event => { const button = event.target.closest('[data-edit-lesson]'); if (button) editStudioLesson(lessons.find(lesson => lesson.id === button.dataset.editLesson)); });
document.querySelectorAll('[data-lesson-template]').forEach(button => button.addEventListener('click', () => useLessonTemplate(button.dataset.lessonTemplate)));
studioBackToLibrary.addEventListener('click', () => { studioEditing = false; renderStudio(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
document.querySelector('[data-page-link="studio"]').addEventListener('click', () => { studioEditing = false; renderStudio(); });
document.querySelector('#new-lesson-from-library').addEventListener('click', newStudioLesson);
newStudioLessonButton.addEventListener('click', newStudioLesson);
lessonCanvas.addEventListener('input', event => {
  const card = event.target.closest('[data-block-index]'); if (!card) return;
  const block = studioBlocks[Number(card.dataset.blockIndex)]; if (!block) return;
  if (event.target.dataset.blockOption !== undefined) {
    block.options[Number(event.target.dataset.blockOption)] = event.target.value;
    const answerSelect = card.querySelector('select[data-block-field="answer"]');
    if (answerSelect) {
      const selectedAnswer = String(block.answer ?? 0);
      answerSelect.innerHTML = block.options.map((option, optionIndex) => `<option value="${optionIndex}">${String.fromCharCode(65 + optionIndex)}${option ? ` — ${escapeHtml(option)}` : ''}</option>`).join('');
      answerSelect.value = selectedAnswer;
    }
    return;
  }
  const field = event.target.dataset.blockField; if (field === 'items') block.items = event.target.value.split('\n').map(item => item.trim()).filter(Boolean); else if (field) block[field] = event.target.value;
  if (field === 'code') renderCodePreviews(lessonCanvas);
});
lessonCanvas.addEventListener('change', event => {
  const upload = event.target.closest('[data-block-image]'); if (!upload || !upload.files?.[0]) return;
  const file = upload.files[0]; if (file.size > 700000) { studioStatus.className = 'status error'; studioStatus.textContent = 'Please choose an image under 700 KB.'; upload.value = ''; return; }
  const reader = new FileReader(); reader.onload = () => { const block = studioBlocks[Number(upload.closest('[data-block-index]').dataset.blockIndex)]; if (block) { block.image = reader.result; studioStatus.className = 'status success'; studioStatus.textContent = 'Image added to this block.'; renderStudio(); } }; reader.readAsDataURL(file);
});
lessonCanvas.addEventListener('click', event => {
  const remove = event.target.closest('[data-remove-block]'); if (remove) { studioBlocks.splice(Number(remove.dataset.removeBlock), 1); renderStudio(); return; }
});
lessonCanvas.addEventListener('dragstart', event => {
  const card = event.target.closest('[data-block-index]'); if (!card) return;
  draggedStudioIndex = Number(card.dataset.blockIndex); card.classList.add('dragging'); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', String(draggedStudioIndex));
});
lessonCanvas.addEventListener('dragover', event => {
  const card = event.target.closest('[data-block-index]'); if (!card) return;
  event.preventDefault(); card.classList.add('drag-over');
});
lessonCanvas.addEventListener('dragleave', event => event.target.closest('[data-block-index]')?.classList.remove('drag-over'));
lessonCanvas.addEventListener('drop', event => {
  const card = event.target.closest('[data-block-index]'); if (!card || draggedStudioIndex === null) return;
  event.preventDefault(); const targetIndex = Number(card.dataset.blockIndex); const rect = card.getBoundingClientRect(); const dropAfter = event.clientY > rect.top + rect.height / 2; const [moved] = studioBlocks.splice(draggedStudioIndex, 1); let insertionIndex = targetIndex + (dropAfter ? 1 : 0); if (draggedStudioIndex < insertionIndex) insertionIndex -= 1; studioBlocks.splice(Math.max(0, insertionIndex), 0, moved); draggedStudioIndex = null; renderStudio();
});
lessonCanvas.addEventListener('dragend', () => { draggedStudioIndex = null; lessonCanvas.querySelectorAll('.dragging,.drag-over').forEach(card => card.classList.remove('dragging', 'drag-over')); });
viewerScreen.addEventListener('click', event => {
  if (event.target.closest('#viewer-prev')) { viewerBlockIndex = Math.max(0, viewerBlockIndex - 1); renderViewerPreview(); }
  if (event.target.closest('#viewer-next')) { viewerBlockIndex = Math.min(studioBlocks.length - 1, viewerBlockIndex + 1); renderViewerPreview(); }
  const answer = event.target.closest('[data-answer]'); if (answer) { const feedback = answer.parentElement.nextElementSibling; const correct = answer.dataset.correct === 'true'; feedback.textContent = correct ? 'Nice work! That is correct.' : 'Not quite yet. Read the note and try again.'; feedback.className = `answer-feedback ${correct ? 'correct' : 'try-again'}`; }
});
runLesson.addEventListener('click', () => { viewerBlockIndex = 0; renderViewerPreview(true); viewerScreen.classList.remove('viewer-reset'); void viewerScreen.offsetWidth; viewerScreen.classList.add('viewer-reset'); });
lessonViewer.addEventListener('click', event => {
  const answer = event.target.closest('[data-answer]'); if (answer) { const feedback = answer.parentElement.nextElementSibling; const correct = answer.dataset.correct === 'true'; feedback.textContent = correct ? 'Nice work! That is correct.' : 'Not quite yet. Read the note and try again.'; feedback.className = `answer-feedback ${correct ? 'correct' : 'try-again'}`; }
  const complete = event.target.closest('[data-complete-lesson]'); if (complete) { const result = recordLessonCompletion(loadSettings().username || 'You', complete.dataset.completeLesson); complete.disabled = true; complete.textContent = result.added ? 'Completed ✓' : 'Already completed ✓'; renderLessonLeaderboard(); }
});
function saveStudioLesson(publish = false) {
  const title = lessonTitle.value.trim(); if (!title) { studioStatus.className = 'status error'; studioStatus.textContent = 'Give your lesson a title first.'; lessonTitle.focus(); return; }
  const owner = currentUsername();
  const lessonData = { title, subject: lessonSubject.value.trim() || 'Learning', description: lessonDescription.value.trim() || 'A lesson made in Club Time Studio.', tone: studioTone, createdBy: owner, blocks: studioBlocks.length ? studioBlocks : [{ type: 'text', title: 'Welcome', body: 'Start learning here.' }] };
  let saved;
  if (studioEditingId) { const existing = lessons.find(lesson => lesson.id === studioEditingId); saved = existing ? { ...existing, ...lessonData, published: publish || existing.published === true, publishedAt: publish ? new Date().toISOString() : existing.publishedAt, updatedAt: new Date().toISOString() } : null; if (saved) saveLessons(lessons.map(lesson => lesson.id === studioEditingId ? saved : lesson)); }
  if (!saved) { saved = addLesson({ ...lessonData, published: publish }); studioEditingId = saved.id; }
  lessons = loadLessons(); renderLessonLibrary(); renderStudioLessonList(); studioStatus.className = 'status success'; studioStatus.textContent = publish ? `Published “${saved.title}” for ${owner}. Learners can open it from Lessons.` : `Saved “${saved.title}” for ${owner}. You can reopen it from Your lessons.`;
}
document.querySelector('#save-lesson').addEventListener('click', () => saveStudioLesson(false));
publishLessonButton.addEventListener('click', () => saveStudioLesson(true));
aiForm.addEventListener('submit', async event => {
  event.preventDefault(); const request = aiRequest.value.trim(); if (!request) return;
  const userMessage = document.createElement('div'); userMessage.className = 'ai-message ai-message-user'; userMessage.textContent = request; aiMessages.appendChild(userMessage); aiRequest.value = '';
  const thinking = document.createElement('div'); thinking.className = 'ai-message ai-message-bot'; thinking.textContent = 'Thinking…'; aiMessages.appendChild(thinking); aiMessages.scrollTop = aiMessages.scrollHeight;
  try {
    const response = await fetch('/api/lesson-ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ request, tone: studioTone, lesson: { title: lessonTitle.value, subject: lessonSubject.value, description: lessonDescription.value, blocks: studioBlocks } }) });
    const result = await response.json(); if (!response.ok) throw new Error(result.error?.message || result.error || 'The AI coach is unavailable.');
    thinking.textContent = result.reply || 'I added that to your lesson.'; const newBlocks = Array.isArray(result.blocks) ? result.blocks : (result.block ? [result.block] : []); if (newBlocks.length) { studioBlocks.push(...newBlocks); renderStudio(); }
  } catch (error) { thinking.textContent = `${error.message} You can still use the toolbox to build this lesson.`; }
  aiMessages.scrollTop = aiMessages.scrollHeight;
});
if (location.hash === '#lessons' || location.hash === '#studio') { setPage(location.hash.slice(1)); }
renderLessonLibrary(); renderLessonLeaderboard(); renderStudio();
