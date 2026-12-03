export async function commentRequest(path, {method = 'GET', authorization, data} = {}) {
    const headers = {'X-Requested-With': 'XMLHttpRequest'};

    if (authorization) {
        headers.Authorization = authorization;
    }

    if (data) {
        headers['Content-Type'] = 'application/json';
    }

    if (method !== 'GET') {
        const csrf = document.cookie.split('; ').find(cookie => cookie.startsWith('XSRF-TOKEN='));

        if (csrf) {
            headers['X-XSRF-TOKEN'] = csrf.slice('XSRF-TOKEN='.length);
        }
    }

    const response = await fetch('/api' + path, {
        method,
        headers,
        body: data ? JSON.stringify(data) : undefined
    });

    if (response.status === 401) {
        throw Error('로그인이 필요합니다.');
    }

    if (response.status === 403) {
        throw Error('댓글을 변경할 권한이 없습니다.');
    }

    if (response.status === 404) {
        throw Error('게시글 또는 댓글을 찾을 수 없습니다.');
    }

    if (response.status === 400) {
        throw Error('댓글 내용을 입력하고, 1000자 이내로 작성해주세요.');
    }

    if (!response.ok) {
        throw Error('댓글 요청을 처리하지 못했습니다.');
    }

    return response.status === 204 ? null : response.json();
}

export function sharedComment(comment, ownerId) {
    return {
        id: 'db-comment-' + comment.id,
        postId: 'db-' + comment.postid,
        userId: comment.mine ? ownerId : null,
        body: comment.body,
        createdAt: comment.createat,
        mine: comment.mine
    };
}