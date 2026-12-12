import React, {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState
} from 'react';
import {createRoot} from 'react-dom/client';
import * as M from './model.js';
import {postRequest, sharedPost, sharedPosts} from './post-api.js';
import {commentRequest, sharedComment} from './comment-api.js';
import {chatPayload, chatRequest, sharedChat} from './chat-api.js';
import {likeRequest} from './like-api.js';
import {currentSession, loginProviders, logIn, logOut} from './auth-api.js';
import './styles.css';

const Ctx = createContext(null);
const useApp = () => useContext(Ctx);

const paths = {
    leaf: <path d="M20 3C7 1 1 8 6 15c7 5 14-1 14-12ZM4 21 16 9"/>,
    chat: <>
        <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l-3 2v-9.5a9.5 9.5 0 0 1 19-1Z"/>
        <path d="M7 11h.01M11 11h.01M15 11h.01"/>
    </>,
    spark: <path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z"/>,
    book: <path d="M12 5C8 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15"/>,
    user: <>
        <circle cx="12" cy="8" r="4"/>
        <path d="M4 21v-2a8 8 0 0 1 16 0v2"/>
    </>,
    pen: <>
        <path d="m16 3 5 5L9 20l-6 1 1-6L16 3Z"/>
        <path d="m13 6 5 5"/>
    </>,
    lock: <>
        <rect x="5" y="10" width="14" height="11" rx="3"/>
        <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>
    </>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>,
    more: <>
        <circle cx="5" cy="12" r="1"/>
        <circle cx="12" cy="12" r="1"/>
        <circle cx="19" cy="12" r="1"/>
    </>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
    flag: <>
        <path d="M5 21V3m0 0c5-4 9 4 14 0v10c-5 4-9-4-14 0"/>
    </>,
    logout: <path d="M9 4H4v16h5M10 12h11m-4-4 4 4-4 4"/>,
    plus: <path d="M12 5v14M5 12h14"/>,
    check: <path d="m5 12 4 4L19 6"/>,
    chevron: <path d="m8 10 4 4 4-4"/>,
    clock: <>
        <circle cx="12" cy="12" r="9"/>
        <path d="M12 7v5l3 2"/>
    </>
};

function Icon({name, size = 20, className = ''}){
    return (
        <svg
            className={'icon ' + (name === 'leaf' ? 'icon-leaf ' : '') + className}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {paths[name] || paths.leaf}
        </svg>
    );
}

function Avatar({label = '익', large = false}){
    return (
        <span className={'avatar ' + (large ? 'avatar-large' : '')}>
            {label}
        </span>
    );
}

function Pill({children, active = false}){
    return (
        <span className={'pill ' + (active ? 'active' : '')}>
            {children}
        </span>
    );
}

function Button({children, secondary = false, className = '', ...props}){
    return (
        <button
            className={`button ${secondary ? 'secondary' : 'primary'} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}

function LinkButton({to, children, secondary = false, className = ''}){
    return (
        <a
            className={`button ${secondary ? 'secondary' : 'primary'} ${className}`}
            href={'#' + to}
        >
            {children}
        </a>
    );
}

function date(value){
    return new Date(value).toLocaleDateString('ko-KR', {
        month: 'long',
        day: 'numeric'
    });
}

function time(value){
    return new Date(value).toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function routeValue(){
    try {
        const url = new URL(
            location.hash.slice(1) || '/community',
            'https://maeum.local'
        );

        return {
            path: url.pathname,
            query: url.searchParams,
            full: url.pathname + url.search
        };
    } catch {
        return {
            path: '/community',
            query: new URLSearchParams(),
            full: '/community'
        };
    }
}

function go(to, replace = false){
    if (replace){
        history.replaceState(null, '', '#' + to);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
        location.hash = to;
    }
}

function useRoute(){
    const [route, setRoute] = useState(routeValue);

    useEffect(() => {
        const change = () => setRoute(routeValue());

        window.addEventListener('hashchange', change);

        return () => window.removeEventListener('hashchange', change);
    }, []);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [route.full]);

    return route;
}

function Dialog({title, onClose, children, wide = false}){
    const ref = useRef(null);

    useEffect(() => {
        ref.current?.showModal();

        const before = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = before;
        };
    }, []);

    return (
        <dialog
            ref={ref}
            className={'dialog ' + (wide ? 'dialog-wide' : '')}
            onCancel={e => {
                e.preventDefault();
                onClose();
            }}
            onClick={e => {
                if (e.target === ref.current){
                    onClose();
                }
            }}
            aria-labelledby="dialog-title"
        >
            <div className="dialog-head">
                <h2 id="dialog-title">{title}</h2>

                <button
                    className="icon-button"
                    onClick={onClose}
                    aria-label="창 닫기"
                >
                    <Icon name="close"/>
                </button>
            </div>

            {children}
        </dialog>
    );
}

function Empty({icon = 'leaf', title, children, action}){
    return (
        <div className="empty">
            <span className="empty-icon">
                <Icon name={icon} size={30}/>
            </span>

            <h2>{title}</h2>
            <p>{children}</p>
            {action}
        </div>
    );
}

function Gate({title = '로그인하고 이야기를 이어가세요', children}){
    const {route} = useApp();

    return (
        <div className="card gate">
            <Empty
                icon="lock"
                title={title}
                action={
                    <LinkButton
                        to={'/login?next=' + encodeURIComponent(route.full)}
                    >
                        로그인하기
                    </LinkButton>
                }
            >
                {children || '내 이야기와 상담 기록은 로그인 후 이용할 수 있어요.'}
            </Empty>
        </div>
    );
}

function PageHead({title, subtitle, action}){
    return (
        <div className="page-head">
            <div>
                <h1>{title}</h1>
                <p>{subtitle}</p>
            </div>

            {action}
        </div>
    );
}

function Breadcrumb({title}){
    return (
        <div className="breadcrumb">
            <a href="#/community">고민 나누기</a>
            <span>/</span>
            <span>{title}</span>
        </div>
    );
}

function App(){
    const [initialDb] = useState(M.loadData);

    const [db, setDb] = useState(() =>
        sharedPosts ? {...initialDb, posts: [], chats: []} : initialDb
    );

    const ref = useRef(db);
    const postVersion = useRef(0);
    const chatVersion = useRef(0);
    const creatingChat = useRef(false);
    const credentials = useRef(null);

    const [postStatus, setPostStatus] = useState(
        sharedPosts ? 'loading' : 'ready'
    );

    const [chatStatus, setChatStatus] = useState(
        sharedPosts ? 'loading' : 'ready'
    );

    const [sessionStatus, setSessionStatus] = useState(
        sharedPosts ? 'loading' : 'ready'
    );

    const [confirmBusy, setConfirmBusy] = useState(false);
    const [logoutBusy, setLogoutBusy] = useState(false);
    const [likeStates, setLikeStates] = useState({});

    const [userId, setUserId] = useState(() => {
        if (sharedPosts){
            return null;
        }

        try {
            return sessionStorage.getItem('maeum_session');
        } catch {
            return null;
        }
    });

    const [notice, setNotice] = useState('');
    const [modal, setModal] = useState(null);
    const [mobile, setMobile] = useState(false);

    const [narrow, setNarrow] = useState(() =>
        matchMedia('(max-width:820px)').matches
    );

    const route = useRoute();
    const user = db.users.find(person => person.id === userId) || null;

    const notify = text => setNotice(text);

    const commit = change => {
        const next = change(ref.current);
        ref.current = next;
        setDb(next);
        return next;
    };

    function applySharedChat(room, account){
        if (credentials.current !== account){
            return null;
        }

        const chat = sharedChat(room, account.id);
        chatVersion.current++;
        setChatStatus('ready');

        commit(data => ({
            ...data,
            chats: data.chats.some(item => item.id === chat.id)
                ? data.chats.map(item => item.id === chat.id ? chat : item)
                : [chat, ...data.chats]
        }));

        return chat;
    }

    async function refreshChats(){
        if (!sharedPosts){
            return;
        }

        const version = ++chatVersion.current;
        const account = credentials.current;

        if (!account){
            commit(data => ({...data, chats: []}));
            setChatStatus('ready');
            return;
        }

        setChatStatus('loading');

        try {
            const rooms = await chatRequest();

            if (credentials.current !== account
                    || version !== chatVersion.current){
                return;
            }

            commit(data => ({
                ...data,
                chats: rooms.map(room => sharedChat(room, account.id))
            }));
            setChatStatus('ready');
        } catch {
            if (credentials.current === account
                    && version === chatVersion.current){
                setChatStatus('error');
            }
        }
    }

    useEffect(() => {
        if (sharedPosts && sessionStatus === 'ready'){
            refreshChats();
        }
    }, [userId, sessionStatus]);

    async function askChat(chat){
        if (!sharedPosts){
            await new Promise(resolve => setTimeout(resolve, 850));

            return M.exampleReply(
                chat.messages.at(-1).content,
                chat.messages.length
            );
        }

        const account = credentials.current;

        if (!account || account.id !== chat.userId){
            throw Error('로그인 후 상담할 수 있어요.');
        }

        const room = await chatRequest('/' + chat.serverId + '/messages', {
            method: 'POST',
            data: chatPayload(chat)
        });

        return applySharedChat(room, account);
    }

    async function finishChat(id){
        if (!sharedPosts){
            commit(data => M.endChat(data, user.id, id));
            return true;
        }

        const account = credentials.current;

        if (!account){
            throw Error('로그인 후 상담할 수 있어요.');
        }

        const chat = M.privateChat(ref.current, account.id, id);
        const room = await chatRequest('/' + chat.serverId + '/end', {
            method: 'POST'
        });

        return applySharedChat(room, account);
    }

    async function createComment(postId, body){
        if (!sharedPosts){
            commit(data => M.saveComment(data, user.id, postId, body));
            return;
        }

        const account = credentials.current;

        if (!account){
            throw Error('로그인이 필요합니다.');
        }

        const saved = await commentRequest(
            '/posts/' + postId.slice(3) + '/comments',
            {
                method: 'POST',
                data: {body}
            }
        );

        if (credentials.current !== account){
            return;
        }

        const comment = sharedComment(saved, account.id);

        commit(data => ({
            ...data,
            comments: [...data.comments, comment]
        }));
    }

    async function updateComment(comment, body){
        if (!sharedPosts){
            commit(data =>
                M.saveComment(
                    data,
                    user.id,
                    comment.postId,
                    body,
                    comment.id
                )
            );
            return;
        }

        const account = credentials.current;

        if (!account){
            throw Error('로그인이 필요합니다.');
        }

        const saved = await commentRequest(
            '/comments/' + comment.id.slice('db-comment-'.length),
            {
                method: 'PUT',
                data: {body}
            }
        );

        if (credentials.current !== account){
            return;
        }

        const updated = sharedComment(saved, account.id);

        commit(data => ({
            ...data,
            comments: data.comments.map(row =>
                row.id === updated.id ? updated : row
            )
        }));
    }

    async function deleteComment(commentId){
        if (!sharedPosts){
            commit(data => M.removeComment(data, user.id, commentId));
            return;
        }

        const account = credentials.current;

        if (!account){
            throw Error('로그인이 필요합니다.');
        }

        await commentRequest(
            '/comments/' + commentId.slice('db-comment-'.length),
            {method: 'DELETE'}
        );

        if (credentials.current !== account){
            return;
        }

        commit(data => ({
            ...data,
            comments: data.comments.filter(
                comment => comment.id !== commentId
            )
        }));
    }

    async function saveLike(postId, liked){
        if (!sharedPosts){
            commit(data => M.setLike(data, user.id, postId, liked));
            return;
        }

        const account = credentials.current;

        if (!account){
            throw Error('로그인이 필요합니다.');
        }

        const result = await likeRequest(postId.slice(3), {
            method: liked ? 'POST' : 'DELETE'
        });

        if (credentials.current !== account){
            return;
        }

        setLikeStates(current => ({
            ...current,
            [postId]: result
        }));
    }

    async function refreshLikes(postId){
        if (!sharedPosts){
            return;
        }

        const account = credentials.current;
        const result = await likeRequest(postId.slice(3));

        if (credentials.current !== account){
            return;
        }

        setLikeStates(current => ({
            ...current,
            [postId]: result
        }));
    }

    async function refreshComments(postId){
        if (!sharedPosts){
            return;
        }

        const account = credentials.current;

        const comments = await commentRequest(
            '/posts/' + postId.slice(3) + '/comments'
        );

        if (credentials.current !== account){
            return;
        }

        const rows = comments.map(comment =>
            sharedComment(comment, account?.id ?? null)
        );

        commit(data => ({
            ...data,
            comments: [
                ...data.comments.filter(comment => comment.postId !== postId),
                ...rows
            ]
        }));
    }

    async function refreshPosts(){
        const requestVersion = ++postVersion.current;
        const account = credentials.current;

        try {
            const [posts, mine] = await Promise.all([
                postRequest(),
                account ? postRequest('/mine') : []
            ]);

            if (requestVersion !== postVersion.current){
                return;
            }

            const ownIds = new Set(mine.map(post => post.id));

            commit(data => ({
                ...data,
                posts: posts.map(post =>
                    sharedPost(
                        post,
                        ownIds.has(post.id) ? account.id : undefined
                    )
                )
            }));

            setPostStatus('ready');

        } catch {
            if (requestVersion === postVersion.current){
                setPostStatus('error');
            }
        }
    }

    useEffect(() => {
        if (!sharedPosts || sessionStatus !== 'ready'){
            return;
        }

        setLikeStates({});
        refreshPosts();

        window.addEventListener('focus', refreshPosts);

        return () => window.removeEventListener('focus', refreshPosts);
    }, [userId, sessionStatus]);

    async function setSessionAccount({email}){
        const id = 'shared-' + await hashPassword(email.toLowerCase());

        const account = {
            id,
            name: email.split('@')[0],
            role: 'USER'
        };

        if (userId !== id){
            postVersion.current++;
            setPostStatus('loading');
            chatVersion.current++;
            setChatStatus('loading');
        }

        credentials.current = account;

        commit(data => ({
            ...data,
            chats: userId === id ? data.chats : [],
            users: [
                ...data.users.filter(person => person.id !== id),
                account
            ]
        }));

        setUserId(id);

        return account;
    }

    async function signInToPosts(email, password){
        return setSessionAccount(await logIn(email, password));
    }

    async function restoreSession(){
        setSessionStatus('loading');

        try {
            const account = await currentSession();

            if (account){
                await setSessionAccount(account);
            }

            setSessionStatus('ready');

        } catch {
            setSessionStatus('error');
        }
    }

    useEffect(() => {
        if (sharedPosts){
            restoreSession();
        }
    }, []);

    async function signOut(){
        setLogoutBusy(true);

        try {
            if (sharedPosts){
                await logOut();
            }

            credentials.current = null;
            postVersion.current++;
            chatVersion.current++;
            setChatStatus('ready');

            if (sharedPosts){
                commit(data => ({
                    ...data,
                    posts: data.posts.map(post => ({
                        ...post,
                        userId: undefined
                    })),
                    chats: []
                }));
            }

            setUserId(null);
            go('/community');
            notify('로그아웃했어요.');

        } catch {
            notify('로그아웃하지 못했어요. 다시 시도해주세요.');

        } finally {
            setLogoutBusy(false);
        }
    }

    async function savePost(form, id, files = []){
        if (sharedPosts){
            const account = credentials.current;
            let data = form;

            if (!id && files.length > 0){
                data = new FormData();

                data.append('category', form.category);
                data.append('title', form.title);
                data.append('body', form.body);

                for (const file of files){
                    data.append('files', file);
                }
            }

            const saved = await postRequest(
                id ? '/' + id.slice(3) : '',
                {
                    method: id ? 'PUT' : 'POST',
                    data
                }
            );

            postVersion.current++;
            setPostStatus('ready');

            const post = sharedPost(
                saved,
                credentials.current === account ? account?.id : undefined
            );

            commit(data => ({
                ...data,
                posts: id && data.posts.some(row => row.id === id)
                    ? data.posts.map(row => row.id === id ? post : row)
                    : [post, ...data.posts]
            }));

            return post.id;
        }

        const saved = M.savePost(ref.current, user.id, form, id);

        commit(() => saved.db);

        return saved.id;
    }

    async function deletePost(id){
        if (sharedPosts){
            await postRequest('/' + id.slice(3), {
                method: 'DELETE'
            });

            postVersion.current++;

            commit(data => ({
                ...data,
                posts: data.posts.filter(post => post.id !== id),
                comments: data.comments.filter(comment => comment.postId !== id),
                likes: data.likes.filter(like => like.postId !== id)
            }));

            return;
        }

        commit(data => M.removePost(data, user.id, id));
    }

    useEffect(() => {
        try {
            const stored = sharedPosts
                ? {
                    ...db,
                    posts: M.loadData().posts,
                    chats: initialDb.chats.filter(chat => !chat.serverId)
                }
                : db;

            localStorage.setItem(M.STORAGE_KEY, JSON.stringify(stored));

        } catch {
            notify('브라우저 저장 공간이 부족해 변경 내용이 새로고침 후 사라질 수 있어요.');
        }
    }, [db]);

    useEffect(() => {
        if (sharedPosts){
            return;
        }

        try {
            if (userId){
                sessionStorage.setItem('maeum_session', userId);
            } else {
                sessionStorage.removeItem('maeum_session');
            }
        } catch {
        }
    }, [userId]);

    useEffect(() => {
        if (!notice){
            return;
        }

        const timer = setTimeout(() => setNotice(''), 4200);

        return () => clearTimeout(timer);
    }, [notice]);

    useEffect(() => {
        setMobile(false);
    }, [route.full]);

    useEffect(() => {
        const media = matchMedia('(max-width:820px)');
        const change = event => setNarrow(event.matches);

        media.addEventListener('change', change);

        return () => media.removeEventListener('change', change);
    }, []);

    if (sessionStatus === 'loading'){
        return (
            <div role="status">
                <Empty title="로그인 상태를 확인하고 있어요"/>
            </div>
        );
    }

    if (sessionStatus === 'error'){
        return (
            <Empty
                title="로그인 상태를 확인하지 못했어요"
                action={<Button onClick={restoreSession}>다시 시도</Button>}
            />
        );
    }

    const needUser = () => {
        if (user){
            return true;
        }

        go('/login?next=' + encodeURIComponent(route.full));
        notify('로그인 후 이용해주세요.');

        return false;
    };

    const startChat = async post => {
        setModal(null);

        if (!user){
            go(
                '/login?next='
                + encodeURIComponent(
                    '/chat/new' + (post ? '?post=' + post.id : '')
                )
            );
            return;
        }

        if (!sharedPosts){
            let id;
            commit(data => {
                const result = M.createChat(data, user.id, post);
                id = result.id;
                return result.db;
            });
            go('/chat/' + id, true);
            return;
        }

        if (chatStatus !== 'ready'){
            go('/chat/new' + (post ? '?post=' + post.id : ''));
            return;
        }

        if (creatingChat.current){
            return;
        }

        const account = credentials.current;

        if (!account){
            notify('로그인 후 상담할 수 있어요.');
            return;
        }

        creatingChat.current = true;

        try {
            const room = await chatRequest('', {
                method: 'POST',
                data: post ? {postid: Number(post.id.slice(3))} : {}
            });
            const chat = applySharedChat(room, account);

            if (chat){
                go('/chat/' + chat.id, true);
            }
        } catch (error){
            if (credentials.current === account){
                notify(error.message || '상담방을 만들지 못했어요.');

                if (route.path === '/chat/new'){
                    go('/chat', true);
                }
            }
        } finally {
            creatingChat.current = false;
        }
    };

    const confirm = (
        title,
        body,
        onConfirm,
        label = '삭제하기'
    ) => {
        setModal({
            type: 'confirm',
            title,
            body,
            onConfirm,
            label
        });
    };

    const ctx = {
        db,
        user,
        route,
        commit,
        getDb: () => ref.current,
        notify,
        needUser,
        startChat,
        setModal,
        confirm,
        setUserId,
        signInToPosts,
        savePost,
        deletePost,
        postStatus,
        refreshPosts,
        refreshComments,
        createComment,
        updateComment,
        deleteComment,
        askChat,
        finishChat,
        chatStatus,
        refreshChats,
        likeStates,
        refreshLikes,
        saveLike
    };

    const section =
        route.path.startsWith('/chat') ? 'ai'
            : route.path.startsWith('/history') ? 'history'
                : route.path.startsWith('/activity') ? 'activity'
                    : route.path.startsWith('/reports') ? 'reports'
                        : 'community';

    let page;

    if (route.path === '/community' || route.path === '/'){
        page = <Community/>;

    } else if (route.path === '/login' || route.path === '/signup'){
        page = (
            <Auth
                key={route.path}
                signup={route.path === '/signup'}
            />
        );

    } else if (route.path === '/compose'){
        page = <Compose key={route.query.get('edit') || 'new'}/>;

    } else if (route.path.startsWith('/posts/')){
        page = (
            <PostDetail
                key={route.path}
                id={decodeURIComponent(route.path.split('/')[2] || '')}
            />
        );

    } else if (route.path === '/chat/new'){
        page = <NewChat/>;

    } else if (route.path.startsWith('/chat/')){
        page = (
            <Chat
                key={route.path}
                id={route.path.split('/')[2]}
            />
        );

    } else if (route.path === '/chat'){
        page = <ChatLanding/>;

    } else if (route.path === '/history'){
        page = <History/>;

    } else if (route.path.startsWith('/history/')){
        page = (
            <Chat
                key={route.path}
                id={route.path.split('/')[2]}
                readonly
            />
        );

    } else if (route.path === '/activity'){
        page = <Activity key={user?.id || 'guest'}/>;

    } else if (route.path === '/reports'){
        page = <Reports/>;

    } else {
        page = (
            <Empty
                title="이 페이지를 찾을 수 없어요"
                action={<LinkButton to="/community">고민 목록으로</LinkButton>}
            >
                아래 버튼으로 이야기를 계속 둘러보세요.
            </Empty>
        );
    }

    if (
        sharedPosts
        && (route.path.startsWith('/posts/') || route.query.has('edit'))
        && postStatus !== 'ready'
    ){
        page = postStatus === 'loading'
            ? <Empty title="게시글을 불러오고 있어요"/>
            : (
                <Empty
                    title="게시글을 불러오지 못했어요"
                    action={<Button onClick={refreshPosts}>다시 시도</Button>}
                />
            );
    }

    if (
        sharedPosts && user && chatStatus !== 'ready'
        && (
            route.path.startsWith('/chat')
            || route.path.startsWith('/history')
        )
    ){
        page = chatStatus === 'loading'
            ? <Empty title="상담 기록을 불러오고 있어요"/>
            : (
                <Empty
                    title="상담 기록을 불러오지 못했어요"
                    action={<Button onClick={refreshChats}>다시 시도</Button>}
                />
            );
    }

    const navigation = [
        ['community', '고민 나누기', 'chat', '/community'],
        ['ai', 'AI 상담', 'spark', '/chat'],
        ['history', '상담 기록', 'book', '/history'],
        ['activity', '내 활동', 'user', '/activity'],
        ...(user?.role === 'ADMIN'
            ? [['reports', '신고 관리', 'flag', '/reports']]
            : [])
    ];

    return (
        <Ctx.Provider value={ctx}>
            <div className="app-shell">
                <button
                    className={'sidebar-scrim ' + (mobile ? 'visible' : '')}
                    onClick={() => setMobile(false)}
                    aria-label="메뉴 닫기"
                    tabIndex={mobile ? 0 : -1}
                />

                <aside
                    className={'sidebar ' + (mobile ? 'open' : '')}
                    inert={narrow && !mobile ? '' : undefined}
                    aria-hidden={narrow && !mobile ? true : undefined}
                >
                    <a className="brand" href="#/community">
                        <span className="brand-mark">
                            <Icon name="leaf" size={24}/>
                        </span>
                        <span>마음, 쉼</span>
                    </a>

                    <p className="brand-caption">
                        마음이 잠시 쉬어가는 곳
                    </p>

                    <nav aria-label="주요 메뉴">
                        {navigation.map(([key, label, icon, to]) => (
                            <a
                                key={key}
                                href={'#' + to}
                                className={
                                    'nav-item '
                                    + (section === key ? 'selected' : '')
                                }
                                aria-current={
                                    section === key ? 'page' : undefined
                                }
                            >
                                <Icon name={icon}/>
                                {label}
                            </a>
                        ))}
                    </nav>

                    <div className="sidebar-bottom">
                        <div className="reminder">
                            <Icon name="leaf" size={22}/>

                            <strong>
                                오늘도 충분히<br/>잘하고 있어요.
                            </strong>

                            <span>잠깐 쉬어가도 괜찮아요.</span>
                        </div>

                        <a
                            className="sidebar-profile"
                            href={user ? '#/activity' : '#/login'}
                        >
                            <Avatar label={user?.name?.slice(0, 1) || '쉼'}/>

                            <span>
                                <strong>
                                    {user ? user.name + '님' : '반가워요'}
                                </strong>

                                <small>
                                    {user
                                        ? '나만의 작은 쉼터'
                                        : '로그인하고 마음을 나눠요'
                                    }
                                </small>
                            </span>
                        </a>
                    </div>
                </aside>

                <main className="main">
                    <header className="topbar">
                        <div className="topbar-left">
                            <button
                                className="icon-button mobile-menu"
                                onClick={() => setMobile(!mobile)}
                                aria-label="주요 메뉴 열기"
                            >
                                <Icon name="menu"/>
                            </button>

                            <span>마음의 속도에 맞춰, 천천히</span>
                        </div>

                        <div className="topbar-actions">
                            <span className="preview-pill">
                                {sharedPosts ? '공유 게시판' : '프론트 미리보기'}
                            </span>

                            {user ? (
                                <>
                                    <a
                                        className="account-link"
                                        href="#/activity"
                                    >
                                        <Avatar
                                            label={user.name.slice(0, 1)}
                                        />
                                        <span>{user.name}님</span>
                                    </a>

                                    <button
                                        className="text-button logout"
                                        disabled={logoutBusy}
                                        onClick={signOut}
                                    >
                                        로그아웃
                                    </button>
                                </>
                            ) : (
                                <LinkButton secondary to="/login">
                                    로그인
                                </LinkButton>
                            )}
                        </div>
                    </header>

                    <div className="page-content">
                        {page}
                    </div>

                    <footer className="footer">
                        <span>마음, 쉼</span>
                        <span>
                            {sharedPosts
                                ? '게시글과 상담 기록은 서버에 저장돼요. 신고 기록은 이 브라우저에 저장돼요.'
                                : '예시 데이터로 동작하는 화면입니다. 입력 내용은 이 브라우저에만 저장되며, AI 답변은 예시예요.'
                            }
                        </span>
                    </footer>
                </main>
            </div>

            {notice && (
                <div className="toast" role="status">
                    <Icon name="check"/>
                    <span>{notice}</span>

                    <button
                        aria-label="알림 닫기"
                        className="icon-button"
                        onClick={() => setNotice('')}
                    >
                        <Icon name="close" size={16}/>
                    </button>
                </div>
            )}

            {modal?.type === 'confirm' && (
                <Dialog
                    title={modal.title}
                    onClose={() => setModal(null)}
                >
                    <p className="dialog-description">
                        {modal.body}
                    </p>

                    <div className="dialog-actions">
                        <Button
                            secondary
                            disabled={confirmBusy}
                            onClick={() => setModal(null)}
                        >
                            취소
                        </Button>

                        <Button
                            className="danger"
                            disabled={confirmBusy}
                            onClick={async () => {
                                setConfirmBusy(true);

                                try {
                                    await modal.onConfirm();
                                    setModal(null);

                                } catch (error){
                                    notify(error.message);

                                } finally {
                                    setConfirmBusy(false);
                                }
                            }}
                        >
                            {modal.label}
                        </Button>
                    </div>
                </Dialog>
            )}

            {modal?.type === 'report' && (
                <ReportDialog post={modal.post}/>
            )}

            {modal?.type === 'reportComplete' && (
                <Dialog
                    title="신고가 접수되었어요"
                    onClose={() => setModal(null)}
                >
                    <div className="report-complete">
                        <span className="empty-icon">
                            <Icon name="check" size={30}/>
                        </span>

                        <p>
                            알려주셔서 고마워요.<br/>
                            신고 내용은 관리자가 확인할 수 있어요.
                        </p>
                    </div>

                    <div className="dialog-actions">
                        <Button onClick={() => setModal(null)}>
                            확인
                        </Button>
                    </div>
                </Dialog>
            )}

            {modal?.type === 'aiSource' && (
                <Dialog
                    title="이 고민으로 AI 상담을 시작할까요?"
                    onClose={() => setModal(null)}
                    wide
                >
                    <p className="dialog-description">
                        {sharedPosts
                            ? '메시지를 보내면 선택한 게시글도 답변 생성을 위해 Groq 또는 Gemini에 전달돼요.'
                            : '선택한 고민 내용을 확인하고 예시 대화를 시작해보세요.'
                        }
                    </p>

                    <div className="source-preview">
                        <Pill>{modal.post.category}</Pill>
                        <h3>{modal.post.title}</h3>
                        <p>{modal.post.body}</p>
                    </div>

                    <div className="privacy">
                        <Icon name="lock" size={16}/>
                        새 상담은 다른 사용자에게 공개되지 않아요.
                    </div>

                    <div className="dialog-actions">
                        <Button
                            secondary
                            onClick={() => setModal(null)}
                        >
                            취소
                        </Button>

                        <Button onClick={() => startChat(modal.post)}>
                            상담 시작하기
                        </Button>
                    </div>
                </Dialog>
            )}
        </Ctx.Provider>
    );
}

function PostCard({post, mine = false}){
    const {db, user, likeStates, refreshLikes} = useApp();
    const [likeError, setLikeError] = useState('');

    useEffect(() => {
        if (!sharedPosts){
            return;
        }

        let active = true;
        setLikeError('');

        refreshLikes(post.id).catch(error => {
            if (active){
                setLikeError(error.message);
            }
        });

        return () => {
            active = false;
        };
    }, [post.id, user?.id]);

    const likes = sharedPosts
        ? (likeStates[post.id]?.count ?? (likeError ? '—' : '…'))
        : db.likes.filter(like => like.postId === post.id).length;

    const comments = db.comments.filter(
        comment => comment.postId === post.id
    ).length;

    return (
        <article className="card post-card">
            <div className="post-meta">
                <Avatar/>
                <span>익명</span>

                {mine && <span className="mine-label">내 글</span>}

                <time dateTime={post.createdAt}>
                    {date(post.createdAt)}
                </time>

                <Pill>{post.category}</Pill>
            </div>

            <a href={'#/posts/' + post.id} className="post-title">
                {post.title}
            </a>

            <p className="post-excerpt">{post.body}</p>

            <div className="post-card-foot">
                <span title={likeError || undefined}>
                    <Icon name="heart" size={16}/>
                    공감 {likes}
                </span>

                <span>
                    <Icon name="chat" size={16}/>
                    댓글 {comments}
                </span>

                <small>따뜻한 이야기를 나눠주세요</small>
            </div>
        </article>
    );
}

function Community(){
    const {
        db,
        user,
        startChat,
        postStatus,
        refreshPosts,
        notify
    } = useApp();

    const [category, setCategory] = useState('전체');
    const [keyword, setKeyword] = useState('');
    const [found, setFound] = useState(null);

    const posts = db.posts.filter(post =>
        (category === '전체' || post.category === category)
        && (!found || found.ids.has(post.id))
    );

    async function search(event){
        event.preventDefault();
        const word = keyword.trim();

        if (!word){
            setFound(null);
            return;
        }

        try {
            const rows = sharedPosts
                ? (await postRequest('?keyword=' + encodeURIComponent(word))).map(post => sharedPost(post))
                : db.posts.filter(post => post.title.includes(word) || post.body.includes(word));

            setFound({word, ids: new Set(rows.map(post => post.id))});
        } catch (error) {
            notify(error.message);
        }
    }

    function clearSearch(){
        setKeyword('');
        setFound(null);
    }

    return (
        <>
            <PageHead
                title="마음을 나누는 작은 쉼터"
                subtitle="누군가의 공감이 오늘을 조금 가볍게 해줄 거예요."
                action={
                    <LinkButton to="/compose">
                        <Icon name="pen" size={18}/>
                        고민 작성하기
                    </LinkButton>
                }
            />

            <div className="community-layout">
                <section className="feed">
                    <div className="welcome">
                        <div>
                            <span className="eyebrow">
                                당신의 이야기를 기다려요
                            </span>

                            <h2>
                                혼자 담아두지 않아도<br/>괜찮아요.
                            </h2>

                            <p>오늘의 고민을 익명으로 나눠보세요.</p>
                        </div>

                        <div className="welcome-art">
                            <span className="art-orbit"/>
                            <Icon name="leaf" size={72}/>
                            <span className="art-dot"/>
                        </div>
                    </div>

                    <form className="post-search" role="search" onSubmit={search}>
                        <input
                            type="search"
                            value={keyword}
                            onChange={event => setKeyword(event.target.value)}
                            placeholder="제목이나 내용으로 검색"
                            aria-label="게시글 검색"
                            maxLength={50}
                        />

                        <Button type="submit">검색</Button>

                        {found && (
                            <Button type="button" secondary onClick={clearSearch}>
                                전체 보기
                            </Button>
                        )}
                    </form>

                    <div
                        className="category-tabs"
                        role="group"
                        aria-label="고민 카테고리"
                    >
                        {M.CATEGORIES.map(item => (
                            <button
                                key={item}
                                className={
                                    'chip '
                                    + (category === item ? 'selected' : '')
                                }
                                aria-pressed={category === item}
                                onClick={() => setCategory(item)}
                            >
                                {item}
                            </button>
                        ))}

                        <span className="list-count">
                            {found && `'${found.word}' 검색 결과 `}
                            {posts.length}개의 이야기
                        </span>
                    </div>

                    {postStatus === 'error' && (
                        <Empty
                            title="게시글 서버에 연결하지 못했어요"
                            action={
                                <Button onClick={refreshPosts}>
                                    다시 시도
                                </Button>
                            }
                        />
                    )}

                    <div className="post-list">
                        {posts.length ? (
                            posts.map(post => (
                                <PostCard
                                    key={post.id}
                                    post={post}
                                    mine={!!user && post.userId === user.id}
                                />
                            ))
                        ) : postStatus === 'loading' ? (
                            <Empty title="게시글을 불러오고 있어요"/>
                        ) : found ? (
                            <div className="card">
                                <Empty title="검색 결과가 없어요">
                                    다른 단어로 검색해보세요.
                                </Empty>
                            </div>
                        ) : postStatus === 'ready' && (
                            <div className="card">
                                <Empty
                                    title="아직 나눠진 이야기가 없어요"
                                    action={
                                        <LinkButton to="/compose">
                                            첫 고민 나누기
                                        </LinkButton>
                                    }
                                >
                                    이 카테고리의 첫 이야기를 들려주세요.
                                </Empty>
                            </div>
                        )}
                    </div>
                </section>

                <aside className="right-column">
                    <div className="card ai-invite">
                        <div className="invite-top">
                            <span className="square-icon">
                                <Icon name="spark" size={28}/>
                            </span>

                            <Pill>나만의 대화</Pill>
                        </div>

                        <h2>
                            말하기 어려운 마음도<br/>편하게 꺼내보세요.
                        </h2>

                        <p>
                            누군가에게 공개하기 어려운 고민은<br/>
                            AI와 조용히 이야기 나눌 수 있어요.
                        </p>

                        <Button onClick={() => startChat()}>
                            AI와 이야기하기
                        </Button>
                    </div>

                    <div className="card promises">
                        <h3>함께 지키는 작은 약속</h3>
                        <hr/>

                        <p>
                            서로의 마음을 판단하지 않아요.<br/>
                            조언보다 공감의 말을 먼저 건네요.<br/>
                            다른 사람의 이야기를 존중해요.
                        </p>

                        <div className="privacy">
                            <Icon name="lock" size={16}/>
                            이곳에서는 모두 익명이에요.
                        </div>
                    </div>

                    <p className="side-note">
                        서두르지 않아도 괜찮아요.<br/>
                        당신의 속도로 이야기해주세요.
                    </p>
                </aside>
            </div>
        </>
    );
}

function Compose(){
    const {db, user, route, savePost, notify, confirm} = useApp();

    const id = route.query.get('edit');
    const p = db.posts.find(post => post.id === id);

    const [form, setForm] = useState({
        category: p?.category || '일상',
        title: p?.title || '',
        body: p?.body || ''
    });

    const [files, setFiles] = useState([]);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (!user){
        return <Gate title="로그인하고 고민을 나눠주세요"/>;
    }

    if (id && (!p || p.userId !== user.id)){
        return (
            <Empty
                title="수정할 수 없는 게시글이에요"
                action={<LinkButton to="/community">고민 목록으로</LinkButton>}
            >
                본인이 작성한 게시글만 수정할 수 있어요.
            </Empty>
        );
    }

    function change(e){
        setForm(current => ({
            ...current,
            [e.target.name]: e.target.value
        }));
    }

    function selectFiles(e){
        const selected = Array.from(e.target.files || []);

        if (selected.some(file =>
            file.size === 0 || file.size > 5 * 1024 * 1024
        )){
            setError('비어 있지 않은 5MB 이하의 파일을 선택해주세요.');
            setFiles([]);
            e.target.value = '';
            return;
        }

        setFiles(selected);
        setError('');
    }

    async function submit(e){
        e.preventDefault();

        if (busy){
            return;
        }

        setBusy(true);
        setError('');

        try {
            const savedId = await savePost(form, id, files);

            notify(
                id
                    ? '고민을 수정했어요.'
                    : '고민을 나눠주셔서 고마워요.'
            );

            go('/posts/' + savedId);

        } catch (error){
            setError(error.message);

        } finally {
            setBusy(false);
        }
    }

    function cancel(){
        const target = id ? '/posts/' + id : '/community';

        const changed =
            files.length > 0
            || form.category !== (p?.category || '일상')
            || form.title !== (p?.title || '')
            || form.body !== (p?.body || '');

        if (changed){
            confirm(
                '작성을 그만둘까요?',
                '저장하지 않은 내용은 사라져요.',
                () => go(target),
                '그만두기'
            );
        } else {
            go(target);
        }
    }

    return (
        <>
            <Breadcrumb title={id ? '고민 수정' : '고민 작성'}/>

            <PageHead
                title={id ? '이야기를 다듬어보세요' : '어떤 마음으로 왔나요?'}
                subtitle="잘 정리된 이야기가 아니어도 괜찮아요."
            />

            <form className="card compose-card" onSubmit={submit}>
                <div className="form-field">
                    <label htmlFor="post-category">어떤 고민인가요?</label>

                    <div className="select-wrap">
                        <select
                            id="post-category"
                            name="category"
                            value={form.category}
                            onChange={change}
                            disabled={busy}
                        >
                            {M.CATEGORIES.slice(1).map(category => (
                                <option key={category}>{category}</option>
                            ))}
                        </select>

                        <Icon name="chevron" size={18}/>
                    </div>
                </div>

                <div className="form-field">
                    <label htmlFor="post-title">제목</label>

                    <input
                        id="post-title"
                        name="title"
                        value={form.title}
                        onChange={change}
                        maxLength={80}
                        required
                        disabled={busy}
                        placeholder="나누고 싶은 고민을 한 줄로 적어주세요"
                    />

                    <span className="field-count">
                        {form.title.length} / 80
                    </span>
                </div>

                <div className="form-field">
                    <label htmlFor="post-body">고민 이야기</label>

                    <textarea
                        id="post-body"
                        name="body"
                        value={form.body}
                        onChange={change}
                        maxLength={3000}
                        required
                        disabled={busy}
                        rows={10}
                        placeholder="오늘 있었던 일, 요즘 자꾸 드는 생각… 편하게 적어주세요."
                    />

                    <span className="field-count">
                        {form.body.length} / 3,000
                    </span>
                </div>

                {sharedPosts && !id && (
                    <div className="form-field">
                        <label htmlFor="post-files">
                            이미지 및 첨부파일
                        </label>

                        <input
                            id="post-files"
                            name="files"
                            type="file"
                            multiple
                            accept=".jpg,.jpeg,.png,.pdf"
                            disabled={busy}
                            onChange={selectFiles}
                        />

                        <small className="muted">
                            JPG·PNG·PDF · 파일당 5MB 이하
                        </small>

                        {files.length > 0 && (
                            <ul>
                                {files.map((file, index) => (
                                    <li key={index}>{file.name}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                <div className="privacy">
                    <Icon name="lock" size={17}/>
                    다른 사람에게는 ‘익명’으로 표시돼요.
                </div>

                {error && (
                    <p className="form-error" role="alert">
                        {error}
                    </p>
                )}

                <div className="form-actions">
                    <Button
                        type="button"
                        secondary
                        disabled={busy}
                        onClick={cancel}
                    >
                        취소
                    </Button>

                    <Button type="submit" disabled={busy}>
                        {busy
                            ? '저장 중…'
                            : id
                                ? '수정 내용 저장'
                                : '익명으로 이야기 나누기'
                        }
                    </Button>
                </div>
            </form>
        </>
    );
}

function PostDetail({id}){
    const {
        db,
        user,
        needUser,
        notify,
        confirm,
        setModal,
        deletePost,
        refreshComments,
        createComment,
        likeStates,
        refreshLikes,
        saveLike
    } = useApp();

    const p = db.posts.find(post => post.id === id);

    const [body, setBody] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [likeBusy, setLikeBusy] = useState(false);

    useEffect(() => {
        if (!sharedPosts){
            return;
        }

        let active = true;
        setError('');

        refreshComments(id).catch(error => {
            if (active){
                setError(error.message);
            }
        });

        refreshLikes(id).catch(error => {
            if (active){
                setError(error.message);
            }
        });

        return () => {
            active = false;
        };
    }, [id, user?.id]);

    if (!p){
        return (
            <Empty
                title="이 이야기를 찾을 수 없어요"
                action={<LinkButton to="/community">고민 목록으로</LinkButton>}
            >
                삭제되었거나 존재하지 않는 게시글이에요.
            </Empty>
        );
    }

    const own = !!user && user.id === p.userId;

    const liked = sharedPosts
        ? (likeStates[id]?.liked ?? false)
        : db.likes.some(like =>
            like.postId === id && like.userId === user?.id
        );

    const likes = sharedPosts
        ? (likeStates[id]?.count ?? 0)
        : db.likes.filter(like => like.postId === id).length;

    const comments = db.comments.filter(comment => comment.postId === id);

    async function like(){
        if (likeBusy || !needUser()){
            return;
        }

        setLikeBusy(true);

        try {
            await saveLike(id, !liked);

        } catch (error){
            notify(error.message);

        } finally {
            setLikeBusy(false);
        }
    }

    async function submit(e){
        e.preventDefault();

        if (busy || !needUser()){
            return;
        }

        if (!body.trim()){
            setError('댓글 내용을 입력해주세요.');
            return;
        }

        setBusy(true);
        setError('');

        try {
            await createComment(id, body);
            setBody('');
            notify('따뜻한 한마디를 남겼어요.');

        } catch (error){
            setError(error.message);

        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <Breadcrumb title="고민 이야기"/>

            <div className="community-layout detail-layout">
                <section className="feed">
                    <article className="card detail-card">
                        <div className="post-meta">
                            <Avatar/>
                            <span>익명{own ? ' · 내 글' : ''}</span>
                            <time>{date(p.createdAt)}</time>
                            <Pill>{p.category}</Pill>
                        </div>

                        <h1>{p.title}</h1>
                        <p className="post-body">{p.body}</p>

                        <AttachmentList postid={id}/>

                        <div className="detail-actions">
                            <button
                                className={
                                    'like-button ' + (liked ? 'liked' : '')
                                }
                                onClick={like}
                                disabled={
                                    likeBusy
                                    || (sharedPosts && !likeStates[id])
                                }
                                aria-pressed={liked}
                            >
                                <Icon name="heart" size={18}/>

                                {likeBusy
                                    ? '처리 중…'
                                    : liked
                                        ? '공감했어요'
                                        : '공감하기'
                                }

                                {' '}{likes}
                            </button>

                            <span className="comment-total">
                                댓글 {comments.length}
                            </span>

                            <div className="post-tools">
                                {own && (
                                    <>
                                        <a href={'#/compose?edit=' + id}>
                                            수정
                                        </a>

                                        <button
                                            onClick={() => confirm(
                                                '이 고민을 삭제할까요?',
                                                '게시글을 삭제하면 되돌릴 수 없어요.',
                                                async () => {
                                                    await deletePost(id);
                                                    notify('게시글을 삭제했어요.');
                                                    go('/community');
                                                }
                                            )}
                                        >
                                            삭제
                                        </button>
                                    </>
                                )}

                                <button
                                    onClick={() => {
                                        if (needUser()){
                                            setModal({
                                                type: 'report',
                                                post: p
                                            });
                                        }
                                    }}
                                >
                                    신고
                                </button>
                            </div>
                        </div>
                    </article>

                    <section className="card comment-panel">
                        <div className="section-title">
                            <h2>따뜻한 한마디</h2>
                            <Pill>{comments.length}</Pill>
                        </div>

                        {comments.length ? (
                            <div className="comments">
                                {comments.map(comment => (
                                    <Comment
                                        key={comment.id}
                                        comment={comment}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="empty-inline">
                                아직 댓글이 없어요. 첫 공감의 말을 남겨주세요.
                            </p>
                        )}

                        <form
                            className="comment-compose"
                            onSubmit={submit}
                        >
                            <label
                                className="sr-only"
                                htmlFor="new-comment"
                            >
                                댓글 내용
                            </label>

                            <textarea
                                id="new-comment"
                                disabled={busy}
                                value={body}
                                onChange={e => setBody(e.target.value)}
                                maxLength={1000}
                                rows={2}
                                placeholder={
                                    user
                                        ? '따뜻한 한마디를 남겨주세요.'
                                        : '로그인하고 따뜻한 한마디를 남겨주세요.'
                                }
                                required
                            />

                            <Button type="submit" disabled={busy}>
                                {busy ? '등록 중…' : '등록'}
                            </Button>
                        </form>

                        {error && (
                            <p role="alert" className="form-error">
                                {error}
                            </p>
                        )}
                    </section>
                </section>

                <aside className="right-column">
                    <div className="card detail-ai">
                        <span className="square-icon">
                            <Icon name="spark" size={28}/>
                        </span>

                        <h2>
                            이 고민을 조금 더<br/>이야기하고 싶다면
                        </h2>

                        <p>
                            지금 읽고 있는 고민을 바탕으로<br/>
                            나만의 AI 상담을 시작해보세요.
                        </p>

                        <Button
                            onClick={() => setModal({
                                type: 'aiSource',
                                post: p
                            })}
                        >
                            이 고민으로 AI 상담
                        </Button>

                        <div className="privacy">
                            <Icon name="lock" size={16}/>
                            {sharedPosts
                                ? '상담 기록은 내 계정에 저장돼요.'
                                : '상담 기록은 이 브라우저에 저장돼요.'
                            }
                        </div>
                    </div>

                    <div className="card kindness">
                        <h3>말 한마디에도 힘이 있어요.</h3>

                        <p>
                            서로를 존중하는 댓글로<br/>
                            마음을 나눠주세요.
                        </p>
                    </div>
                </aside>
            </div>
        </>
    );
}

function Comment({comment: c}){
    const {
        user,
        confirm,
        notify,
        updateComment,
        deleteComment
    } = useApp();

    const [editing, setEditing] = useState(false);
    const [body, setBody] = useState(c.body);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const own = !!user && user.id === c.userId;

    async function submit(e){
        e.preventDefault();

        if (busy || !own){
            return;
        }

        if (!body.trim()){
            setError('댓글 내용을 입력해주세요.');
            return;
        }

        setBusy(true);
        setError('');

        try {
            await updateComment(c, body);
            setEditing(false);
            notify('댓글을 수정했어요.');

        } catch (error){
            setError(error.message);

        } finally {
            setBusy(false);
        }
    }

    return (
        <article className="comment">
            <div className="comment-meta">
                <Avatar/>
                <strong>익명</strong>

                {own && <span className="mine-label">내 댓글</span>}

                <time>
                    {date(c.createdAt)}
                    {c.updatedAt ? ' · 수정됨' : ''}
                </time>

                {own && (
                    <details className="more-menu">
                        <summary aria-label="내 댓글 메뉴">
                            <Icon name="more"/>
                        </summary>

                        <div className="menu-items">
                            <button
                                disabled={busy}
                                onClick={e => {
                                    setError('');
                                    setBody(c.body);
                                    setEditing(true);
                                    e.currentTarget.closest('details').open = false;
                                }}
                            >
                                수정하기
                            </button>

                            <button
                                className="text-danger"
                                disabled={busy}
                                onClick={e => {
                                    e.currentTarget.closest('details').open = false;

                                    confirm(
                                        '댓글을 삭제할까요?',
                                        '삭제한 댓글은 되돌릴 수 없어요.',
                                        async () => {
                                            await deleteComment(c.id);
                                            notify('댓글을 삭제했어요.');
                                        }
                                    );
                                }}
                            >
                                삭제하기
                            </button>
                        </div>
                    </details>
                )}
            </div>

            {editing ? (
                <form onSubmit={submit} className="comment-edit">
                    <label
                        className="sr-only"
                        htmlFor={'edit-' + c.id}
                    >
                        댓글 수정
                    </label>

                    <textarea
                        disabled={busy}
                        autoFocus
                        id={'edit-' + c.id}
                        value={body}
                        onChange={e => setBody(e.target.value)}
                        maxLength={1000}
                        required
                        rows={3}
                    />

                    {error && (
                        <p className="form-error">{error}</p>
                    )}

                    <div className="edit-actions">
                        <Button
                            type="button"
                            secondary
                            disabled={busy}
                            onClick={() => setEditing(false)}
                        >
                            취소
                        </Button>

                        <Button type="submit" disabled={busy}>
                            {busy ? '저장 중…' : '수정 저장'}
                        </Button>
                    </div>
                </form>
            ) : (
                <p>{c.body}</p>
            )}
        </article>
    );
}

function ReportDialog({post}){
    const {user, commit, setModal, notify} = useApp();

    const [reason, setReason] = useState('');
    const [detail, setDetail] = useState('');
    const [error, setError] = useState('');

    function submit(e){
        e.preventDefault();

        try {
            commit(data =>
                M.submitReport(
                    data,
                    user.id,
                    post.id,
                    reason,
                    detail
                )
            );

            setModal({type: 'reportComplete'});

        } catch (error){
            setError(error.message);
        }
    }

    return (
        <Dialog title="게시글 신고" onClose={() => setModal(null)}>
            <p className="dialog-description">
                확인이 필요한 내용을 알려주세요. 신고 내용은 공개되지 않아요.
            </p>

            <div className="report-target">{post.title}</div>

            <form onSubmit={submit}>
                <div className="form-field">
                    <label htmlFor="report-reason">신고 사유</label>

                    <div className="select-wrap">
                        <select
                            id="report-reason"
                            required
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                        >
                            <option value="">사유를 선택해주세요</option>

                            {[
                                '부적절한 표현',
                                '개인정보 노출',
                                '광고·도배',
                                '기타'
                            ].map(item => (
                                <option key={item}>{item}</option>
                            ))}
                        </select>

                        <Icon name="chevron" size={18}/>
                    </div>
                </div>

                <div className="form-field">
                    <label htmlFor="report-detail">상세 내용</label>

                    <textarea
                        id="report-detail"
                        required
                        value={detail}
                        onChange={e => setDetail(e.target.value)}
                        maxLength={1000}
                        rows={4}
                        placeholder="확인이 필요한 부분을 적어주세요."
                    />
                </div>

                {error && (
                    <p role="alert" className="form-error">
                        {error}
                    </p>
                )}

                <div className="dialog-actions">
                    <Button
                        type="button"
                        secondary
                        onClick={() => setModal(null)}
                    >
                        취소
                    </Button>

                    <Button type="submit">신고 제출</Button>
                </div>
            </form>
        </Dialog>
    );
}

async function hashPassword(value){
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', bytes);

    return [...new Uint8Array(digest)]
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join('');
}

function Auth({signup}) {
    const {db,route,commit,setUserId,signInToPosts,notify} = useApp();
    const [form,setForm] = useState({username:route.query.get('username')||'',name:'',email:'',password:'',confirm:''});
    const [error,setError] = useState('');
    const [busy,setBusy] = useState(false);
    const [done,setDone] = useState(false);
    const [googleEnabled,setGoogleEnabled] = useState(false);
    const next = route.query.get('next') || '/community';
    const googleResult = sharedPosts ? route.query.get('google') : null;
    const googleError = googleResult === 'email-in-use'
        ? '같은 이메일로 등록된 계정이 있어요. 기존 이메일과 비밀번호로 로그인해주세요.'
        : googleResult === 'failed' ? 'Google 로그인에 실패했어요. 다시 시도해주세요.' : '';
    const update = e => setForm({...form,[e.target.name]:e.target.value});

    useEffect(() => {
        if (!sharedPosts) return;
        let active = true;
        loginProviders().then(providers => {
            if (active) setGoogleEnabled(providers.google === true);
        }).catch(() => {});
        return () => { active = false; };
    }, []);

    async function submit(e){e.preventDefault();setError('');setBusy(true);try{
        if (sharedPosts) {
            const account = await signInToPosts(form.username.trim(), form.password);
            notify(account.name + '님, 반가워요.');
            go(next.startsWith('/') && !next.startsWith('//') ? next : '/community', true);
        } else if(signup){if(!/^[a-zA-Z0-9_]{3,24}$/.test(form.username))throw Error('아이디는 영문·숫자·밑줄 3~24자로 입력해주세요.');if(form.password.length<8)throw Error('비밀번호는 8자 이상 입력해주세요.');if(form.password!==form.confirm)throw Error('비밀번호가 서로 달라요.');if(!form.name.trim())throw Error('이름을 입력해주세요.');const passwordHash=await hashPassword(form.password);commit(d=>{if(d.users.some(u=>u.username===form.username))throw Error('이미 사용 중인 아이디예요.');if(d.users.some(u=>u.email.toLowerCase()===form.email.toLowerCase()))throw Error('이미 등록된 이메일이에요.');return {...d,users:[...d.users,{id:M.uid('u'),username:form.username,name:form.name.trim(),email:form.email.trim(),passwordHash,role:'USER'}]};});setDone(true);}else{const hash=await hashPassword(form.password);const u=db.users.find(u=>u.username===form.username.trim()&&u.passwordHash===hash);if(!u)throw Error('아이디 또는 비밀번호를 확인해주세요.');setUserId(u.id);notify(u.name+'님, 반가워요.');go(next.startsWith('/')&&!next.startsWith('//')?next:'/community',true);}}catch(e){setError(e.message||'입력 내용을 확인해주세요.');}finally{setBusy(false);}}
    if (sharedPosts && signup) {
        const loginPath = '/login?next=' + encodeURIComponent(next);
        if (!googleEnabled) {
            return <Empty title="등록된 게시글 계정으로 로그인해주세요"
                          action={<LinkButton to={loginPath}>로그인하기</LinkButton>}/>;
        }
        return <Empty title="Google 계정으로 가입하세요"
                      action={<a className="button primary" href="/oauth2/authorization/google">Google로 가입하기</a>}>
            이미 계정이 있나요? <a href={'#' + loginPath}>로그인하기</a>
        </Empty>;
    }
    if(done)return <div className="auth-wrap auth-complete"><div className="card auth-card"><Empty icon="check" title="가입 화면 체험을 완료했어요" action={<LinkButton to={'/login?username='+encodeURIComponent(form.username)+'&next='+encodeURIComponent(next)}>로그인하기</LinkButton>}>등록한 아이디로 로그인하고 이야기를 나눠보세요.</Empty></div></div>;
    return <div className="auth-wrap"><div className="auth-intro"><span className="auth-mark"><Icon name="leaf" size={56}/></span><span className="eyebrow">WELCOME TO YOUR LITTLE REST</span><h1>{signup?'나만의 작은 쉼터를\n만들어보세요.':'잠깐, 쉬어가세요.'}</h1><p>편하게 마음을 나누고,<br/>당신의 속도로 이야기를 이어가요.</p><div className="privacy"><Icon name="lock" size={17}/>공개 화면에서는 익명으로 표시돼요.</div></div><div className="card auth-card"><h2>{signup?'회원가입':'로그인'}</h2><p className="auth-subtitle">{signup?'마음을 나누기 위한 첫걸음이에요.':'다시 만나 반가워요.'}</p><form onSubmit={submit}><div className="form-field"><label htmlFor="auth-id">{sharedPosts ? '이메일' : '아이디'}</label><input autoComplete="username" type={sharedPosts ? 'email' : 'text'} id="auth-id" name="username" value={form.username} onChange={update} required maxLength={sharedPosts ? 100 : 24} placeholder={sharedPosts ? 'name@example.com' : signup ? '영문·숫자·밑줄 3~24자' : '아이디를 입력해주세요'}/></div>{signup&&<><div className="form-field"><label htmlFor="auth-name">이름</label><input id="auth-name" name="name" value={form.name} onChange={update} required maxLength={20} placeholder="나에게만 표시할 이름"/></div><div className="form-field"><label htmlFor="auth-email">이메일</label><input type="email" id="auth-email" name="email" value={form.email} onChange={update} required placeholder="name@example.com"/></div></>}<div className="form-field"><label htmlFor="auth-password">비밀번호</label><input id="auth-password" type="password" name="password" autoComplete={signup?'new-password':'current-password'} value={form.password} onChange={update} required minLength={signup?8:1} placeholder={signup?'8자 이상 입력해주세요':'비밀번호를 입력해주세요'}/></div>{signup&&<div className="form-field"><label htmlFor="auth-confirm">비밀번호 확인</label><input id="auth-confirm" type="password" name="confirm" autoComplete="new-password" value={form.confirm} onChange={update} required placeholder="한 번 더 입력해주세요"/></div>}{(error || googleError) && <p role="alert" className="form-error">{error || googleError}</p>}<Button type="submit" className="full" disabled={busy}>{busy?'확인하고 있어요…':signup?'가입하기':'로그인'}</Button></form>
        {sharedPosts ? (googleEnabled ? <div className="auth-switch">
            <a className="button secondary full" href="/oauth2/authorization/google">Google로 로그인</a>
            <p>처음 오셨나요? <a href={'#/signup?next=' + encodeURIComponent(next)}>회원가입</a></p>
        </div> : <p className="demo-notice">등록된 게시글 계정의 이메일과 비밀번호를 입력해주세요.</p>) : <><p className="auth-switch">{signup?'이미 계정이 있나요?':'처음 오셨나요?'} <a href={'#/'+(signup?'login':'signup')+'?next='+encodeURIComponent(next)}>{signup?'로그인':'회원가입'}</a></p>{!signup&&<div className="demo-accounts"><h3>예시 계정으로 화면 둘러보기</h3><div>{[['yejun','예준'],['yechan','예찬'],['admin','관리자']].map(([id,label])=><button key={id} className="chip" onClick={()=>setForm({...form,username:id,password:'maeum123!'})}>{label} 계정</button>)}</div><p>아이디와 예시 비밀번호를 채워드려요.</p></div>}<p className="demo-notice">프론트 화면 체험용 계정이에요.<br/>실제 사용하는 개인정보·비밀번호는 입력하지 마세요.</p></>}</div></div>;}

function ChatLanding(){
    const {user, startChat, db} = useApp();

    if (!user){
        return <Gate title="나만의 대화는 로그인 후 시작해요"/>;
    }

    const chats = db.chats.filter(chat => chat.userId === user.id);

    return (
        <>
            <PageHead
                title="오늘의 마음을 천천히 들려주세요"
                subtitle="정답을 서두르지 않고, 함께 이야기를 풀어가요."
            />

            <div className="card chat-landing">
                <span className="large-spark">
                    <Icon name="spark" size={46}/>
                </span>

                <Pill>나만의 대화</Pill>

                <h2>
                    어떤 마음이든<br/>편하게 꺼내보세요.
                </h2>

                <p>
                    잘 정리되지 않은 생각도 괜찮아요.<br/>
                    작은 이야기부터 함께 시작해요.
                </p>

                <Button onClick={() => startChat()}>
                    새로운 상담 시작
                </Button>

                {!sharedPosts && (
                    <span className="example-tag">
                        AI 답변은 시연용 예시예요.
                    </span>
                )}
            </div>

            {chats.length > 0 && (
                <section className="recent-section">
                    <div className="section-title">
                        <h2>지난 이야기</h2>
                        <a href="#/history">상담 기록 보기</a>
                    </div>

                    <div className="history-grid">
                        {chats.slice(0, 3).map(chat => (
                            <HistoryCard key={chat.id} chat={chat}/>
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}

function NewChat(){
    const {
        user,
        startChat,
        route,
        db,
        postStatus,
        refreshPosts
    } = useApp();

    const started = useRef(false);
    const postId = route.query.get('post');
    const post = db.posts.find(item => item.id === postId);

    const waiting =
        sharedPosts && postId && postStatus === 'loading';

    useEffect(() => {
        if (
            user
            && !started.current
            && !waiting
            && (!postId || post)
        ){
            started.current = true;
            startChat(post);
        }
    }, [user?.id, waiting, postId, post]);

    if (!user){
        return <Gate/>;
    }

    if (postId && !waiting && !post){
        if (sharedPosts && postStatus === 'error'){
            return (
                <Empty
                    title="게시글을 불러오지 못했어요"
                    action={
                        <Button onClick={refreshPosts}>
                            다시 시도
                        </Button>
                    }
                />
            );
        }

        return (
            <Empty
                title="참고할 게시글을 찾을 수 없어요"
                action={<LinkButton to="/chat">상담으로 이동</LinkButton>}
            />
        );
    }

    return (
        <Empty
            icon="spark"
            title="이야기할 공간을 준비하고 있어요"
        >
            잠시만 기다려주세요.
        </Empty>
    );
}

function Chat({id, readonly = false}){
    const {
        db,
        user,
        commit,
        notify,
        confirm,
        startChat,
        getDb,
        askChat,
        finishChat
    } = useApp();

    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(null);
    const [pending, setPending] = useState(null);
    const bottom = useRef(null);

    let chat = null;
    let privateError = '';

    if (user){
        try {
            chat = M.privateChat(db, user.id, id);

        } catch (error){
            privateError = error.message;
        }
    }

    useEffect(() => {
        bottom.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest'
        });
    }, [chat?.messages.length, busy]);

    if (!user){
        return <Gate/>;
    }

    if (!chat){
        return (
            <Empty
                icon="lock"
                title="이 상담을 볼 수 없어요"
                action={<LinkButton to="/history">내 상담 기록으로</LinkButton>}
            >
                {privateError}
            </Empty>
        );
    }

    const ownChats = db.chats.filter(chat => chat.userId === user.id);
    const closed = readonly || chat.ended;

    async function send(event, retryId){
        event?.preventDefault();

        const content = text.trim();

        if (closed || busy || (!retryId && !content)){
            return;
        }

        setError('');
        setRetry(null);
        setBusy(true);

        const owner = user.id;
        let messageId = retryId;

        try {
            let current = M.privateChat(getDb(), owner, id);

            if (sharedPosts){
                const question = {
                    id: M.uid('pending'),
                    role: 'user',
                    content,
                    createdAt: new Date().toISOString()
                };
                setPending(question);
                setText('');

                await askChat({
                    ...current,
                    messages: [...current.messages, question]
                });
                return;
            }

            if (!retryId){
                const next = commit(data =>
                    M.appendMessage(data, owner, id, 'user', content)
                );

                current = M.privateChat(next, owner, id);
                messageId = current.messages.at(-1).id;

                setText('');
            }

            if (current.messages.at(-1)?.id !== messageId){
                return;
            }

            const reply = await askChat(current);
            const latest = M.privateChat(getDb(), owner, id);

            if (
                reply
                && !latest.ended
                && latest.messages.at(-1)?.id === messageId
            ){
                commit(data =>
                    M.appendMessage(data, owner, id, 'assistant', reply)
                );
            }

        } catch (error){
            setError(
                error.message
                || '답변을 표시하지 못했어요. 다시 시도해주세요.'
            );

            if (sharedPosts){
                setText(content);
            }
            setRetry(sharedPosts ? null : messageId);

        } finally {
            setPending(null);
            setBusy(false);
        }
    }

    return (
        <>
            <PageHead
                title={
                    readonly
                        ? '지난 마음 이야기'
                        : '오늘의 마음을 천천히 들려주세요'
                }
                subtitle={
                    readonly
                        ? '그때의 대화를 차근차근 돌아보세요.'
                        : '정답을 서두르지 않고, 함께 이야기를 풀어가요.'
                }
            />

            <div className="chat-layout">
                <aside className="card chat-history">
                    <Button onClick={() => startChat()}>
                        새로운 이야기
                    </Button>

                    <span className="history-label">
                        나의 상담
                    </span>

                    <div className="chat-history-list">
                        {ownChats.map(item => (
                            <a
                                className={
                                    'chat-history-row '
                                    + (item.id === id ? 'selected' : '')
                                }
                                href={
                                    '#/' + (readonly ? 'history' : 'chat')
                                    + '/' + item.id
                                }
                                key={item.id}
                            >
                                <strong>{item.title}</strong>

                                <small>
                                    {date(item.createdAt)}
                                    {' · '}
                                    메시지 {item.messages.length}개
                                </small>
                            </a>
                        ))}
                    </div>

                    <div className="privacy">
                        <Icon name="lock" size={15}/>
                        {sharedPosts
                            ? '내 계정에 저장되는 대화'
                            : '이 브라우저에 저장되는 대화'
                        }
                    </div>
                </aside>

                <section className="card chat-main">
                    <header className="chat-heading">
                        <div>
                            <h2>{chat.title}</h2>

                            {!sharedPosts && (
                                <span className="example-tag">
                                    예시 AI 답변
                                </span>
                            )}
                        </div>

                        {!closed ? (
                            <Button
                                secondary
                                disabled={busy}
                                onClick={() => confirm(
                                    '상담을 마칠까요?',
                                    '지금까지 나눈 이야기는 상담 기록에서 다시 볼 수 있어요.',
                                    async () => {
                                        const saved = await finishChat(id);

                                        if (saved){
                                            notify('상담을 마쳤어요. 기록에 보관했어요.');
                                            go('/history/' + id);
                                        }
                                    },
                                    '상담 종료'
                                )}
                            >
                                상담 종료
                            </Button>
                        ) : (
                            <Pill>
                                {chat.ended ? '종료된 상담' : '상담 기록'}
                            </Pill>
                        )}
                    </header>

                    {chat.sourcePost && (
                        <details className="source-context">
                            <summary>
                                참고한 고민 · {chat.sourcePost.title}
                            </summary>

                            <p>{chat.sourcePost.body}</p>
                        </details>
                    )}

                    <div
                        className="chat-messages"
                        aria-live="polite"
                        aria-relevant="additions"
                    >
                        {[...chat.messages, ...(pending ? [pending] : [])].map(message => (
                            <div
                                className={'message ' + message.role}
                                key={message.id}
                            >
                                {message.role === 'assistant' && (
                                    <Avatar label="쉼"/>
                                )}

                                <div className="message-bubble">
                                    <p>{message.content}</p>
                                    <time>{time(message.createdAt)}</time>
                                </div>
                            </div>
                        ))}

                        {busy && (
                            <div className="message assistant">
                                <Avatar label="쉼"/>

                                <div
                                    className="message-bubble typing"
                                    role="status"
                                >
                                    <span/>
                                    <span/>
                                    <span/>
                                    <small>마음의 말을 고르고 있어요</small>
                                </div>
                            </div>
                        )}

                        <div ref={bottom}/>
                    </div>

                    {closed ? (
                        <div className="chat-closed">
                            <div>
                                <Icon name="lock" size={18}/>

                                <span>
                                    {chat.ended
                                        ? '마친 상담이에요. 새로운 이야기로 다시 만나요.'
                                        : '이전 대화를 보고 있어요.'
                                    }
                                </span>
                            </div>

                            {!chat.ended && readonly ? (
                                <LinkButton to={'/chat/' + id}>
                                    이야기 이어가기
                                </LinkButton>
                            ) : (
                                <Button onClick={() => startChat()}>
                                    새 상담 시작
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="chat-compose">
                            <form onSubmit={event => send(event)}>
                                <label
                                    className="sr-only"
                                    htmlFor="chat-message"
                                >
                                    AI에게 보낼 메시지
                                </label>

                                <textarea
                                    id="chat-message"
                                    rows={2}
                                    value={text}
                                    onChange={e => setText(e.target.value)}
                                    maxLength={3000}
                                    placeholder="편하게 마음을 적어주세요."
                                    disabled={busy}
                                    required
                                    onKeyDown={e => {
                                        if (
                                            e.key === 'Enter'
                                            && !e.shiftKey
                                            && !e.nativeEvent.isComposing
                                        ){
                                            e.preventDefault();
                                            send(e);
                                        }
                                    }}
                                />

                                <Button
                                    type="submit"
                                    disabled={!text.trim() || busy}
                                >
                                    {busy ? '답변 중' : '보내기'}
                                </Button>
                            </form>

                            {error && (
                                <div className="chat-error" role="alert">
                                    <span>{error}</span>

                                    {retry && (
                                        <button
                                            className="text-button"
                                            onClick={() => send(null, retry)}
                                        >
                                            다시 시도
                                        </button>
                                    )}
                                </div>
                            )}

                            <p>
                                {sharedPosts
                                    ? '대화 기록은 내 계정에 저장돼요. 답변을 만들기 위해 최근 메시지가 Groq 또는 Gemini로 전송되니 개인정보는 입력하지 마세요.'
                                    : '대화 기록은 이 브라우저에 저장돼요. 이 화면에서는 시연용 예시 답변이 표시돼요.'
                                }
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

function HistoryCard({chat}){
    const first =
        chat.messages.find(message => message.role === 'user')?.content
        || '천천히 이야기를 시작해보세요.';

    return (
        <a
            className="card history-card"
            href={'#/history/' + chat.id}
        >
            <div className="history-card-top">
                <span className="mini-spark">
                    <Icon name="spark" size={23}/>
                </span>

                <time>{date(chat.createdAt)}</time>
            </div>

            <h2>{chat.title}</h2>
            <p>{first}</p>

            <div className="history-card-foot">
                <Pill>{chat.ended ? '마친 이야기' : '나누는 중'}</Pill>
                <span>메시지 {chat.messages.length}개</span>
            </div>
        </a>
    );
}

function History(){
    const {db, user, startChat} = useApp();

    if (!user){
        return <Gate/>;
    }

    const chats = db.chats.filter(chat => chat.userId === user.id);

    return (
        <>
            <PageHead
                title="지난 마음을 다시 만나보세요"
                subtitle="나만의 이야기가 차곡차곡 쌓이는 공간이에요."
                action={
                    <Button onClick={() => startChat()}>
                        새 상담 시작
                    </Button>
                }
            />

            <div className="history-summary">
                <span className="square-icon">
                    <Icon name="book" size={29}/>
                </span>

                <div>
                    <h2>
                        지금까지 {chats.length}번, 마음을 나눴어요.
                    </h2>

                    <p>
                        지난 대화를 돌아보며 나의 작은 변화를 발견해보세요.
                    </p>
                </div>

                <span className="privacy">
                    <Icon name="lock" size={16}/>
                    나만 볼 수 있어요
                </span>
            </div>

            {chats.length ? (
                <div className="history-grid">
                    {chats.map(chat => (
                        <HistoryCard key={chat.id} chat={chat}/>
                    ))}
                </div>
            ) : (
                <div className="card">
                    <Empty
                        icon="book"
                        title="첫 이야기를 기다리고 있어요"
                        action={
                            <Button onClick={() => startChat()}>
                                상담 시작하기
                            </Button>
                        }
                    >
                        상담을 시작하면 이곳에서 대화를 다시 볼 수 있어요.
                    </Empty>
                </div>
            )}
        </>
    );
}

function Activity(){
    const {
        db,
        user,
        route,
        deletePost,
        confirm,
        notify,
        startChat,
        postStatus,
        chatStatus,
        refreshPosts,
        refreshChats
    } = useApp();

    const [reloadVersion, setReloadVersion] = useState(0);
    const [statsVersion, setStatsVersion] = useState(0);
    const [reloading, setReloading] = useState({
        posts: sharedPosts,
        chats: sharedPosts
    });
    const [counts, setCounts] = useState({});

    const posts = user
        ? db.posts.filter(post => post.userId === user.id)
        : [];
    const chats = user
        ? db.chats.filter(chat => chat.userId === user.id)
        : [];

    const postsLoading = sharedPosts
        && (reloading.posts || postStatus === 'loading');
    const chatsLoading = sharedPosts
        && (reloading.chats || chatStatus === 'loading');
    const postsReady = !sharedPosts
        || (!postsLoading && postStatus === 'ready');
    const chatsReady = !sharedPosts
        || (!chatsLoading && chatStatus === 'ready');

    useEffect(() => {
        if (!sharedPosts || !user){
            return;
        }

        let active = true;
        setReloading({posts: true, chats: true});

        async function load(type){
            try {
                if (type === 'posts'){
                    await refreshPosts();
                } else {
                    await refreshChats();
                }
            } finally {
                if (active){
                    setReloading(current => ({...current, [type]: false}));
                }
            }
        }

        load('posts');
        load('chats');

        return () => {
            active = false;
        };
    }, [user?.id, reloadVersion]);

    useEffect(() => {
        if (!sharedPosts || !user || !postsReady){
            return;
        }

        let active = true;
        setCounts({});

        async function loadCounts(){
            const next = {};

            await Promise.all(posts.map(async post => {
                const id = post.id.slice(3);
                const [likes, comments] = await Promise.allSettled([
                    likeRequest(id),
                    commentRequest('/posts/' + id + '/comments')
                ]);

                next[post.id] = {
                    likes: likes.status === 'fulfilled'
                        ? likes.value.count : null,
                    comments: comments.status === 'fulfilled'
                        ? comments.value.length : null
                };
            }));

            if (active){
                setCounts(next);
            }
        }

        loadCounts();

        return () => {
            active = false;
        };
    }, [user?.id, db.posts, postsReady, statsVersion]);

    if (!user){
        return <Gate/>;
    }

    const postCount = postsReady ? posts.length : postsLoading ? '…' : '—';
    const chatCount = chatsReady ? chats.length : chatsLoading ? '…' : '—';
    const statsFailed = sharedPosts && postsReady && posts.some(post =>
        counts[post.id]?.likes === null
        || counts[post.id]?.comments === null
    );

    let receivedLikes;

    if (!sharedPosts){
        receivedLikes = db.likes.filter(like =>
            posts.some(post => post.id === like.postId)
        ).length;
    } else if (!postsReady){
        receivedLikes = postsLoading ? '…' : '—';
    } else if (posts.some(post => !counts[post.id])){
        receivedLikes = '…';
    } else if (posts.some(post => counts[post.id].likes === null)){
        receivedLikes = '—';
    } else {
        receivedLikes = posts.reduce(
            (total, post) => total + counts[post.id].likes, 0
        );
    }

    const tab = route.query.get('tab') === 'chats' ? 'chats' : 'posts';
    const retryLists = () => setReloadVersion(value => value + 1);
    const countText = value => value === null ? '—' : value ?? '…';

    return (
        <>
            <PageHead
                title="내가 남긴 작은 이야기들"
                subtitle="당신이 나눈 고민과 대화를 한곳에 모았어요."
                action={<LinkButton to="/compose">고민 작성하기</LinkButton>}
            />

            <div className="card profile-summary">
                <div className="profile-identity">
                    <Avatar label={user.name.slice(0, 1)} large/>
                    <div>
                        <h2>{user.name}님의 작은 쉼터</h2>
                        <p>내가 남긴 마음을 한곳에서 살펴봐요.</p>
                    </div>
                </div>

                <div className="stat-group">
                    <div className="stat">
                        <span>내 게시글</span>
                        <strong>{postCount}</strong>
                    </div>
                    <div className="stat">
                        <span>나눈 상담</span>
                        <strong>{chatCount}</strong>
                    </div>
                    <div className="stat">
                        <span>받은 공감</span>
                        <strong>{receivedLikes}</strong>
                    </div>
                </div>
            </div>

            {statsFailed && (
                <p className="form-error" role="alert">
                    일부 공감·댓글 수를 불러오지 못했어요.{' '}
                    <button
                        type="button"
                        className="text-button"
                        onClick={() => setStatsVersion(value => value + 1)}
                    >
                        다시 조회
                    </button>
                </p>
            )}

            <div className="activity-tabs" role="group" aria-label="내 활동 목록">
                <a
                    href="#/activity?tab=posts"
                    className={'chip ' + (tab === 'posts' ? 'selected' : '')}
                    aria-current={tab === 'posts' ? 'page' : undefined}
                >
                    내 게시글 {postCount}
                </a>
                <a
                    href="#/activity?tab=chats"
                    className={'chip ' + (tab === 'chats' ? 'selected' : '')}
                    aria-current={tab === 'chats' ? 'page' : undefined}
                >
                    내 상담 {chatCount}
                </a>
            </div>

            {tab === 'posts' ? (
                postsLoading ? (
                    <Empty title="내 게시글을 불러오고 있어요"/>
                ) : !postsReady ? (
                    <Empty
                        title="내 게시글을 불러오지 못했어요"
                        action={<Button onClick={retryLists}>다시 시도</Button>}
                    />
                ) : posts.length ? (
                    <div className="my-post-list">
                        {posts.map(post => {
                            const likes = sharedPosts
                                ? countText(counts[post.id]?.likes)
                                : db.likes.filter(like => like.postId === post.id).length;
                            const comments = sharedPosts
                                ? countText(counts[post.id]?.comments)
                                : db.comments.filter(comment => comment.postId === post.id).length;

                            return (
                                <article className="card my-post" key={post.id}>
                                    <div className="my-post-meta">
                                        <Pill>{post.category}</Pill>
                                        <time>{date(post.createdAt)}</time>
                                        <div className="post-tools">
                                            <a href={'#/compose?edit=' + post.id}>수정</a>
                                            <button
                                                onClick={() => confirm(
                                                    '이 고민을 삭제할까요?',
                                                    '게시글을 삭제하면 되돌릴 수 없어요.',
                                                    async () => {
                                                        await deletePost(post.id);
                                                        notify('게시글을 삭제했어요.');
                                                    }
                                                )}
                                            >
                                                삭제
                                            </button>
                                        </div>
                                    </div>

                                    <a className="post-title" href={'#/posts/' + post.id}>
                                        {post.title}
                                    </a>

                                    <div className="my-post-bottom">
                                        <span>공감 {likes} · 댓글 {comments}</span>
                                        <a href={'#/posts/' + post.id}>이야기 보기</a>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="card">
                        <Empty
                            title="아직 남긴 고민이 없어요"
                            action={<LinkButton to="/compose">첫 고민 작성하기</LinkButton>}
                        >
                            작은 이야기부터 편하게 나눠보세요.
                        </Empty>
                    </div>
                )
            ) : chatsLoading ? (
                <Empty title="내 상담을 불러오고 있어요"/>
            ) : !chatsReady ? (
                <Empty
                    title="내 상담을 불러오지 못했어요"
                    action={<Button onClick={retryLists}>다시 시도</Button>}
                />
            ) : chats.length ? (
                <div className="history-grid">
                    {chats.map(chat => <HistoryCard key={chat.id} chat={chat}/>)}
                </div>
            ) : (
                <div className="card">
                    <Empty
                        icon="book"
                        title="아직 상담 기록이 없어요"
                        action={
                            <Button onClick={() => startChat()}>첫 상담 시작하기</Button>
                        }
                    >
                        당신의 이야기를 들려주세요.
                    </Empty>
                </div>
            )}

            <div className="privacy activity-privacy">
                <Icon name="lock" size={16}/>
                공개 화면에서는 계정 정보 대신 익명으로 표시돼요.
            </div>
        </>
    );
}

function Reports(){
    const {db, user, commit, notify} = useApp();

    const [filter, setFilter] = useState('전체');
    const [selected, setSelected] = useState(null);

    if (!user){
        return <Gate title="신고 관리는 관리자 로그인 후 이용해요"/>;
    }

    if (user.role !== 'ADMIN'){
        return (
            <Empty
                icon="lock"
                title="관리자만 볼 수 있는 화면이에요"
                action={<LinkButton to="/community">고민 목록으로</LinkButton>}
            >
                신고 관리는 관리자 권한이 필요해요.
            </Empty>
        );
    }

    const reports = filter === '전체'
        ? db.reports
        : db.reports.filter(report => report.status === filter);

    const report = db.reports.find(item => item.id === selected);

    return (
        <>
            <PageHead
                title="신고 관리"
                subtitle="접수된 내용을 확인하고 처리 상태를 관리해요."
            />

            <div className="report-stats">
                {['접수', '검토 중', '처리 완료'].map(status => (
                    <div className="card" key={status}>
                        <span>{status}</span>

                        <strong>
                            {
                                db.reports.filter(
                                    report => report.status === status
                                ).length
                            }
                        </strong>
                    </div>
                ))}
            </div>

            <div
                className="category-tabs"
                role="group"
                aria-label="신고 처리 상태"
            >
                {['전체', '접수', '검토 중', '처리 완료'].map(status => (
                    <button
                        key={status}
                        className={
                            'chip ' + (filter === status ? 'selected' : '')
                        }
                        onClick={() => setFilter(status)}
                    >
                        {status}
                    </button>
                ))}
            </div>

            <div className="report-layout">
                <div className="report-list">
                    {reports.length ? (
                        reports.map(item => (
                            <button
                                key={item.id}
                                className={
                                    'card report-item '
                                    + (selected === item.id ? 'selected' : '')
                                }
                                onClick={() => setSelected(item.id)}
                            >
                                <div>
                                    <Pill>{item.status}</Pill>
                                    <time>{date(item.createdAt)}</time>
                                </div>

                                <h2>{item.postTitle}</h2>
                                <p>{item.reason}</p>
                            </button>
                        ))
                    ) : (
                        <div className="card">
                            <Empty
                                icon="flag"
                                title="해당 상태의 신고가 없어요"
                            >
                                접수된 신고가 이곳에 표시돼요.
                            </Empty>
                        </div>
                    )}
                </div>

                <section className="card report-inspector">
                    {report ? (
                        <>
                            <div className="section-title">
                                <Icon name="flag"/>
                                <h2>신고 상세</h2>
                            </div>

                            <h3>{report.postTitle}</h3>

                            <dl>
                                <dt>신고 사유</dt>
                                <dd>{report.reason}</dd>

                                <dt>상세 내용</dt>
                                <dd className="pre-wrap">
                                    {report.detail}
                                </dd>

                                <dt>접수일</dt>
                                <dd>{date(report.createdAt)}</dd>
                            </dl>

                            {db.posts.some(
                                post => post.id === report.postId
                            ) ? (
                                <LinkButton
                                    secondary
                                    to={'/posts/' + report.postId}
                                >
                                    대상 게시글 보기
                                </LinkButton>
                            ) : (
                                <p className="muted">
                                    삭제된 게시글이에요.
                                </p>
                            )}

                            <div className="form-field status-field">
                                <label htmlFor="report-status">
                                    처리 상태
                                </label>

                                <div className="select-wrap">
                                    <select
                                        id="report-status"
                                        value={report.status}
                                        onChange={e => {
                                            try {
                                                commit(data =>
                                                    M.updateReport(
                                                        data,
                                                        user.id,
                                                        report.id,
                                                        e.target.value
                                                    )
                                                );

                                                notify('신고 처리 상태를 변경했어요.');

                                            } catch (error){
                                                notify(error.message);
                                            }
                                        }}
                                    >
                                        {[
                                            '접수',
                                            '검토 중',
                                            '처리 완료'
                                        ].map(status => (
                                            <option key={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>

                                    <Icon name="chevron" size={18}/>
                                </div>
                            </div>
                        </>
                    ) : (
                        <Empty
                            icon="flag"
                            title="확인할 신고를 선택해주세요"
                        >
                            왼쪽 목록에서 신고 내용을 열 수 있어요.
                        </Empty>
                    )}
                </section>
            </div>
        </>
    );
}


function AttachmentList({postid}){
    const [files, setFiles] = useState([]);

    useEffect(() => {
        if (!sharedPosts || !postid.startsWith('db-')){
            return;
        }

        let active = true;
        setFiles([]);

        fetch('/api/posts/' + postid.slice(3) + '/attachments', {
            credentials: 'same-origin',
            cache: 'no-store'
        })
            .then(response => response.ok ? response.json() : [])
            // The optional section is shown only when the server returns files.
            .catch(() => [])
            .then(result => {
                if (active){
                    setFiles(result);
                }
            });

        return () => {
            active = false;
        };
    }, [postid]);

    if (!files.length){
        return null;
    }

    return (
        <section style={{margin: '24px 0'}}>
            <h3>첨부파일</h3>
            {files.map(file => (
                <div key={file.id} style={{marginBottom: '20px'}}>
                    {file.preview && (
                        <img
                            src={file.preview}
                            alt={file.originalname}
                            style={{
                                display: 'block',
                                maxWidth: '100%',
                                maxHeight: '400px',
                                objectFit: 'contain',
                                borderRadius: '12px',
                                marginBottom: '8px'
                            }}
                        />
                    )}
                    <a href={file.downloadurl} download className="text-button">
                        {file.originalname} · 다운로드
                    </a>
                </div>
            ))}
        </section>
    );
}

createRoot(document.getElementById('root')).render(<App/>);
