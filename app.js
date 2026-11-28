
'use strict';

const $ = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy = value => JSON.parse(JSON.stringify(value));
const id = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
const list = text => text.split('|');
const num = (value, max = 600) => value === '' || value == null || !Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > max ? null : Number(value);
const sum = values => values.reduce((a,b) => a+b,0);
const avg = values => { const present = values.filter(Number.isFinite); return present.length ? sum(present)/present.length : null; };
const pct = (n,d) => Number.isFinite(n) && Number.isFinite(d) && d > 0 ? Math.round(n / d * 100) : null;
const day = (d = new Date()) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const offset = (n, date = day()) => { const d = new Date(date+'T12:00:00'); d.setDate(d.getDate()+n); return day(d); };
const days = date => date && Number.isFinite(Date.parse(date)) ? Math.round((Date.parse(date)-Date.parse(day()))/86400000) : null;
const fmtD = n => n == null ? '일정 미정' : n === 0 ? 'D-Day · 오늘' : n > 0 ? 'D−'+n : 'D+'+(-n)+' · 지난 일정';
const min = n => n == null ? '미기록' : n+'분';
const mark = (icon, extra = false) => '<span class="emoji '+(extra?'extra-emoji':'')+'" aria-hidden="true">'+icon+'</span>';
const ico = name => {
  const paths = {
    home:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7', diagnose:'M5 4h14v17H5z M8 9h8 M8 13h8 M8 17h4',
    report:'M4 4h16v16H4z M8 16v-3m4 3V8m4 8v-5', plan:'M4 6h16v14H4z M4 10h16M8 3v5m8-5v5M8 14h3m2 3h3',
    sim:'m4 8 15 0-3-3m3 3-3 3M20 16H5l3-3m-3 3 3 3', lab:'M9 3h6m-5 0v7l-5 8q-1 3 2 3h10q3 0 2-3l-5-8V3M8 15h8',
    study:'M3 3v18h18M6 16l5-5 4 3 5-7', coach:'M4 4h16v12H10l-6 4z M8 9h8m-8 3h5',
    more:'M4 6h16M4 12h16M4 18h16', settings:'M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-6 1v4',
    theme:'M20 15A8.5 8.5 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z', arrow:'M4 12h15m-6-6 6 6-6 6',
    back:'M20 12H5m6-6-6 6 6 6', book:'M3 5q5-2 9 2 4-4 9-2v14q-5-2-9 2-4-4-9-2ZM12 7v14',
    clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3 2'
  };
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
};
const pages = {home:'홈',diagnose:'학습 진단',report:'분석 결과',plan:'학습계획',sim:'WHAT IF?',lab:'공부법 실험실',study:'나의 학습',coach:'학습 상담실'};
const subpages = {more:'더보기',settings:'사용자 환경 설정',styles:'설명 스타일 비교',data:'학습 데이터 관리',recover:'학습계획 복구',environment:'학습환경 변화 대응',micro:'자투리 시간 학습',free:'0원 학습 솔루션',returning:'학습 공백 극복',task:'학습 과제 편집',record:'학습 기록 및 회고',growth:'성장 분석',allocation:'과목별 시간 조정'};
const modes = {A:{label:'기본 학습',color:'mint',ink:'c-green',icon:'🟢',when:'시간과 자료를 확보한 날',aim:'핵심 개념과 대표 문제를 균형 있게 다룹니다.'},B:{label:'압축 학습',color:'amber',ink:'c-amber',icon:'🟠',when:'시간이나 자원이 줄어든 날',aim:'가장 급한 과목과 필수 과제를 우선합니다.'},C:{label:'최소 유지',color:'lav',ink:'c-violet',icon:'🟣',when:'여유가 거의 없는 날',aim:'핵심 한 가지를 짧게 인출하거나 휴식합니다.'}};
const opts = {
  learners:list('중학생|고등학생|대학생|대학 입시 준비생|편입학 준비생|어학시험 준비생|자격증 준비생|취업 준비생|공무원 및 고시 준비생|직장인|평생학습자|기타 직접 입력'),
  goals:list('성적 향상|내신 및 시험 대비|대학 입학 및 편입학|시험 합격|자격증 취득|외국어 능력 향상|기초 지식 및 개념 이해|문제 풀이 및 응용 능력 향상|실무 능력 향상|학습 공백 극복|학습 습관 형성|자기계발|기타'),
  levels:list('완전한 입문|기초 지식 부족|기본 개념 학습|일반 문제 풀이 가능|심화 및 응용 학습|실전 및 최종 복습|현재 수준을 잘 모르겠음|직접 입력'),
  weak:list('기초 지식 부족|개념 이해 어려움|개념 연결 어려움|공식의 원리 이해 어려움|문제 풀이 어려움|심화 및 응용 문제 어려움|계산 실수|반복되는 오답|문제 풀이 속도 부족|암기 어려움|복습 방법 부족|집중력 저하|공부 시작의 어려움|시간 관리 부족|여러 과목 병행의 어려움|공부시간 부족|계획 미완료|공부법 고민|학습 습관 유지 어려움|학습기기 부족|인터넷 제한|공부 공간 부족|학습자료 부족|경제적 제약|학습 공백|도움을 요청할 사람 부족|특별한 어려움 없음|기타 직접 입력'),
  blockers:list('통학|통근|아르바이트|직장생활|가사활동|가족 돌봄|불규칙한 일정 및 생활 패턴|주변 소음|스마트폰 사용으로 인한 방해|연속 공부시간 확보 어려움|여러 시험 및 과제 병행|특별한 방해요인 없음|기타'),
  budget:list('추가 비용 없이 공부하고 싶음|소액의 학습 비용 사용 가능|교재 구입 가능|유료 강의 이용 가능|이미 보유한 유료 자원 이용 가능|특별한 비용 제약 없음'),
  devices:list('스마트폰|태블릿|노트북|데스크톱 PC|이어폰|헤드폰|계산기|디지털 펜|프린터|종이 교재 및 노트|디지털 학습기기 없음|기타'),
  internet:list('자유롭게 이용 가능|특정 장소에서만 이용 가능|이용 시간 제한|모바일 데이터 제한|불안정한 연결|학습 중 인터넷 이용 어려움'),
  spaces:list('개인 공부방|가족과 공유하는 공간|학교 및 대학 학습 공간|공공도서관|스터디카페|독서실|기숙사|자취 공간|카페|대중교통|직장 내 휴식 공간|조용한 공간 확보 어려움|정해진 학습 공간 없음|기타'),
  resources:list('교과서|전공 교재|문제집|기출문제|개인 노트|오답노트|무료 공개 강의|이용 가능한 유료 강의|도서관 자료|교육기관 제공 자료|저장된 디지털 자료|스터디|학습 동료|교사 및 교수의 도움|학습자료 부족|기타'),
  gaps:list('학습 공백 없음|1주 미만|1주 이상~1개월 미만|1개월 이상~3개월 미만|3개월 이상~6개월 미만|6개월 이상~1년 미만|1년 이상|기간을 모르겠음'),
  condition:list('매우 나쁨|나쁨|보통|좋음|매우 좋음'),
  meals:list('식사 완료|배고픔|곧 식사 예정|간식 또는 기타'),
  importance:list('매우 중요|중요|보통|낮음'),
  recovery:list('시간 부족|갑작스러운 일정|과도한 학습량|높은 난이도|개념 이해 부족|공부법 부적합|집중 어려움|자원 부족|환경 변화|휴식 필요|기타'),
  existing:list('교재 반복 읽기|필기 및 요약|강의 시청|반복 암기|문제 반복 풀이|오답노트|인출 학습|자가 테스트|간격 반복|자기 설명 및 파인만 학습법|마인드맵|포모도로|시간 블록 학습|협동학습|기출문제 중심 학습|특별한 공부법 없음|기타')
};
const domains = {
  수학:['📐','공통수학|대수|미적분|확률과 통계|기하|선형대수|공업수학','공식의 조건과 유도 이유를 표시하고 대표 문제 하나에 적용하세요.','공식 하나를 조건과 함께 쓰고 예제의 첫 식을 세워 보세요.','solve'],
  국어:['📖','독서|비문학|문학|문법|화법과 작문|언어와 매체','문단의 역할과 선택지의 근거를 원문에서 찾으세요.','문단별 요지를 한 문장으로 줄이고 핵심 근거에 표시하세요.','structure'],
  외국어:['🌎','영어 듣기|독해|문법|어휘|회화|토익|토플|텝스|일본어|중국어','문장 속에서 어휘를 인출하고, 듣기는 짧은 구간을 대본과 대조하세요.','예문에서 목표 어휘를 가리고 뜻과 쓰임을 떠올리세요.','recall'],
  과학:['🔬','물리학|화학|생명과학|지구과학|일반물리학|일반화학','변인 사이의 관계를 그리고 조건을 바꿔 결과를 비교하세요.','실험의 조작 변인과 결과를 한 장에 그려 보세요.','explain'],
  인문사회:['🏛️','한국사|세계사|사회문화|윤리|지리|정치|경제|철학','개념의 공통점·차이점과 사건의 전후 맥락을 정리하세요.','사건이나 개념 두 가지를 원인·결과·차이 기준으로 비교하세요.','structure'],
  '공학 및 전공':['⚙️','전기공학|전자공학|회로이론|전자회로|전자기학|기계공학|화학공학|바이오메디컬공학|건축 및 토목공학','원리와 가정을 도식화하고 단위와 풀이 단계를 확인하세요.','대표 문제에서 주어진 조건, 적용 원리와 단위를 차례로 적어 보세요.','solve'],
  IT:['💻','프로그래밍|자료구조|알고리즘|웹 개발|인공지능|데이터 분석|정보보안','작은 입력으로 직접 실행하거나 종이에 실행 흐름을 추적하세요.','입력 하나를 골라 변수의 변화를 표에 쓰고 예상 출력과 대조하세요.','code'],
  '보건 및 의료 학문':['🩺','해부학|생리학|의학 기초|간호학|보건학','교재의 구조·기능 관계를 도식으로 정리하고 용어를 확인하세요.','그림의 용어를 가리고 구조와 기능을 각각 한 줄 써 보세요.','recall'],
  '자격증 및 시험':['📜','공무원|정보처리기사|전기기사|한국사능력검정시험|컴퓨터활용능력|공인중개사|회계 관련 자격증','공식 출제 범위와 확보한 기출을 이용해 반복 실수부터 줄이세요.','기출 한 문항을 시간 안에 풀고 오답의 첫 원인을 표시하세요.','errors'],
  기타:['🎨','예술|디자인|음악|실기|실습|직무 교육|직접 입력','한 번에 한 동작을 반복하고 이전 결과와 비교하세요.','수행을 세 동작으로 나눠 한 부분을 반복하고 달라진 점을 남기세요.','practice']
};
const subjects = () => ({id:id(),category:'',area:'',title:'',exam:'',goal:'',current:'',level:'',dateMode:'',date:'',remainingDays:'',asOf:'',examDay:false,importance:'보통',weak:[],weakOther:'',work:'',estimated:'',completed:'',completedMinutes:'',must:'',later:''});
const diagnoseDefault = () => ({learner:'',learnerOther:'',goals:[],goalOther:'',mode:'single',subjects:[subjects()],minutes:'',today:'',weekday:'',weekend:'',week:Array(7).fill(''),preferred:'',start:'',weak:[],existing:[],satisfaction:'',blockers:[],blockerOther:'',budget:'',devices:[],deviceLimit:'',sharedDevice:false,internet:'',space:'',noise:'',sharedSpace:false,spaceLimit:'',spaceChange:'',resources:[],gap:'',gapReason:'',memory:'',habit:false,review:false,returnIssue:'',condition:'',meal:'',focus:'',extra:''});
const settingDefault = () => ({nickname:'',style:'friendly',tone:'auto',theme:'auto',size:'normal',emoji:'normal',motion:'on',read:'normal',welcome:true});
const stateDefault = () => ({version:1,settings:settingDefault(),draft:diagnoseDefault(),diagnosis:null,analyses:[],plan:null,records:[],experiments:[],experimentDraft:null,planDraft:null,planHistory:[],simulations:[],chat:[],visit:{recent:[],date:''}});
const KEY = 'studymate-next.v1';
const RESET_KEY = KEY+'.reset';
let storageBlocked = false, resetStamp = null, savedText = null;
let state = stateDefault();
function decodeState(raw) {
  const saved=JSON.parse(raw||'null');
  return saved?.version===1&&saved.draft?.subjects?.length
    ? {...stateDefault(),...saved,settings:{...settingDefault(),...saved.settings}}
    : stateDefault();
}
try {
  resetStamp=localStorage.getItem(RESET_KEY);
  savedText=localStorage.getItem(KEY);
  state=decodeState(savedText);
} catch { storageBlocked=true; }
function mergeIncoming(incoming, previous) {
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const merged={...incoming};
  for(const [key,ours] of Object.entries(state)){
    if(same(ours,previous[key]))continue;
    if(key==='settings'){
      merged.settings={...incoming.settings};
      for(const [name,value] of Object.entries(ours)){
        if(value!==previous.settings[name])merged.settings[name]=value;
      }
    } else if(['analyses','records','experiments','planHistory','simulations','chat'].includes(key)){
      const itemKey=entry=>key==='records'?entry.date+'|'+entry.subjectId:entry.id;
      const base=new Map(previous[key].map(e=>[itemKey(e),e]));
      const own=new Map(ours.map(e=>[itemKey(e),e]));
      const changes=ours.filter(e=>!same(base.get(itemKey(e)),e));
      const changed=new Set(changes.map(itemKey));
      const untouched=incoming[key].filter(e=>!changed.has(itemKey(e))&&(!base.has(itemKey(e))||own.has(itemKey(e))));
      merged[key]=key==='chat'?[...untouched,...changes]:[...changes,...untouched];
    } else {
      merged[key]=ours;
    }
  }
  return merged;
}
function persist() {
  try {
    const stamp=localStorage.getItem(RESET_KEY), raw=localStorage.getItem(KEY);
    if(stamp!==resetStamp||(savedText!==null&&raw===null)){
      resetStamp=stamp;savedText=null;
      resetWorkspace();
      notice('다른 화면에서 데이터를 초기화했어요.');
      return;
    }
    if(raw!==savedText&&raw!==null)state=mergeIncoming(decodeState(raw),decodeState(savedText));
    const change=JSON.stringify(state);
    localStorage.setItem(KEY,change);
    savedText=change;storageBlocked=false;
  } catch { storageBlocked = true; }
  const warning = $('#storage-notice');
  if (warning) warning.hidden = !storageBlocked;
}
const temp = {sim:null,exp:null,labEdits:{},recover:null,environment:null,micro:null,plan:null,settings:null,forms:{},method:'',compareStyle:'',compareSource:'demo',summary:{},details:{}};
const main = $('#main');
let route, navEpoch = id(), pending = null, dialogAction = null, statusTimer = 0, welcomeIndex = -1;
const viewName = p => pages[p] || subpages[p] || pages.home;
const btn = (label, action, value = '', cls = '', attrs = '') => '<button type="button" class="btn '+cls+'" data-act="'+esc(action)+'" data-value="'+esc(value)+'" '+attrs+'>'+label+'</button>';
const go = (label,p,cls='',key='') => btn(label,'go',p,cls,key?'data-key="'+esc(key)+'"':'');
const card = (html, css = '') => '<div class="card '+css+'">'+html+'</div>';
const section = (title, html) => '<section class="section"><h2>'+title+'</h2>'+html+'</section>';
const head = (title, desc, label = '') => '<div class="pagehead">'+(label?'<p class="eyebrow">'+label+'</p>':'')+'<h1 tabindex="-1">'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'')+'</div>';
const empty = (title,desc,actions='') => card('<h2>'+title+'</h2><p class="muted">'+desc+'</p><div class="row">'+actions+'</div>','empty');
const needDiagnosis = () => empty('학습 정보가 필요해요','간편 진단으로 과목, 목표와 공부할 수 있는 시간을 알려주세요.',btn('간편 진단 시작','diagnose','quick','primary')+btn('정밀 진단 시작','diagnose','full'));
function notice(message) {
  const el = $('#status');
  el.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(()=>el.textContent='',4100);
}
function modal(title, content, action = null) {
  const dialog = $('#dialog');
  dialogAction = action;
  dialog.innerHTML = '<h2 id="dialog-title">'+title+'</h2>'+content;
  if (!dialog.open) dialog.showModal();
}
function confirmAction(title, message, action, label='적용하기', danger=false) {
  modal(title,'<p>'+message+'</p><div class="row">'+btn('취소','close-dialog')+btn(label,'confirm','',danger?'danger':'primary')+'</div>',action);
}
const control = (label, name, value = '', type = 'text', attrs = '', help = '') => '<label class="field">'+label+'<input name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'>'+(help?'<small class="muted">'+help+'</small>':'')+'</label>';
const numeric = (label,name,value='',max=600,extra='') => control(label,name,value,'number','min="0" max="'+max+'" step="1" inputmode="numeric" '+extra);
const select = (label,name,value,choices,blank='선택하지 않음',extra='') => '<label class="field">'+label+'<select name="'+esc(name)+'" '+extra+'>'+(blank===null?'':'<option value="">'+esc(blank)+'</option>')+choices.map(item => {const [k,v] = Array.isArray(item)?item:[item,item];return '<option value="'+esc(k)+'" '+(String(k)===String(value)?'selected':'')+'>'+esc(v)+'</option>';}).join('')+'</select></label>';
const area = (label,name,value='',placeholder='') => '<label class="field">'+label+'<textarea name="'+esc(name)+'" maxlength="2200" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></label>';
const check = (label,name,on=false,value='1',attrs='') => '<label class="chip"><input type="checkbox" name="'+esc(name)+'" value="'+esc(value)+'" '+(on?'checked ':'')+attrs+'>'+esc(label)+'</label>';
const checks = (label,name,values,choices) => '<fieldset class="full"><legend>'+label+' <span class="muted small">복수 선택</span></legend><div class="chips">'+choices.map(v=>check(v,name,values.includes(v),v,'data-multi')).join('')+'</div></fieldset>';
const form = (name,html,actions='',cls='') => '<form data-form="'+name+'" class="stack '+cls+'" novalidate>'+html+'<div class="err" role="alert" data-error hidden></div>'+actions+'</form>';
const submit = text => '<button class="btn primary" type="submit">'+text+'</button>';
const inputGrid = html => '<div class="grid">'+html+'</div>';
const tag = label => '<span class="tag">'+esc(label)+'</span>';
const textLine = (name,value) => '<p><strong>'+name+'</strong> '+esc(value||'미입력')+'</p>';
const nameOf = s => s.title || s.area || s.category || '과목 미정';
const learnerOf = d => d.learner === '기타 직접 입력' ? d.learnerOther : d.learner;
const subjectList = d => d.mode==='multi'?d.subjects:d.subjects.slice(0,1);
const dayOf = s => s.dateMode==='days' && num(s.remainingDays,3650)!=null ? days(offset(Number(s.remainingDays),s.asOf||day())) : s.dateMode==='date'?days(s.date):null;
const activePlan = () => state.plan?.date===day()?state.plan:null;
const progress = tasks => ({done:tasks.filter(t=>t.done).length,total:tasks.length});
const percent = (a,b) => { const p=pct(a,b); return p == null ? '—' : p+'%'; };
const isUnsafe = setting => setting==='운전 또는 보행';
const dailyFields = ['today','condition','meal','start'];
function refreshDaily(d) {
  if(d.todayDate&&d.todayDate!==day()){
    for(const key of dailyFields)d[key]='';
    d.todayDate=day();
  }
  return d;
}
const currentProfile = () => state.diagnosis?refreshDaily(copy(state.diagnosis)):null;
function settingDOM(p = state.settings) {
  const root = document.documentElement;
  Object.assign(root.dataset,{theme:p.theme==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):p.theme,size:p.size,emoji:p.emoji,motion:p.motion,read:p.read});
  $('meta[name="theme-color"]').content = root.dataset.theme==='dark'?'#141820':'#f8f9f7';
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>settingDOM());
visualViewport?.addEventListener('resize',()=>document.body.classList.toggle('keyboard',innerHeight-visualViewport.height>130));


const methods = {
  explain:['자기 설명 · 파인만','개념을 자기 말로 바꾸어 이해가 비는 지점을 찾습니다.','개념 이해|공식의 원리|개념 연결|기초 지식','교재에서 개념 하나를 확인하기|자료를 덮고 자신의 말로 설명하기|설명이 막힌 곳을 확인하고 대표 예제에 적용하기','쉬운 비유를 쓴 뒤 교재의 정의와 다시 비교하세요.','교재 없이 개념을 설명하고 예시 하나에 적용','핵심 정의를 한 줄 쓰고 예시와 연결',5,20],
  recall:['능동적 인출','자료를 가리고 기억에서 답을 꺼내 아는 부분과 헷갈리는 부분을 가릅니다.','암기|복습|기초 지식','질문 1~3개를 정하기|답을 가린 채 말하거나 적기|자료와 대조하고 빠진 내용에 표시하기','답을 추측으로 확정하지 말고 자료와 대조하세요.','질문 하나에 근거 없이 보지 않고 답한 뒤 자료로 검증','키워드 세 개를 떠올리고 한 개만 원자료와 비교',2,15],
  spaced:['간격 반복','복습 간격을 두고 어려운 질문을 더 빨리 다시 확인합니다.','암기|복습|학습 습관','오늘 만든 질문을 답 없이 풀기|막힌 카드를 따로 표시하기|1·3·7일을 출발점으로 난도와 일정에 맞게 재확인하기','시험이 가까우면 시험 뒤로 밀리는 복습을 조정하세요.','다시 볼 질문과 날짜를 하나 이상 정하기','노트 한쪽에 질문과 다음 복습일 적기',5,15],
  errors:['오답 원인 분석','첫 오류가 난 단계를 찾아 다음 풀이에서 확인할 기준을 만듭니다.','오답|계산 실수|문제 풀이|속도','오답과 풀이 과정을 나란히 놓기|개념·조건·계산·시간 중 첫 원인을 고르기|원인을 적고 자료를 덮은 뒤 다시 풀기','해설을 그대로 옮기기보다 첫 오류와 수정 이유를 적으세요.','오류 원인을 한 줄로 쓰고 같은 유형 한 번 재시도','문제 대신 틀린 풀이의 조건 하나를 재구성',5,20],
  solve:['대표 문제 적용','해결 과정의 선택 근거를 파악한 뒤 조건을 바꿔 적용합니다.','문제 풀이|응용|공식의 원리|속도','대표 문제의 조건과 목표를 적기|첫 식이나 풀이 근거를 쓰고 풀기|예제와 비교하고 조건 하나를 바꿔 보기','기초가 막히면 변형 문제는 미루고 풀이 첫 단계부터 연습하세요.','해설 없이 풀이 첫 단계와 근거를 설명','예제를 보고 첫 단계만 가린 뒤 다시 쓰기',10,25],
  structure:['구조 읽기 · 비교 정리','글과 개념의 관계를 표시해 핵심 주장과 근거를 구분합니다.','개념 연결|개념 이해|암기','핵심 문장이나 개념 두 가지를 고르기|근거·원인·대조 관계를 표시하기|핵심 내용 한 문장과 근거 한 가지 적기','출처의 문장과 자신의 해석을 구분하세요.','핵심 주장과 근거를 원자료에서 재확인','자료가 없으면 아는 개념 두 개의 차이를 질문으로 남기기',5,20],
  code:['작은 입력 실습','작은 예시를 직접 실행해 개념과 실제 동작을 연결합니다.','문제 풀이|응용|개념 이해','입력과 예상 결과를 적기|기존에 사용할 수 있는 실행 환경에서 확인하기|다른 입력 하나로 반복하고 차이를 적기','확인 가능한 작은 예시만 사용하고 개인 정보가 든 데이터는 피하세요.','입력 두 개의 예상 결과와 실제 결과 비교','종이에 변수와 출력의 변화를 따라가기',10,25,'computer'],
  practice:['단계별 수행 연습','과정을 짧은 단위로 나눠 수정 전후를 비교합니다.','응용|문제 풀이|집중','동작 하나와 확인 기준을 정하기|천천히 실행하고 결과를 메모하기|한 부분을 바꿔 다시 실행하기','필요한 도구나 안전한 장소가 없으면 순서 점검으로 바꾸세요.','두 번의 수행 결과에서 개선점 하나 찾기','도구 없이 순서와 확인 기준을 시각화',8,20],
  listen:['구간 듣기 · 대본 대조','짧은 구간의 소리와 의미를 대본으로 확인합니다.','암기|문제 풀이|복습','저장한 녹음의 짧은 구간 듣기|들린 핵심어를 적기|대본과 비교하고 다시 듣기','조용한 곳에서는 이어폰을 사용하거나 나중에 들어 보세요.','놓친 표현 하나를 대본에서 찾고 다시 알아듣기','대본에서 끊어 읽는 위치와 의미 표시',5,15,'audio'],
  notes:['교재 읽기 · 핵심 표시','교재의 범위와 주요 용어를 확인합니다.','기초 지식','범위를 정하기|키워드에 표시하기|한 줄로 정리하기','읽은 시간과 이해 정도를 따로 기록하세요.','질문 하나를 적고 확인','기억나는 제목부터 적기',2,15],
  block:['시간 블록 학습','자투리 시간에 끝낼 목표를 한 가지로 줄입니다.','시간|집중|시작|학습 습관','가장 작은 할 일을 고르기|끝낼 시간을 적기|완료 또는 다시 시작할 위치를 적기','쉬는 시간도 일정 안에 두세요.','다음에 시작할 위치를 한 줄 기록','과제 이름과 첫 행동만 정하기',2,10]
};
const methodOptions = () => [...Object.entries(methods).map(([key,m])=>[key,m[0]]),...opts.existing.map(x=>['user:'+x,x])];
const methodName = key => methods[key]?.[0] || String(key||'').replace(/^user:/,'') || '미기록';
const stepsFor = m => m[3].split('|');
const weakFor = (d,s) => [...new Set([...d.weak,...s.weak,d.weakOther||'',s.weakOther||''].filter(Boolean))];
const domainFor = s => domains[s.category] || domains.기타;
const noNetwork = d => d.internet && d.internet !== opts.internet[0];
const computer = d => d.devices.some(x=>/노트북|PC/.test(x));
const zeroBudget = d => d.budget===opts.budget[0];
function resource(d) {
  const available = d.resources.filter(x=>!/부족|기타/.test(x) && (!noNetwork(d)||!x.includes('강의')));
  const material = available.find(x=>/교재|노트|문제집|기출|교과서|저장/.test(x)) || available[0];
  if (material) return material;
  if (d.devices.includes('종이 교재 및 노트')) return '보유한 종이 교재와 노트';
  if (d.devices.includes('스마트폰')) return '스마트폰의 오프라인 메모';
  return '준비물 없이 떠올린 내용이나 사용 가능한 메모';
}
function alternatives(d) {
  const lines = [];
  if (noNetwork(d)) lines.push(['온라인 강의·검색',d.internet,'보유하거나 이미 저장한 자료로 질문 하나와 답 하나를 정리하세요.','자료가 없으면 모르는 질문을 남겨 연결 가능한 때 확인하세요.']);
  if (d.devices.length&&!computer(d)) lines.push(['PC 실습','PC를 사용할 수 있다고 입력하지 않았어요.','종이 또는 오프라인 메모에 입력값과 실행 순서를 적어 보세요.','실제 실행 검증은 기기를 사용할 수 있을 때 진행하세요.']);
  if (/대중교통|조용한 공간 확보 어려움|공유|카페/.test(d.space) || /소음/.test(d.noise)) lines.push(['소리 내 설명·장시간 문제 풀이',d.space||d.noise,'조용히 읽고 쓰는 어휘 인출이나 한 문단 요약으로 바꿔 보세요.','안전에 집중해야 할 때는 학습을 쉬세요.']);
  if (d.deviceLimit||d.spaceLimit||d.sharedDevice||d.sharedSpace) lines.push(['집중 블록', [d.deviceLimit,d.spaceLimit,d.sharedDevice?'공동 기기':'',d.sharedSpace?'공유 공간':''].filter(Boolean).join(' · '),'예약된 이용 시간에는 필요한 실습을 하고, 나머지는 짧은 인출로 나누세요.','기기와 공간의 이용 가능 시간을 먼저 확인하세요.']);
  if (zeroBudget(d)||d.resources.includes('학습자료 부족')) lines.push(['새 교재나 강의',d.budget||'학습자료 부족','보유 자료에서 예제 한 개를 다시 풀거나 공공도서관 자료를 확인하세요.','대출·열람 조건을 확인하세요.']);
  return lines.length?lines:[['현재 계획','기기·공간 제약은 선택 입력이에요.','보유 자료에서 핵심 질문을 만들고, 환경이 바뀌면 WHAT IF?에서 비교하세요.','사용하기 어려운 자원은 계획에서 빼도 됩니다.']];
}
const recordFor = (date,subjectId) => state.records.find(r=>r.date===date && r.subjectId===subjectId);
const testRate = (e,kind) => {
  const total=num(e[kind+'Total'],1000), right=num(e[kind+'Right'],1000);
  return total ? pct(right,total) : num(e[kind+'Score'],100);
};
function evidence(key,s) {
  const entries = state.experiments.filter(e=>e.method===key && (e.subjectId===s.id||e.subject===nameOf(s)));
  if (!entries.length) return null;
  const groups = new Map();
  for (const e of entries) {
    const group = [e.unit.toLowerCase().trim(),e.difficulty,Math.floor(e.actual/10),e.material.toLowerCase().trim()].join('|');
    groups.set(group,[...(groups.get(group)||[]),e]);
  }
  const comparable = [...groups.values()].sort((a,b)=>b.length-a.length)[0];
  const delayed=comparable.map(e=>testRate(e,'late')).filter(Number.isFinite);
  const immediate=comparable.map(e=>testRate(e,'post')).filter(Number.isFinite);
  const measured=delayed.length>=2?delayed:immediate;
  const basis=avg(measured);
  const bonus=measured.length>=2?Math.max(-2,Math.min(2,(basis-60)/20)):0;
  return {count:entries.length,comparable:measured.length,bonus};
}
const dueSoon = n => n!=null&&n>=0&&n<=14;
function recommendation(d,s,budget = minutesOn(d)) {
  if (!budget) return [];
  const weak = weakFor(d,s);
  const weakness = [...weak,...d.goals,d.goalOther,d.extra,d.returnIssue].filter(Boolean).join(' ');
  const left = dayOf(s), rel = domainFor(s);
  const latest = state.records.filter(r=>r.subjectId===s.id||!r.subjectId).sort((a,b)=>b.date.localeCompare(a.date))[0];
  return Object.entries(methods).filter(([key,m])=>{
    if (m[7]>budget || key==='notes') return false;
    if (m[9]==='computer') return s.category==='IT' && computer(d) && !d.deviceLimit;
    if (m[9]==='audio') return s.category==='외국어' && /듣기|회화|토익|토플/.test(s.area+' '+s.title) && d.resources.includes('저장된 디지털 자료') && d.devices.some(x=>/스마트폰|태블릿|노트북|PC/.test(x)) && (/이어폰|헤드폰/.test(d.devices.join(' ')) || !/공유|대중교통|도서관/.test(d.space));
    return true;
  }).map(([key,m])=>{
    const matched=m[2].split('|').filter(k=>weakness.includes(k));
    let score = ({explain:2,recall:3,spaced:1,errors:1,solve:2,structure:0,code:0,practice:0,listen:0,block:0})[key];
    const reasons = [];
    if (key===rel[4]||key==='listen') {score+=4; reasons.push((s.area||s.category||nameOf(s))+' 분야에 직접 적용할 수 있어요');}
    if (matched.length) {score+=3+Math.min(4,matched.length*2);reasons.push('선택한 목표·취약점 중 '+matched.join('·')+'을 다뤄요');}
    if ((key==='explain'||key==='recall') && (/입문|부족/.test(s.level)||opts.gaps.indexOf(d.gap)>=3||d.memory==='기억이 잘 나지 않음')) {score+=4;reasons.push('입력한 수준 또는 복귀 단계에서 기초를 점검할 수 있어요');}
    const learner=learnerOf(d);
    if (key==='errors' && /입시|편입|자격증|고시/.test(learner) && (d.goals.some(g=>/시험|자격증|입학/.test(g))||dueSoon(left))) {score+=2;reasons.push('준비 중인 시험에서 반복 실수와 출제 범위를 확인할 수 있어요');}
    if (key==='block' && /직장인|평생학습자/.test(learner) && (budget<=60||d.blockers.some(x=>/직장|통근|가사|돌봄/.test(x)))) {score+=2;reasons.push('입력한 생활 일정 사이에 짧은 학습을 배치할 수 있어요');}
    if (key==='solve' && /심화|실전/.test(s.level)) {score+=3;reasons.push('입력한 수준에서 조건을 바꿔 응용할 수 있어요');}
    if (key==='errors' && left!=null&&left>=0&&left<=7) {score+=4;reasons.push('시험이 가까워 기존 실수를 확인하기 좋아요');}
    if ((key==='recall'||key==='block') && (budget<=20||d.blockers.some(x=>/통학|통근|일정|연속|직장/.test(x))||d.focus==='5~15분')) {score+=3;reasons.push('짧게 확보한 시간 안에 시작하고 멈추기 쉬워요');}
    if ((key==='recall'||key==='spaced'||key==='structure') && (noNetwork(d)||zeroBudget(d))) {score+=2;reasons.push('추가 결제 없이 '+resource(d)+'에 맞춰 진행할 수 있어요');}
    if (key==='recall'&&/반복 읽기|강의 시청/.test(d.existing.join(' '))) {score+=2;reasons.push('사용 중인 읽기·강의를 인출로 보완해요');}
    if (key==='explain'&&latest?.review) {score+=3;reasons.push('최근 회고에서 복습이 필요하다고 표시했어요');}
    if (key==='block'&&latest?.cause) {score+=2;reasons.push('최근 회고의 ‘'+latest.cause+'’ 상황에서 학습량을 줄일 수 있어요');}
    const e=evidence(key,s);
    if(e){score+=e.bonus;reasons.push('해당 과목 실험 '+e.count+'회'+(e.bonus?' 중 유사 조건 '+e.comparable+'회의 테스트를 순위에 반영했어요':'를 참고했어요. 아직 순위를 조정할 근거는 제한적이에요'));}
    return {key,m,score,reasons,time:Math.min(budget,m[8]),example:rel[3]};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
}
function minutesOn(d, date=day()) {
  if (date===day() && (!d.todayDate||d.todayDate===date) && num(d.today)!=null) return Number(d.today);
  const i=new Date(date+'T12:00:00').getDay();
  return num(d.week?.[i]) ?? num(i===0||i===6?d.weekend:d.weekday) ?? num(d.minutes) ?? 0;
}
function rhythm(d, budget) {
  const condition = opts.condition.indexOf(d.condition);
  const light = condition===0||condition===1;
  const focus = {'5~15분':12,'15~30분':23,'30~50분':40,'50분 이상':50}[d.focus];
  const block=light?Math.min(focus||15,15):(focus || (budget>120?45:25));
  const rest=light?8:block>=40?10:5;
  const meal = /배고픔|곧 식사/.test(d.meal) ? Math.min(15,Math.floor(budget/3)) : 0;
  const flexible = light ? Math.floor((budget-meal)/6) : 0;
  let remaining = budget-meal-flexible, net=0, breaks=meal;
  while(remaining>0) {
    const focusTime=Math.min(remaining,block);
    net+=focusTime;remaining-=focusTime;
    if(remaining>0){const r=Math.min(rest,remaining);breaks+=r;remaining-=r;}
  }
  return {block,rest,meal,net,breaks,flexible};
}
function subjectWeight(d,s,done=0) {
  const due=dayOf(s), weak=weakFor(d,s).length;
  const importance=[7,5,3,1][opts.importance.indexOf(s.importance)]||3;
  const remaining=Math.max(0,(num(s.estimated,60000)||0)-(num(s.completedMinutes,60000)||0));
  return Math.max(1,importance+(due==null?0:due<0?-2:due<=3?8:due<=7?6:due<=30?3:1)+Math.min(4,weak)+Math.min(4,Math.floor(remaining/90))+(/입문|부족/.test(s.level)?2:0)-Math.min(6,Math.floor(done/10)));
}
function distribute(total, weights) {
  if (!weights.length) return [];
  const whole=sum(weights), raw=weights.map(w=>whole?total*w/whole:total/weights.length);
  const out=raw.map(Math.floor);
  const order=raw.map((r,i)=>({i,part:r-out[i]})).sort((a,b)=>b.part-a.part);
  for(let k=0;k<total-sum(raw.map(Math.floor));k++) out[order[k].i]++;
  return out;
}
const ranked = (d,plan=null) => subjectList(d).map(s=>({s,w:subjectWeight(d,s,sum((plan?.tasks||[]).filter(t=>t.done&&t.subjectId===s.id).map(t=>t.minutes)))})).sort((a,b)=>b.w-a.w);
const clock = (start,m) => {
  if (!/^\d\d:\d\d$/.test(start||'')) return m+'분';
  const [h,i]=start.split(':').map(Number);
  const t=(h*60+i+m)%1440;
  return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
};
function scheduleAllocation(subjects, schedule) {
  const rows = new Map(subjects.map(({id,name})=>[id,{id,name,minutes:0}]));
  for(const block of schedule) {
    if(block.type!=='study')continue;
    const key=block.subjectId||'';
    if(!rows.has(key))rows.set(key,{id:key,name:block.subject||'공통',minutes:0});
    rows.get(key).minutes+=block.minutes;
  }
  return [...rows.values()];
}
function makePlan(d,mode='A',available=minutesOn(d),old=null, options={}) {
  const afterActual = options.remaining !== undefined;
  const cap = Math.min(available,mode==='B'?45:mode==='C'?10:600);
  const r=rhythm(d,cap);
  const entries=ranked(d,old).filter(({s})=>dayOf(s)!==0||s.examDay);
  const items = entries.slice(0,mode==='C'?1:mode==='B'?2:entries.length);
  const dueToday=new Set(subjectList(d).filter(s=>dayOf(s)===0&&!s.examDay).map(s=>s.id));
  const kept = (old?.tasks||[]).filter(t=>t.done||t.custom);
  const completedTasks = kept.filter(t=>t.done);
  const custom = kept.filter(t=>t.custom&&!t.done);
  const reserve = afterActual ? 0 : sum(kept.filter(t=>t.done).map(t=>t.minutes));
  const net = Math.max(0,r.net-reserve);
  const customScheduled=[];
  let customBudget=net;
  for(const t of custom){ if(!dueToday.has(t.subjectId)&&t.minutes<=customBudget){customScheduled.push(t);customBudget-=t.minutes;} }
  const availableAllocation=items.map(({s})=>options.allocation?.[s.id]||0);
  const amounts = options.allocation && sum(availableAllocation)<=customBudget && items.every(({s})=>Object.hasOwn(options.allocation,s.id)) ? availableAllocation : distribute(customBudget,items.map(a=>a.w));
  const schedule=[];
  const generated=[];
  let sequence=0,blockLeft=r.block,spent=0;
  function add(t) { schedule.push({...t,from:sequence,to:sequence+t.minutes});sequence+=t.minutes; }
  function put(t) {
    let left=t.minutes;
    while(left>0) {
      if(blockLeft===0){ const pause=Math.min(r.rest,Math.max(0,cap-sequence-left));if(pause)add({type:'rest',title:'집중을 쉬는 시간',minutes:pause});blockLeft=r.block; }
      const m=Math.min(left,blockLeft);
      add({...t,minutes:m,type:'study'});
      left-=m;blockLeft-=m;spent+=m;
    }
  }
  if(r.meal) add({type:'rest',title:'식사 또는 정리 시간',minutes:r.meal});
  const priorities = ['최우선','중요','보통','복습'];
  const isCompleted = (s,role,title) => completedTasks.some(t=>t.key===s.id+':'+role&&t.title===title);
  const addTask = (s,role,duration,method,title,why) => {
    if(!duration)return;
    const key=s.id+':'+role;
    const prev=old?.tasks.find(t=>t.key===key&&t.title===title&&!t.done);
    const chosen=duration>=methods[method][7]?method:'recall';
    const t={id:prev?.id||id(),key,subjectId:s.id,subject:nameOf(s),title,minutes:duration,method:chosen,priority:priorities[Math.min(generated.length,3)],done:false,progress:prev?.progress||'대기',reason:why,criteria:methods[chosen][6]};
    generated.push(t);put(t);
  };
  for (let i=0;i<items.length;i++) {
    const {s}=items[i];const amount=amounts[i];
    if(!amount)continue;
    const recs=recommendation(d,s,r.net), first=recs[0]?.key||'recall';
    const name=nameOf(s);
    const why=fmtD(dayOf(s))+' · '+s.importance+(weakFor(d,s).length?' · '+weakFor(d,s).slice(0,2).join('·'):'');
    const reflection=state.records.filter(r=>r.subjectId===s.id||!r.subjectId).sort((a,b)=>b.date.localeCompare(a.date))[0];
    const firstAction=s.must || (reflection?.improve ? name+' · '+reflection.improve.trim().split('\n')[0].slice(0,110) : '');
    const choices = mode==='C' ? [['maintain','recall',name+' 핵심 한 가지 떠올리기',1]]
      : mode==='B' ? [['must',first,firstAction||name+' 필수 예제 또는 질문 하나',7],['review','errors',name+' 막힌 지점 하나 확인',3]]
      : [['must',first,firstAction||name+' · '+methodName(first),45],['apply',recs[1]?.key||'solve',name+' 대표 예제로 적용',35],['review',recs[2]?.key||'spaced',name+' 복습 질문과 다음 날짜 기록',20]];
    const open=choices.filter(([role,,title])=>!isCompleted(s,role,title));
    if(!open.length){
      const title=name+' 추가 복습과 다음 학습 준비';
      if(options.allocation&&!isCompleted(s,'extra',title))addTask(s,'extra',amount,'recall',title,why);
      continue;
    }
    const durations=distribute(amount,open.map(choice=>choice[3]));
    open.forEach(([role,method,title],j)=>addTask(s,role,durations[j],method,title,why));
  }
  customScheduled.forEach(put);
  return {id:old?.id||id(),date:day(),mode,budget:available,cap,net:spent,breaks:sum(schedule.filter(x=>x.type==='rest').map(x=>x.minutes)),buffer:Math.max(0,available-sequence),schedule,tasks:[...kept,...generated],actual:old?.actual??null,resource:resource(d),start:d.start,context:copy(d),adjustable:items.map(({s})=>({id:s.id,name:nameOf(s)})),allocation:scheduleAllocation(items.map(({s})=>({id:s.id,name:nameOf(s)})),schedule),deferred:(old?.tasks||[]).filter(t=>!t.done&&!t.custom&&!generated.some(g=>g.key===t.key&&g.title===t.title)).map(t=>t.title).concat(custom.filter(t=>!customScheduled.includes(t)).map(t=>t.title)),anchor:options.reason||'',remaining:afterActual};
}
function feasibility(d) {
  const subjects=ranked(d);
  const need=subjects.map(({s})=>num(s.estimated,60000)==null?null:Math.max(0,Number(s.estimated)-(num(s.completedMinutes,60000)||0)));
  const horizon=subjects.map(({s})=>{const due=dayOf(s);return due==null?7:Math.max(0,due+(s.examDay?1:0));});
  let total=0,net=0;
  const allocated=subjects.map(()=>0);
  for(let i=0;i<Math.max(0,...horizon);i++){
    const date=offset(i), available=minutesOn(d,date), r=rhythm(i===0?d:{...d,condition:'',meal:''},available);
    total+=available;net+=r.net;
    const daily=distribute(r.net,subjects.map(({w},j)=>horizon[j]>i?w:0));
    daily.forEach((m,j)=>allocated[j]+=m);
  }
  const expected=need.every(v=>v!=null)?sum(need):null;
  return {total,net,expected,diff:expected==null?null:net-expected,rate:pct(net,expected),subjects:subjects.map(({s},i)=>({s,need:need[i],allocated:allocated[i],horizon:horizon[i]}))};
}
function roadmap(s,d) {
  const due=dayOf(s);
  if(due!=null&&due<0)return [['일정 다시 설정','다음 계획에서','끝난 일정의 오답과 어려웠던 범위를 확인','다음 시험일 또는 새 목표 설정']];
  if(due===0)return [[s.examDay?'시험 당일 확인':'오늘은 시험일','오늘','필요하면 확인한 개념과 준비물만 점검','새 범위 없이 마무리']];
  const steps = [
    ['기초 확인','정의와 핵심 원리 확인 · 자기 설명','개념 하나를 자신의 말로 설명'],
    ['대표 문제','기본 예제와 조건 바꾸기 · 대표 문제 적용','풀이 근거까지 한 문항 해결'],
    ['응용과 취약점','변형 문제와 첫 오류 찾기 · 오답 분석','다시 틀릴 조건 하나 점검'],
    ['실전과 마무리','짧은 자가 테스트 · 인출 및 간격 반복','복습 질문과 다음 실천일 기록']
  ];
  const count=due==null?7:due;
  const slots=distribute(count,count<4?[0,0,1,3]:/심화|실전/.test(s.level)?[1,2,3,4]:[3,3,2,2]);
  let at=0;
  return steps.flatMap(([title,activity,done],i)=>{
    const n=slots[i];if(!n)return [];
    const start=at+1;at+=n;return [[title,n===1?start+'일차':start+'~'+at+'일차',activity,done]];
  });
}


const greetings = {
  first:list('처음 오셨군요. 어떤 공부를 하고 싶은지부터 알아볼까요?|반가워요. 과목과 목표를 알려주시면 함께 시작할게요.|오늘 쓸 수 있는 시간을 기준으로 계획을 만들어 볼까요?|한 가지 과목으로 시작해도 충분해요.|지금 손에 있는 자료부터 살펴볼까요?|나에게 맞는 공부법을 차근차근 찾아봐요.|공부할 수 있는 장소와 시간도 알려주시면 도움이 돼요.|처음이라면 간편 진단으로 오늘의 방향을 정할 수 있어요.'),
  dawn:list('좋은 아침이에요. 오늘 기억하고 싶은 질문을 하나 골라 볼까요?|아침에 다시 만났네요. 짧은 복습으로 하루를 열어 보세요.|오늘 쓸 수 있는 시간을 살펴보고 가장 먼저 할 일을 정해 봐요.|아침에는 어제 남긴 질문을 가볍게 꺼내 볼 수 있어요.|좋은 아침이에요. 계획에 쉬는 시간도 함께 넣어 봐요.|오늘 아침 공부를 시작한다면 익숙한 예제 하나를 골라 보세요.'),
  morning:list('오전의 작은 목표를 하나 정해 볼까요?|지금 확보한 시간에 맞춰 공부 순서를 정해 봐요.|집중을 시작하기 좋은 방식이 무엇인지 함께 찾아봐요.|남은 오전에는 핵심 개념 하나를 설명해 볼 수 있어요.|현재 계획을 열어 처음 할 일을 확인해 봐요.|짧게라도 할 수 있는 일이 있다면 그 일부터 시작해 봐요.'),
  afternoon:list('오후에 들르셨군요. 지금 할 수 있는 과제를 하나 찾아봐요.|남은 일정에 맞춰 오늘의 계획을 가볍게 조정해 볼까요?|오후에는 아는 내용을 자료 없이 짧게 확인해 보세요.|오늘 달라진 공부 환경이 있다면 함께 반영해요.|지금 남은 시간으로 끝낼 수 있는 예제를 골라 봐요.|짧은 공부 뒤에 다시 시작할 위치를 남겨 보세요.'),
  evening:list('저녁이네요. 오늘의 핵심 내용을 한 줄로 정리해 볼까요?|오늘 하루를 돌아보고 남은 시간을 가볍게 써 봐요.|다음에 다시 볼 질문만 적어도 공부를 이어가기 쉬워요.|저녁에는 과제를 확인하고 내일 시작할 위치를 정해 봐요.|오늘 바뀐 일정에 맞는 작은 계획을 골라 봐요.|지금은 복습할 질문 하나를 확인하고 마무리해도 좋아요.'),
  night:list('늦은 시간이에요. 오늘은 정리와 휴식도 함께 챙겨요.|지금은 내일 볼 질문 하나만 남겨도 충분해요.|늦은 시간에는 짧게 정리하거나 그대로 쉬어도 괜찮아요.|오늘의 계획을 접어두고 내일 다시 이어갈 수 있어요.|쉬기 전에 시작할 위치가 필요하다면 한 줄만 적어 보세요.|늦은 밤에 찾아주셨네요. 무리 없이 다음 공부를 준비해요.'),
  study:list('등록한 과목의 다음 한 걸음을 같이 찾아봐요.|오늘의 체크리스트를 열어 남은 과제를 확인해 볼까요?|저장한 목표를 기준으로 계획을 다시 살펴볼 수 있어요.|지금 조건에 맞는 계획이 필요하면 A·B·C를 비교해 보세요.|현재 계획에 쓸 수 있는 자료를 먼저 골라 봐요.|한 과목이 우선이라면 가장 중요한 과제부터 확인해요.|오늘 쓸 수 있는 시간이 바뀌면 계획도 조정할 수 있어요.|예정된 시험에 맞춰 남은 범위를 확인해 볼까요?'),
  progress:list('저장한 기록에서 다음에 복습할 단서를 찾아봐요.|완료한 과제를 표시해 두셨네요. 남은 과제는 상황에 맞춰 조정할 수 있어요.|지난 회고의 개선점 중 하나를 다음 계획에 넣어 볼까요?|최근 기록을 열어 공부 방법별로 어떤 차이가 있었는지 살펴봐요.|실제로 확보한 시간이 오늘의 계획을 만드는 데 도움이 돼요.|기록한 질문이 있다면 다음 복습에서 한 번 꺼내 봐요.|지난번에 한 일을 확인하고 이어서 시작할 지점을 골라요.|완료한 과제에서 사용한 방법을 다른 단원에도 시험해 볼 수 있어요.'),
  return:list('다시 만나 반가워요. 오늘 조건으로 다시 시작해 볼까요?|돌아오셨군요. 필요한 정보만 바꾸고 이어가세요.|새로 시작하고 싶은 과목이나 목표가 있는지 살펴봐요.|오랜만이라면 익숙한 개념 하나부터 확인해 볼 수 있어요.|오늘은 어떤 배움에 시간을 쓰고 싶으세요?|다시 찾아주셔서 반가워요. 준비할 수 있는 것부터 골라요.')
};
function visit() {
  const hour=new Date().getHours();
  const group=hour<5||hour>=22?'night':hour<9?'dawn':hour<12?'morning':hour<18?'afternoon':'evening';
  const d=currentProfile(), done=activePlan()?.tasks.some(t=>t.done);
  const keys=state.visit.date?[group,'return']:['first',group];
  if(d) keys.push('study');
  if(state.records.length||done)keys.push('progress');
  const pool=keys.flatMap(k=>greetings[k].map((text,i)=>({key:k+':'+i,text}))).filter(r=>r.key!=='progress:1'&&r.key!=='progress:7'||done);
  const recent=state.visit.recent;
  const available=pool.filter(row=>!recent.includes(row.key));
  const candidates=available.length?available:pool.filter(row=>row.key!==recent.at(-1));
  const entry=candidates[Math.floor(Math.random()*candidates.length)];
  welcomeIndex=entry.text;
  state.visit={date:day(),previous:state.visit.date,recent:[...recent.slice(-10),entry.key]};
  persist();
}
const nickname = () => state.settings.nickname ? esc(state.settings.nickname)+'님' : '';
const coachLine = (title,body,extra='') => card('<div class="row">'+tag('부엉이 코치')+extra+'</div><h3 style="margin-top:.55rem">'+mark('🦉')+title+'</h3><p>'+body+'</p>','mint');
const brand = () => '<button class="brand" type="button" data-act="go" data-value="home" aria-label="StudyMate AI NEXT 홈"><span class="brandmark">'+ico('book')+'</span><span>StudyMate AI<small>NEXT</small></span></button>';
const nav = (p, label=pages[p]) => '<button type="button" class="navitem" data-act="go" data-value="'+p+'" '+(route.p===p?'aria-current="page"':'')+'>'+ico(p)+'<span>'+label+'</span></button>';
function chrome() {
  $('#sidebar').innerHTML=brand()+'<nav aria-label="주요 메뉴"><p class="navlabel">학습 공간</p>'+['home','diagnose','report','plan','study'].map(p=>nav(p)).join('')+'<p class="navlabel" style="margin-top:.9rem">학습 도구</p>'+['sim','lab','coach'].map(p=>nav(p)).join('')+'</nav><div class="local">● 이 기기에 저장<br>인터넷 없이 학습 가능</div>';
  $('#top').innerHTML='<span class="mini-brand">'+brand()+'</span><span class="top-title">'+viewName(route.p)+'</span><div class="row">'+(state.settings.nickname?'<span class="top-profile small" title="'+esc(state.settings.nickname)+'">'+nickname()+'</span>':'')+btn(ico('theme'),'theme','','iconbtn','aria-label="화면 테마 변경" title="화면 테마 변경"')+go(ico('settings')+'<span class="settings-label">사용자 환경 설정</span>','settings','','')+'</div>';
  $('.top [data-value=settings]').setAttribute('aria-label','사용자 환경 설정');
  $('#mobile').innerHTML=nav('home')+nav('diagnose')+nav('plan')+nav('study')+nav('more','더보기');
}
const owlArt = () => '<svg class="hero-art" viewBox="0 0 460 350" role="img" aria-label="민트빛 책 위에 앉은 파란 부엉이 학습 코치"><defs><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#85ac9e" opacity=".46"/></pattern></defs><circle cx="240" cy="171" r="141" fill="#d1e6da"/><circle cx="240" cy="171" r="123" fill="none" stroke="#b7d6c8"/><path d="M62 78h119v78H62zm247 160h110v66H309z" fill="url(#dots)"/><path d="M84 135h20m-10-10v20m263-72h18m-9-9v18m24 92h24m-12-12v24" stroke="#81ab9b" stroke-width="2" stroke-linecap="round"/><ellipse cx="235" cy="291" rx="124" ry="12" fill="#a8ccbe" opacity=".6"/><path d="M122 259q54-23 113 8 55-30 113-8l-5 26q-57-14-108 9-53-23-108-9z" fill="#486d93"/><path d="M124 253q60-19 111 11 50-29 112-11l-3 23q-57-10-109 13-52-23-108-13z" fill="#fff9e7" stroke="#67859d" stroke-width="2"/><path d="M235 265v24m-94-25q43-6 74 10m114-10q-42-6-74 10" stroke="#a2b2b0" stroke-width="2" fill="none"/><path d="M152 152q-11-37-3-62 28 7 44 22a116 116 0 0 1 87 0q20-17 44-21 11 28-4 61 12 23 6 60-7 52-92 55-78-2-90-53-7-34 8-62z" fill="#547ca5" stroke="#385f87" stroke-width="3"/><path d="M159 188q-12 20 2 44m152-44q12 20-3 44" stroke="#365f85" stroke-width="5" opacity=".68" stroke-linecap="round"/><path d="M188 199q46-26 95 0 2 45-48 50-47-5-47-50z" fill="#a9ccca"/><path d="M215 224q5 8 11 0m13 0q5 8 11 0" fill="none" stroke="#618f96" stroke-width="2.6" stroke-linecap="round"/><circle cx="198" cy="160" r="37" fill="#f8f4e7"/><circle cx="270" cy="160" r="37" fill="#f8f4e7"/><circle cx="201" cy="158" r="12" fill="#233a4a"/><circle cx="267" cy="158" r="12" fill="#233a4a"/><circle cx="205" cy="154" r="3.6" fill="#fff"/><circle cx="271" cy="154" r="3.6" fill="#fff"/><path d="M226 172q9-6 18 0l-9 11z" fill="#e7ab64"/><path d="M204 260q13-8 25 0m14 0q13-8 25 0" stroke="#d9a05e" stroke-width="6" stroke-linecap="round"/><path d="M342 224q1-40 30-50m-29 38q-28-4-24-22 18 0 24 22m6-16q3-23 23-22 1 15-23 22" fill="none" stroke="#4f8a74" stroke-width="3" stroke-linecap="round"/></svg>';
function homeView() {
  const d=currentProfile(), plan=activePlan(), today=progress(plan?.tasks||[]);
  const prompt=state.settings.welcome ? '<p class="welcome">'+mark('🦉')+(nickname()?nickname()+', ':'')+esc(welcomeIndex)+(d?'<br><span class="small">'+esc(nameOf(subjectList(d)[0]))+' · '+esc(subjectList(d)[0].goal)+' · '+fmtD(dayOf(subjectList(d)[0]))+(state.visit.previous?' · 지난 방문 '+esc(state.visit.previous):'')+'</span>':'')+'</p>':'';
  const tiles=[['plan','오늘의 공부를 계획하세요','PLAN A·B·C와 분 단위 시간표','mint'],['sim','조건이 바뀌면 비교하세요','시간, 기기, 공간을 바꿔 미리보기','indigo'],['lab','나에게 맞는 방법을 찾으세요','두 가지 공부법을 기록하고 비교','lav'],['coach','막히는 부분을 풀어 보세요','공부 고민을 나누고 다음 행동 찾기','amber']];
  return '<section class="hero '+(!route.restored?'hero-enter':'')+'"><div class="hero-copy"><p class="eyebrow">STUDYMATE AI NEXT</p>'+prompt+'<h1>내 상황에 맞는<br><span>공부를 시작해요.</span></h1><p>환경은 달라도, 배움의 기회는 평등해야 하니까.</p><div class="row section">'+(d?go('학습 이어가기 '+ico('arrow'),plan?'study':'plan','primary')+go('최근 분석 결과','report'):btn('간편 진단 시작 '+ico('arrow'),'diagnose','quick','primary')+btn('정밀 진단 시작','diagnose','full'))+'</div></div>'+owlArt()+'</section>'+
  (d?section('오늘의 학습', '<div class="grid">'+card('<h3>'+esc(nameOf(subjectList(d)[0]))+'</h3><p>'+esc(subjectList(d)[0].goal)+'</p>'+go('학습 정보 수정','diagnose'))+card('<h3>'+(plan?'PLAN '+plan.mode+' · '+modes[plan.mode].label:'오늘 적용한 계획이 없어요')+'</h3><p>과제 '+today.done+'/'+today.total+' · 실제 '+min(plan?.actual)+'</p>'+meter('오늘 완료율',today.done,today.total)+go('체크리스트 보기','study'))+'</div>'):'')+
  '<div class="home-head"><h2>나에게 맞는 학습 도구</h2></div><div class="grid four home-features">'+tiles.map(([key,title,desc,css])=>'<button type="button" class="card feature" data-act="go" data-value="'+key+'"><span class="feature-mark '+css+'">'+ico(key)+'</span><h3>'+mark({plan:'📅',sim:'🔍',lab:'🧪',coach:'💬'}[key],true)+title+'</h3><p class="muted small">'+desc+'</p><span class="arrow">열기 '+ico('arrow')+'</span></button>').join('')+'</div>'+
  section('상황별 빠른 시작','<div class="quicklinks">'+[['free','0원 학습'],['recover','계획 복구'],['environment','환경 변화'],['returning','학습 공백'],['micro','자투리 시간'],['growth','학습 성장'],['settings','나의 환경 설정']].map(([p,l])=>go(l,p)).join('')+'</div>')+
  section('모두를 위한 학습','<div class="grid">'+card('<div class="goal">'+tag('SDG 4')+'<div><h3>양질의 교육</h3><p>과목과 목표에 맞는 공부법을 시험하고, 기록을 바탕으로 다음 계획을 세울 수 있어요.</p></div></div>')+card('<div class="goal">'+tag('SDG 10')+'<div><h3>불평등 감소</h3><p>보유 자료와 기기, 인터넷 제약에 맞춰 추가 비용 없이 실행할 대안을 찾아요.</p></div></div>')+'</div>');
}
function meter(label,n,d,caption=null) {
  return '<div class="metric"><div class="row spread small"><span>'+label+'</span><strong>'+esc(caption??percent(n,d))+'</strong></div><div class="bar" aria-hidden="true"><span style="width:'+Math.max(0,Math.min(100,pct(n,d)||0))+'%"></span></div></div>';
}
const stepNames=list('기본 학습 정보|나의 학습 상황|나의 학습환경|오늘의 학습 상태|입력 정보 확인');
const target = value => 'maxlength="160" '+(value?'required':'');
const folder = (title,html,open=false) => '<details '+(open?'open':'')+'><summary>'+title+'</summary><div class="detail-body">'+html+'</div></details>';
function timeField(name,label,d) {
  const n=num(d[name]);
  return '<fieldset class="full"><legend>'+label+'</legend><div class="row spread"><small class="muted">휴식 포함 · 최대 600분</small><strong data-time="'+name+'">'+(n==null?'시간을 선택해 주세요':min(n))+'</strong></div><input type="range" name="'+name+'Range" min="0" max="600" step="15" value="'+(n??0)+'" aria-label="'+label+' 슬라이더" data-range="'+name+'"><div class="row">'+[0,5,10,20,30,60,120,180,300].map(n=>btn(n===0?'0분 · 휴식':n<60?n+'분':n/60+'시간','quick-time',n,'','data-field="'+name+'" aria-pressed="'+(n===Number(d[name])&&d[name]!==''&&d[name]!=null)+'"')).join('')+'</div>'+numeric('분 단위 직접 입력',name,d[name],600,'data-minutes="'+name+'"')+'</fieldset>';
}
function environmentFields(d,prefix='') {
  return inputGrid(select('학습 비용',prefix+'budget',d.budget,opts.budget)+select('인터넷 이용 환경',prefix+'internet',d.internet,opts.internet)+select('학습 공간',prefix+'space',d.space,opts.spaces)+select('소음',prefix+'noise',d.noise,['조용함','가끔 소음','주변 소음이 잦음'])+checks('보유 학습기기',prefix+'devices',d.devices,opts.devices)+checks('보유 학습자료 및 지원',prefix+'resources',d.resources,opts.resources)+control('기기 이용 가능 시간 또는 제한',prefix+'deviceLimit',d.deviceLimit,'text',target(false))+control('공간 이용 가능 시간',prefix+'spaceLimit',d.spaceLimit,'text',target(false))+control('공간 변화 또는 기타 자원',prefix+'spaceChange',d.spaceChange,'text',target(false))+'<div class="row">'+check('공동 사용 기기',prefix+'sharedDevice',d.sharedDevice)+check('공유 공간',prefix+'sharedSpace',d.sharedSpace)+'</div>');
}
function weekFields(d) {
  return inputGrid(numeric('평일 가용 시간 (분)','weekday',d.weekday)+numeric('주말 가용 시간 (분)','weekend',d.weekend)+['일','월','화','수','목','금','토'].map((w,i)=>numeric(w+'요일 (분)','week.'+i,d.week[i])).join(''));
}
function dayFields(d) {
  return inputGrid(numeric('오늘만 가능한 시간 (분)','today',d.today)+control('시작 시간 (선택)','start',d.start,'time')+select('선호 시간대','preferred',d.preferred,['아침','오전','오후','저녁','일정에 따라 다름'])+select('당일 컨디션','condition',d.condition,opts.condition)+select('식사 상태','meal',d.meal,opts.meals)+select('집중 가능 시간','focus',d.focus,['5~15분','15~30분','30~50분','50분 이상','잘 모르겠음']));
}
function examFields(s,p) {
  return select('시험 일정 방식',p+'dateMode',s.dateMode,[['date','날짜 선택'],['days','남은 기간 직접 입력'],['unknown','시험 일정 미정'],['long','장기 학습 목표']],'입력하지 않음','data-refresh')+
    (s.dateMode==='date'?control('시험일',p+'date',s.date,'date','max="'+offset(3650)+'" required'):s.dateMode==='days'?numeric('시험까지 남은 일수',p+'remainingDays',s.remainingDays,3650,'required'):'')+
    (['date','days'].includes(s.dateMode)?check('시험 당일도 공부 가능',p+'examDay',s.examDay):'');
}
function subjectFields(s,i,precise) {
  const p='subjects.'+i+'.';
  const basic=select('과목 분야',p+'category',s.category,Object.keys(domains),'과목 분야 선택','data-refresh required')+
    (s.category?select('세부 학습 영역',p+'area',s.area,[...list(domains[s.category][1]).filter(x=>x!=='직접 입력'),'직접 입력'],'세부 영역 선택'):'')+
    control('과목·단원 직접 입력',p+'title',s.title,'text',target(false),'목록에 없거나 단원을 구체화할 때 사용하세요.')+
    control('목표 성적 또는 학습 목표',p+'goal',s.goal,'text',target(true)+' placeholder="예: 미적분 기본 문제 풀기"')+
    control('구체적인 시험명',p+'exam',s.exam,'text',target(false));
  const details=select('현재 학습 수준',p+'level',s.level,opts.levels)+control('현재 성적 또는 수준 직접 입력',p+'current',s.current,'text',target(false)+' placeholder="예: 65점, 4등급, 입문"')+examFields(s,p)+select('과목 중요도',p+'importance',s.importance,opts.importance,null)+
    control('남은 학습량 및 단위',p+'work',s.work,'text',target(false)+' placeholder="예: 3단원, 20문제"')+numeric('남은 범위의 예상 소요 시간 (분)',p+'estimated',s.estimated,60000)+
    control('이미 완료한 분량 (단위 포함)',p+'completed',s.completed,'text',target(false))+numeric('예상 시간 중 이미 완료한 분량의 시간 (분)',p+'completedMinutes',s.completedMinutes,60000)+
    control('반드시 완료할 과제',p+'must',s.must,'text',target(false))+control('미루거나 생략해도 되는 과제',p+'later',s.later,'text',target(false))+
    (precise?checks('과목별 취약 영역',p+'weak',s.weak,opts.weak)+control('과목별 기타 고민',p+'weakOther',s.weakOther,'text',target(false)):'');
  return card('<div class="row spread"><h3>과목 '+(i+1)+'</h3>'+(i>0?btn('과목 삭제','delete-subject',i,'danger'):'')+'</div>'+inputGrid(basic)+((precise||state.draft.mode==='multi')?'<div class="section">'+folder('과목별 수준·시험·학습량',inputGrid(details),state.draft.mode==='multi')+'</div>':''));
}
function diagnoseView() {
  const d=refreshDaily(state.draft), quick=route.k==='quick', step=quick?0:(Number(route.t)||0);
  const intro=(nickname()?nickname()+', ':'')+explain({core:'과목과 목표를 입력해 주세요.',friendly:'생활에 맞는 공부법을 함께 찾아볼게요.',detail:'필수 정보로 방향을 정하고, 입력한 환경과 학습 기록으로 시간과 자료를 조정합니다.'});
  let body='';
  if(step===0) body=card(inputGrid(select('학습자 유형 · 필수','learner',d.learner,opts.learners,'학습자 유형 선택','data-refresh required')+(d.learner==='기타 직접 입력'?control('학습자 유형 직접 입력','learnerOther',d.learnerOther,'text',target(true)):'')+
    select('과목 수 · 필수','mode',d.mode,[['single','단일 과목 집중'],['multi','여러 과목 통합']],null,'data-refresh')+checks('학습 목적 · 필수','goals',d.goals,opts.goals)+control('기타 목적','goalOther',d.goalOther,'text',target(false))+timeField('minutes','하루 공부 가능 시간 · 필수',d)))+subjectList(d).map((s,i)=>subjectFields(s,i,!quick)).join('')+(d.mode==='multi'?'<div>'+btn('＋ 과목 추가','add-subject')+'</div>':'');
  if(step===1) body=card(inputGrid(checks('공통 고민 및 취약점','weak',d.weak,opts.weak)+control('기타 학습 고민','weakOther',d.weakOther,'text',target(false))+checks('현재 공부법','existing',d.existing,opts.existing)+select('현재 방법 만족도','satisfaction',d.satisfaction,[[1,'1 · 낮음'],[2,'2'],[3,'3 · 보통'],[4,'4'],[5,'5 · 높음']])+checks('생활 패턴과 방해요인','blockers',d.blockers,opts.blockers)+control('기타 생활 패턴','blockerOther',d.blockerOther,'text',target(false))+select('학습 공백','gap',d.gap,opts.gaps)+select('기초 개념 기억','memory',d.memory,['대부분 기억함','일부 기억함','기억이 잘 나지 않음','아직 확인하지 않음'])+control('공백 사유 (선택)','gapReason',d.gapReason,'text',target(false))+control('복귀의 어려움','returnIssue',d.returnIssue,'text',target(false))+'<div class="row">'+check('학습 습관 회복 필요','habit',d.habit)+check('기초 복습 필요','review',d.review)+'</div>'+area('추가 학습 정보','extra',d.extra)));
  if(step===2) body=card(environmentFields(d))+card('<h3>요일별 공부 가능 시간</h3>'+weekFields(d));
  if(step===3) body=card(dayFields(d));
  if(step===4) body=card(diagnosisSummary(d)+textLine('학습환경', [d.budget,d.internet,d.space,...d.devices].filter(Boolean).join(' · '))+textLine('컨디션 및 식사',[d.condition,d.meal].filter(Boolean).join(' · '))+textLine('방해요인',d.blockers.join(', '))+'<div class="row">'+stepNames.slice(0,4).map((l,i)=>btn(l+' 수정','diagnose-step',i)).join('')+'</div>');
  const final=quick||step===4;
  return head(quick?'간편 학습 진단':'정밀 학습 진단',intro,'학습 진단')+
   (!quick?'<ol class="steps" aria-label="진단 단계">'+stepNames.map((label,i)=>'<li '+(i===step?'aria-current="step"':'')+'>'+(i+1)+'. '+label+'</li>').join('')+'</ol>':'')+
   '<div class="row" style="margin-bottom:.9rem">'+btn(quick?'정밀 진단으로 전환':'간편 진단으로 전환','diagnose',quick?'full':'quick')+(state.diagnosis?go('저장된 분석 결과','report'):'')+'</div>'+
   form('diagnose',body,'<div class="row">'+(step?btn('← 이전 단계','diagnose-step',step-1):'')+(step>0&&step<4?btn('선택 항목 건너뛰기','diagnose-step',step+1):'')+btn('임시 저장','save-draft')+submit(final?'분석 시작하기':'다음 단계 '+ico('arrow'))+'</div>');
}
function diagnosisSummary(d) {
  return '<div class="grid">'+textLine('학습자',learnerOf(d))+textLine('학습 목적',[...d.goals,d.goalOther].filter(Boolean).join(' · '))+textLine('오늘 공부 가능 시간',min(minutesOn(d)))+textLine('학습 과목',subjectList(d).map(nameOf).join(' · '))+'</div>'+
    subjectList(d).map(s=>'<div class="notice"><strong>'+esc(nameOf(s))+'</strong> · '+esc(s.goal||'목표 미입력')+' · '+fmtD(dayOf(s))+'<br><span class="small">'+esc([s.level,s.current,s.exam].filter(Boolean).join(' · ')||'수준 및 구체적인 시험명 미입력')+'</span></div>').join('');
}
function explain(data,style=state.settings.style) {
  if(style==='concise')return esc(data.core);
  if(style==='detailed')return esc(data.core)+(data.detail?' '+esc(data.detail):'');
  return esc(data.core)+(data.friendly?' '+esc(data.friendly):'');
}
function pronoun() {return nickname()?nickname()+', ':'';}
function validateInputs(f) {
  for(const el of all('input,select,textarea',f)) {
    if(el.disabled)continue;
    if(!el.checkValidity()) return invalid(f,el,el.validity.valueMissing?'‘'+(el.closest('label')?.childNodes[0]?.textContent||'필수 항목')+'’을 입력해 주세요.':'숫자와 날짜가 입력 범위 안에 있는지 확인해 주세요.');
  }
  return true;
}
function invalid(f,el,message) {
  const error=$('[data-error]',f);
  if(error){error.textContent=message;error.hidden=false;}
  if(el){el.setAttribute('aria-invalid','true');const open=el.closest('details');if(open)open.open=true;el.focus();}
  return false;
}
function validDiagnosis(f,d) {
  if(!d.learner||d.learner==='기타 직접 입력'&&!d.learnerOther.trim())return invalid(f,$('[name=learner]',f),'학습자 유형을 선택해 주세요.');
  if(!d.goals.length)return invalid(f,$('[name=goals]',f),'학습 목적을 하나 이상 선택해 주세요.');
  if(num(d.minutes)==null)return invalid(f,$('[name=minutes]',f),'하루 공부 가능 시간을 0~600분 안에서 입력해 주세요.');
  for(const [key,label,value] of [['today','오늘만 가능한 시간',d.today],['weekday','평일 공부시간',d.weekday],['weekend','주말 공부시간',d.weekend],...d.week.map((v,i)=>['week.'+i,'일월화수목금토'[i]+'요일 공부시간',v])]){
    if(value!==''&&value!=null&&num(value)==null)return invalid(f,$('[name="'+key+'"]',f),label+'을 0~600분 사이의 정수로 수정해 주세요.');
  }
  if(d.mode==='multi'&&d.subjects.length<2)return invalid(f,null,'통합 학습에는 두 과목 이상이 필요해요. 과목을 추가해 주세요.');
  for(const [i,s] of subjectList(d).entries()){
    const prefix='[name="subjects.'+i+'.';
    if(!s.category||!(s.title.trim()||(s.area&&s.area!=='직접 입력')))return invalid(f,$(prefix+'category"]',f),'과목 '+(i+1)+'의 분야를 선택하고 세부 영역 또는 과목명을 입력해 주세요.');
    if(!s.goal.trim())return invalid(f,$(prefix+'goal"]',f),'과목 '+(i+1)+'의 학습 목표를 입력해 주세요.');
    if(s.dateMode==='date'&&(days(s.date)==null||days(s.date)>3650||offset(0,s.date)!==s.date))return invalid(f,$(prefix+'date"]',f),'과목 '+(i+1)+'의 시험일을 확인하거나 일정 미정으로 변경해 주세요.');
    for(const [key,label] of [['estimated','예상 학습시간'],['completedMinutes','완료한 학습시간']]){
      if(s[key]!==''&&s[key]!=null&&num(s[key],60000)==null)return invalid(f,$(prefix+key+'"]',f),'과목 '+(i+1)+'의 '+label+'을 0~60,000분 사이의 정수로 수정해 주세요.');
    }
    if(s.dateMode==='days'&&num(s.remainingDays,3650)==null)return invalid(f,$(prefix+'remainingDays"]',f),'과목 '+(i+1)+'의 남은 일수를 입력해 주세요.');
    if(num(s.completedMinutes,60000)!=null&&num(s.estimated,60000)!=null&&Number(s.completedMinutes)>Number(s.estimated))return invalid(f,$(prefix+'completedMinutes"]',f),'완료한 분량의 시간은 예상 시간보다 클 수 없어요.');
  }
  return true;
}
function saveDiagnosis() {
  const d=refreshDaily(copy(state.draft));
  d.todayDate=day();
  for(const s of d.subjects) if(s.dateMode==='days'&&!s.asOf) s.asOf=day();
  state.draft=copy(d);
  state.diagnosis=d;
  state.analyses.unshift({id:id(),date:day(),diagnosis:copy(d)});
  state.analyses=state.analyses.slice(0,30);
  temp.sim=null;temp.plan=null;state.planDraft=null;temp.recover=null;temp.environment=null;
  persist();navigate('report');notice('맞춤형 분석 결과를 만들었어요.');
}


function methodTime(rec) {
  const m=rec.m, split=distribute(rec.time,rec.key==='explain'?[1,1,1,1]:[1,2,1]);
  const steps=rec.key==='explain'?['개념 확인하기','자신의 말로 설명하기','막힌 부분 다시 보기','대표 예제에 적용하기']:stepsFor(m);
  return steps.map((step,i)=>[step,split[i]]).filter(([,v])=>v);
}
function methodText(rec,d,s,style=state.settings.style) {
  const m=rec.m, reason=rec.reasons.join(' · ')||'현재 시간 안에 핵심 개념을 점검할 수 있어요';
  const context=esc(nameOf(s))+' · '+esc(s.goal)+' · '+min(minutesOn(d));
  const steps=methodTime(rec);
  const stepsHTML='<ol>'+steps.map(([action,t])=>'<li>'+esc(action)+' <strong>'+min(t)+'</strong></li>').join('')+'</ol>';
  const base='<p><strong>추천 근거</strong> '+context+' → '+esc(m[1])+' '+esc(reason)+'.</p>';
  const common='<p><strong>주의</strong> '+esc(m[5])+'</p><p><strong>완료 기준</strong> '+esc(m[6])+'</p>';
  if(style==='concise')return '<p><strong>'+m[0]+' · '+min(rec.time)+'</strong></p>'+base+stepsHTML+common;
  if(style==='detailed')return '<p><strong>'+m[0]+' · '+min(rec.time)+'</strong></p>'+base+'<p><strong>준비물</strong> '+esc(resource(d))+'</p>'+stepsHTML+'<p><strong>과목 적용</strong> '+esc(rec.example)+'</p><p><strong>확인할 변화</strong> '+esc(m[1])+'</p>'+common+'<p><strong>대체 방법</strong> '+esc(m[7])+'</p>';
  return '<p>'+pronoun()+'<strong>'+m[0]+'</strong>을 '+min(rec.time)+' 동안 해 볼까요? '+esc(rec.example)+'</p>'+base+stepsHTML+common+'<p class="muted small">준비물 '+esc(resource(d))+' · 대안 '+esc(m[7])+'.</p>';
}
const timeline = (rows) => '<ol class="timeline">'+rows.map(([title,when,action,done])=>'<li><strong>'+esc(title)+'</strong> '+tag(when)+'<br>'+esc(action)+'<br><span class="muted small">완료 기준 · '+esc(done)+'</span></li>').join('')+'</ol>';
function gapTimeline(d) {
  const stage=opts.gaps.indexOf(d.gap), long=stage>=4||d.memory==='기억이 잘 나지 않음';
  const title=nameOf(subjectList(d)[0]);
  return [
    ['현재 학습 상태 확인',long?'1~2일':'첫날',title+'에서 기억나는 개념과 막히는 개념을 자료 없이 나눠 적어요.','확인할 질문 1~3개 선택'],
    ['기초 지식 회복',long?'3~7일':'다음 1~2일','보유 자료에서 대표 개념을 읽고 자신의 말로 짧게 설명해요.','대표 개념 하나 설명'],
    ['학습 감각과 습관 회복',long?'둘째 주':'이번 주','짧은 시간 블록과 간격 반복을 사용하고 재개 지점을 기록해요.','다음 공부 시간과 복습 질문 기록'],
    ['본격적인 학습 진입',long?'셋째 주부터':'다음 주','대표 활동에 적용하고 오답 원인과 실제 시간을 남겨요.','도움 없이 첫 단계 수행']
  ];
}
function feasibilityHTML(d) {
  const f=feasibility(d);
  const short=f.subjects.filter(({need,allocated})=>need!=null&&allocated<need);
  const label=f.diff==null?'예상 소요 시간을 입력하면 차이를 계산해요.':f.diff<0?'순수 시간이 '+(-f.diff)+'분 부족해요. 필수 과제를 먼저 남기고 일부 범위를 미뤄 보세요.':short.length?'전체 시간에 '+f.diff+'분이 남아도 일부 과목은 기한까지 배정이 부족해요. 이 과목을 먼저 배정하거나 범위를 줄여 보세요.':'시간 차이 '+f.diff+'분. 먼저 필수 범위를 완료하고 남은 시간에 복습하세요.';
  return '<div class="grid three">'+stat('확보 가능 시간',min(f.total))+stat('순수 학습시간',min(f.net))+stat('필요 학습시간',f.expected==null?'미입력':min(f.expected))+'</div><div class="notice">'+esc(label)+(f.rate==null?'':' 시간 확보 비율 '+f.rate+'%.')+'<br><small>요일별 입력, 휴식과 여유 시간을 반영합니다. 미정 일정은 앞으로 7일을 기준으로 계산합니다.</small></div>'+
    f.subjects.map(({s,need,allocated,horizon})=>'<div class="metric"><strong>'+esc(nameOf(s))+'</strong> · '+horizon+'일 · 배정 '+min(allocated)+' / 필요 '+(need==null?'미입력':min(need))+
    (need!=null&&allocated<need?'<p class="small">먼저 '+esc(s.must||'핵심 개념과 대표 과제')+' · 미룰 범위 '+esc(s.later||'낮은 중요도 또는 심화 과제')+'</p>':'')+'</div>').join('');
}
const stat = (label,value,foot='') => card('<span class="small muted">'+label+'</span><strong>'+value+'</strong>'+(foot?'<span class="small muted">'+foot+'</span>':''),'stat');
function scheduleHTML(p) {
  if(!p.schedule.length)return '<p class="notice">배정된 학습 블록이 없어요. 휴식하거나 시간이 확보될 때 다시 계획할 수 있어요.</p>';
  return '<div class="table-scroll"><table class="table"><thead><tr><th scope="col">'+(p.start?'시간':'경과 시간')+'</th><th scope="col">학습 활동</th><th scope="col">분</th></tr></thead><tbody>'+p.schedule.map(t=>'<tr><td>'+clock(p.start,t.from)+'–'+clock(p.start,t.to)+'</td><td><strong>'+esc(t.title)+'</strong>'+(t.type==='study'?'<br><small>'+esc(t.subject)+' · '+esc(methodName(t.method))+(t.criteria?' · 완료 '+esc(t.criteria):'')+'</small>':'<br><small>휴식</small>')+'</td><td>'+t.minutes+'</td></tr>').join('')+'</tbody></table></div>';
}
function allocationHTML(d,p) {
  return p.allocation.map(a=>{
    const s=subjectList(d).find(x=>x.id===a.id);
    return '<div class="metric">'+meter(esc(a.name),a.minutes,p.net,min(a.minutes))+(s?'<p class="muted small">'+esc(s.goal)+' · '+fmtD(dayOf(s))+' · '+esc(s.importance)+' · '+esc(weakFor(d,s).slice(0,2).join('·')||'취약점 미입력')+' · '+esc(s.work||'학습량 미입력')+'</p>':'')+'</div>';
  }).join('');
}
function resourcesHTML(d) {
  const row=alternatives(d);
  return '<p><strong>현재 활용 자원</strong> '+esc(resource(d))+'</p><div class="stack">'+row.map(([old,why,replace,limit])=>'<div class="notice"><strong>'+esc(old)+'</strong> · '+esc(why)+'<br>'+esc(replace)+'<br><small>'+esc(limit)+'</small></div>').join('')+'</div>';
}
function freeHTML(d) {
  const s=d?ranked(d)[0].s:null, duration=d?Math.min(20,minutesOn(d)):10;
  const place=d?resource(d):'기존 교재·노트 또는 기억나는 내용';
  return '<p>'+explain({core:'추가 학습자료 구입 비용 없이, '+place+'에서 시작해요.',friendly:'갖고 있는 자료에서 작은 질문 하나만 골라도 좋아요.',detail:'입력한 비용과 인터넷 조건을 기준으로, 이미 보유한 자료나 공개 자원을 우선합니다.'})+'</p>'+
    '<div class="notice"><strong>'+esc(d?.budget||'비용 조건 미입력')+'</strong> · '+min(duration)+'<br>'+esc(duration?(s?nameOf(s)+'의 ':'')+'핵심 개념 하나를 고르고, 자료를 덮어 짧게 설명한 뒤 원본을 확인하세요.':'지금은 휴식하고 다음 시간에 보유한 자료를 준비하세요.')+'</div>'+
    '<ul><li>오프라인 활용 · 소장 교재, 개인 노트, 학교 자료 또는 도서관 소장 자료</li><li>온라인에서 선택해서 확인 · EBS 공개 강좌, K-MOOC 공개 강좌, 학교나 공공도서관의 자료 안내</li></ul><p class="small muted">온라인 자원은 연결이나 회원가입이 필요할 수 있고, 일부 콘텐츠와 이용 조건은 기관별로 다를 수 있어요.</p><p class="small c-green">SDG 10 · 추가 구입과 연결에 의존하는 학습의 대안을 마련해요.</p>';
}
const scoreGap = s => {
  const match = value=>value.trim().match(/^(\d+(?:\.\d+)?)\s*(점|등급)(?:\s*이상)?$/);
  const from=match(s.current),to=match(s.goal);
  if(from&&to&&from[2]===to[2]){
    const n=Math.abs(Number(to[1])-Number(from[1]));
    return n===0?'동일한 '+to[2]+' 기준입니다. 해당 기준을 안정적으로 재현할 과제를 정하세요.':'동일 척도에서 '+n+to[2]+' 차이가 있어요. 대표 과제로 현재 풀이와 오답 원인을 확인하세요.';
  }
  return s.current?'입력한 현재 수준과 목표를 각각 기록했어요. 목표를 확인할 행동과 자료를 골라 진행하세요.':'현재 점수를 입력하지 않았어요. 목표에 맞는 대표 과제로 출발점을 확인해 보세요.';
};
function reportData(d) {
  const leader=ranked(d)[0].s, recs=recommendation(d,leader);
  const p=makePlan(d), level=subjectList(d).map(s=>'<div class="notice"><strong>'+esc(nameOf(s))+'</strong><br>현재 '+esc([s.current,s.level].filter(Boolean).join(' · ')||'미입력')+' · 목표 '+esc(s.goal)+'<br>'+esc(scoreGap(s))+'</div>').join('');
  const weakness=subjectList(d).map(s=>'<p><strong>'+esc(nameOf(s))+'</strong> '+esc(weakFor(d,s).join(', ')||'취약점 미입력')+'<br>'+esc(domainFor(s)[2])+'</p>').join('');
  const first=p.tasks[0];
  return {leader,recs,p,first,rows:[
    ['analysis','상세 학습 분석',level+weakness+textLine('생활 패턴과 방해요인',[...d.blockers,d.blockerOther].filter(Boolean).join(' · '))+textLine('현재 공부법 및 만족도',[...d.existing,d.satisfaction?d.satisfaction+'/5':''].filter(Boolean).join(' · '))+textLine('추가 학습 정보',d.extra)+textLine('오늘 조건',[d.condition,d.meal,d.focus,d.preferred].filter(Boolean).join(' · '))],
    ['strategy','과목별 전략과 우선순위',subjectList(d).map(s=>'<div class="notice"><strong>'+esc(nameOf(s))+'</strong> · '+esc(s.importance)+' · '+fmtD(dayOf(s))+'<br>'+esc(domainFor(s)[2])+'</div>').join('')+(first?'<ol>'+p.tasks.map(t=>'<li><strong>'+esc(t.priority)+'</strong> · '+esc(t.title)+' ('+min(t.minutes)+')<br><small>'+esc(t.reason)+' · '+esc(t.criteria)+'</small></li>').join('')+'</ol>':'<p>오늘은 휴식을 계획할 수 있어요.</p>')],
    ['free','0원 학습 솔루션',freeHTML(d)+go('0원 학습 열기','free')],
    ['environment','학습환경별 대체 전략',resourcesHTML(d)+go('환경 변화 적용','environment')],
    ['returning','학습 공백 극복',textLine('복귀 상태',[d.gap,d.memory,d.returnIssue,d.gapReason].filter(Boolean).join(' · '))+timeline(gapTimeline(d))+go('복귀 계획 열기','returning')],
    ['timeline','시간표와 시험 대비 로드맵',scheduleHTML(p)+subjectList(d).map(s=>'<h3 class="section">'+esc(nameOf(s))+' · '+fmtD(dayOf(s))+'</h3>'+timeline(roadmap(s,d))).join('')+go('적응형 학습계획 열기','plan')],
    ['feasibility','계획의 현실성',feasibilityHTML(d)]
  ]};
}
function reportView() {
  const saved=state.analyses.find(a=>a.id===route.k);
  const d=saved?.diagnosis||currentProfile();
  if(!d)return head('맞춤형 분석 결과','과목과 목표를 기반으로 공부법과 오늘의 과제를 제안해요.')+needDiagnosis();
  const r=reportData(d);
  const methodCards = r.recs.length ? r.recs.map((rec,i)=>card('<div class="row">'+tag('추천 '+(i+1))+tag(min(rec.time))+'</div><h3 style="margin-top:.55rem">'+esc(rec.m[0])+'</h3>'+methodText(rec,d,r.leader)+'<div class="row section">'+btn('이 방법 실험하기','try-method',rec.key)+btn('코치에게 질문','ask-method',rec.key)+'</div>')).join('') : card('<p>지금 공부하기 어렵다면 쉬어도 괜찮아요. 시간이 생기면 자투리 시간 학습으로 다시 시작해 보세요.</p>'+go('자투리 시간 학습','micro'));
  return head('맞춤형 분석 결과',pronoun()+explain({core:'입력한 학습 조건을 분석했어요.',friendly:'가장 작은 과제부터 시작해 봐요.',detail:'취약점, 시험 일정, 시간, 학습환경과 실제 학습 기록을 이용해 공부법과 다음 행동을 정했습니다.'}),'학습 진단 결과')+
    card(diagnosisSummary(d)+'<div class="grid">'+textLine('가장 추천하는 공부법',r.recs[0]?.m[0]||'쉬어가기')+textLine('오늘 핵심 과제',r.first?.title||'휴식과 다음 공부 준비')+textLine('주요 취약점',weakFor(d,r.leader).join(' · '))+textLine('생활과 환경의 제약',[...d.blockers,d.space,d.internet].filter(Boolean).join(' · '))+'</div><div class="row">'+go('학습계획 보기','plan','primary')+go('학습 정보 수정','diagnose')+btn('다시 분석하기','reanalyze')+go('설명 스타일 비교','styles','','actual')+'</div>','soft')+
    section('개인 맞춤 공부법'+(r.recs.length?' TOP '+r.recs.length:''),'<div class="stack" data-summary-id="methods">'+methodCards+'</div>')+
    section('상세 분석','<div class="row" style="margin-bottom:.75rem">'+btn('전체 펼치기','details','open')+btn('전체 접기','details','close')+btn('선택 항목 요약','summary')+btn('전체 결과 복사','copy-report')+btn('결과 저장','export-report')+'</div><div class="stack">'+
    r.rows.map(([k,title,html])=>'<div class="details-row" data-summary-id="'+k+'"><details data-detail="'+k+'" '+(temp.details[k]||(temp.details[k]===undefined&&k==='analysis')?'open':'')+'><summary>'+title+'</summary><div class="detail-body">'+html+'</div></details>'+check('요약 선택','summary.'+k,Boolean(temp.summary[k]),'1','aria-label="'+esc(title)+' 요약에 포함"')+'</div>').join('')+'</div>')+
    section('다음 행동',coachLine('오늘의 목표를 작게 정해요',esc(r.first?.criteria||'지금은 휴식하고 공부할 수 있는 시간에 다시 만나요.'),tag('SDG 4'))+'<div class="row section">'+go('WHAT IF? 비교','sim')+go('학습 성장 보기','growth')+go('학습 상담하기','coach')+'</div>')+
    (state.analyses.length>1?section('이전 분석',card(state.analyses.map(a=>'<div class="row spread"><span>'+esc(a.date)+' · '+esc(subjectList(a.diagnosis).map(nameOf).join(', '))+'</span>'+go('분석 열기','report','',a.id)+'</div>').join(''))):'');
}
function planStats(p) {
  return '<div class="grid four">'+stat('공부 가능 시간',min(p.budget))+stat('순수 학습시간',min(p.net))+stat('휴식 시간',min(p.breaks))+stat('미배정 여유',min(p.buffer))+'</div>'+
    (p.budget?'<div class="time-bar" aria-hidden="true"><span style="width:'+p.net/p.budget*100+'%"></span><span style="width:'+p.breaks/p.budget*100+'%"></span></div><p class="small muted">순수 학습 · 휴식 · 미배정 여유</p>':'');
}
const planDescription = (mode,d) => explain({core:modes[mode].aim,friendly:'지금 준비할 수 있는 자료는 '+resource(d)+'예요.',detail:'시간, 시험 우선순위와 현재 보유 자원을 함께 고려했습니다. 활용 자원은 '+resource(d)+'입니다.'});
function timelinePlanView() {
  const d=currentProfile();
  if(!d)return head('적응형 학습계획','공부할 수 있는 시간에 맞춰 과목, 공부와 휴식 블록을 배분해요.')+needDiagnosis();
  const active=activePlan();
  const panel=temp.plan||(temp.plan=state.planDraft?.date===day()?copy(state.planDraft.conditions):{remaining:'',reason:'',condition:active?.context?.condition||d.condition,environment:'',allocation:null});
  const mode=route.k||active?.mode||'A';
  const context=copy(d);
  context.condition=panel.condition;
  if(panel.environment==='offline')context.internet='학습 중 인터넷 이용 어려움';
  if(panel.environment==='quiet')context.space='공공도서관';
  const left=num(panel.remaining);
  const available=left??(active?.actual!=null?Math.max(0,minutesOn(context)-active.actual):minutesOn(context));
  const p=makePlan(context,mode,available,active,{...(left!=null||active?.actual!=null?{remaining:available}:{}),allocation:panel.allocation,reason:panel.reason});
  const on = m=>route.k===m||(!route.k&&mode===m);
  const planCompare='<div class="grid three">'+Object.entries(modes).map(([k,m])=>{
    const variant=makePlan(context,k,available,active,left!=null||active?.actual!=null?{remaining:available}:{});
    return card('<div class="'+m.ink+' label">'+mark(m.icon)+'PLAN '+k+'</div><h3>'+m.label+'</h3><p class="small">'+m.when+'</p><p>'+planDescription(k,context)+'</p><p class="small"><strong>'+min(variant.cap)+'</strong> 전체 · '+min(variant.net)+' 공부 · '+min(variant.breaks)+' 휴식</p><p class="small">'+esc(variant.schedule.find(t=>t.type==='study')?.title||'휴식 또는 계획 보류')+'<br>자료 '+esc(variant.resource)+'</p>'+go(on(k)?'PLAN '+k+' 미리보기 중':'PLAN '+k+' 선택','plan',on(k)?'primary':'',k),m.color);
  }).join('')+'</div>';
  return head('적응형 학습계획',pronoun()+'오늘의 시간과 환경에 맞는 학습 경로를 고르세요.','나의 계획')+
    (active?'<div class="notice">현재 적용 · PLAN '+active.mode+' · 과제 '+progress(active.tasks).done+'/'+active.tasks.length+' 완료 · 실제 '+min(active.actual)+'</div>':'')+planCompare+
    section('계획 전환 조건',card(form('plan',inputGrid(numeric('남은 공부 가능 시간 (분)','remaining',panel.remaining)+select('현재 컨디션','condition',panel.condition,opts.condition)+select('환경 변화','environment',panel.environment,[['offline','인터넷 이용 불가'],['quiet','조용한 공간으로 이동']],'기존 환경 유지')+control('전환 이유','reason',panel.reason,'text',target(false))),'<div class="row">'+submit('미리보기 갱신')+go('자세한 환경 변화','environment')+'</div>')))+
    section('PLAN '+mode+' 시간표 미리보기',planStats(p)+card('<p>'+planDescription(mode,context)+'</p><p class="small">자원 · '+esc(p.resource)+'</p>'+scheduleHTML(p)+
    (active?'<p class="notice">유지 · 완료 '+p.tasks.filter(t=>t.done).length+'개 / 실제 '+min(p.actual)+'<br>재배분 · '+p.tasks.filter(t=>!t.done&&!t.custom).length+'개<br>미루는 과제 · '+esc(p.deferred.join(' · ')||'없음')+'</p>':'')+
    '<div class="row">'+btn(active?'변경 계획 검토':'학습계획 저장하기','apply-plan',mode,'primary')+btn('휴식으로 전환','rest-plan')+go('체크리스트 보기','study')+'</div>'))+
    section('과목별 시간 배분',card(allocationHTML(context,p)+(p.adjustable.length>1?go('과목별 시간 직접 조정','allocation'):'')+'<span hidden id="allocation-budget" data-value="'+sum(p.allocation.map(x=>x.minutes))+'"></span>'))+
    section('학습계획 현실성',feasibilityHTML(context))+
    section('시험 대비 로드맵',card(subjectList(context).map(s=>'<h3>'+esc(nameOf(s))+' · '+fmtD(dayOf(s))+'</h3>'+timeline(roadmap(s,context))).join('')))+
    section('상황에 맞게 조정하기','<div class="row">'+go('계획 실패 복구','recover')+go('환경 변화 대응','environment')+go('자투리 시간 학습','micro')+go('WHAT IF? 비교','sim')+'</div>');
}
function archivePlan() {
  if(state.plan?.date && state.plan.date!==day()) {
    state.planHistory=[state.plan,...state.planHistory.filter(p=>p.id!==state.plan.id)].slice(0,90);
    state.plan=null;
    return true;
  }
  return false;
}
function usePlan(p,d=null,destination='study') {
  if(d){state.diagnosis=copy(d);state.draft=copy(d);}
  archivePlan();
  state.plan=p;state.planDraft=null;persist();temp.plan=null;
  navigate(destination,{},false,true);notice('학습계획을 적용했어요.');
}
function planPreview(mode,rest=false) {
  const d=currentProfile(), panel=temp.plan, old=activePlan();
  if (!d) return;
  const f=$('[data-form=plan]');if(f&&!validateInputs(f))return;
  if(panel?.condition!==undefined)d.condition=panel.condition;
  if(panel?.environment==='offline')d.internet='학습 중 인터넷 이용 어려움';
  if(panel?.environment==='quiet')d.space='공공도서관';
  const entered=num(panel?.remaining);
  const left=rest?0:entered??Math.max(0,minutesOn(d)-(old?.actual||0));
  const p=makePlan(d,mode,left,old,{...(entered!=null||old?.actual!=null?{remaining:left}:{}),allocation:panel?.allocation,reason:panel?.reason});
  confirmAction(rest?'오늘은 휴식할까요?':'PLAN '+mode+' 적용하기','새 학습 블록 '+p.net+'분과 휴식 '+p.breaks+'분을 적용합니다. 완료 '+p.tasks.filter(t=>t.done).length+'개와 실제 '+min(p.actual)+'을 유지해요.',()=>usePlan(p));
}
function allocationView() {
  const d=currentProfile();if(!d)return needDiagnosis();
  const mode=route.k||'A', old=activePlan(), panel=temp.plan||{};
  if(panel.condition!==undefined)d.condition=panel.condition;
  if(panel.environment==='offline')d.internet='학습 중 인터넷 이용 어려움';
  if(panel.environment==='quiet')d.space='공공도서관';
  const budget=num(panel.remaining)??Math.max(0,minutesOn(d)-(old?.actual||0));
  const p=makePlan(d,mode,budget,old,{...(num(panel.remaining)!=null||old?.actual!=null?{remaining:budget}:{}),allocation:panel.allocation});
  const scheduled=p.adjustable.map(a=>({...a,minutes:sum(p.schedule.filter(t=>t.type==='study'&&t.subjectId===a.id&&!t.custom).map(t=>t.minutes))}));
  const total=sum(scheduled.map(x=>x.minutes));
  if(scheduled.length<2)return head('과목별 시간 조정','시간을 조정하려면 두 과목 이상을 포함하는 계획을 선택해 주세요.')+go('학습계획 돌아가기','plan');
  return head('과목별 시간 조정','다른 과목으로 시간을 옮길 수 있어요. 학습 블록 '+min(total)+'의 합계를 유지해 주세요.')+
    card(form('allocation',inputGrid(scheduled.map(a=>numeric(esc(a.name)+' 배정 시간 (분)','alloc.'+a.id,a.minutes,total,'required')).join('')),'<div class="row">'+submit('시간 배분 반영')+btn('취소','back')+'</div>'))+'<span id="alloc-total" hidden data-value="'+total+'"></span>';
}


function simStart() {
  const d=currentProfile();
  if(!d)return null;
  if(!temp.sim)temp.sim=copy(d);
  return temp.sim;
}
function comparison(a,b,ap,bp) {
  const fa=feasibility(a),fb=feasibility(b), sa=ranked(a,ap)[0].s,sb=ranked(b,bp)[0].s;
  const planNames = p=>p.schedule.filter(x=>x.type==='study').map(x=>x.title).filter((x,i,a)=>a.indexOf(x)===i).slice(0,4).join(' · ')||'휴식';
  const rows=[
    ['오늘 가용 시간',min(ap.budget),min(bp.budget)],['시험 일정',subjectList(a).map(s=>nameOf(s)+' '+fmtD(dayOf(s))).join(' / '),subjectList(b).map(s=>nameOf(s)+' '+fmtD(dayOf(s))).join(' / ')],
    ['순수 학습시간',min(fa.net),min(fb.net)],['필요 학습시간',fa.expected==null?'미입력':min(fa.expected),fb.expected==null?'미입력':min(fb.expected)],
    ['순수 시간 − 필요 시간',fa.diff==null?'—':fa.diff+'분',fb.diff==null?'—':fb.diff+'분'],
    ['과목 배정',ap.allocation.map(x=>x.name+' '+min(x.minutes)).join(' · '),bp.allocation.map(x=>x.name+' '+min(x.minutes)).join(' · ')],
    ['우선 과목',nameOf(sa),nameOf(sb)],['추천 공부법',recommendation(a,sa,ap.cap).map(x=>x.m[0]).join(' · ')||'휴식',recommendation(b,sb,bp.cap).map(x=>x.m[0]).join(' · ')||'휴식'],
    ['시간표의 주요 활동',planNames(ap),planNames(bp)],['활용 자원',ap.resource,bp.resource],
    ['기기 · 인터넷 · 공간',[...a.devices,a.internet,a.space].filter(Boolean).join(' · ')||'미입력',[...b.devices,b.internet,b.space].filter(Boolean).join(' · ')||'미입력'],
    ['대체 전략',alternatives(a).map(r=>r[2]).join(' '),alternatives(b).map(r=>r[2]).join(' ')]
  ];
  return '<div class="table-scroll"><table class="table"><thead><tr><th scope="col">비교 항목</th><th scope="col">현재 조건</th><th scope="col">가상 조건</th></tr></thead><tbody>'+rows.map(([label,x,y])=>'<tr><th scope="row">'+label+'</th><td>'+esc(x)+'</td><td>'+esc(y)+'</td></tr>').join('')+'</tbody></table></div>';
}
function simPlans(base,changed) {
  const active=activePlan(), mode=active?.mode||'A';
  const available=Math.max(0,minutesOn(changed)-(active?.actual||0));
  return [active||makePlan(base,mode),makePlan(changed,mode,available,active,active?.actual==null?{}:{remaining:available})];
}
function simResult() {
  const base=currentProfile(), d=simStart();
  if(!base||!d)return '';
  let valid = num(d.minutes)!=null && subjectList(d).every(s=>s.category&&(s.title.trim()||s.area&&s.area!=='직접 입력')&&s.goal.trim());
  const f = $('[data-form=sim]');
  if(f) valid=valid&&all('input,select',f).every(el=>el.checkValidity());
  if(!valid)return '<p class="notice">분과 과목 정보를 입력 범위 안에서 완성하면 비교할 수 있어요.</p>';
  const [before,after]=simPlans(base,d);
  return card(comparison(base,d,before,after))+section('가상 시간표',card(scheduleHTML(after)+allocationHTML(d,after)));
}
function simView() {
  const d=simStart();
  if(!d)return head('WHAT IF? 시뮬레이션','시간과 환경을 바꿔 현재 계획과 비교해 보세요.')+needDiagnosis();
  const fields=inputGrid(timeField('minutes','하루 공부 가능 시간',d)+numeric('오늘만 가능한 시간 (분)','today',d.today)+select('과목 수','mode',d.mode,[['single','단일 과목'],['multi','여러 과목']],null,'data-refresh'));
  const subjectHTML=subjectList(d).map((s,i)=>{
    const prefix='subjects.'+i+'.';
    return folder(esc(nameOf(s)),inputGrid((i>0?control('과목명',prefix+'title',s.title,'text',target(false))+select('과목 분야',prefix+'category',s.category,Object.keys(domains),'과목 분야 선택')+control('학습 목표',prefix+'goal',s.goal,'text',target(true)):'')+examFields(s,prefix)+select('중요도',prefix+'importance',s.importance,opts.importance,null)+numeric('예상 소요 시간 (분)',prefix+'estimated',s.estimated,60000))+(i>0?btn('가상 과목 삭제','sim-delete-subject',i,'danger'):''));
  }).join('');
  return head('WHAT IF? 시뮬레이션',explain({core:'가상의 조건을 조정하고 현재 계획과 비교해 보세요.',friendly:'적용하기 전에는 지금 학습을 그대로 이어갈 수 있어요.',detail:'실제 조건과 가상 조건의 과목 배정, 확보 시간, 자원과 공부법을 나란히 비교합니다.'}),'학습 조건 비교')+
    card(form('sim',fields+subjectHTML+(d.mode==='multi'?'<div>'+btn('＋ 가상 과목 추가','sim-add-subject')+'</div>':'')+folder('요일별 시간 조정',weekFields(d))+folder('기기·인터넷·공간·비용',environmentFields(d)),'<div class="row">'+submit('기존 계획과 비교하기')+btn('초기 조건으로 되돌리기','sim-reset')+btn('가상 결과 저장하기','sim-save')+btn('실제 계획에 적용하기','sim-apply','','primary')+btn('적용하지 않고 돌아가기','back')+'</div>'))+
    section('현재 조건과 가상 조건','<div id="sim-result" aria-live="polite">'+simResult()+'</div>')+
    (state.simulations.length?section('저장한 가상 조건',card(state.simulations.map(s=>'<div class="row spread"><span>'+esc(s.date)+' · '+min(s.conditions.minutes)+' · '+esc(subjectList(s.conditions).map(nameOf).join(' · '))+'</span><div class="row">'+btn('불러오기','sim-load',s.id)+btn('삭제','delete-item','simulations:'+s.id,'danger')+'</div></div>').join(''))):'');
}
function showSim() { const el=$('#sim-result');if(el)el.innerHTML=simResult(); }
function simSave(apply) {
  const f=$('[data-form=sim]'),d=simStart(),base=currentProfile();
  if(!validateInputs(f)||!validDiagnosis(f,d))return;
  const changed=copy(d);
  changed.todayDate=day();
  const [before,after]=simPlans(base,changed);
  if(apply){
    confirmAction('가상 조건을 실제 계획에 적용할까요?','오늘 남은 학습 블록 '+after.net+'분을 적용합니다. 완료한 과제와 실제 공부시간은 유지합니다.',()=>{
      temp.sim=null;
      usePlan(after,changed);
    });
  } else {
    const signature=JSON.stringify(changed);
    if(state.simulations.some(x=>JSON.stringify(x.conditions)===signature)){notice('이미 같은 가상 조건이 저장되어 있어요.');return;}
    state.simulations.unshift({id:id(),date:day(),conditions:changed,comparison:{before:{mode:before.mode,budget:before.budget,net:before.net,resource:before.resource},after:{mode:after.mode,budget:after.budget,net:after.net,resource:after.resource}}});
    persist();render();notice('가상 결과를 저장했어요.');
  }
}
const recoveryAdvice = {
  '시간 부족':'필수 과제 하나만 남기고 끝낼 시간을 먼저 정하세요.',
  '갑작스러운 일정':'다음 일정 전까지 끝낼 작은 과제만 배정하고 나머지는 미뤄요.',
  '과도한 학습량':'남은 범위를 필수·보완으로 나누고 심화 활동을 줄여요.',
  '높은 난이도':'대표 예제를 쉬운 단계로 나누고 첫 풀이부터 확인해요.',
  '개념 이해 부족':'막힌 개념 하나를 자기 말로 설명하고 교재와 대조하세요.',
  '공부법 부적합':'이해가 확인되는 작은 활동을 고르고 실험실에서 기존 방식과 비교하세요.',
  '집중 어려움':'짧은 블록으로 쪼개고 쉬는 시간을 넣어 보세요.',
  '자원 부족':'보유한 자료로 할 수 있는 오프라인 인출을 우선해요.',
  '환경 변화':'바뀐 환경에서 사용할 수 있는 자료를 골라 필수 과제를 조정해요.',
  '휴식 필요':'오늘은 쉬고 다음에 시작할 위치만 기억해도 충분해요.',
  '기타':'가장 급한 과제의 첫 단계를 작게 나눠 다시 시작해요.'
};
function recoverResult(d,x) {
  const old=activePlan(), context=copy(d);
  const first=ranked(context,old)[0].s;
  const available=num(x.minutes)??Math.max(0,minutesOn(d)-(old?.actual||0));
  const cause=x.cause;
  const mode=cause==='휴식 필요'||available<=10?'C':'B';
  if(cause==='집중 어려움')context.focus='5~15분';
  if(cause==='자원 부족'||cause==='환경 변화')context.internet='학습 중 인터넷 이용 어려움';
  if(cause==='개념 이해 부족'||cause==='높은 난이도'){
    context.weak=[...context.weak,'개념 이해 어려움'];
    first.must=nameOf(first)+(cause==='높은 난이도'?' 쉬운 예제의 첫 단계':' 막힌 개념 하나 자기 설명');
  }
  if(cause==='과도한 학습량')first.must=nameOf(first)+' 범위를 필수와 보완으로 나누고 필수 하나 시작';
  if(cause==='자원 부족')first.must=nameOf(first)+' 보유 자료 핵심 질문 인출';
  if(cause==='공부법 부적합')first.must=nameOf(first)+' 짧은 자가 테스트로 이전 공부법 점검';
  if(num(x.days,3650)!=null){first.dateMode='days';first.remainingDays=x.days;first.asOf=day();}
  if(x.remainingWork)first.work=x.remainingWork;
  return makePlan(context,mode,cause==='휴식 필요'?0:available,old,{remaining:available,reason:cause});
}
function recoverView() {
  const d=currentProfile();
  if(!d)return head('학습계획 복구','어려웠던 원인을 기준으로 다음에 할 일을 줄여요.')+needDiagnosis();
  const old=activePlan(), x=temp.recover||(temp.recover={cause:'',minutes:'',days:'',remainingWork:'',reason:''});
  const p=x.cause?recoverResult(d,x):null;
  return head('학습계획 복구',pronoun()+'일정이 달라질 수 있어요. 오늘 끝낼 수 있는 범위부터 다시 골라 봐요.')+
    card('<p><strong>이전 계획</strong> '+(old?'PLAN '+old.mode+' · 순수 '+min(old.net)+' · 실제 '+min(old.actual):'오늘 적용된 계획 없음')+'</p><p><strong>완료</strong> '+esc(old?.tasks.filter(t=>t.done).map(t=>t.title).join(' · ')||'완료한 과제 없음')+'</p><p><strong>미완료</strong> '+esc(old?.tasks.filter(t=>!t.done).map(t=>t.title).join(' · ')||'미완료 과제 없음')+'</p>')+
    section('복구 조건',card(form('recover',inputGrid(select('미완료 원인','cause',x.cause,opts.recovery,'원인 선택','required')+numeric('다음 공부 가능 시간 (분)','minutes',x.minutes)+numeric('가장 급한 시험까지 남은 일수','days',x.days,3650)+control('남은 학습량','remainingWork',x.remainingWork,'text',target(false))+control('상황 메모','reason',x.reason,'text',target(false))),'<div class="row">'+submit('복구 계획 미리보기')+'</div>')))+
    (p?section('복구 계획 미리보기',coachLine('지금 조건에서 다시 시작해요',explain({core:recoveryAdvice[x.cause],friendly:'이전 완료 기록은 그대로 이어갈 수 있어요.',detail:'다음 가능 시간과 시험 일정, 완료한 과제를 반영해 새 과제만 배정했습니다.'}))+card('<p>새 계획 · PLAN '+p.mode+' · '+min(p.net)+' 공부 · '+min(p.breaks)+' 휴식'+(x.remainingWork?' · 남은 분량 '+esc(x.remainingWork):'')+'</p>'+scheduleHTML(p)+'<p>미루기 · '+esc(p.deferred.join(' · ')||'없음')+'</p>'+btn('복구 계획 적용하기','recover-apply','','primary')+' '+go('공부법 실험실','lab'))):'');
}
function environmentPreview(d,e) {
  const next=copy(d);
  for(const key of ['budget','internet','space','noise','devices','resources','deviceLimit','spaceLimit','spaceChange','sharedDevice','sharedSpace'])next[key]=copy(e[key]);
  if(num(e.minutes)!=null){next.today=e.minutes;next.todayDate=day();if(e.duration==='long')next.minutes=e.minutes;}
  const active=activePlan(), available=Math.max(0,minutesOn(next)-(active?.actual||0));
  return [next,makePlan(next,active?.mode||'A',available,active,{...(active?.actual==null?{}:{remaining:available}),reason:'환경 변화'})];
}
function environmentView() {
  const d=currentProfile();
  if(!d)return head('학습환경 변화 대응','바뀐 기기와 인터넷, 자료에 맞춰 계획을 다시 세워요.')+needDiagnosis();
  const e=temp.environment||(temp.environment={...copy(d),minutes:'',duration:'today',reviewed:false});
  const [n,p]=environmentPreview(d,e);
  return head('학습환경 변화 대응','오늘의 일시적인 변경과 앞으로 지속할 조건을 선택하세요.')+card(form('environment',
    environmentFields(e)+inputGrid(numeric('새 공부 가능 시간 (분)','minutes',e.minutes)+select('변화 예상 기간','duration',e.duration,[['today','오늘만 · 현재 계획에 반영'],['long','장기 · 학습 프로필에도 반영']],null)),
    '<div class="row">'+submit('대체 계획 미리보기')+'</div>'))+
    (e.reviewed?section('환경 변경 비교',card(comparison(d,n,activePlan()||makePlan(d),p))+card(resourcesHTML(n)+scheduleHTML(p)+btn('환경 변경 적용하기','environment-apply','','primary'))):'');
}
function microData(d,x) {
  const m=num(x.minutes,600)??10,s=d?subjectList(d).find(s=>s.id===x.subjectId)||subjectList(d)[0]:null,n=s?nameOf(s):'선택 과목';
  if(isUnsafe(x.place)||m===0)return {time:0,title:'지금은 쉬어가기',reason:'안전에 집중하거나 시간을 확보한 뒤 시작하세요.',steps:['다음에 볼 자료를 안전한 곳에서 준비하기'],done:'학습은 가능할 때 재개'};
  const quiet=/조용|도서관/.test(x.place);
  const title=m<=5?'키워드 하나 인출':m<=10?'질문 세 개 자가 점검':m<=15?'개념 하나 자기 설명':m<=20?'대표 문제의 첫 오류 확인':'대표 예제 또는 단계별 실습';
  return {time:m,title:n+' · '+title,reason:(quiet?'소리 없이 기록할 수 있어요.':'짧은 활동 단위로 멈추거나 다시 시작하기 쉬워요.')+(x.goal?' 목표 · '+x.goal:''),steps:m<=10?['자료를 덮고 아는 내용부터 떠올리기','모르는 한 가지를 표시하고 다시 확인하기']:['목표 하나를 선택하기','시간 안에서 '+title+' 진행하기','막힌 부분과 다음에 할 일 한 줄 적기'],done:m<=10?'질문 또는 답 하나 기록':'다음에 다시 할 점 하나 기록'};
}
function microView() {
  const d=currentProfile(), x=temp.micro||(temp.micro={minutes:'10',place:d?.space||'',material:d?resource(d):'',subjectId:d?.subjects[0].id||'',goal:d?.subjects[0].goal||''});
  return head('자투리 시간 학습','지금 있는 시간과 준비물로 할 수 있는 활동을 찾아요.')+card(form('micro',
    '<div class="row">'+[5,10,15,20,30].map(n=>btn(n+'분','quick-time',n,'','data-field="minutes"')).join('')+'</div>'+inputGrid(numeric('지금 확보한 시간 (분)','minutes',x.minutes)+select('현재 상황','place',x.place,['운전 또는 보행',...opts.spaces],'선택하지 않음')+(d?select('과목','subjectId',x.subjectId,subjectList(d).map(s=>[s.id,nameOf(s)]),null):'')+control('이용 가능한 기기나 자료','material',x.material,'text',target(false))+control('학습 목적','goal',x.goal,'text',target(false))),
    '<div class="row">'+submit('활동 찾기')+'</div>'))+section('추천하는 활동','<div id="micro-result">'+microResult(d,x)+'</div>');
}
function microResult(d,x) {
  const a=microData(d,x);
  return card('<h3>'+esc(a.title)+' · '+min(a.time)+'</h3><p>'+esc(a.reason)+'</p>'+(a.time?'<p>준비물 · '+esc(x.material||'별도 준비물 없음')+'</p>':'')+'<ol>'+a.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p><strong>완료 기준</strong> '+esc(a.done)+'</p>');
}


const labSteps=list('공부법 선택|실험 조건|실행 안내|결과 기록|복습 테스트|비교 및 피드백');
function saveLabDraft(stage = Number(route.t)||0) {
  if(!route.k.startsWith('edit:') && temp.exp && !temp.exp.saved){
    state.experimentDraft={stage:Math.min(4,stage),data:copy(temp.exp)};
    persist();
  }
}
const labResult = key => ({method:key,actual:'',understanding:'',satisfaction:'',focus:'',postTotal:'',postRight:'',postScore:'',lateTotal:'',lateRight:'',lateScore:'',delay:'',difficultyNote:'',reuse:''});
function labStart() {
  if(route.k.startsWith('edit:')){
    const item=route.k.slice(5);
    const e=state.experiments.find(x=>x.id===item);
    if(e)return temp.labEdits[item]||(temp.labEdits[item]={...copy(e),a:e.method,b:'',c:'',editId:e.id,saved:false,results:{[e.method]:copy(e)}});
  }
  if(!temp.exp&&state.experimentDraft?.data)temp.exp=copy(state.experimentDraft.data);
  if(!temp.exp){
    const d=currentProfile(),s=d?ranked(d)[0].s:null;
    temp.exp={subjectId:s?.id||'',subject:s?nameOf(s):'',unit:'',difficulty:'보통',expected:'',material:d?resource(d):'',date:day(),a:'',b:'',c:'',results:{},saved:false,editId:''};
  }
  return temp.exp;
}
function labKeys(x) {return [...new Set([x.a,x.b,x.c].filter(Boolean))];}
const rating = (label,name,value) => select(label,name,value,[[1,'1 · 낮음'],[2,'2'],[3,'3 · 보통'],[4,'4'],[5,'5 · 높음']],'미기록');
function testFields(prefix,key,label,e) {
  return '<fieldset class="full"><legend>'+label+'</legend>'+inputGrid(numeric('전체 문제 수',prefix+key+'Total',e[key+'Total'],1000)+numeric('정답 수',prefix+key+'Right',e[key+'Right'],1000)+numeric('직접 측정 점수 (0~100)',prefix+key+'Score',e[key+'Score'],100))+'</fieldset>';
}
function resultFields(e,i,delayed) {
  const p='result.'+i+'.';
  return card('<h3>'+esc(methodName(e.method))+'</h3>'+inputGrid(delayed?testFields(p,'late','복습 후 테스트',e)+numeric('복습까지 경과한 시간 (시간)',p+'delay',e.delay,8760):numeric('실제 공부한 시간 (분)',p+'actual',e.actual,600,'required')+rating('이해도',p+'understanding',e.understanding)+rating('만족도',p+'satisfaction',e.satisfaction)+rating('집중도',p+'focus',e.focus)+testFields(p,'post','학습 직후 자가 테스트',e)+control('어려웠던 점과 장점',p+'difficultyNote',e.difficultyNote,'text',target(false))+select('다시 사용하고 싶나요?',p+'reuse',e.reuse,['예','상황에 따라','아니요'])));
}
function experimentGroups() {
  return [...new Set(state.experiments.map(e=>e.method))].map(key=>{
    const entries=state.experiments.filter(e=>e.method===key);
    return {key,n:entries.length,actual:sum(entries.map(e=>e.actual)),understanding:avg(entries.map(e=>num(e.understanding,5))),satisfaction:avg(entries.map(e=>num(e.satisfaction,5))),focus:avg(entries.map(e=>num(e.focus,5))),post:avg(entries.map(e=>testRate(e,'post'))),late:avg(entries.map(e=>testRate(e,'late')))};
  });
}
const decimal = (n,suffix='') => n==null?'미기록':Number(n.toFixed(1))+suffix;
function labCompare() {
  const groups=experimentGroups();
  if(!groups.length)return empty('아직 실험 기록이 없어요','두 가지 방법으로 공부한 결과를 기록하면 비교할 수 있어요.');
  const metrics=[['이해도','understanding','/5'],['만족도','satisfaction','/5'],['집중도','focus','/5'],['직후 테스트','post','%'],['복습 후 테스트','late','%']];
  return '<div class="grid">'+groups.map(g=>card('<h3>'+esc(methodName(g.key))+'</h3><p>'+g.n+'회 · 총 '+min(g.actual)+'</p>'+metrics.map(([label,key,suffix])=>meter(label,g[key],suffix==='/5'?5:100,decimal(g[key],suffix))).join(''))).join('')+'</div>'+
    card('<div class="table-scroll"><table class="table"><thead><tr><th scope="col">공부법</th><th scope="col">횟수</th><th scope="col">실제 시간</th>'+metrics.map(([l])=>'<th scope="col">'+l+'</th>').join('')+'</tr></thead><tbody>'+groups.map(g=>'<tr><th scope="row">'+esc(methodName(g.key))+'</th><td>'+g.n+'</td><td>'+min(g.actual)+'</td>'+metrics.map(([,k,s])=>'<td>'+decimal(g[k],s)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="notice">이해도·만족도·집중도는 직접 평가한 값입니다. 테스트는 기록이 있는 항목의 평균입니다. 같은 과목에서 단원, 자료, 난이도와 시간대가 비슷한 기록이 여러 번 쌓이면 다음 추천에 더 반영돼요.</p>');
}
function labHistory() {
  return state.experiments.length?'<div class="stack">'+state.experiments.map(e=>card('<div class="row spread"><h3>'+esc(methodName(e.method))+' · '+esc(e.subject)+'</h3>'+tag(e.date)+'</div><p>'+esc(e.unit)+' · '+esc(e.difficulty)+' · '+esc(e.material||'자료 미기록')+' · 예상 '+(e.expected===''?'미기록':min(e.expected))+' · 실제 '+min(e.actual)+'</p><p class="small">직후 '+decimal(testRate(e,'post'),'%')+' · 복습 '+decimal(testRate(e,'late'),'%')+' · 경과 '+(e.delay===''?'미기록':esc(e.delay)+'시간')+' · 재사용 '+esc(e.reuse||'미기록')+'</p>'+textLine('실험 메모',e.difficultyNote)+'<div class="row">'+btn('기록 수정','lab-edit',e.id)+btn('기록 삭제','delete-item','experiments:'+e.id,'danger')+'</div>')).join('')+'</div>':'';
}
function labView() {
  const x=labStart(), step=Number(route.t)||0, d=currentProfile();
  const choices=methodOptions();
  const keys=labKeys(x);
  let html='';
  if(step===0) html=card('<p>비슷한 난이도와 시간으로 두 가지 방법을 비교해 보세요. 분석 결과에서 고른 공부법도 가져올 수 있어요.</p>'+inputGrid(select('공부법 A','a',x.a,choices,'첫 번째 방법','required')+select('공부법 B','b',x.b,choices,'두 번째 방법','required')+select('추가 공부법 C','c',x.c,choices)));
  if(step===1) html=card(inputGrid((d?select('실험 과목 불러오기','subjectId',x.subjectId,subjectList(d).map(s=>[s.id,nameOf(s)]),'직접 입력','data-refresh'):'')+control('실험 과목명','subject',x.subject,'text',target(true))+control('실험 단원','unit',x.unit,'text',target(true))+control('학습 자료','material',x.material,'text',target(false))+select('난이도','difficulty',x.difficulty,['쉬움','보통','어려움'],null)+numeric('예상 시간 (방법별, 분)','expected',x.expected)+control('학습일','date',x.date,'date','required max="'+day()+'"')));
  if(step===2) html='<div class="grid three">'+keys.map(key=>{
    const m=methods[key];
    return card('<h3>'+esc(methodName(key))+'</h3><p>'+explain({core:x.subject+'의 '+x.unit+'에서 작은 범위를 골라 시작하세요.',friendly:'조건을 비슷하게 유지하면 비교가 쉬워요.',detail:'예상 시간과 실제 시간을 따로 기록하고, 동일한 문항을 반복할 때 생기는 익숙함을 고려하세요.'})+'</p><ol>'+(m?stepsFor(m):['비교할 범위를 정하세요','평소 방법으로 학습하세요','동일한 기준으로 이해와 기억을 확인하세요']).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>');
  }).join('')+'</div>';
  if(step===3||step===4) html=keys.map((key,i)=>resultFields(x.results[key]||(x.results[key]=labResult(key)),i,step===4)).join('');
  if(step===5)return head('나에게 맞는 공부법 실험실',pronoun()+'실제 기록에서 이해와 기억의 차이를 확인해 보세요.','결과 비교')+labCompare()+section('다음 실험','<div class="row">'+btn('새로운 실험 시작','lab-new','','primary')+go('다음 공부법 다시 보기','report')+go('나의 성장 보기','growth')+'</div>')+(state.experiments.length?section('이전 실험 기록',labHistory()):'');
  return head('나에게 맞는 공부법 실험실',pronoun()+'추천 방법과 평소 방법을 비슷한 조건에서 실천하고 비교해요.',x.editId?'실험 기록 수정':'공부법 비교')+
    '<ol class="steps">'+labSteps.map((name,i)=>'<li '+(step===i?'aria-current="step"':'')+'>'+(i+1)+'. '+name+'</li>').join('')+'</ol>'+
    form('lab',html,'<div class="row">'+(step>0&&!x.editId?btn('← 이전 단계','lab-step',step-1):'')+(x.editId||step===4?submit('실험 기록 저장하기'):submit('다음 단계 '+ico('arrow')))+(x.editId?btn(step===3?'복습 테스트 수정':'학습 직후 기록 수정','lab-edit-step',step===3?4:3):btn('나중에 이어하기','lab-hold'))+go('저장한 실험 비교','lab','','results')+'</div>')+
    (step===0&&state.experiments.length?section('이전 실험 기록',labHistory()):'');
}
function validTests(f,x,kind) {
  for(const [i,key] of labKeys(x).entries()){
    const e=x.results[key], n=num(e?.[kind+'Total'],1000),r=num(e?.[kind+'Right'],1000),score=num(e?.[kind+'Score'],100);
    if(n==null&&r==null)continue;
    if(!n||r==null||r>n||score!=null)return invalid(f,$('[name="result.'+i+'.'+kind+'Right"]',f),'전체 문제 수는 1개 이상이고 정답 수보다 작을 수 없어요. 직접 점수나 문항 수 중 한 가지로 기록해 주세요.');
  }
  return true;
}
function saveExperiment(f) {
  const x=labStart(), step=Number(route.t)||0;
  if(!validateInputs(f))return false;
  if(step===0 && (!x.a||!x.b||labKeys(x).length<(x.c?3:2)))return invalid(f,$('[name=b]',f),'서로 다른 공부법을 두 가지 이상 선택해 주세요.');
  if(step===1&&(!x.subject.trim()||!x.unit.trim()))return invalid(f,$('[name=unit]',f),'실험 과목과 단원을 입력해 주세요.');
  if(step===3&&!validTests(f,x,'post'))return false;
  if(step===4&&!validTests(f,x,'late'))return false;
  if(step<4 && !x.editId){saveLabDraft(step+1);navigate('lab',{t:step+1});return true;}
  if(x.saved&&!x.editId){navigate('lab',{t:5});return true;}
  const keys=x.editId?[x.a]:labKeys(x);
  if(keys.some(k=>num(x.results[k]?.actual)==null))return invalid(f,null,'실제 공부 시간을 입력해 주세요.');
  const meta={subjectId:x.subjectId,subject:x.subject.trim(),unit:x.unit.trim(),difficulty:x.difficulty,expected:x.expected,material:x.material,date:x.date};
  const records=keys.map(k=>({...copy(x.results[k]),...meta,id:x.editId||id(),actual:Number(x.results[k].actual)}));
  state.experiments=[...records,...state.experiments.filter(e=>!records.some(r=>r.id===e.id))];
  if(x.editId)delete temp.labEdits[x.editId];
  else {x.saved=true;state.experimentDraft=null;}
  persist();navigate('lab',{k:'results',t:5},true,true);notice('실험 기록을 저장했어요.');return true;
}
const subjectChoices = () => currentProfile()?subjectList(currentProfile()).map(s=>[s.id,nameOf(s)]):[];
function taskDraft() {
  const key='task:'+route.k;
  if(!temp.forms[key]){
    const existing=activePlan()?.tasks.find(t=>t.id===route.k);
    temp.forms[key]=existing?copy(existing):{title:'',minutes:'',subjectId:'',subject:'',priority:'보통',method:'',done:false,progress:'대기'};
  }
  return temp.forms[key];
}
function taskView() {
  const t=taskDraft();
  return head(route.k?'학습 과제 수정':'학습 과제 추가','오늘의 체크리스트에 실천할 과제를 정리해요.')+card(form('task',inputGrid(control('과제 이름','title',t.title,'text',target(true))+numeric('예상 소요 시간 (분)','minutes',t.minutes,600,'required')+
    select('연결 과목','subjectId',t.subjectId,subjectChoices(),'직접 입력 또는 공통')+control('과목 직접 입력','subject',t.subject,'text',target(false))+select('우선순위','priority',t.priority,['최우선','중요','보통','복습'],null)+select('상태','progress',t.done?'완료':t.progress||'대기',['대기','진행 중','완료'],null)+select('공부법','method',t.method,methodOptions())), '<div class="row">'+submit('과제 저장')+btn('취소','back')+'</div>'));
}
function taskItems(plan) {
  const ranks=['최우선','중요','보통','복습'];
  if(!plan?.tasks.length)return '<p class="notice">체크할 과제가 없어요. 계획을 적용하거나 과제를 직접 추가해 보세요.</p>';
  return [...plan.tasks].sort((a,b)=>ranks.indexOf(a.priority)-ranks.indexOf(b.priority)).map(t=>'<div class="task" data-done="'+t.done+'"><label><input type="checkbox" data-task-id="'+esc(t.id)+'" '+(t.done?'checked':'')+'><span><strong class="task-title">'+esc(t.title)+'</strong><br><small class="muted">'+esc(t.subject)+' · '+min(t.minutes)+' · '+esc(t.priority)+(t.progress==='진행 중'?' · 진행 중':'')+'</small></span></label><div class="row">'+go('수정','task','',t.id)+btn('삭제','task-delete',t.id,'danger')+'</div></div>').join('');
}
function studyView() {
  const d=currentProfile(),p=activePlan(), bar=progress(p?.tasks||[]);
  return head('나의 학습 공간',pronoun()+explain({core:'오늘 한 공부와 다음에 할 공부를 한곳에서 확인해요.',friendly:'완료한 일에 표시하고 멈춘 지점을 남겨 보세요.',detail:'체크리스트, 실제 시간, 회고와 실험 결과를 이용해 다음 추천을 조정합니다.'}),'나의 학습 기록')+
    (d?card('<h2>나의 학습 프로필</h2>'+diagnosisSummary(d)+'<div class="row">'+go('프로필 · '+styleNames[state.settings.style],'settings')+go('최근 분석 결과','report')+'</div>','soft'):'')+
    section('오늘의 대시보드','<div class="grid four">'+stat('현재 계획',p?'PLAN '+p.mode:'미적용')+stat('순수 계획 시간',p?min(p.net):'미기록')+stat('실제 공부시간',min(p?.actual))+stat('완료 과제',bar.done+' / '+bar.total)+'</div>'+
      card('<div class="row"><div class="progress-ring" style="--progress:'+(pct(bar.done,bar.total)||0)+'%" aria-hidden="true"><strong>'+percent(bar.done,bar.total)+'</strong></div><p><strong>과제 완료율 '+percent(bar.done,bar.total)+'</strong><br><small>'+bar.done+'개 완료 · '+(bar.total-bar.done)+'개 남음</small></p></div>'+form('actual',inputGrid(numeric('오늘 실제 공부한 전체 시간 (분)','actual',p?.actual??'',1440,'required')),'<div>'+submit('실제 시간 저장')+'</div>')))+
    section('오늘의 체크리스트',card(taskItems(p)+'<div class="row section">'+go('＋ 과제 추가','task','primary')+go('시간표 보기','plan')+go('계획 복구','recover')+'</div>'))+
    (p?.schedule.length?section('현재 적용된 시간표',card(scheduleHTML(p))):'')+
    section('학습 기록과 회고','<div class="row">'+go('오늘 회고 기록하기','record','primary')+go('이전 기록과 성장 보기','growth')+go('다음 학습 재추천','report')+'</div>');
}
function ensurePlan() {
  archivePlan();
  if(!activePlan())state.plan={id:id(),date:day(),mode:'A',net:0,breaks:0,budget:0,buffer:0,cap:0,actual:null,schedule:[],tasks:[],allocation:[],deferred:[],resource:'',start:''};
  return state.plan;
}
function recordDraft() {
  const key='record:'+route.k;
  if(!temp.forms[key]){
    const existing=state.records.find(r=>r.id===route.k),p=activePlan(), counts=progress(p?.tasks||[]);
    temp.forms[key]=existing?copy(existing):{date:day(),subjectId:'',subject:'',planned:p?.net??'',actual:p?.actual??'',done:counts.total?counts.done:'',total:counts.total||'',method:'',understanding:'',review:false,cause:'',hard:'',improve:'',memo:''};
  }
  return temp.forms[key];
}
function recordView() {
  const r=recordDraft();
  return head('학습 기록 및 회고','날짜와 과목이 같은 기록을 저장하면 기존 기록을 수정해요. 하루 전체 기록이 있으면 성장 그래프의 하루 합계에 우선 사용해요.')+
    card(form('record',inputGrid(control('날짜','date',r.date,'date','max="'+day()+'" required')+select('과목','subjectId',r.subjectId,subjectChoices(),'하루 전체 또는 직접 입력','data-refresh')+
    control('과목 직접 입력','subject',r.subject,'text',target(false))+numeric('계획한 순수 공부시간 (분)','planned',r.planned,1440)+numeric('실제 공부한 시간 (분)','actual',r.actual,1440)+
    numeric('전체 과제 수','total',r.total,1000)+numeric('완료 과제 수','done',r.done,1000)+select('공부법','method',r.method,methodOptions())+rating('이해도','understanding',r.understanding)+
    select('계획 미완료 원인','cause',r.cause,opts.recovery)+check('복습이 필요해요','review',r.review)+area('어려웠던 점','hard',r.hard)+area('다음에 바꿀 점','improve',r.improve)+area('자유 회고','memo',r.memo)), '<div class="row">'+submit('학습 기록 저장')+btn('취소','back')+'</div>'));
}
function saveRecord(f,done=()=>finishRoute('growth')) {
  const r=recordDraft();
  if(!validateInputs(f))return false;
  if(num(r.done,1000)!=null&&(num(r.total,1000)==null||Number(r.done)>Number(r.total)))return invalid(f,$('[name=done]',f),'완료한 과제 수는 전체 과제 수 이하여야 해요.');
  const normalized={...copy(r),subject:r.subject.trim(),actual:num(r.actual,1440),planned:num(r.planned,1440),done:num(r.done,1000),total:num(r.total,1000),understanding:num(r.understanding,5)};
  normalized.subjectId=normalized.subjectId&&!normalized.subjectId.startsWith('custom:')?normalized.subjectId:normalized.subject?'custom:'+normalized.subject.toLocaleLowerCase('ko-KR'):'';
  const previous=recordFor(r.date,normalized.subjectId);
  normalized.id=r.id||previous?.id||id();
  const commit=()=>{
    state.records=[normalized,...state.records.filter(x=>x.id!==normalized.id&&x.id!==previous?.id)];
    if(r.date===day()&&!normalized.subjectId&&activePlan()&&normalized.actual!=null)state.plan.actual=normalized.actual;
    persist();delete temp.forms['record:'+route.k];f.dataset.dirty='false';done();notice('학습 기록을 저장했어요.');
  };
  if(previous&&previous.id!==r.id){
    confirmAction('이 날짜의 기록을 수정할까요?','같은 날짜와 과목으로 저장된 기록을 갱신해요.',commit,'기록 수정');
    return false;
  }
  commit();return true;
}
const growthFilter = {span:'7',from:'',to:'',query:'',subjectId:''};
function growthRows() {
  const f=growthFilter, start=f.span==='today'?day():f.span==='7'?offset(-6):f.span==='30'?offset(-29):f.span==='custom'?f.from:'';
  const end=f.span==='custom'?f.to:day();
  const q=f.query.trim().toLocaleLowerCase('ko-KR');
  return state.records.filter(r=>(!start||r.date>=start)&&(!end||r.date<=end)&&(!f.subjectId||r.subjectId===f.subjectId)&&(!q||[r.subject,r.memo,r.improve,r.hard,methodName(r.method)].filter(Boolean).join(' ').toLocaleLowerCase('ko-KR').includes(q))).sort((a,b)=>b.date.localeCompare(a.date));
}
function chartLine(values) {
  const first=days(values[0]?.date), last=days(values.at(-1)?.date);
  const points=values.map((g,i)=>g.understanding==null?null:{
    xy:[18+(days(g.date)-first)*564/Math.max(1,last-first),123-g.understanding*21],
    join:i>0&&offset(1,values[i-1].date)===g.date
  });
  return '<svg class="line-chart" viewBox="0 0 600 138" role="img" aria-label="날짜별 이해도 추이. 각 수치는 일별 활동에서 확인할 수 있습니다."><path d="M18 18H582M18 39H582M18 60H582M18 81H582M18 102H582" stroke="var(--border)" fill="none"/>'+points.map((p,i)=>p?(p.join&&points[i-1]?'<path d="M'+points[i-1].xy.join(' ')+'L'+p.xy.join(' ')+'" stroke="currentColor" stroke-width="3"/>':'')+'<circle cx="'+p.xy[0]+'" cy="'+p.xy[1]+'" r="4" fill="currentColor"/>':'').join('')+'</svg>';
}
function growthView() {
  const f=growthFilter, rows=growthRows(), dates=[...new Set(rows.map(x=>x.date))].sort();
  const groups=dates.map(date=>{
    const records=rows.filter(r=>r.date===date), aggregate=records.find(r=>!r.subjectId);
    const bySubject=records.filter(r=>r.subjectId);
    const totalOf=key=>aggregate?.[key]??(bySubject.some(r=>r[key]!=null)?sum(bySubject.map(r=>r[key]??0)):null);
    const count=aggregate?.total!=null&&aggregate.done!=null?[aggregate]:bySubject.filter(r=>r.total>0&&r.done!=null);
    return {date,actual:totalOf('actual'),planned:totalOf('planned'),understanding:aggregate?.understanding??avg(bySubject.map(r=>r.understanding)),done:sum(count.map(r=>r.done)),total:sum(count.map(r=>r.total))};
  });
  const weeks=new Map();
  groups.forEach(g=>{const index=new Date(g.date+'T12:00:00').getDay();const key=offset(-((index+6)%7),g.date);if(g.actual!=null)weeks.set(key,(weeks.get(key)||0)+g.actual);});
  const actual=groups.some(x=>x.actual!=null)?sum(groups.map(x=>x.actual||0)):null;
  const plan=groups.some(x=>x.planned!=null)?sum(groups.map(x=>x.planned||0)):null;
  const last=groups.at(-1), previous=groups.at(-2);
  const scale=Math.max(1,...groups.flatMap(g=>[g.actual||0,g.planned||0]));
  const filters=card(form('growth',inputGrid(select('조회 기간','span',f.span,[['today','오늘'],['7','최근 7일'],['30','최근 30일'],['all','전체'],['custom','직접 설정']],null)+select('과목 필터','subjectId',f.subjectId,[...new Map(state.records.filter(r=>r.subjectId).map(r=>[r.subjectId,r.subject])).entries()],'모든 과목')+(f.span==='custom'?control('시작일','from',f.from,'date')+control('종료일','to',f.to,'date'):'')+control('기록 검색','query',f.query,'search','placeholder="과목, 회고, 공부법"')), '<div class="row">'+submit('기록 조회')+go('회고 추가','record')+'</div>'));
  if(!rows.length)return head('나의 학습 성장','기록한 공부시간, 완료율과 이해도를 살펴봐요.')+filters+section('학습 기록',empty('선택한 조건의 학습 기록이 없어요','과목과 기간을 바꾸거나 새 회고를 남겨 보세요.',go('회고 남기기','record','primary')))+section('공부법 실험',labCompare());
  const subjectTotals=[...new Set(rows.map(r=>r.subjectId).filter(Boolean))].map(k=>{
    const rr=rows.filter(r=>r.subjectId===k&&r.actual!=null);
    return rr.length?[rr[0].subject,sum(rr.map(r=>r.actual))]:null;
  }).filter(Boolean);
  return head('나의 학습 성장',pronoun()+explain({core:'이전의 나와 지금의 학습을 나란히 볼 수 있어요.',friendly:'잘 이어온 것과 다음에 바꿀 일을 하나씩 골라 봐요.',detail:'하루 합계는 하루 전체 회고를 우선하고, 실험 시간은 학습시간과 별도로 비교합니다.'}))+filters+
    section('성장 요약','<div class="grid four">'+stat('실제 학습시간',min(actual))+stat('계획 학습시간',min(plan))+stat('완료율',percent(sum(groups.map(g=>g.done)),sum(groups.map(g=>g.total))))+stat('평균 이해도',decimal(avg(groups.map(g=>g.understanding)),'/5'))+'</div>')+
    section('일별 시간과 이해도',card(chartLine(groups)+groups.slice().reverse().map(g=>'<div class="notice"><strong>'+esc(g.date)+'</strong> · 이해도 '+decimal(g.understanding,'/5')+' · 완료율 '+percent(g.done,g.total)+meter('실제',g.actual,scale,min(g.actual))+meter('계획',g.planned,scale,min(g.planned))+'</div>').join('')))+
    section('주별 · 과목별 실제 학습시간','<div class="grid">'+card('<h3>주별 · 주 시작일</h3>'+([...weeks].map(([date,n])=>meter(esc(date),n,Math.max(1,...weeks.values()),min(n))).join('')||'<p>시간 미기록</p>'))+card('<h3>과목별</h3>'+(subjectTotals.map(([s,n])=>meter(esc(s),n,Math.max(1,...subjectTotals.map(x=>x[1])),min(n))).join('')||'<p>과목별 시간 미기록</p>'))+'</div>')+
    section('이전 학습 기록','<div class="row" style="margin-bottom:.6rem">'+btn('조회한 기록 복사','copy-records')+btn('조회한 기록 저장','export-records')+'</div><div class="stack">'+rows.map(r=>card('<div class="row spread"><h3>'+esc(r.subject||'하루 전체')+'</h3>'+tag(r.date)+'</div><p>계획 '+min(r.planned)+' · 실제 '+min(r.actual)+' · 이해도 '+decimal(r.understanding,'/5')+' · '+esc(methodName(r.method))+(r.review?' · 복습 필요':'')+'</p>'+[r.hard,r.cause,r.improve,r.memo].filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')+'<div class="row">'+go('회고 수정','record','',r.id)+btn('기록 삭제','delete-item','records:'+r.id,'danger')+'</div>')).join('')+'</div>')+
    section('다음 학습 방향',coachLine('기록에서 다음 과제를 골라요',previous&&last.actual!=null&&previous.actual!=null?'최근 기록 '+min(last.actual)+' · 직전 기록 '+min(previous.actual)+'. '+(last.actual>=previous.actual?'현재 계획에서 재현할 수 있는 활동을 골라요.':'다음 계획에서 필수 과제부터 재배분해요.'):'회고의 개선점과 복습 표시를 바탕으로 다음 계획을 정해요.')+card('<p>복습할 영역 · '+esc([...new Set(rows.filter(r=>r.review).map(r=>r.subject||'하루 학습'))].join(' · ')||'표시한 영역 없음')+'</p><div class="row">'+go('다음 공부법 보기','report','primary')+go('다음 계획 세우기','plan')+go('계획 회복하기','recover')+'</div>'))+
    section('공부법 실험 결과',labCompare());
}


const styleNames={friendly:'친근한 설명',concise:'간결한 설명',detailed:'상세한 설명'};
const styleAbout={friendly:'일상적인 표현과 함께 한 단계씩 안내해요.',concise:'시간, 행동과 완료 기준을 바로 확인해요.',detailed:'추천 근거와 실행 순서, 대체 방법까지 살펴봐요.'};
function settingsView() {
  const p=temp.settings||(temp.settings=copy(state.settings));
  return head('사용자 환경 설정','선택한 설정을 미리 보고 저장할 수 있어요.')+form('settings',
    card('<h2>나의 프로필</h2>'+control('닉네임','nickname',p.nickname,'text','maxlength="80" autocomplete="off"','20자 이내. 실명, 전화번호 또는 학번 대신 닉네임을 사용해 주세요.')+'<div class="row section">'+btn('닉네임 지우기','clear-nickname')+btn('지금은 건너뛰기','settings-skip')+'</div>')+
    card('<h2>설명 스타일과 코치</h2>'+inputGrid(select('설명 스타일','style',p.style,Object.entries(styleNames),null)+select('코치 응답 말투','tone',p.tone,[['auto','설명 스타일에 맞춤'],['warm','따뜻하고 친근하게'],['balanced','자연스럽고 균형 있게'],['professional','깔끔하고 전문적으로']],null))+
      '<div class="notice" id="style-preview">'+explain({core:'개념 하나를 20분 동안 확인하고, 설명하고, 예제에 적용하세요.',friendly:'처음부터 모두 알 필요는 없어요. 막힌 곳을 표시해 봐요.',detail:'개념 확인, 자기 설명, 부족한 부분 복습, 대표 예제 적용에 각각 5분을 배정합니다.'},p.style)+'</div>'+go('세 가지 설명 스타일 비교하기','styles','','example'))+
    card('<h2>화면 설정과 접근성</h2>'+inputGrid(select('화면 테마','theme',p.theme,[['auto','기기 설정에 따름'],['light','라이트 모드'],['dark','다크 모드']],null)+select('글자 크기','size',p.size,[['normal','보통'],['large','크게'],['xl','아주 크게']],null)+select('이모티콘','emoji',p.emoji,[['normal','기본 표시'],['more','적극적으로 표시'],['min','최소한으로 표시']],null)+select('애니메이션','motion',p.motion,[['on','기본 애니메이션'],['off','애니메이션 최소화']],null)+select('가독성','read',p.read,[['normal','기본 가독성'],['contrast','높은 명도 대비'],['space','읽기 편한 줄 간격']],null)+check('개인 맞춤형 환영 메시지 표시','welcome',p.welcome))+
    '<div id="display-preview" class="notice">미리보기 · 나의 속도에 맞게 배워요.</div>')+
    card('<h2>학습 데이터 관리</h2><p>저장한 학습 정보와 기록을 조회하거나 내보낼 수 있어요.</p>'+go('나의 학습 데이터 관리','data')),
    '<div class="row">'+submit('설정 저장')+btn('변경 취소','settings-cancel')+'</div>');
}
function styleView() {
  const d=currentProfile(), sample={...diagnoseDefault(),minutes:'20',today:'',devices:['종이 교재 및 노트']};
  const sampleSubject={...subjects(),category:'수학',title:'예시 학습',goal:'핵심 개념 설명하고 대표 문제에 적용'};
  sample.subjects=[sampleSubject];
  const actual=d&&temp.compareSource==='actual';
  const s=actual?ranked(d)[0].s:sampleSubject;
  const chosen=actual?recommendation(d,s)[0]:{key:'explain',m:methods.explain,time:20,reasons:['설명 과정에서 이해가 부족한 부분을 확인할 수 있어요'],example:'핵심 개념에 맞는 대표 예제 한 개를 선택하세요.'};
  const selected=temp.compareStyle||temp.settings?.style||state.settings.style;
  return head('세 가지 설명 스타일','추천 내용은 같고 글의 길이와 표현이 달라요.')+
    '<div class="row" style="margin-bottom:1rem">'+btn('공통 예시','style-source','demo','',actual?'aria-pressed="false"':'aria-pressed="true"')+(d?btn('나의 실제 추천','style-source','actual','',actual?'aria-pressed="true"':'aria-pressed="false"'):'')+'</div>'+
    (chosen?'<div class="grid three">'+Object.entries(styleNames).map(([k,name])=>card('<h2>'+name+'</h2><p class="muted small">'+styleAbout[k]+'</p>'+methodText(chosen,actual?d:sample,s,k)+btn(selected===k?'선택됨':'이 스타일 선택','style-select',k,'','aria-pressed="'+(selected===k)+'"'))).join('')+'</div>':card('<p>오늘 계획은 휴식이에요. 공통 예시에서 세 가지 표현을 비교할 수 있어요.</p>'))+
    '<div class="row section">'+btn('선택한 스타일 적용하기','style-apply',selected,'primary')+btn('변경하지 않고 돌아가기','back')+'</div>';
}
const dataLabels = {analyses:'진단 및 분석 이력',planHistory:'이전 학습계획',records:'학습 기록과 회고',experiments:'공부법 실험 기록',simulations:'가상 시뮬레이션 기록',chat:'상담 기록'};
function dataView() {
  return head('나의 학습 데이터 관리','학습 정보와 기록은 이 브라우저에 저장돼요.')+
    card('<h2>학습 진단과 계획</h2><div class="row">'+go('진단 정보 편집','diagnose')+go('현재 계획 보기','plan')+btn('진단 정보 삭제','delete-category','diagnosis','danger')+btn('계획 및 체크리스트 삭제','delete-category','plan','danger')+'</div>')+
    section('기록 선택 관리','<div class="stack">'+Object.entries(dataLabels).map(([key,label])=>folder(label+' · '+state[key].length+'건',state[key].map(r=>'<div class="row spread"><span>'+esc(r.date||'')+' · '+esc(key==='analyses'?r.diagnosis.subjects.map(nameOf).join(' · '):key==='simulations'?r.conditions.subjects.map(nameOf).join(' · '):key==='chat'?r.question:key==='planHistory'?'PLAN '+r.mode+' · '+r.tasks.filter(t=>t.done).length+'/'+r.tasks.length+' 완료':r.subject||'하루 전체')+'</span><div class="row">'+(key==='analyses'?go('분석 열기','report','',r.id):'')+btn('삭제','delete-item',key+':'+r.id,'danger')+'</div></div>').join('')+(state[key].length?btn(label+' 모두 삭제','delete-category',key,'danger'):'<p>아직 저장한 기록이 없어요.</p>'))).join('')+'</div>')+
    section('설정과 내보내기',card('<div class="row">'+btn('기록 전체 내보내기','export-all')+btn('환경 설정 초기화','reset-settings')+'</div>'))+
    section('전체 서비스 초기화',card('<p>진단, 계획, 과제, 기록, 실험, 상담, 방문 이력, 닉네임과 사용자 설정을 삭제해요.</p>'+btn('처음부터 다시 시작하기 — 전체 초기화','reset-all','','danger')));
}
const topics = [
  ['start','공부 시작의 어려움',/시작|미루|습관/,'가장 익숙한 자료를 펴고 첫 질문 하나에 표시하세요.','자료가 없으면 기억나는 제목만 메모하세요.','micro',5],
  ['explain','개념 이해',/개념|이해|원리/,'개념의 정의를 읽고 덮은 뒤 자신의 말로 설명해 보세요.','도표에 관계를 그려 설명할 수 있어요.','report',15],
  ['recall','암기 및 복습',/암기|기억|복습|외우/,'자료를 덮고 핵심어를 떠올린 뒤 맞는지 대조하세요.','질문 카드나 오프라인 메모를 써 보세요.','micro',10],
  ['solve','문제 풀이',/문제|응용|풀이/,'대표 문제의 조건과 원하는 답을 분리해서 적고 첫 단계를 시도하세요.','해설의 첫 단계만 확인하고 다시 풀어보세요.','report',20],
  ['errors','반복되는 계산 실수',/계산|오답|실수/,'풀이에서 첫 오류를 찾고 부호·단위·조건 중 원인을 하나 골라 적으세요.','다시 풀 시간이 없다면 다음에 볼 확인 기준만 적어 두세요.','lab',15],
  ['focus','집중하기 어려움',/집중|피로|컨디션/,'집중 가능한 시간을 짧게 정하고 과제 하나를 진행한 뒤 쉬세요.','오늘은 휴식만 계획할 수 있어요.','micro',10],
  ['time','공부시간 부족',/시간|짧|분만/,'가장 중요한 과제 하나를 남기고 나머지는 압축 계획으로 옮겨보세요.','5분 인출이나 다음 공부를 위한 메모만 해도 좋아요.','plan',10],
  ['recover','계획 미완료',/미완료|실패|못했|복구/,'무엇을 이미 완료했는지 확인하고 미완료 원인 하나를 골라 계획을 줄여보세요.','오늘 쉬고 다음 가능 시간에 첫 과제를 배정할 수 있어요.','recover',10],
  ['environment','기기 및 자료 부족',/기기|자료|인터넷|공간/,'보유한 자료에서 가장 중요한 예제나 핵심어를 고르세요.','실습이 어렵다면 종이에 순서와 예측 결과를 적어 보세요.','environment',10],
  ['free','경제적 제약',/경제|비용|무료|0원|돈/,'보유 교재와 노트에서 대표 개념을 고르고, 자료가 부족하면 학교나 공공도서관에서 확인하세요.','이미 저장한 자료나 공개 교육자료를 활용할 수 있어요.','free',15],
  ['multi','여러 과목 준비',/여러|과목별|다중|병행/,'시험일까지 남은 기간과 중요도를 비교해 하루 시간 안에 우선순위를 정하세요.','가장 급한 과목과 필수 과제만 남기는 압축 계획도 가능해요.','plan',10],
  ['returning','학습 공백',/공백|복귀|휴학|오랜만/,'기억나는 개념과 다시 확인할 개념을 나누고, 쉬운 예제 하나부터 시작하세요.','습관 회복이 먼저라면 짧은 복습 시간만 정해 보세요.','returning',15],
  ['lab','공부법 고민',/공부법|방법|실험/,'평소 방법과 추천 방법을 비슷한 난이도와 시간으로 시도하고 결과를 기록하세요.','기록이 한 번이면 잠정적인 차이만 확인하세요.','lab',20],
  ['reason','추천 공부법 추가 설명',/추천|근거|이유/,'추천 이유와 실행 순서를 분석 결과에서 확인하고 짧게 실천해 보세요.','자료가 없다면 기억나는 내용으로 작은 질문을 만들어 보세요.','report',15],
  ['change','학습계획 변경',/계획|일정|학교/,'남은 공부 가능 시간과 기기, 인터넷을 변경해 가상 계획을 비교하세요.','바로 조정해야 한다면 PLAN B나 PLAN C를 확인하세요.','sim',10]
];
function coachContent(topic,methodKey,d=currentProfile(),p=activePlan()) {
  const x=topics.find(r=>r[0]===topic);
  if(!x)return {title:'도와드릴 수 있는 공부 주제를 골라 주세요.',core:'공부 시작, 개념, 암기, 오답, 공부시간, 계획 복구, 환경 제약, 학습 공백과 공부법을 안내할 수 있어요.',link:null};
  const s=d?ranked(d,p)[0].s:null;
  const method=methods[methodKey];
  const rec=s&&method?recommendation(d,s).find(r=>r.key===methodKey):null;
  const context=s?'현재 '+nameOf(s)+' · '+s.goal+' · '+(p?'PLAN '+p.mode+' · 실제 '+min(p.actual):min(minutesOn(d)))+'.':'진단에서 목표와 가용 시간을 입력하면 조건을 반영할 수 있어요.';
  const minutes=rec?.time??(d?Math.min(method?.[8]??x[6],minutesOn(d)):method?.[8]??x[6]);
  const line=method?method[1]+(rec?.reasons.length?' '+rec.reasons.join(' · ')+'.':'')+' '+(minutes?methodTime({key:methodKey,m:method,time:minutes}).map(([step,t])=>step+' '+min(t)).join(' → ')+'. ':'')+'완료 기준 · '+method[6]+'.':x[3];
  const alternative=method?method[7]+'.':x[4];
  return {title:method?.[0]||x[1],core:(minutes?line:'공부할 수 있는 시간이 0분이에요. 지금은 쉬고 시간이 생겼을 때 이 방법을 다시 확인하세요.')+' 총 '+min(minutes)+'.',friendly:context+' '+alternative,detail:context+' 실행 후 막힌 부분 하나를 기록하세요. 대체 방법은 '+alternative,link:x[5]};
}
function coachAnswer(row) {
  const advice=row.advice||coachContent(row.topic,row.method);
  const tone=state.settings.tone;
  const prefix=tone==='warm'?'천천히 같이 살펴봐요. ':tone==='professional'?'실행 순서를 제안합니다. ':tone==='balanced'?'다음 행동을 정해 볼게요. ':'';
  return {title:advice.title,body:explain({...advice,core:prefix+advice.core}),link:advice.link};
}
function coachView() {
  const messages=state.chat.map(row=>{
    const a=coachAnswer(row);
    return '<div class="bubble user"><strong>나</strong><br>'+esc(row.question)+'</div><div class="bubble"><strong>'+mark('🦉')+'부엉이 코치 · '+esc(a.title)+'</strong><br>'+a.body+(a.link?'<div class="row" style="margin-top:.6rem">'+go(viewName(a.link)+' 열기',a.link)+(a.link==='plan'?go('PLAN B 비교','plan','','B'):'')+'</div>':'')+'</div>';
  }).join('');
  return head('맞춤형 학습 상담실',pronoun()+'막히는 지점을 알려 주세요. 코치가 공부 조건에 맞춰 다음 행동을 안내해요.','부엉이 코치')+
    card('<div class="messages" role="log" aria-label="상담 대화">'+(messages||'<div class="bubble">'+mark('🦉')+'반가워요. 어떤 공부 고민부터 이야기해 볼까요?</div>')+'</div>')+
    section('질문 보내기',card(form('coach','<div class="composer">'+area('학습 고민','question',temp.forms.coach?.question||'','계획을 끝내지 못했거나 개념이 어려운 점을 적어 보세요.')+submit('전송')+'</div>')))+
    section('상담 주제','<div class="chips">'+topics.map(([k,l])=>btn(l,'topic',k)).join('')+'</div>')+
    '<div class="row section">'+go('설명 스타일 비교','styles','','actual')+(state.chat.length?btn('대화 복사','copy-chat')+btn('대화 삭제','delete-category','chat','danger'):'')+'</div>';
}
function ask(question,topic='',method='') {
  const q=question.trim();if(!q)return;
  const matched=topic||topics.find(x=>x[2].test(q))?.[0]||'';
  const historical=route.p==='report'?state.analyses.find(a=>a.id===route.k)?.diagnosis:null;
  const advice=historical?coachContent(matched,method,historical,null):coachContent(matched,method);
  state.chat.push({id:id(),date:day(),question:q,topic:matched,method,advice});
  temp.forms.coach={question:''};persist();
  if(route.p!=='coach')navigate('coach');
  else {
    render();const field=$('[name=question]');field.focus({preventScroll:true});
    $('.composer').scrollIntoView({block:'center'});
  }
  notice('부엉이 코치의 새 답변 · '+advice.title);
}


const views = {
  home:homeView,diagnose:diagnoseView,report:reportView,plan:timelinePlanView,sim:simView,lab:labView,study:studyView,coach:coachView,
  more:()=>head('더보기','학습 도구와 설정을 열어요.')+'<div class="grid">'+Object.entries(pages).map(([k,l])=>go(ico(k)+l,k)).join('')+Object.entries(subpages).filter(([k])=>['settings','data','free','returning','recover','environment','micro','growth'].includes(k)).map(([k,l])=>go(l,k)).join('')+'</div>',
  settings:settingsView,styles:styleView,data:dataView,recover:recoverView,environment:environmentView,micro:microView,task:taskView,record:recordView,growth:growthView,allocation:allocationView,
  free:()=>head('0원 학습 솔루션','추가 구입 비용 없이 쓸 수 있는 자료에서 시작해요.')+card(freeHTML(currentProfile()))+section('다음 행동','<div class="row">'+go('자투리 시간 활동 찾기','micro','primary')+go('환경에 맞춰 계획 조정','environment')+'</div>'),
  returning:()=>{const d=currentProfile();return head('학습 공백 극복',pronoun()+'기억나는 내용과 지금 할 수 있는 시간부터 다시 연결해요.')+(d?card(textLine('현재 복귀 상태',[d.gap,d.memory,d.returnIssue,d.habit?'습관 회복 필요':'',d.review?'복습 필요':''].filter(Boolean).join(' · '))+timeline(gapTimeline(d))+'<div class="row">'+go('복귀 계획 세우기','plan','primary','','')+go('자투리 시간 학습','micro')+'</div>'):needDiagnosis());}
};
const frames=new Map();
history.scrollRestoration='manual';
function routeURL(p) {return location.href.split('#')[0]+(p==='home'?'':'#'+p);}
function remember() {
  if(!route)return;
  const focused=document.activeElement;
  frames.set(route.id,{scroll:scrollY,focus:focused?.name||''});
}
function render(restore=false,focus=false) {
  const y=scrollY;
  if(archivePlan())persist();
  settingDOM(route.p==='settings'&&temp.settings?temp.settings:state.settings);
  chrome();
  main.innerHTML=(route.p==='home'?'':'<nav class="row subnav" aria-label="현재 화면">'+btn(ico('back')+' 뒤로가기','back','','ghost')+go(ico('home')+' 홈으로','home','ghost')+'</nav>')+
    '<div id="storage-notice" class="notice" role="status" '+(storageBlocked?'':'hidden')+'>브라우저 저장이 제한되어 임시로 기록 중이에요. 창을 닫기 전 데이터 관리에서 내보낼 수 있어요.</div>'+views[route.p]();
  document.title=(route.p==='home'?'':viewName(route.p)+' · ')+'StudyMate AI NEXT';
  if(restore){
    const frame=frames.get(route.id);
    scrollTo(0,frame?.scroll||0);
    requestAnimationFrame(()=>scrollTo(0,frame?.scroll||0));
    if(frame?.focus)all('[name]',main).find(el=>el.name===frame.focus)?.focus({preventScroll:true});
  }
  else if(focus){scrollTo(0,0);$('h1',main)?.focus({preventScroll:true});}
  else scrollTo(0,y);
}
function newRoute(p, args={}, depth=0) {
  return {epoch:navEpoch,id:id(),p,k:args.k||'',t:args.t??0,depth};
}
function didLeave(next) {
  if(route.p==='settings'&&next.p!=='settings'&&next.p!=='styles'&&next.p!=='data') temp.settings=null;
}
function navigate(p,args={},replace=false,skip=false) {
  if(!Object.hasOwn(views,p))return;
  if(route.p===p&&route.k===(args.k||'')&&route.t===(args.t??0))return;
  const next=newRoute(p,args,replace?route.depth:route.depth+1);
  if(!skip&&guard(next,()=>navigate(p,args,replace,true)))return;
  remember();didLeave(next);
  history[replace?'replaceState':'pushState'](next,'',routeURL(p));
  route=next;render(false,true);
}
function finishRoute(fallback='home') {
  if(route.depth>0){ pending={skip:true};history.back(); }
  else navigate(fallback,{},true,true);
}
function back() {
  const next={p:'',k:''};
  if(guard(next,()=>finishRoute('home')))return;
  finishRoute('home');
}
function guard(next,proceed) {
  const f=$('form[data-dirty=true]',main);
  if(!f)return false;
  if((route.p==='settings'&&['styles','data','settings'].includes(next.p))||route.p==='lab'&&next.p==='lab'&&next.k===route.k)return false;
  const formKey=f.dataset.form;
  const action=()=>{
    if(formKey==='settings'){if(!saveSettingsForm(f,false))return;}
    else if(formKey==='task'){if(!saveTask(f,false))return;}
    else if(formKey==='record'){saveRecord(f,proceed);return;}
    else if(formKey==='plan'){if(!validateInputs(f))return;state.planDraft={date:day(),conditions:copy(temp.plan)};f.dataset.dirty='false';persist();}
    else if(formKey==='allocation'){if(!saveAllocation(f,false))return;}
    else if(formKey==='lab'){if(!saveLabEditSilently(f))return;}
    proceed();
  };
  modal('변경한 내용을 아직 저장하지 않았어요.',
    '<p>이동하기 전에 변경 내용을 처리해 주세요.</p><div class="row">'+btn('저장하고 이동하기','guard-save','','primary')+btn('저장하지 않고 이동하기','guard-discard')+btn('계속 수정하기','close-dialog')+'</div>',{action,discard:()=>{
      if(formKey==='settings')temp.settings=null;
      if(formKey==='task'||formKey==='record')delete temp.forms[formKey+':'+route.k];
      if(formKey==='plan')temp.plan=null;
      if(formKey==='lab')delete temp.labEdits[route.k.slice(5)];
      proceed();
    }});
  return true;
}
window.addEventListener('popstate',e=>{
  if(pending?.restore){
    const {next,delta}=pending;
    pending=null;
    guard(next,()=>{pending={skip:true};history.go(delta);});
    return;
  }
  if(e.state?.epoch!==navEpoch) {
    pending=null;route=newRoute('home');history.replaceState(route,'',routeURL('home'));render(false,true);return;
  }
  const skip=Boolean(pending?.skip);pending=null;
  const next=e.state;
  if(!skip&&$('form[data-dirty=true]',main)&&next.depth!==route.depth&&!(route.p==='settings'&&['styles','data'].includes(next.p))&&!(route.p==='lab'&&next.p==='lab'&&next.k===route.k)){
    const delta=next.depth-route.depth;
    pending={restore:true,next,delta};
    history.go(-delta);return;
  }
  remember();didLeave(next);route={...next,restored:true};render(true);
});
const setPath = (obj,path,value) => {
  const keys=path.split('.');
  const last=keys.pop();
  for(const k of keys){if(obj[k]==null)obj[k]={};obj=obj[k];}
  obj[last]=value;
};
const getPath = (obj,path) => path.split('.').reduce((o,k)=>o?.[k],obj);
function formState(f) {
  return ({diagnose:()=>state.draft,plan:()=>temp.plan,sim:simStart,micro:()=>temp.micro,recover:()=>temp.recover,environment:()=>temp.environment,lab:labStart,settings:()=>temp.settings,record:recordDraft,task:taskDraft,growth:()=>growthFilter,coach:()=>temp.forms.coach||(temp.forms.coach={question:''})})[f.dataset.form]?.();
}
function setInput(el,f) {
  const kind=f.dataset.form;
  const model=formState(f);
  if(!model||!el.name)return;
  if(el.dataset.range){
    const n=$('[name="'+el.dataset.range+'"]',f);if(n)n.value=el.value;
    return setInput(n,f);
  }
  let path=el.name;
  if(kind==='lab'&&path.startsWith('result.')){
    const [,i,field]=path.split('.');
    const entry=labKeys(model)[Number(i)];
    if(!entry)return;
    model.results[entry][field]=el.value;
  } else {
    const prev=getPath(model,path);
    let value=el.value;
    if(el.type==='checkbox')value=el.dataset.multi!==undefined?all('input[data-multi]',f).filter(i=>i.name===el.name&&i.checked).map(i=>i.value):el.checked;
    setPath(model,path,value);
    if(path.endsWith('.category')&&prev!==value)setPath(model,path.replace(/category$/,'area'),'');
    if(path.endsWith('.remainingDays')&&prev!==value)setPath(model,path.replace(/remainingDays$/,'asOf'),day());
    if(kind==='lab'||kind==='record'||kind==='task'){
      if(path==='subjectId')model.subject=subjectChoices().find(([k])=>k===value)?.[1]||'';
      if(path==='subject' && model.subjectId && !model.subjectId.startsWith('custom:') && value.trim()!==subjectChoices().find(([k])=>k===model.subjectId)?.[1]){
        model.subjectId='';
        const subjectSelect=$('[name=subjectId]',f);
        if(subjectSelect)subjectSelect.value='';
      }
    }
    if(kind==='diagnose'&&dailyFields.includes(path))model.todayDate=day();
  }
  el.removeAttribute('aria-invalid');const error=$('[data-error]',f);if(error)error.hidden=true;
  if(el.dataset.minutes){
    const n=num(el.value), range=$('[data-range="'+path+'"]',f), out=$('[data-time="'+path+'"]',f);
    if(range&&n!=null&&String(n%15===0?n:Math.round(n/15)*15)!==range.value)range.value=n;
    if(out)out.textContent=n==null?'시간을 선택해 주세요':min(n);
    all('[data-act=quick-time]',f).filter(b=>b.dataset.field===path).forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.value)===n)));
  }
  if(kind==='diagnose')persist();
  if(kind==='lab'&&!model.editId)saveLabDraft();
  if(['settings','plan','record','task','allocation'].includes(kind)||kind==='lab'&&model.editId)f.dataset.dirty='true';
  if(kind==='settings'){
    f.dataset.dirty=String(JSON.stringify(model)!==JSON.stringify(state.settings));
    settingDOM(model);
    $('#style-preview').innerHTML=explain({core:'개념 하나를 20분 동안 확인하고, 설명하고, 예제에 적용하세요.',friendly:'처음부터 모두 알 필요는 없어요. 막힌 곳을 표시해 봐요.',detail:'개념 확인, 자기 설명, 부족한 부분 복습, 대표 예제 적용에 각각 5분을 배정합니다.'},model.style);
  }
  if(kind==='sim')showSim();
  if(kind==='micro')$('#micro-result').innerHTML=microResult(currentProfile(),model);
}
document.addEventListener('input',e=>{
  const el=e.target,f=el.closest?.('form[data-form]');
  if(f&&el.matches('input,textarea,select')) {
    if(f.dataset.form==='allocation'){f.dataset.dirty='true';return;}
    setInput(el,f);
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.taskId){
    const p=activePlan(), t=p?.tasks.find(t=>t.id===el.dataset.taskId);
    if(t){t.done=el.checked;t.progress=t.done?'완료':'대기';syncChecklist(p);persist();render();all('[data-task-id]').find(x=>x.dataset.taskId===t.id)?.focus({preventScroll:true});notice(t.done?'과제를 완료했어요. 잘 이어가고 있어요.':'과제 완료 표시를 취소했어요.');}
    return;
  }
  if(el.name?.startsWith('summary.')){temp.summary[el.name.split('.')[1]]=el.checked;return;}
  if(el.dataset.refresh!==undefined){
    const f=el.closest('form[data-form]'),dirty=f?.dataset.dirty;
    render();
    if(dirty)$('form[data-form="'+f.dataset.form+'"]')?.setAttribute('data-dirty',dirty);
    all('[name]',main).find(x=>x.name===el.name)?.focus({preventScroll:true});
  }
  if(el.name==='span'&&route.p==='growth')render();
});
document.addEventListener('toggle',e=>{if(e.target.dataset.detail)temp.details[e.target.dataset.detail]=e.target.open;},true);
function saveSettingsForm(f,leave=true) {
  if(!validateInputs(f))return false;
  const p=copy(temp.settings||state.settings);
  p.nickname=p.nickname.trim();
  if([...p.nickname].length>20)return invalid(f,$('[name=nickname]',f),'닉네임을 20자 이내로 입력해 주세요.');
  state.settings=p;temp.settings=copy(p);
  f.dataset.dirty='false';persist();settingDOM();
  if(leave){finishRoute('home');notice('사용자 환경 설정을 저장했어요.');}
  return true;
}
function syncChecklist(p) {
  const r=recordFor(day(),'');
  if(!r)return;
  const counts=progress(p.tasks);
  r.done=counts.total?counts.done:null;
  r.total=counts.total||null;
}
function updateSchedule(p,task,taskId) {
  const blocks=p.schedule.filter(b=>b.id===taskId);
  if(!blocks.length)return;
  const was=sum(blocks.map(b=>b.minutes));
  const minutes=task?task.minutes:0;
  const amounts=distribute(minutes,blocks.map(b=>b.minutes));
  let index=0, at=0;
  p.schedule=p.schedule.map(b=>{
    const row=b.id===taskId?{...b,...task,minutes:amounts[index++]}:b;
    const from=at;at+=row.minutes;
    return {...row,from,to:at};
  }).filter(b=>b.minutes);
  p.net+=minutes-was;
  p.buffer=Math.max(0,p.budget-at);
  p.allocation=scheduleAllocation(p.adjustable||p.allocation,p.schedule);
}
function saveTask(f,leave=true) {
  const x=taskDraft();
  if(!validateInputs(f)||!x.title.trim()||num(x.minutes)==null)return invalid(f,$('[name=title]',f),'과제 이름과 예상 시간을 확인해 주세요.');
  const p=ensurePlan();
  const previous=p.tasks.find(t=>t.id===route.k);
  const patch={...copy(x),id:previous?.id||id(),custom:previous?.custom??true,title:x.title.trim(),minutes:Number(x.minutes),subject:subjectChoices().find(([k])=>k===x.subjectId)?.[1]||x.subject||'공통',done:x.progress==='완료'};
  if(previous&&x.progress===undefined)patch.done=previous.done;
  if(previous){
    const original=sum(p.schedule.filter(b=>b.id===patch.id).map(b=>b.minutes));
    const free=p.cap-sum(p.schedule.map(b=>b.minutes));
    if(original && patch.minutes>original+free)return invalid(f,$('[name=minutes]',f),'현재 시간표에서는 이 과제를 '+Math.max(0,original+free)+'분까지 배정할 수 있어요. 계획 전환 화면에서 가용 시간을 조정해 주세요.');
  }
  p.tasks=previous?p.tasks.map(t=>t.id===patch.id?patch:t):[...p.tasks,patch];
  updateSchedule(p,patch,patch.id);
  syncChecklist(p);
  delete temp.forms['task:'+route.k];f.dataset.dirty='false';persist();
  if(leave){finishRoute('study');notice('과제를 저장했어요.');}
  return true;
}
function saveAllocation(f,leave=true) {
  if(!validateInputs(f))return false;
  const entries=[...new FormData(f)].map(([k,v])=>[k.split('.')[1],num(v)]);
  if(entries.some(([,v])=>v==null)||sum(entries.map(([,v])=>v))!==Number($('#alloc-total').dataset.value))return invalid(f,null,'과목별 배정 시간의 합계를 표시된 시간과 맞춰 주세요.');
  if(temp.plan){temp.plan.allocation=Object.fromEntries(entries);state.planDraft={date:day(),conditions:copy(temp.plan)};persist();}
  f.dataset.dirty='false';
  if(leave){finishRoute('plan');notice('과목 배분을 미리보기에 반영했어요.');}
  return true;
}
function saveLabEditSilently(f) {
  const x=labStart(), kind=Number(route.t)===4?'late':'post';
  if(!validateInputs(f)||!validTests(f,x,kind))return false;
  state.experiments=state.experiments.map(e=>e.id===x.editId?{...e,...x.results[e.method],actual:Number(x.results[e.method].actual)}:e);
  f.dataset.dirty='false';persist();delete temp.labEdits[x.editId];return true;
}
function actualSave(f) {
  if(!validateInputs(f))return;
  const actual=num($('[name=actual]',f).value,1440);
  if(actual==null)return invalid(f,$('[name=actual]',f),'실제 시간을 0~1440분으로 입력해 주세요.');
  const p=ensurePlan();p.actual=actual;
  const old=recordFor(day(),''), counts=progress(p.tasks);
  const r={date:day(),subjectId:'',subject:'',method:'',understanding:null,review:false,cause:'',hard:'',improve:'',memo:'',...old,id:old?.id||id(),planned:p.net,done:counts.total?counts.done:null,total:counts.total||null,actual};
  state.records=[r,...state.records.filter(x=>x.id!==r.id)];
  persist();render();notice('실제 공부시간을 저장했어요.');
}
const submissions={
  diagnose:f=>{
    const last=route.k==='quick'||route.t===4;
    if(!validateInputs(f))return;
    if((last||route.t===0)&&!validDiagnosis(f,state.draft))return;
    if(last)saveDiagnosis();else navigate('diagnose',{k:'full',t:route.t+1});
  },
  plan:f=>{if(validateInputs(f)){state.planDraft={date:day(),conditions:copy(temp.plan)};persist();f.dataset.dirty='false';render();notice('계획 미리보기를 갱신했어요.');}},
  sim:f=>{if(validateInputs(f)&&validDiagnosis(f,simStart())){showSim();$('#sim-result')?.scrollIntoView({block:'start'});notice('가상 조건을 비교했어요.');}},
  recover:f=>{if(validateInputs(f))render();},
  environment:f=>{if(validateInputs(f)){temp.environment.reviewed=true;render();}},
  micro:f=>{if(validateInputs(f))$('#micro-result').innerHTML=microResult(currentProfile(),temp.micro);},
  lab:saveExperiment,task:saveTask,record:saveRecord,settings:saveSettingsForm,allocation:saveAllocation,actual:actualSave,
  growth:f=>{if(validateInputs(f)){if(growthFilter.span==='custom'&&growthFilter.from&&growthFilter.to&&growthFilter.from>growthFilter.to)return invalid(f,$('[name=to]',f),'종료일이 시작일보다 앞설 수 없어요.');render();}},
  coach:f=>{const t=$('[name=question]',f);if(!t.value.trim())return invalid(f,t,'상담할 공부 고민을 입력해 주세요.');ask(t.value);}
};
document.addEventListener('submit',e=>{
  const f=e.target;
  if(!f.dataset.form)return;
  e.preventDefault();
  submissions[f.dataset.form]?.(f);
});
function download(name,content,type='text/plain;charset=utf-8') {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);
  notice('파일 내보내기를 시작했어요.');
}
function exportJSON(name,content) {download(name+'.json',JSON.stringify(content,null,2),'application/json;charset=utf-8');}
async function clipboard(text) {
  try {
    if(!navigator.clipboard)throw Error();
    await navigator.clipboard.writeText(text);notice('클립보드에 복사했어요.');
  } catch {
    const a=document.createElement('textarea');
    a.value=text;a.style.position='fixed';a.style.opacity='0';($('#dialog').open?$('#dialog'):document.body).append(a);a.select();
    let ok=false;try{ok=document.execCommand('copy');}catch{}a.remove();
    if(ok)notice('클립보드에 복사했어요.');
    else modal('복사할 내용','<textarea aria-label="복사할 내용" readonly>'+esc(text)+'</textarea>'+btn('닫기','close-dialog'));
  }
}
function plain(html) {
  const el=document.createElement('div');
  el.innerHTML=html.replace(/<\/(?:p|div|li|tr|h3|h2)>|<br>/gi,'\n');
  return el.textContent.trim();
}
function reportText(selected=false) {
  const d=state.analyses.find(a=>a.id===route.k)?.diagnosis||currentProfile();
  if(!d)return '';
  const r=reportData(d);
  const rows=r.rows.filter(([key])=>!selected||temp.summary[key]);
  return (selected?'선택한 분석 요약':'StudyMate AI NEXT 맞춤형 분석')+'\n'+plain(diagnosisSummary(d))+'\n'+(!selected?r.recs.map((rec,i)=>(i+1)+'. '+plain(methodText(rec,d,r.leader))).join('\n\n')+'\n\n':'')+
    rows.map(([,title,text])=>title+'\n'+plain(text)).join('\n\n');
}
function resetWorkspace() {
  if($('#dialog').open)$('#dialog').close();
  state=stateDefault();frames.clear();navEpoch=id();pending=null;
  Object.assign(temp,{sim:null,exp:null,labEdits:{},recover:null,environment:null,micro:null,plan:null,settings:null,forms:{},method:'',compareStyle:'',compareSource:'demo',summary:{},details:{}});
  Object.assign(growthFilter,{span:'7',from:'',to:'',query:'',subjectId:''});
  welcomeIndex=greetings.first[0];
  route=newRoute('home');history.replaceState(route,'',routeURL('home'));
  render(false,true);
}
function doReset() {
  try {
    localStorage.removeItem(KEY);
    const stamp=id();
    localStorage.setItem(RESET_KEY,stamp);
    resetStamp=stamp;storageBlocked=false;
  } catch { storageBlocked=true; }
  savedText=null;
  try{sessionStorage.removeItem(KEY);}catch{}
  resetWorkspace();
  notice('모든 StudyMate AI NEXT 데이터를 초기화했어요.');
}
window.addEventListener('storage',event=>{
  if(event.key!==KEY&&event.key!==RESET_KEY&&event.key!==null)return;
  let stamp,raw;
  try {stamp=localStorage.getItem(RESET_KEY);raw=localStorage.getItem(KEY);}
  catch {return;}
  if(stamp!==resetStamp || (savedText!==null&&raw===null)){
    resetStamp=stamp;savedText=null;
    resetWorkspace();
    notice('다른 화면에서 데이터를 초기화했어요.');
  }
  if(raw===savedText||raw===null)return;
  try {state=decodeState(raw);}
  catch {return;}
  savedText=raw;
  const formName=$('form[data-dirty=true]',main)?.dataset.form;
  remember();render(true);
  if(formName)$('form[data-form="'+formName+'"]',main)?.setAttribute('data-dirty','true');
});
function deleteCategory(key) {
  const label=dataLabels[key]||({diagnosis:'현재 학습 진단',plan:'현재 계획과 체크리스트'})[key];
  if(!label)return;
  confirmAction(label+'을 삭제할까요?','선택한 항목을 이 브라우저에서 삭제합니다.',()=>{
    if(key==='diagnosis'){state.diagnosis=null;state.draft=diagnoseDefault();temp.sim=null;}
    else if(key==='plan'){state.plan=null;state.planDraft=null;temp.plan=null;}
    else state[key]=[];
    persist();render();notice('선택한 데이터를 삭제했어요.');
  },'삭제하기',true);
}
function deleteItem(value) {
  const [key,item]=value.split(':');
  if(!dataLabels[key])return;
  confirmAction('선택한 기록을 삭제할까요?','선택한 '+dataLabels[key]+'을 삭제합니다.',()=>{
    state[key]=state[key].filter(e=>e.id!==item);persist();render();notice('기록을 삭제했어요.');
  },'삭제하기',true);
}
function loadExperiment(item) {
  if(state.experiments.some(x=>x.id===item))navigate('lab',{k:'edit:'+item,t:3});
}
const actions = {
  go:(v,b)=>{
    let k=b.dataset.key||'';
    if(v==='diagnose'&&!k)k=route.p==='diagnose'?route.k:'full';
    if(v==='styles'){temp.compareSource=k==='actual'?'actual':'demo';temp.compareStyle='';}
    if(v==='allocation')k=route.k||activePlan()?.mode||'A';
    if(v==='lab'&&k==='results'){navigate(v,{k,t:5});return;}
    if(v==='lab'&&!k){navigate(v,{t:state.experimentDraft?.stage??(temp.exp?.saved?5:0)});return;}
    navigate(v,{k});
  },
  back,
  diagnose:v=>navigate('diagnose',{k:v,t:0}),
  'diagnose-step':v=>navigate('diagnose',{k:'full',t:Number(v)}),
  'save-draft':()=>{persist();notice(storageBlocked?'현재 창에 진단 입력을 임시 보관했어요.':'진단 입력을 임시 저장했어요.');},
  'add-subject':()=>{if(state.draft.subjects.length>=16)return notice('최대 16과목까지 추가할 수 있어요.');state.draft.subjects.push(subjects());persist();render();},
  'delete-subject':v=>{state.draft.subjects.splice(Number(v),1);persist();render();},
  'sim-add-subject':()=>{if(simStart().subjects.length>=16)return notice('최대 16과목까지 추가할 수 있어요.');simStart().subjects.push(subjects());render();},
  'sim-delete-subject':v=>{simStart().subjects.splice(Number(v),1);render();},
  'quick-time':(v,b)=>{const el=all('[name]',b.closest('form')).find(x=>x.name===b.dataset.field);if(el){el.value=v;setInput(el,el.form);if(route.p==='micro')all('[data-act=quick-time]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}},
  theme:()=>{const p=route.p==='settings'?temp.settings:state.settings;p.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';if(route.p==='settings'){settingDOM(p);const f=$('[data-form=settings]');$('[name=theme]',f).value=p.theme;f.dataset.dirty='true';}else{settingDOM();persist();}notice('화면 테마를 변경했어요.');},
  'clear-nickname':()=>{const e=$('[name=nickname]');e.value='';setInput(e,e.form);e.focus();},
  'settings-skip':()=>{temp.settings=null;finishRoute('home');},
  'settings-cancel':()=>{temp.settings=null;finishRoute('home');},
  'style-source':v=>{temp.compareSource=v;render();},
  'style-select':v=>{temp.compareStyle=v;render();},
  'style-apply':v=>{state.settings.style=v;if(temp.settings)temp.settings.style=v;persist();finishRoute('report');notice(styleNames[v]+' 스타일을 적용했어요.');},
  'reset-settings':()=>confirmAction('사용자 환경 설정을 초기화할까요?','닉네임과 화면, 접근성, 말투 설정을 기본값으로 되돌려요.',()=>{state.settings=settingDefault();temp.settings=null;persist();render();notice('사용자 환경 설정을 초기화했어요.');},'환경 설정 초기화','danger'),
  'reset-all':()=>modal('정말 모든 학습 기록을 초기화하시겠어요?','<p>진단, 학습계획, 과제, 성장 기록, 실험, 가상 조건, 상담, 방문 기록, 닉네임과 사용자 설정을 삭제합니다. 이 서비스에서 복구할 수 없어요.</p><div class="row">'+btn('취소','close-dialog')+btn('기록을 먼저 내보내기','export-all')+btn('모든 데이터 초기화하기','confirm','','danger')+'</div>',doReset),
  'close-dialog':()=>$('#dialog').close(),
  'confirm':()=>{const run=dialogAction;$('#dialog').close();dialogAction=null;run?.();},
  'guard-save':()=>{const run=dialogAction?.action;$('#dialog').close();dialogAction=null;run?.();},
  'guard-discard':()=>{const run=dialogAction?.discard;$('#dialog').close();dialogAction=null;run?.();},
  'delete-category':deleteCategory,'delete-item':deleteItem,
  'export-all':()=>exportJSON('StudyMate-NEXT-'+day(),state),
  'copy-records':()=>clipboard(JSON.stringify(growthRows(),null,2)),
  'export-records':()=>exportJSON('StudyMate-학습기록-'+day(),growthRows()),
  'copy-chat':()=>clipboard(state.chat.map(r=>'나: '+r.question+'\n코치: '+plain(coachAnswer(r).body)).join('\n\n')),
  'copy-report':()=>clipboard(reportText()),
  'copy-summary':()=>clipboard(reportText(true)),
  'export-report':()=>download('StudyMate-분석-'+day()+'.txt',reportText()),
  details:v=>all('details[data-detail]',main).forEach(e=>{e.open=v==='open';temp.details[e.dataset.detail]=e.open;}),
  summary:()=>{if(!Object.values(temp.summary).some(Boolean))return notice('요약할 상세 분석 카드를 선택해 주세요.');modal('선택 항목 요약','<pre style="font:inherit;white-space:pre-wrap">'+esc(reportText(true))+'</pre><div class="row">'+btn('선택 결과 복사','copy-summary')+btn('닫기','close-dialog')+'</div>');},
  reanalyze:()=>{const d=currentProfile();if(d){state.analyses.unshift({id:id(),date:day(),diagnosis:copy(d)});state.analyses=state.analyses.slice(0,30);persist();if(route.k)navigate('report');else render();notice('최근 학습 기록을 반영해 다시 분석했어요.');}},
  'apply-plan':v=>planPreview(v),
  'rest-plan':()=>planPreview('C',true),
  'sim-reset':()=>{temp.sim=copy(currentProfile());render();notice('현재 학습 조건을 다시 불러왔어요.');},
  'sim-save':()=>simSave(false),
  'sim-apply':()=>simSave(true),
  'sim-load':v=>{const item=state.simulations.find(x=>x.id===v);if(item){temp.sim=copy(item.conditions);render();notice('저장한 가상 조건을 불러왔어요.');}},
  'recover-apply':()=>{const d=currentProfile(),f=$('[data-form=recover]');if(!validateInputs(f))return;const p=recoverResult(d,temp.recover);confirmAction('복구 계획을 적용할까요?','완료한 과제와 실제 공부시간을 유지한 채 다음 학습 '+min(p.net)+'을 배정해요.',()=>usePlan(p));},
  'environment-apply':()=>{const d=currentProfile(),f=$('[data-form=environment]');if(!validateInputs(f))return;const [n,p]=environmentPreview(d,temp.environment);confirmAction('환경 변경을 적용할까요?','바뀐 조건에 맞춰 계획을 갱신하고 완료 기록과 실제 시간은 유지해요.',()=>{const update=temp.environment.duration==='long'?n:null;temp.environment=null;usePlan(p,update);});},
  'try-method':v=>{if(labStart().saved)temp.exp=null;labStart().a=v;saveLabDraft(0);navigate('lab',{t:0});},
  'ask-method':v=>ask(methodName(v)+' 추천 이유와 실행 방법을 알려 주세요.','reason',v),
  'lab-step':v=>{saveLabDraft(Number(v));navigate('lab',{t:Number(v)},false,true);},
  'lab-edit-step':v=>{const f=$('[data-form=lab]');if(validateInputs(f)&&validTests(f,labStart(),route.t===3?'post':'late'))navigate('lab',{k:route.k,t:Number(v)},false,true);},
  'lab-new':()=>{temp.exp=null;state.experimentDraft=null;persist();navigate('lab',{t:0});},
  'lab-hold':()=>{saveLabDraft();notice(storageBlocked?'현재 탭에 실험 입력을 임시 보관했어요.':'실험 입력을 저장했어요. 실험실에서 이어갈 수 있어요.');finishRoute('home');},
  'lab-edit':loadExperiment,
  'task-delete':v=>confirmAction('과제를 삭제할까요?','이 과제와 연결된 시간표 블록을 삭제해요.',()=>{const p=activePlan();if(!p)return;p.tasks=p.tasks.filter(t=>t.id!==v);updateSchedule(p,null,v);syncChecklist(p);persist();render();},'과제 삭제',true),
  topic:v=>{const t=topics.find(x=>x[0]===v);if(t)ask(t[1],v);}
};
document.addEventListener('click',e=>{
  if(e.target.closest('.skip')){e.preventDefault();main.focus();return;}
  const b=e.target.closest('[data-act]');
  if(!b||b.disabled)return;
  const action=actions[b.dataset.act];
  if(action)action(b.dataset.value,b);
});
$('#dialog').addEventListener('close',()=>{if(!$('#dialog').open)dialogAction=null;});
const initial=location.hash.slice(1);
route=newRoute(Object.hasOwn(views,initial)?initial:'home',initial==='diagnose'?{k:'full'}:{});
history.replaceState(route,'',routeURL(route.p));
for(const row of state.chat)if(!row.advice)row.advice=coachContent(row.topic,row.method);
visit();
render();
