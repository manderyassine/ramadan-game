async function request(path, options) {
  let response;
  try {
    response = await fetch(path, { credentials: 'same-origin', ...options });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('تعذّر الاتصال بخادم اللعبة. تأكّد من تشغيله وحاول مرة أخرى.');
    }
    throw error;
  }

  const body = await response.json();
  if (!response.ok) {
    const error = new Error(body.message || 'تعذّر إكمال الطلب. حاول مرة أخرى.');
    error.status = response.status;
    throw error;
  }

  return body;
}

export function getLevels() {
  return request('/api/levels');
}

export function getCurrentUser() {
  return request('/api/auth/me');
}

export function register(nickname, password) {
  return request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, password }),
  });
}

export function login(nickname, password) {
  return request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, password }),
  });
}

export function logout() {
  return request('/api/auth/logout', { method: 'POST' });
}

export function getProgress() {
  return request('/api/progress');
}

export function submitAnswer(levelNumber, answerIndex) {
  return request(`/api/progress/levels/${levelNumber}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answerIndex }),
  });
}
