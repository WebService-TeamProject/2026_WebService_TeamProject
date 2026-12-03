export function chatPayload({messages, sourcePost}) {
    const recent = messages.slice(-13);
    if (recent[0]?.role === 'assistant') recent.shift();
    return {
        messages: recent.map(({role, content}) => ({role, content: content.slice(0, 3000)})),
        sourcePost: sourcePost ? {title: sourcePost.title, body: sourcePost.body} : null
    };
}

function csrfToken() {
    const prefix = 'XSRF-TOKEN=';
    return document.cookie.split('; ').find(cookie => cookie.startsWith(prefix))?.slice(prefix.length);
}

export async function requestChatReply(chat, authorization) {
    if (!csrfToken()) {
        // Spring Security clears the CSRF cookie after a Basic-authenticated request.
        const prepared = await fetch('/api/chat', {cache: 'no-store'}).catch(() => null);
        if (!prepared?.ok || !csrfToken()) throw Error('상담 서버에 연결하지 못했어요.');
    }
    const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': csrfToken(),
            Authorization: authorization
        },
        body: JSON.stringify(chatPayload(chat))
    }).catch(() => null);

    if (response?.status === 401 || response?.status === 403) {
        throw Error('상담을 이용하려면 다시 로그인해주세요.');
    }
    if (response?.status === 429) throw Error('상담 요청이 많아요. 잠시 뒤 다시 시도해주세요.');
    if (response?.status === 422) throw Error('답변을 만들기 어려웠어요. 표현을 바꿔 이야기해볼까요?');
    if (response?.status === 503) throw Error('지금은 상담을 이용할 수 없어요. 잠시 뒤 다시 시도해주세요.');
    if (!response?.ok) throw Error('답변을 받아오지 못했어요. 다시 시도해주세요.');

    const {reply} = await response.json();
    return reply;
}
