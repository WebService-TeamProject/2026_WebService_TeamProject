import {postRequest} from './post-api.js';

export function likeRequest(postid, {method = 'GET'} = {}) {
    return postRequest('/' + postid + '/likes', {method});
}
