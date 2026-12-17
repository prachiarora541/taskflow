function readStoredValue(key, fallback) {
  try {
    const savedValue = localStorage.getItem(key);
    return savedValue ? JSON.parse(savedValue) : fallback;
  } catch {
    return fallback;
  }
}

export function loadPersistedState() {
  return {
    tasks: readStoredValue("tasks", []),
    profile:
      readStoredValue("profile", null) || readStoredValue("currentUser", null),
  };
}

export function persistState({ tasks, profile }) {
  localStorage.setItem("tasks", JSON.stringify(tasks));

  if (!profile) {
    return;
  }

  localStorage.setItem("profile", JSON.stringify(profile));

  if (localStorage.getItem("isLoggedIn") === "true") {
    localStorage.setItem("currentUser", JSON.stringify(profile));
  }
}
