export function chatPayload({messages, sourcePost}){
    const recent = messages.slice(-13);

    if (recent[0]?.role === 'assistant'){
        recent.shift();
    }

    return {
        messages: recent.map(({role, content}) => ({
            role,
            content: content.slice(0, 3000)
        })),
        sourcePost: sourcePost
            ? {title: sourcePost.title, body: sourcePost.body}
            : null
    };
}

function csrfToken(){
    const prefix = 'XSRF-TOKEN=';

    return document.cookie.split('; ')
        .find(cookie => cookie.startsWith(prefix))
        ?.slice(prefix.length);
}

async function request(path, method, data){
    if (method !== 'GET' && !csrfToken()){
        const prepared = await fetch('/api/chat', {
            credentials: 'same-origin',
            cache: 'no-store'
        }).catch(() => null);

        if (!prepared?.ok || !csrfToken()){
            throw Error('상담 서버에 연결하지 못했어요.');
        }
    }

    const headers = {'X-Requested-With': 'XMLHttpRequest'};

    if (data !== undefined){
        headers['Content-Type'] = 'application/json';
    }

    if (method !== 'GET'){
        headers['X-XSRF-TOKEN'] = csrfToken();
    }

    const response = await fetch(path, {
        method,
        credentials: 'same-origin',
        cache: 'no-store',
        headers,
        body: data === undefined ? undefined : JSON.stringify(data)
    }).catch(() => null);

    if (response?.status === 401 || response?.status === 403){
        throw Error('상담을 이용하려면 다시 로그인해주세요.');
    }
    if (response?.status === 400){
        throw Error('입력 내용이나 상담 종료 여부를 확인해주세요.');
    }
    if (response?.status === 404){
        throw Error('상담 기록이나 참고 게시글을 찾을 수 없어요.');
    }
    if (response?.status === 429){
        throw Error('상담 요청이 많아요. 잠시 뒤 다시 시도해주세요.');
    }
    if (response?.status === 422){
        throw Error('답변을 만들기 어려웠어요. 표현을 바꿔 이야기해볼까요?');
    }
    if (response?.status === 503){
        throw Error('지금은 상담을 이용할 수 없어요. 잠시 뒤 다시 시도해주세요.');
    }
    if (!response?.ok){
        throw Error('상담 요청을 처리하지 못했어요. 다시 시도해주세요.');
    }

    return response.json();
}

export function chatRequest(path = '', {method = 'GET', data} = {}){
    return request('/api/chat/rooms' + path, method, data);
}

export async function requestChatReply(chat){
    const result = await request('/api/chat', 'POST', chatPayload(chat));
    return result.reply;
}

export function sharedChat(room, userId){
    return {
        id: 'room-' + room.id,
        serverId: room.id,
        userId,
        title: room.title,
        ended: room.ended,
        createdAt: room.createdAt,
        sourcePost: room.sourceTitle == null ? null : {
            title: room.sourceTitle,
            body: room.sourceBody
        },
        messages: room.messages.map(message => ({
            id: 'message-' + message.id,
            role: message.role,
            content: message.content,
            createdAt: message.createdAt
        }))
    };
}