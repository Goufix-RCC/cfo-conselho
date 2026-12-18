const EXPULSION_TOPIC_ID = '36730';

export async function getUsernameFromForum() {
  try {
    const response = await fetch('/forum', { cache: 'no-store', credentials: 'include' });
    const html = await response.text();
    const match = html.match(/_userdata\["username"\]\s*=\s*"([^"]+)"/);

    return match?.[1] || null;
  } catch {
    return null;
  }
}

async function fetchForumReplyToken() {
  const response = await fetch(`/post?t=${EXPULSION_TOPIC_ID}&mode=reply`, {
    cache: 'no-store',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`Forum retornou HTTP ${response.status} ao abrir a tela de resposta.`);
  }

  const html = await response.text();
  const documentParser = new DOMParser();
  const documentResult = documentParser.parseFromString(html, 'text/html');
  const tokenInput = documentResult.querySelector('input[name="tid"]');

  if (!tokenInput?.value) {
    throw new Error('Nao foi possivel encontrar o token tid na tela de resposta do forum.');
  }

  return tokenInput.value;
}

export async function postForumReply(message) {
  const replyToken = await fetchForumReplyToken();
  const body = new URLSearchParams({
    t: EXPULSION_TOPIC_ID,
    message,
    tid: replyToken,
    mode: 'reply',
    status: 'true',
    post: '1',
    attach_sig: '1',
    notify: '1',
  });

  const response = await fetch('/post', {
    method: 'POST',
    cache: 'no-store',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
    body,
  });

  if (!response.ok) {
    throw new Error(`Forum retornou HTTP ${response.status} ao postar.`);
  }
}
