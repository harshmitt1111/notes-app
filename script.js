const usersKey = "simple-notes-users";
const activeUserKey = "simple-notes-active-user";
const notesKeyPrefix = "simple-notes-notes-";

const signupForm = document.getElementById("signup-form");
const loginForm = document.getElementById("login-form");
const noteForm = document.getElementById("note-form");
const notesList = document.getElementById("notes-list");
const profileText = document.getElementById("profile-text");
const logoutButton = document.getElementById("logout-button");
const tabs = document.querySelectorAll(".tab");
const template = document.getElementById("note-template");

let activeUser = JSON.parse(localStorage.getItem(activeUserKey) || "null");

function getUsers() {
  return JSON.parse(localStorage.getItem(usersKey) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(usersKey, JSON.stringify(users));
}

function getNotes() {
  if (!activeUser) return [];
  return JSON.parse(localStorage.getItem(`${notesKeyPrefix}${activeUser.email}`) || "[]");
}

function saveNotes(notes) {
  localStorage.setItem(`${notesKeyPrefix}${activeUser.email}`, JSON.stringify(notes));
}

function setActiveUser(user) {
  activeUser = user;
  localStorage.setItem(activeUserKey, JSON.stringify(user));
  renderApp();
}

function clearActiveUser() {
  activeUser = null;
  localStorage.removeItem(activeUserKey);
  renderApp();
}

function switchView(view) {
  signupForm.classList.toggle("hidden", view !== "signup");
  loginForm.classList.toggle("hidden", view !== "login");
  tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.view === view));
}

function renderNotes() {
  const notes = getNotes();
  notesList.innerHTML = "";

  if (!activeUser) {
    notesList.innerHTML = '<div class="empty">Log in to create and view your notes.</div>';
    return;
  }

  if (!notes.length) {
    notesList.innerHTML = '<div class="empty">No notes yet. Create your first note.</div>';
    return;
  }

  notes.forEach((note) => {
    const clone = template.content.cloneNode(true);
    clone.querySelector(".note-title").textContent = note.title;
    clone.querySelector(".note-content").textContent = note.content;
    clone.querySelector(".note-date").textContent = new Date(note.createdAt).toLocaleString();
    clone.querySelector(".delete-btn").addEventListener("click", () => {
      const nextNotes = getNotes().filter((item) => item.id !== note.id);
      saveNotes(nextNotes);
      renderNotes();
    });
    notesList.appendChild(clone);
  });
}

function renderApp() {
  const loggedIn = Boolean(activeUser);
  noteForm.classList.toggle("hidden", !loggedIn);
  logoutButton.classList.toggle("hidden", !loggedIn);
  profileText.textContent = loggedIn
    ? `${activeUser.name} • ${activeUser.email}`
    : "No user logged in.";
  renderNotes();
}

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const users = getUsers();
  const formData = new FormData(signupForm);
  const user = Object.fromEntries(formData.entries());

  if (users.some((item) => item.email === user.email)) {
    alert("An account with this email already exists.");
    return;
  }

  users.push(user);
  saveUsers(users);
  setActiveUser({ name: user.name, email: user.email });
  signupForm.reset();
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const credentials = Object.fromEntries(formData.entries());
  const user = getUsers().find(
    (item) => item.email === credentials.email && item.password === credentials.password
  );

  if (!user) {
    alert("Invalid email or password.");
    return;
  }

  setActiveUser({ name: user.name, email: user.email });
  loginForm.reset();
});

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(noteForm);
  const note = Object.fromEntries(formData.entries());
  const notes = getNotes();

  notes.unshift({
    id: crypto.randomUUID(),
    title: note.title.trim(),
    content: note.content.trim(),
    createdAt: Date.now(),
  });

  saveNotes(notes);
  noteForm.reset();
  renderNotes();
});

logoutButton.addEventListener("click", clearActiveUser);
tabs.forEach((tab) => tab.addEventListener("click", () => switchView(tab.dataset.view)));

switchView("signup");
renderApp();
