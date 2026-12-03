import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from './model.js';
import {chatPayload} from './chat-api.js';
test('공감은 반복 등록해도 계정과 게시글 조합당 하나이며 취소할 수 있다',()=>{let db=m.seed();db=m.setLike(db,'u1','p1',true);db=m.setLike(db,'u1','p1',true);assert.equal(db.likes.filter(l=>l.userId==='u1'&&l.postId==='p1').length,1);db=m.setLike(db,'u1','p1',false);assert.equal(db.likes.filter(l=>l.userId==='u1'&&l.postId==='p1').length,0);});
test('다른 사용자의 글과 댓글은 변경·삭제할 수 없다',()=>{const db=m.seed();assert.throws(()=>m.savePost(db,'u2',{title:'변경',body:'내용',category:'진로'},'p1'),/본인/);assert.throws(()=>m.removePost(db,'u2','p1'),/본인/);assert.throws(()=>m.saveComment(db,'u1','p1','변경','c1'),/본인/);assert.throws(()=>m.removeComment(db,'u1','c1'),/본인/);});
test('글 CRUD와 댓글 CRUD의 결과가 실제 로컬 데이터에 반영된다',()=>{let {db,id}=m.savePost(m.seed(),'u1',{title:'작은 고민',body:'오늘의 이야기',category:'일상'});assert.equal(db.posts[0].id,id);db=m.savePost(db,'u1',{title:'수정한 고민',body:'수정한 내용',category:'관계'},id).db;assert.equal(db.posts.find(p=>p.id===id).title,'수정한 고민');db=m.saveComment(db,'u2',id,'공감해요');const c=db.comments.at(-1);db=m.saveComment(db,'u2',id,'수정 댓글',c.id);assert.equal(db.comments.at(-1).body,'수정 댓글');db=m.removeComment(db,'u2',c.id);assert(!db.comments.some(x=>x.id===c.id));});
test('게시글 삭제는 해당 댓글과 공감만 함께 제거한다',()=>{const db=m.removePost(m.seed(),'u1','p1');assert(!db.posts.some(p=>p.id==='p1'));assert(!db.comments.some(c=>c.postId==='p1'));assert(!db.likes.some(l=>l.postId==='p1'));assert(db.posts.some(p=>p.id==='p2'));});
test('미인증 요청과 공백 입력이 거부된다',()=>{assert.throws(()=>m.saveComment(m.seed(),null,'p1','댓글'),/로그인/);assert.throws(()=>m.saveComment(m.seed(),'u1','p1','   '),/1~1,000/);assert.throws(()=>m.savePost(m.seed(),'u1',{title:'   ',body:'내용',category:'진로'}),/입력/);});
test('상담 기록 소유권과 종료 후 추가 입력 제한을 적용한다',()=>{let db=m.seed();assert.throws(()=>m.privateChat(db,'u2','ch1'),/본인/);db=m.appendMessage(db,'u1','ch1','user','이야기를 이어갈게요.');assert.equal(db.chats.find(c=>c.id==='ch1').messages.at(-1).role,'user');db=m.endChat(db,'u1','ch1');assert.throws(()=>m.appendMessage(db,'u1','ch1','user','다시'),/종료/);});
test('게시글에서 시작한 상담에 원문이 연결되고 신고는 관리자만 처리한다',()=>{const initial=m.seed();const result=m.createChat(initial,'u1',initial.posts[1]);assert.equal(result.db.chats[0].sourcePost.id,'p2');let db=m.submitReport(initial,'u1','p2','기타','확인이 필요해요');const id=db.reports[0].id;assert.throws(()=>m.updateReport(db,'u1',id,'처리 완료'),/관리자/);db=m.updateReport(db,'admin',id,'처리 완료');assert.equal(db.reports[0].status,'처리 완료');});

test('상담 요청은 최근 대화와 참고 게시글 본문만 보낸다', () => {
    const sourcePost = {id: 'db-1', title: '발표', body: '내일 발표해요.'};
    const messages = [
        {id: 'greeting', role: 'assistant', content: '안녕하세요.'},
        ...Array.from({length: 15}, (_, index) => ({
            id: index,
            role: index % 2 === 0 ? 'user' : 'assistant',
            content: String(index)
        }))
    ];
    assert.deepEqual(chatPayload({messages: messages.slice(0, 2), sourcePost}), {
        messages: [{role: 'user', content: '0'}],
        sourcePost: {title: '발표', body: '내일 발표해요.'}
    });
    const payload = chatPayload({messages, sourcePost: null});
    assert.equal(payload.messages.length, 13);
    assert.deepEqual(payload.messages[0], {role: 'user', content: '2'});
    assert.deepEqual(payload.messages.at(-1), {role: 'user', content: '14'});
});
