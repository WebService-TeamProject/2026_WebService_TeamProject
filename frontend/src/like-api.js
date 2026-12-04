import {postRequest} from './post-api.js';

export function likeRequest(postid, {method = 'GET', authorization} = {}) {
    return postRequest('/' + postid + '/likes', {
        method,
        authorization
    });
}