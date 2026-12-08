export async function currentSession() {
    const response = await fetch('/api/auth/me', {credentials: 'same-origin', cache: 'no-store'});
    if (response.status === 401) return null;
    if (!response.ok) throw Error('로그인 상태를 확인하지 못했어요.');
    return response.json();
}

export async function loginProviders() {
    const response = await fetch('/api/auth/providers', {cache: 'no-store'});
    return response.ok ? response.json() : {google: false};
}

function csrfToken() {
    const prefix = 'XSRF-TOKEN=';
    return document.cookie.split('; ').find(cookie => cookie.startsWith(prefix))?.slice(prefix.length);
}

async function sessionAction(action, body) {
    if (!csrfToken()) await currentSession();
    return fetch('/api/auth/' + action, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {'X-XSRF-TOKEN': csrfToken() ?? ''},
        body
    });
}

export async function logIn(email, password) {
    const response = await sessionAction('login', new URLSearchParams({email, password}));
    if (response.status === 401) throw Error('게시글 계정의 이메일과 비밀번호를 확인해주세요.');
    if (response.status !== 204) throw Error('로그인하지 못했어요. 다시 시도해주세요.');
    const account = await currentSession();
    if (!account) throw Error('로그인 세션을 시작하지 못했어요.');
    return account;
}

export async function logOut() {
    const response = await sessionAction('logout');
    if (response.status !== 204) throw Error('로그아웃하지 못했어요. 다시 시도해주세요.');
}
