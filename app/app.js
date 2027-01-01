/* ---------- full-screen button ---------- */
{const b=document.getElementById('fsBtn'),d=document,r=d.documentElement;
const req=r.requestFullscreen||r.webkitRequestFullscreen,exit=d.exitFullscreen||d.webkitExitFullscreen,cur=()=>d.fullscreenElement||d.webkitFullscreenElement;
const note=()=>{const t=d.getElementById('toast');if(!t)return;t.textContent='Full screen only works when this page is opened in Safari on the iPad.';t.hidden=false;setTimeout(()=>{t.hidden=true},4500)};
if(b&&!req){b.addEventListener('click',note)}else if(b){
 const sync=()=>{const on=!!cur(),l=on?'Exit full screen':'Full screen';b.querySelector('span').textContent=l;b.setAttribute('aria-label',l)};
 b.addEventListener('click',()=>{try{const p=cur()?exit.call(d):req.call(r);if(p&&p.catch)p.catch(note)}catch(e){note()}});
 d.addEventListener('fullscreenchange',sync);d.addEventListener('webkitfullscreenchange',sync);
}}

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const digits=n=>String(n).split('').reverse().map(Number);
const todayStr=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const ICON={
  star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z" fill="var(--sun)" stroke="var(--sun-deep)" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  flame:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z" fill="var(--retry)"/><path d="M12 13c1 1.5 2.5 2.4 2.5 4a2.5 2.5 0 0 1-5 0c0-1.2.8-2 2.5-4z" fill="var(--sun)"/></svg>',
  speak:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="var(--ink)"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="var(--ink)" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

/* ---------- speech ---------- */
const canSpeak='speechSynthesis' in window;
/* Pick the most human-sounding voice on this device: Premium/Enhanced/Natural voices first, novelty voices never. */
const NOVELTY=/\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley)\b/i;
function voiceScore(v){if(!/^en/i.test(v.lang)||NOVELTY.test(v.name))return 0;const id=v.name+' '+v.voiceURI;let s=1;
  if(/en[-_]US/i.test(v.lang))s+=10;else if(/en[-_](GB|AU|CA|IE|NZ)/i.test(v.lang))s+=6;
  if(/premium/i.test(id))s+=60;else if(/enhanced/i.test(id))s+=50;
  if(/natural|neural/i.test(id))s+=55;
  if(/Google US English/i.test(v.name))s+=35;else if(/Google/i.test(v.name))s+=25;
  if(/Ava|Zoe|Samantha|Allison|Susan|Nicky|Evan|Nathan|Tom|Joelle|Noelle|Aria|Jenny|Serena|Karen|Daniel|Moira/i.test(v.name))s+=8;
  return s}
let voices=[];
function pickVoice(){try{voices=speechSynthesis.getVoices().filter(v=>voiceScore(v)>0).sort((a,b)=>voiceScore(b)-voiceScore(a));try{if(view==='parent')render()}catch(e){}}catch(e){}}
if(canSpeak){pickVoice();try{speechSynthesis.onvoiceschanged=pickVoice}catch(e){}}
function curVoice(){const want=state.settings.voice;return(want&&voices.find(v=>v.voiceURI===want))||voices[0]||null}
function voiceLabel(v){return v.name.replace(/^Microsoft\s+/,'').replace(/\s+Online/,'')+(/en[-_]US/i.test(v.lang)?'':` (${v.lang})`)}
/* Turn symbols into the words a person would say. */
function speakable(t){return String(t)
  .replace(/\$(\d+)\.(\d\d)/g,(m,d,c)=>`${d} dollar${d==='1'?'':'s'}${+c?` and ${+c} cent${+c===1?'':'s'}`:''}`)
  .replace(/\$(\d+)/g,'$1 dollar').replace(/(\d+)¢/g,'$1 cents').replace(/×/g,' times ').replace(/−/g,' minus ')
  .replace(/\b(Mr|Mrs|Ms|Dr)․/g,'$1.').replace(/\s+/g,' ').trim()}
function utter(text){const u=new SpeechSynthesisUtterance(speakable(text));const v=curVoice();if(v){u.voice=v;u.lang=v.lang}u.rate=state.settings.rate||0.95;u.pitch=1;return u}
function voicePanel(){if(!canSpeak)return '';const cur=curVoice();
  return `<div class="setrow"><span>Reading voice<br><small class="meta">For the most human-sounding voice on an iPad or iPhone: Settings → Accessibility → Read &amp; Speak (Spoken Content on older iPads) → Voices → English, then download a voice marked Premium or Enhanced (Ava Premium is a good one). Close and reopen this page, and it will be used automatically.</small></span><span class="row"><select id="voiceSel" class="vsel"><option value="">Best on this device${cur?` (${esc(voiceLabel(cur))})`:''}</option>${voices.slice(0,15).map(v=>`<option value="${esc(v.voiceURI)}" ${state.settings.voice===v.voiceURI?'selected':''}>${esc(voiceLabel(v))}</option>`).join('')}</select><button class="btn ghost small" data-act="voicetry">Try it</button></span></div>`}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='voiceSel'){state.settings.voice=e.target.value;persist();say('Hi! This is how I will read to you.')}});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="voicetry"]'))say('Once upon a time, a little fox found a shiny red kite. What do you think she did next?')});
function say(text){if(!canSpeak)return;try{speechSynthesis.cancel();speechSynthesis.speak(utter(text))}catch(e){}}
function hush(){if(canSpeak)try{speechSynthesis.cancel()}catch(e){}}

/* ---------- activities ---------- */
const SKILLS={
  add:{name:'Adding',subj:'math',blurb:'Add big numbers and carry the ten',glyph:'47<br>+25'},
  sub:{name:'Subtracting',subj:'math',blurb:'Take away and borrow a ten',glyph:'82<br>−36'},
  place:{name:'Place Value',subj:'math',blurb:'Hundreds, tens and ones',glyph:'H T O'},
  money:{name:'Money',subj:'math',blurb:'Count coins and dollars',glyph:'25¢'},
  time:{name:'Telling Time',subj:'math',blurb:'Read the clock hands',glyph:'clock'},
  word:{name:'Word Problems',subj:'math',blurb:'Solve little math stories',glyph:'+ −<br>?'},
  story:{name:'Story Time',subj:'read',blurb:'Read a story, answer questions',glyph:'Once<br>upon'},
  spell:{name:'Spelling Bee',subj:'read',blurb:'Hear a word, then spell it',glyph:'a·b·c'},
  sight:{name:'Sight Words',subj:'read',blurb:'Pick the word that fits',glyph:'was<br>saw'},
  phonics:{name:'Word Sounds',subj:'read',blurb:'Rhymes, syllables, word parts',glyph:'cat<br>hat'},
};
const LEVEL_NAMES=['','Warm-up','Getting strong','Challenge'];

/* ---------- MATH ---------- */
function stack(a,op,b){return `<div class="stack" aria-label="${a} ${op==='+'?'plus':'minus'} ${b}"><div>${a}</div><div class="op"><span>${op}</span><span>${b}</span></div><hr></div>`}
function carryExplain(a,b){const da=digits(a),db=digits(b),P=['ones','tens','hundreds','thousands'];let c=0,out=[];for(let i=0;i<Math.max(da.length,db.length)||c;i++){const x=da[i]||0,y=db[i]||0,t=x+y+c;if(i>=Math.max(da.length,db.length)){out.push(`carried 1 goes in the ${P[i]}`);break}out.push(`${P[i]}: ${x} + ${y}${c?' + 1 carried':''} = ${t}${t>=10?`, write ${t%10} and carry 1`:''}`);c=t>=10?1:0}return out.join('. ')+'.'}
function genAdd(L){
  let a,b;
  if(L===1){const a1=rnd(1,8),a0=rnd(0,8);a=a1*10+a0;if(Math.random()<.5){b=rnd(1,9-a0)}else{b=rnd(1,9-a1)*10+rnd(0,9-a0)}}
  else if(L===2){const a0=rnd(2,9),b0=rnd(10-a0,9),a1=rnd(1,7),b1=rnd(1,8-a1);a=a1*10+a0;b=b1*10+b0}
  else{a=rnd(100,799);b=Math.random()<.4?rnd(20,99):rnd(100,Math.min(899,999-a))}
  const s=a+b,o=(a%10)+(b%10);
  return{type:'num',prompt:'Add the numbers.',speak:`What is ${a} plus ${b}?`,visual:stack(a,'+',b),answer:String(s),key:`${a}+${b}`,
    hint:`Start with the ones: ${a%10} + ${b%10} = ${o}.${o>=10?' That is 10 or more, so carry 1 to the tens.':''}`,
    explain:`${a} + ${b} = ${s}. ${carryExplain(a,b)}`};
}
function genSub(L){
  let a,b;
  if(L===1){const a1=rnd(2,9),a0=rnd(1,9);a=a1*10+a0;b=Math.random()<.4?rnd(1,a0):rnd(1,a1-1)*10+rnd(0,a0)}
  else if(L===2){const a0=rnd(0,8),b0=rnd(a0+1,9),a1=rnd(3,9),b1=rnd(1,a1-1);a=a1*10+a0;b=b1*10+b0}
  else{a=rnd(200,999);b=Math.random()<.4?rnd(20,99):rnd(100,a-20)}
  const d=a-b,borrow=(a%10)<(b%10);
  return{type:'num',prompt:'Subtract.',speak:`What is ${a} minus ${b}?`,visual:stack(a,'−',b),answer:String(d),key:`${a}-${b}`,
    hint:borrow?`Look at the ones: ${a%10} is smaller than ${b%10}. Borrow 10 from the tens, so the ones become ${a%10+10}.`:`Start with the ones: ${a%10} − ${b%10} = ${a%10-b%10}.`,
    explain:`${a} − ${b} = ${d}.${borrow?` In the ones, borrow a ten: ${a%10+10} − ${b%10} = ${a%10+10-b%10}.`:''} Check it: ${d} + ${b} = ${a}.`};
}
/* ---------- WORD PROBLEMS ---------- */
const KIDS=[['Maya','she'],['Leo','he'],['Ava','she'],['Omar','he'],['Zoe','she'],['Ben','he'],['Priya','she'],['Sam','he'],['Lily','she'],['Diego','he'],['Nora','she']];
const Cap=s=>s[0].toUpperCase()+s.slice(1);
function twoKids(){const a=pick(KIDS);let b=pick(KIDS);while(b[0]===a[0])b=pick(KIDS);return[a,b]}
function wordQ(text,answer,unit,key,hint,explain){
  return{type:'num',word:true,unit,prompt:esc(text).replace(/(\$?\d+¢?)/g,'<b>$1</b>'),speak:text.replace(/(\d+)¢/g,'$1 cents'),answer:String(answer),key:'w'+key,hint,explain};
}
function nums(gen,L,sep){for(let t=0;t<30;t++){const k=gen(L).key.split(sep).map(Number);if(k[1]>=2)return k}return[25,12]}
function genWordAdd(L){
  const[a,b]=nums(genAdd,L,'+'),s=a+b,[[N,pr],[M]]=twoKids();
  const T=pick([
    [`${N} had ${a} stickers. Then ${pr} got ${b} more. How many stickers does ${N} have now?`,`${N} has ${s} stickers now.`],
    [`The class read ${a} pages on Monday and ${b} pages on Tuesday. How many pages did they read in all?`,`They read ${s} pages in all.`],
    [`There are ${a} red apples and ${b} green apples at the market. How many apples are there altogether?`,`There are ${s} apples altogether.`],
    [`${N} scored ${a} points in the first game and ${b} points in the second game. How many points did ${pr} score in all?`,`${Cap(pr)} scored ${s} points.`],
    [`A farm has ${a} chickens. The farmer buys ${b} more. How many chickens are on the farm now?`,`The farm has ${s} chickens now.`],
    [`${N} walked ${a} steps to the park and ${b} steps to the pond. How many steps did ${pr} walk in all?`,`${Cap(pr)} walked ${s} steps.`],
    [`${N} found ${a} shells and ${M} found ${b} shells. How many shells did they find together?`,`They found ${s} shells together.`],
  ]);
  return wordQ(T[0],s,'',`${a}+${b}`,'Is the story putting things together or taking some away? Putting together means add.',`Put them together: ${a} + ${b} = ${s}. ${T[1]} ${carryExplain(a,b)}`);
}
function genWordSub(L){
  const[a,b]=nums(genSub,L,'-'),d=a-b,[[N,pr],[M]]=twoKids(),Pr=Cap(pr);
  const T=pick([
    [`${N} had ${a} marbles. ${Pr} gave ${b} to a friend. How many marbles does ${N} have left?`,`${N} has ${d} marbles left.`,'take'],
    [`There were ${a} birds in a field. ${b} flew away. How many birds are still in the field?`,`${d} birds are still there.`,'take'],
    [`A baker made ${a} muffins. ${b} were sold. How many muffins are left?`,`${d} muffins are left.`,'take'],
    [`The book has ${a} pages. ${N} has read ${b} pages. How many pages are left to read?`,`${d} pages are left.`,'take'],
    [`There are ${a} seats at the show. ${b} seats are taken. How many seats are empty?`,`${d} seats are empty.`,'take'],
    [`${N} has ${a} baseball cards. ${M} has ${b} cards. How many more cards does ${N} have than ${M}?`,`${N} has ${d} more cards.`,'compare'],
    [`${N} wants to collect ${a} rocks. ${Pr} has ${b} so far. How many more rocks does ${pr} need?`,`${Cap(pr)} needs ${d} more rocks.`,'need'],
  ]);
  const hint=T[2]==='compare'?'"How many more" means find the difference: take the smaller number away from the bigger one.':T[2]==='need'?'Start with the goal and take away what is already there.':'Some are going away, so subtract.';
  return wordQ(T[0],d,'',`${a}-${b}`,hint,`${a} − ${b} = ${d}. ${T[1]} Check it: ${d} + ${b} = ${a}.`);
}
const SHOP=['a pencil','an eraser','a sticker','an apple','a juice box','a bouncy ball','a toy car','a cookie','a banana','a bookmark','a yo-yo','a pack of gum'];
function genWordMoney(L){
  const price=(lo,hi)=>L===1?10*rnd(lo/10|0||1,hi/10|0):L===2?5*rnd(Math.ceil(lo/5),hi/5|0):rnd(lo,hi);
  const[[N,pr]]=twoKids(),Pr=Cap(pr);let i1=pick(SHOP),i2=pick(SHOP);while(i2===i1)i2=pick(SHOP);
  const kinds=L===1?['both','left']:['both','left','change','need'];const k=pick(kinds);
  if(k==='both'){let p1,p2;do{p1=price(10,60);p2=price(10,60)}while(p1+p2>99||(L===1&&(p1%10)+(p2%10)>=10));const s=p1+p2;
    return wordQ(`${Cap(i1)} costs ${p1}¢ and ${i2} costs ${p2}¢. How much do they cost together?`,s,'¢',`b${p1}+${p2}`,'Together means add the two prices.',`${p1}¢ + ${p2}¢ = ${s}¢. Together they cost ${s}¢.`)}
  if(k==='left'){let a,p;do{a=price(20,95);p=price(10,80)}while(p>=a);const d=a-p;
    return wordQ(`${N} has ${a}¢. ${Pr} buys ${i1} for ${p}¢. How much money does ${N} have left?`,d,'¢',`l${a}-${p}`,'Spending money takes it away, so subtract the price.',`${a}¢ − ${p}¢ = ${d}¢. ${N} has ${d}¢ left.`)}
  if(k==='change'){const p=price(15,95);const d=100-p;
    return wordQ(`${N} pays with a $1 bill for ${i1} that costs ${p}¢. How much change does ${pr} get back?`,d,'¢',`c${p}`,'$1 is the same as 100¢. Take the price away from 100¢.',`$1 is 100¢. 100¢ − ${p}¢ = ${d}¢ in change.`)}
  let a,p;do{a=price(10,80);p=price(20,99)}while(p<=a);const d=p-a;
  return wordQ(`${Cap(i1)} costs ${p}¢. ${N} has ${a}¢. How much more money does ${pr} need?`,d,'¢',`n${p}-${a}`,'Find the difference between the price and what is already there.',`${p}¢ − ${a}¢ = ${d}¢. ${Pr} needs ${d}¢ more.`);
}
function genWord(L){const r=Math.random();return r<.4?genWordAdd(L):r<.8?genWordSub(L):genWordMoney(L)}
const WORDMIX={add:genWordAdd,sub:genWordSub,money:genWordMoney};
const MULTI=id=>id==='add'||id==='sub'||id==='word'; /* 3 tries, notepad, right on any try counts */
function placeWords(n){const d=digits(n);return d.length===3?`${d[2]} hundreds, ${d[1]} tens and ${d[0]} ones`:`${d[1]} tens and ${d[0]} ones`}
function genPlace(L){
  const kinds=L===1?['digit','expanded','compare','more','skip']:['digit','expanded','compare','more','skip','more'];
  const k=pick(kinds);
  const n=L===1?rnd(12,98):rnd(102,989);
  if(k==='digit'){
    const places=L===1?['ones','tens']:['ones','tens','hundreds'];const pi=rnd(0,places.length-1),p=places[pi];const d=digits(n)[pi];
    const set=[...new Set(digits(n))];while(set.length<4){const x=rnd(0,9);if(!set.includes(x))set.push(x)}
    return{type:'mc',prompt:`Which digit is in the <b>${p}</b> place?`,speak:`Which digit is in the ${p} place in ${n}?`,visual:`<div class="seq"><span class="big">${n}</span></div>`,options:shuffle(set.map(String)),answer:String(d),key:`d${n}${p}`,
      hint:`${L===1?'Tens are on the left, ones on the right.':'From the right: ones, then tens, then hundreds.'}`,explain:`${n} has ${placeWords(n)}. So the ${p} digit is ${d}.`};
  }
  if(k==='expanded'){
    const d=digits(n);let parts=d.map((x,i)=>x*10**i).filter(x=>x>0).reverse();if(L===3&&Math.random()<.5)parts=shuffle(parts);
    return{type:'num',prompt:'What number is this?',speak:`What is ${parts.join(' plus ')}?`,visual:`<div class="seq">${parts.join(' + ')} = <span class="blank">?</span></div>`,answer:String(n),key:`e${n}`,
      hint:'Put each part in its place: hundreds, then tens, then ones.',explain:`${parts.join(' + ')} = ${n}. That is ${placeWords(n)}.`};
  }
  if(k==='compare'){
    let b;const r=Math.random();
    if(r<.15)b=n;else if(r<.55&&n>=100){const d=String(n).split('');[d[1],d[2]]=[d[2],d[1]];b=+d.join('');if(b===n)b=n+rnd(1,9)}else b=n+(Math.random()<.5?-1:1)*rnd(1,L===1?9:40);
    b=Math.max(10,Math.min(999,b));const ans=n>b?'>':n<b?'<':'=';
    return{type:'mc',prompt:'Which sign goes in the box?',speak:`Which sign goes between ${n} and ${b}? Greater than, less than, or equal?`,visual:`<div class="cmp"><span>${n}</span><span class="box"></span><span>${b}</span></div>`,
      options:['<','>','='],labels:{'<':'&lt;  less than','>':'&gt;  greater than','=':'=  equal to'},answer:ans,key:`c${n}${b}`,
      hint:'Compare the biggest place first. The open mouth of the sign eats the bigger number.',
      explain:ans==='='?`They are the same number, so use =.`:`${Math.max(n,b)} is bigger than ${Math.min(n,b)}, so ${n} ${ans} ${b}.`};
  }
  if(k==='more'){
    const step=L===1?10:pick([10,100]);const up=Math.random()<.5;let m=n;if(!up&&m-step<0)m+=step;if(up&&m+step>999)m-=step;const res=up?m+step:m-step;
    return{type:'num',prompt:`What is <b>${step} ${up?'more':'less'}</b> than ${m}?`,speak:`What is ${step} ${up?'more':'less'} than ${m}?`,answer:String(res),key:`m${m}${step}${up}`,
      hint:`Only the ${step===10?'tens':'hundreds'} digit changes. Make it one ${up?'bigger':'smaller'}.`,explain:`${m} ${up?'+':'−'} ${step} = ${res}.`};
  }
  const step=L===1?pick([2,5,10]):pick([5,10,100]);const start=step===100?rnd(1,5)*100+rnd(0,9)*(L===3?10:0):step*rnd(1,step===2?20:12);
  const seq=[0,1,2,3].map(i=>start+i*step),ans=start+4*step;
  return{type:'num',prompt:`Count by <b>${step}s</b>. What comes next?`,speak:`Count by ${step}s. ${seq.join(', ')}. What comes next?`,visual:`<div class="seq">${seq.map(x=>`<span>${x},</span>`).join('')}<span class="blank">?</span></div>`,answer:String(ans),key:`s${start}${step}`,
    hint:`Each number is ${step} more than the one before.`,explain:`${seq[3]} + ${step} = ${ans}.`};
}
const COINS={q:{v:25,name:'quarter',r:25,fill:'--coin-silver',edge:'--coin-silver-edge'},d:{v:10,name:'dime',r:18,fill:'--coin-silver',edge:'--coin-silver-edge'},n:{v:5,name:'nickel',r:21,fill:'--coin-silver',edge:'--coin-silver-edge'},p:{v:1,name:'penny',r:19,fill:'--coin-copper',edge:'--coin-copper-edge'}};
function coinSVG(k,showVal){const c=COINS[k],s=c.r*2+6;return `<div class="coin"><svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><circle cx="${s/2}" cy="${s/2}" r="${c.r}" fill="var(${c.fill})" stroke="var(${c.edge})" stroke-width="3"/><circle cx="${s/2}" cy="${s/2}" r="${c.r-5}" fill="none" stroke="var(${c.edge})" stroke-width="1" stroke-dasharray="2 2"/><text x="${s/2}" y="${s/2+5}" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="${c.r>20?15:13}" fill="#2a2a2a">${c.v}¢</text></svg><span>${c.name}</span></div>`}
function billSVG(){return `<div class="coin"><svg width="104" height="54" viewBox="0 0 104 54"><rect x="2" y="2" width="100" height="50" rx="5" fill="var(--bill)" stroke="var(--bill-edge)" stroke-width="3"/><ellipse cx="52" cy="27" rx="16" ry="17" fill="none" stroke="var(--bill-edge)" stroke-width="2"/><text x="52" y="34" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="20" fill="#1f3a22">$1</text><text x="12" y="17" font-family="Baloo 2, sans-serif" font-weight="800" font-size="12" fill="#1f3a22">1</text><text x="86" y="46" font-family="Baloo 2, sans-serif" font-weight="800" font-size="12" fill="#1f3a22">1</text></svg><span>dollar</span></div>`}
const fmtMoney=c=>`$${Math.floor(c/100)}.${String(c%100).padStart(2,'0')}`;
function genMoney(L){
  let cnt,bills=0,total;
  for(let t=0;t<50;t++){
    if(L===1)cnt={q:0,d:rnd(0,3),n:rnd(0,3),p:rnd(0,4)};
    else if(L===2)cnt={q:rnd(1,3),d:rnd(0,3),n:rnd(0,2),p:rnd(0,4)};
    else{cnt={q:rnd(0,3),d:rnd(0,3),n:rnd(0,1),p:rnd(0,4)};bills=rnd(1,2)}
    total=bills*100+Object.entries(cnt).reduce((s,[k,c])=>s+COINS[k].v*c,0);
    const nCoins=Object.values(cnt).reduce((a,b)=>a+b,0);
    if(nCoins>=2&&(L===3||total<=99))break;
  }
  let items=[];for(let i=0;i<bills;i++)items.push(billSVG());['q','d','n','p'].forEach(k=>{for(let i=0;i<cnt[k];i++)items.push(coinSVG(k))});
  let run=0,steps=[];for(let i=0;i<bills;i++){run+=100;steps.push(fmtMoney(run))}['q','d','n','p'].forEach(k=>{for(let i=0;i<cnt[k];i++){run+=COINS[k].v;steps.push(bills?fmtMoney(run):run+'¢')}});
  const explain=`Start with the biggest one and count on: ${steps.join(', ')}. That makes ${bills?fmtMoney(total):total+'¢'}.`;
  const hint=`Count the ${bills?'dollars':'biggest coins'} first. Quarters are 25¢, dimes 10¢, nickels 5¢, pennies 1¢.`;
  const visual=`<div class="coins">${items.join('')}</div>`;
  if(L<3)return{type:'num',unit:'¢',prompt:'How much money is here?',speak:'How much money is here? Count the coins.',visual,answer:String(total),key:'m'+JSON.stringify(cnt),hint,explain};
  const opts=new Set([fmtMoney(total)]);for(const d of shuffle([10,-10,25,-25,5,-5,100,-100,1])){if(opts.size>=4)break;const v=total+d;if(v>0)opts.add(fmtMoney(v))}
  return{type:'mc',prompt:'How much money is here?',speak:'How much money is here?',visual,options:shuffle([...opts]),answer:fmtMoney(total),key:'m'+bills+JSON.stringify(cnt),hint,explain};
}
function clockSVG(h,m){
  const hr=((h%12)+m/60)*30,mn=m*6;let t='';
  for(let i=0;i<60;i++){const a=i*6*Math.PI/180,r1=i%5?41:38;t+=`<line x1="${(Math.sin(a)*r1).toFixed(2)}" y1="${(-Math.cos(a)*r1).toFixed(2)}" x2="${(Math.sin(a)*44).toFixed(2)}" y2="${(-Math.cos(a)*44).toFixed(2)}" stroke="#1B2744" stroke-width="${i%5?0.8:1.8}"/>`}
  for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;t+=`<text x="${(Math.sin(a)*29).toFixed(2)}" y="${(-Math.cos(a)*29+3.6).toFixed(2)}" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="700" font-size="10" fill="#1B2744">${i}</text>`}
  return `<div class="clock"><svg viewBox="-50 -50 100 100" role="img" aria-label="clock"><circle r="47" fill="var(--clock-face)" stroke="var(--math)" stroke-width="4"/>${t}
  <line x1="0" y1="0" x2="0" y2="-21" stroke="#1B2744" stroke-width="5" stroke-linecap="round" transform="rotate(${hr})"/>
  <line x1="0" y1="0" x2="0" y2="-35" stroke="#C9483A" stroke-width="3" stroke-linecap="round" transform="rotate(${mn})"/>
  <circle r="3" fill="#1B2744"/></svg></div>`;
}
const fmtTime=(h,m)=>`${h}:${String(m).padStart(2,'0')}`;
const wrapH=h=>((h-1+12)%12)+1;
function genTime(L){
  const h=rnd(1,12),m=L===1?pick([0,30]):L===2?pick([0,15,30,45]):5*rnd(0,11);
  const ans=fmtTime(h,m),k=m/5||12;
  const opts=new Set([ans]);
  const cands=[fmtTime(wrapH(h+1),m),fmtTime(wrapH(h-1),m),fmtTime(k,(h*5)%60),fmtTime(h,(m+30)%60),fmtTime(h,(m+15)%60),fmtTime(h,(m+45)%60),fmtTime(wrapH(h+1),(m+30)%60)];
  for(const c of shuffle(cands)){if(opts.size>=4)break;opts.add(c)}
  const hint=m===0?'The long hand on 12 means o\'clock. Look where the short hand points.':`The short hand tells the hour. The long hand: count by 5s from the 12.`;
  const explain=m===0?`The short hand points to ${h} and the long hand points to 12. It's ${h} o'clock: ${ans}.`:`The short hand is just past ${h}, so the hour is ${h}. The long hand points to ${k}, and ${k} × 5 = ${m} minutes. It's ${ans}.`;
  if(L>=2&&[15,30,45].includes(m)&&Math.random()<.3){
    const phrase=m===15?`quarter past ${h}`:m===30?`half past ${h}`:`quarter to ${wrapH(h+1)}`;
    return{type:'mc',prompt:`Which time is <b>${phrase}</b>?`,speak:`Which time is ${phrase}?`,options:shuffle([...opts]),answer:ans,key:`tp${h}${m}`,
      hint:'Quarter past means 15 minutes after. Half past means 30. Quarter to means 15 minutes before the next hour.',explain:`${phrase[0].toUpperCase()+phrase.slice(1)} is ${ans}.`};
  }
  return{type:'mc',prompt:'What time does the clock show?',speak:'What time does the clock show?',visual:clockSVG(h,m),options:shuffle([...opts]),answer:ans,key:`t${h}${m}`,hint,explain};
}

/* ---------- READING ---------- */
const SIGHT=[
 [1,'was','The dog ___ very sleepy.',['saw','way','wax']],
 [1,'saw','I ___ a big frog in the pond.',['was','sew','raw']],
 [1,'they','Mom said ___ can come over after lunch.',['then','them','that']],
 [1,'then','First we eat, and ___ we play.',['than','them','they']],
 [1,'them','I gave ___ each a cookie.',['then','they','the']],
 [1,'went','We ___ to the zoo on Sunday.',['want','when','wet']],
 [1,'want','Do you ___ to play tag?',['went','what','wait']],
 [1,'what','___ is your favorite color?',['want','that','went']],
 [1,'said','"Good morning!" ___ the teacher.',['sad','side','seed']],
 [1,'come','Can you ___ to my party?',['came','some','cone']],
 [1,'from','This card is ___ Grandma.',['form','for','frog']],
 [1,'of','I ate a bowl ___ soup.',['off','on','if']],
 [2,'where','___ did I put my shoes?',['were','wear','here']],
 [2,'were','We ___ late for the bus.',['where','wear','we']],
 [2,'there','Put the box over ___.',['three','these','their']],
 [2,'their','The kids rode ___ bikes to school.',['there','they','then']],
 [2,'these','Are ___ your socks?',['there','three','then']],
 [2,'could','I ___ not find my pencil.',['cold','cloud','card']],
 [2,'would','___ you like some juice?',['wood','world','word']],
 [2,'which','___ hat do you like best?',['witch','wish','with']],
 [2,'first','Sam was ___ in line.',['fast','frost','fist']],
 [2,'goes','The train ___ very fast.',['does','gets','goose']],
 [2,'does','What sound ___ a cow make?',['goes','dose','dogs']],
 [2,'many','How ___ apples are in the bag?',['may','money','man']],
 [3,'because','I wore a coat ___ it was cold.',['became','before','begin']],
 [3,'before','Wash your hands ___ you eat.',['because','behind','became']],
 [3,'very','The soup is ___ hot.',['every','ever','vary']],
 [3,'every','I read a book ___ night.',['very','ever','even']],
 [3,'always','My cat ___ sleeps on my bed.',['away','around','alone']],
 [3,'thought','I ___ it would rain today.',['though','through','taught']],
 [3,'through','The ball went ___ the window.',['though','thought','threw']],
 [3,'laugh','Funny jokes make me ___.',['light','large','lunch']],
 [3,'friend','Leo is my best ___.',['fried','find','front']],
 [3,'people','Lots of ___ came to the game.',['purple','puddle','paper']],
 [3,'write','Please ___ your name at the top.',['right','white','wrote']],
 [3,'know','Do you ___ the answer?',['now','no','knee']],
];
function genSight(L){
  const pool=SIGHT.filter(x=>x[0]<=L&&x[0]>=Math.max(1,L-1));const [,w,s,alt]=pick(pool);
  const full=s.replace('___',w),shown=s.replace('___','<span class="gap"></span>');
  const cap=s.startsWith('___');const opts=[w,...alt].map(x=>cap?x[0].toUpperCase()+x.slice(1):x);
  return{type:'mc',prompt:'Pick the word that fits.',speak:full,visual:`<div class="sentence">${shown}</div>`,options:shuffle(opts),answer:opts[0],key:'s'+w,
    hint:'Read the whole sentence with each word. Which one makes sense?',explain:`"${opts[0]}" fits: ${full}`};
}
const SPELL=[
 [1,'went','We went to the store.'],[1,'jump','Frogs can jump high.'],[1,'help','Can you help me?'],[1,'must','You must wear a helmet.'],[1,'from','This gift is from Dad.'],[1,'have','I have two cats.'],[1,'said','She said hello.'],[1,'what','What time is it?'],[1,'they','They are my friends.'],[1,'come','Please come inside.'],[1,'play','Let\'s play outside.'],[1,'like','I like pizza.'],[1,'make','We can make a card.'],[1,'fish','The fish swims fast.'],[1,'shop','We shop for food.'],
 [2,'rain','The rain made puddles.'],[2,'boat','The boat floats on the lake.'],[2,'keep','Keep your room clean.'],[2,'night','The moon shines at night.'],[2,'green','Grass is green.'],[2,'train','The train is very long.'],[2,'light','Turn on the light.'],[2,'snow','Snow is cold and white.'],[2,'smile','You have a nice smile.'],[2,'stone','I found a smooth stone.'],[2,'sheep','The sheep say baa.'],[2,'teeth','Brush your teeth.'],[2,'chair','Sit in the chair.'],[2,'clean','My hands are clean.'],
 [3,'because','I smiled because I was happy.'],[3,'friend','Leo is my friend.'],[3,'again','Let\'s play that game again.'],[3,'people','Many people ride the bus.'],[3,'laugh','Clowns make me laugh.'],[3,'would','Would you like a snack?'],[3,'write','I can write my name.'],[3,'know','I know how to swim.'],[3,'thought','I thought about my dog.'],[3,'enough','Do we have enough chairs?'],[3,'every','I brush my teeth every day.'],[3,'their','The kids hung up their coats.'],[3,'school','I ride the bus to school.'],[3,'answer','I know the answer.'],
];
function genSpell(L){
  const pool=SPELL.filter(x=>x[0]<=L&&x[0]>=Math.max(1,L-1));const [,w,s]=pick(pool);
  const blanked=s.replace(new RegExp('\\b'+w+'\\b','i'),'<span class="gap"></span>');
  return{type:'text',prompt:'Listen, then spell the word.',speak:`${w}. ${s} ${w}.`,visual:`<div class="sentence">${blanked}</div>`,answer:w,key:'p'+w,word:w,
    hint:`It starts with "${w[0]}" and has ${w.length} letters.`,explain:`It's spelled ${w.split('').join(' - ')}.`};
}
const RHYME=[['cat','hat','bat','mat','sat'],['pig','big','dig','wig'],['top','hop','mop','stop'],['sun','run','fun','bun'],['cake','lake','bake','snake'],['king','ring','sing','wing'],['sock','rock','clock','lock'],['rain','train','chain','brain'],['bell','shell','well','smell'],['book','look','cook','hook'],['night','light','bright','kite']];
const SYL=[['dog',1],['jump',1],['cake',1],['fish',1],['school',1],['rabbit',2],['pencil',2],['sunshine',2],['happy',2],['monkey',2],['water',2],['garden',2],['tiger',2],['banana',3],['elephant',3],['butterfly',3],['computer',3],['tomato',3],['family',3],['dinosaur',3],['watermelon',4],['helicopter',4],['caterpillar',4],['alligator',4]];
const VOW=[['cake','a',1],['cat','a',0],['bike','i',1],['sit','i',0],['hope','o',1],['hop','o',0],['cute','u',1],['cup','u',0],['feet','e',1],['bed','e',0],['rain','a',1],['boat','o',1],['tape','a',1],['tap','a',0],['kite','i',1],['kit','i',0],['bug','u',0],['seed','e',1]];
const COMP=[['sun','flower'],['rain','bow'],['foot','ball'],['cup','cake'],['bed','room'],['snow','man'],['butter','fly'],['star','fish'],['back','pack'],['play','ground'],['tooth','brush'],['air','plane'],['pan','cake'],['sea','shell']];
const NONCOMP=['rabbit','pencil','garden','happy','water','tiger','monkey','yellow','window','kitten'];
const AFF=[['un','happy'],['un','kind'],['un','safe'],['un','fair'],['re','tell'],['re','read'],['re','build'],['re','fill'],['ful','care'],['ful','help'],['ful','color'],['ful','joy'],['less','fear'],['less','care'],['less','sleep'],['less','end']];
const AFFM={un:b=>`not ${b}`,re:b=>`${b} again`,ful:b=>`full of ${b}`,less:b=>`without ${b}`};
const AFFSAY={un:'The prefix un- means not',re:'The prefix re- means again',ful:'The suffix -ful means full of',less:'The suffix -less means without'};
const SHORTEX={a:'apple',e:'egg',i:'igloo',o:'octopus',u:'umbrella'};
function genPhonics(L){
  const kinds=L===1?['rhyme','vowel','syl']:L===2?['rhyme','vowel','syl','comp']:['syl','comp','affix','affix','rhyme','vowel'];
  const k=pick(kinds);
  if(k==='rhyme'){
    const fam=pick(L<3?RHYME.slice(0,10):RHYME);const [w,a]=shuffle(fam);const others=shuffle(RHYME.filter(f=>f!==fam)).slice(0,3).map(f=>pick(f));
    const opts=shuffle([a,...others]);
    return{type:'mc',prompt:`Which word rhymes with <b>${w}</b>?`,speak:`Which word rhymes with ${w}? ${opts.join('. ')}.`,options:opts,answer:a,key:'r'+w+a,
      hint:`Say "${w}" out loud. Listen to the ending sound.`,explain:`"${w}" and "${a}" end with the same sound, so they rhyme.`};
  }
  if(k==='syl'){
    const max=L+1;const [w,c]=pick(SYL.filter(x=>x[1]<=max));const opts=['1','2','3','4'].slice(0,Math.max(3,max));
    return{type:'mc',prompt:`How many syllables are in <b>${w}</b>?`,speak:`How many syllables are in the word ${w}? Clap it out.`,options:opts,answer:String(c),key:'y'+w,
      hint:'Clap it out! Each clap is one syllable. Your chin drops once for each one.',explain:`"${w}" has ${c} syllable${c>1?'s':''}.`};
  }
  if(k==='vowel'){
    const [w,v,long]=pick(VOW);const team=w.match(/ai|oa|ee/);
    let why=long?(w.endsWith('e')&&!team?`The e at the end is silent, and it makes the ${v} say its name.`:`The vowels "${team?team[0]:''}" team up to make the long ${v} sound.`):`The ${v} makes its short sound, like in "${SHORTEX[v]}".`;
    return{type:'mc',prompt:`Does <b>${w}</b> have a long vowel or a short vowel?`,speak:`Does ${w} have a long vowel sound or a short vowel sound? ${w}.`,options:['Long vowel','Short vowel'],answer:long?'Long vowel':'Short vowel',key:'v'+w,
      hint:'A long vowel says its own name, like the a in "cake". A short vowel sounds like the a in "apple".',explain:why};
  }
  if(k==='comp'){
    const [a,b]=pick(COMP);
    if(Math.random()<.5){const others=shuffle(COMP.filter(x=>x[0]!==a)).slice(0,3).map(x=>x.join(''));const opts=shuffle([a+b,...others]);
      return{type:'mc',prompt:`<b>${a} + ${b}</b> makes which word?`,speak:`${a} plus ${b} makes which word?`,options:opts,answer:a+b,key:'k'+a,
        hint:'Put the two small words together.',explain:`${a} + ${b} = ${a+b}. A compound word is two words joined together.`}}
    const opts=shuffle([a+b,...shuffle(NONCOMP).slice(0,3)]);
    return{type:'mc',prompt:'Which one is a <b>compound word</b>?',speak:`Which one is a compound word? ${opts.join('. ')}.`,options:opts,answer:a+b,key:'K'+a,
      hint:'Look for a word you can split into two real words.',explain:`"${a+b}" is made of "${a}" and "${b}".`};
  }
  const [p,b]=pick(AFF);const w=p==='un'||p==='re'?p+b:b+p;const opts=shuffle(Object.keys(AFFM).map(x=>AFFM[x](b)));
  return{type:'mc',prompt:`What does <b>${w}</b> mean?`,speak:`What does ${w} mean?`,options:opts,answer:AFFM[p](b),key:'a'+w,
    hint:`Find the small word "${b}". Then look at the part added to it.`,explain:`${AFFSAY[p]}, so "${w}" means ${AFFM[p](b)}.`};
}

/* ---------- STORIES ---------- */
const STORIES=[
 {id:'kite',title:'The Runaway Kite',len:'Short',text:[
  'Maya had a red kite with a long blue tail. On Saturday the wind was strong, so she ran to the park with her dad.',
  'Maya let the string out a little at a time. The kite went up, up, up. It danced over the pond like a bird.',
  'Then a big gust of wind pulled hard. Snap! The string broke. The kite flew away and landed in a tall oak tree.',
  'Maya felt like crying. Her dad said, "Let\'s ask for help." A park worker named Mr. Jones had a long pole with a hook. He wiggled the pole, and the kite fell softly into Maya\'s arms.',
  '"Thank you!" Maya said. That night, she tied a new, stronger string to her kite.'],
  qs:[['What color was Maya\'s kite?',['Red','Blue','Green','Yellow'],'The story says Maya had a red kite with a long blue tail.'],
   ['Why did the kite fly away?',['The string broke','Maya let go','Dad cut the string','A bird took it'],'A big gust pulled hard. "Snap! The string broke."'],
   ['How did Mr. Jones help?',['He used a long pole with a hook','He climbed the tree','He bought a new kite','He called the fire truck'],'Mr. Jones wiggled a long pole with a hook until the kite fell.'],
   ['The kite "danced over the pond." What does that mean?',['It moved around in the air','It fell in the water','It was broken','It played music'],'Dancing means moving around. The kite was swooping in the wind.'],
   ['What did Maya do at the end?',['Tied a new, stronger string to her kite','Threw her kite away','Went swimming in the pond','Gave her kite to Mr. Jones'],'That night, she tied a new, stronger string to her kite.']]},
 {id:'feeder',title:'Sam\'s Bird Feeder',len:'Short',text:[
  'Sam wanted to see more birds in his backyard, so he decided to make a bird feeder.',
  'First, he washed out an old milk carton. Next, his mom helped him cut a big window in one side. Then Sam poked a hole near the bottom and pushed a stick through it. The stick would be a perch where birds could stand.',
  'After that, Sam filled the bottom of the carton with seeds. Last, he tied a string to the top and hung the feeder on a low branch.',
  'Sam waited by the window. For a long time, nothing happened. The next morning, two little sparrows were sitting on the perch, eating seeds. Sam smiled. His hard work had paid off.'],
  qs:[['What did Sam do first?',['Washed out an old milk carton','Filled it with seeds','Hung it on a branch','Cut a window'],'The story says "First, he washed out an old milk carton."'],
   ['What is a perch?',['A place where a bird can stand','A kind of seed','A window','A bird\'s nest'],'The story tells us: the stick would be a perch where birds could stand.'],
   ['What did Sam do right after he filled the carton with seeds?',['Tied a string on it and hung it up','Washed the carton','Poked a hole in it','Went to sleep'],'"After that" he filled it. "Last," he tied a string and hung it up.'],
   ['"His hard work had paid off" means...',['His work turned out the way he hoped','Someone gave him money','He was very tired','He had to pay for the seeds'],'The birds came, so his work worked out.']]},
 {id:'race',title:'Ravi\'s Big Race',len:'Medium',text:[
  'Ravi practiced running every day after school. He wanted to win the race on Field Day.',
  'When the whistle blew, Ravi zoomed ahead. He was in first place! Then he heard a cry behind him. His friend Leo had tripped and was sitting on the grass, holding his knee.',
  'Ravi stopped. He could keep running and win, or he could help his friend. Ravi ran back and helped Leo stand up. Together they walked to the finish line.',
  'They came in last. But the whole class clapped and cheered for them. Leo said, "You\'re a true friend." Ravi did not win a ribbon that day, but he felt proud.'],
  qs:[['Why did Ravi practice every day?',['He wanted to win the Field Day race','His coach made him','To get to school faster','To race a dog'],'"He wanted to win the race on Field Day."'],
   ['What happened to Leo?',['He tripped and hurt his knee','He won the race','He lost his shoe','He went home'],'Leo tripped and sat on the grass holding his knee.'],
   ['How did Ravi feel at the end?',['Proud','Angry','Sleepy','Scared'],'The last sentence says he felt proud.'],
   ['What lesson does this story teach?',['Helping a friend matters more than winning','Always run as fast as you can','Field Day is no fun','Races are boring'],'Ravi chose to help Leo, and that made him proud even without a ribbon.']]},
 {id:'owls',title:'Owls at Night',len:'Medium',text:[
  'Most birds sleep when it gets dark, but many owls wake up. Owls are nocturnal. That means they are awake at night and sleep during the day.',
  'Owls have very big eyes. Their eyes help them see in the dark. But an owl cannot move its eyes around like you can. Instead, it turns its whole head. Some owls can turn their heads almost all the way around!',
  'Owls also have great ears. They can hear a tiny mouse moving under the leaves.',
  'When an owl flies, it is almost silent. Its soft feathers do not make a whooshing sound. The mouse never hears the owl coming.'],
  qs:[['What does nocturnal mean?',['Awake at night and asleep in the day','Very fast','Lives in the water','Eats only plants'],'The story says: "That means they are awake at night and sleep during the day."'],
   ['Why does an owl turn its whole head?',['It cannot move its eyes around','It is tired','To hear better','To show off'],'An owl cannot move its eyes like you can, so it turns its head.'],
   ['What helps an owl fly quietly?',['Its soft feathers','Its big eyes','Its long legs','Its sharp beak'],'Its soft feathers do not make a whooshing sound.'],
   ['What is this passage mostly about?',['How owls are made for hunting at night','How to build a birdhouse','Why mice like leaves','A lost owl finding home'],'Every part tells how owls see, hear and fly at night.']]},
 {id:'beans',title:'The Class Bean Plants',len:'Longer',text:[
  'Ms. Carter\'s class planted bean seeds in paper cups. Each student wrote their name on a cup, filled it with soil, and pushed a seed down about as deep as a finger.',
  'The class put the cups by a sunny window. Every other day, they gave the seeds a little water. Not too much! Ms. Carter said too much water can make seeds rot.',
  'After five days, a tiny green loop poked out of the soil in Nora\'s cup. Soon every cup had a sprout. The class used rulers to measure the plants each Friday.',
  'By the end of the month, Diego\'s bean plant was 9 inches tall. It was the tallest in the class. Now it needed a stick to lean on as it kept growing.'],
  qs:[['Where did the class put the cups?',['By a sunny window','In a dark closet','Outside in the rain','In the fridge'],'"The class put the cups by a sunny window."'],
   ['Why shouldn\'t you give seeds too much water?',['It can make them rot','They grow too big','They turn blue','The cups get heavy'],'Ms. Carter said too much water can make seeds rot.'],
   ['Whose seed sprouted first?',['Nora\'s','Diego\'s','Ms. Carter\'s','Sam\'s'],'After five days, a green loop poked out of Nora\'s cup.'],
   ['How tall was Diego\'s plant at the end of the month?',['9 inches','5 inches','1 finger','12 feet'],'"Diego\'s bean plant was 9 inches tall."'],
   ['How did the class measure the plants?',['With rulers every Friday','By guessing','With a scale','With their hands every day'],'They used rulers to measure the plants each Friday.']]},
 {id:'bees',title:'Busy Bees',len:'Longer',text:[
  'A honeybee colony is like a busy town. One queen bee lays all the eggs. Thousands of worker bees do the other jobs.',
  'Some workers fly from flower to flower to collect a sweet juice called nectar. They carry it home in a special stomach. Back at the hive, they pass the nectar to other bees, who chew it and put it into wax cells.',
  'Then the bees fan the nectar with their wings. The fanning dries out the water, and the thick, sticky nectar slowly turns into honey. Finally, the bees cover each cell with a wax cap to keep the honey safe.',
  'Bees need the honey for food in winter, when there are no flowers. One bee makes only a tiny bit of honey in its whole life, so every jar of honey takes a lot of teamwork.'],
  qs:[['What is nectar?',['A sweet juice from flowers','A kind of wax','The queen bee','A bee\'s wing'],'Bees collect "a sweet juice called nectar" from flowers.'],
   ['Why do bees fan the nectar?',['To dry out the water so it becomes honey','To keep cool','To wake the queen','To chase away birds'],'The fanning dries out the water, and the nectar turns into honey.'],
   ['What do the bees do last?',['Cover each cell with a wax cap','Collect nectar','Chew the nectar','Lay eggs'],'"Finally, the bees cover each cell with a wax cap."'],
   ['Why do bees need honey?',['For food in winter when there are no flowers','To build the hive','To feed the flowers','To make wax caps'],'Bees need honey for food in winter, when there are no flowers.'],
   ['Why does the author say a colony is like a busy town?',['Many bees each have a job','Bees drive little cars','Bees live in houses','Towns are full of honey'],'In a town, lots of people do different jobs. The bees do too.']]},
];

/* ---------- state + storage ---------- */
/* Each kid gets a separate copy on this device, labeled with the kid's random key. */
let kidKey=null;
const LSKEY=()=>'study-trail-v1:'+kidKey;
const fresh=()=>({v:1,stars:0,streak:0,lastDay:null,days:[],skills:{},rounds:[],missed:[],stories:{},log:{},settings:{roundLen:10,rate:0.95,voice:''},updatedAt:0});
/* Work log by date. Days from before the log existed are rebuilt from the finished rounds that were saved. */
function logFromRounds(s){const L={},day=d=>L[d]||(L[d]={skills:{},rounds:0,stars:0,old:true});(s.days||[]).forEach(d=>day(d));
  (s.rounds||[]).forEach(r=>{const e=day(r.d),k=e.skills[r.skill]||(e.skills[r.skill]={n:0,right:0});k.n+=r.total;k.right+=r.right;e.rounds++;e.stars+=r.stars||0});return L}
function dayLog(){const t=todayStr(),L=state.log;if(!L[t]){L[t]={skills:{},rounds:0,stars:0};Object.keys(L).sort().slice(0,-400).forEach(k=>{delete L[k]})}return L[t]}
function normalize(s){if(s&&!s.log)s.log=logFromRounds(s);const f=fresh();s=Object.assign(f,s||{});s.settings=Object.assign(fresh().settings,s.settings||{});const R={0.7:0.8,0.85:0.95,1:1.05};if(R[s.settings.rate])s.settings.rate=R[s.settings.rate];return s}
let state=fresh();
function loadKid(){kidKey=Cloud.kid;state=fresh();try{const raw=localStorage.getItem(LSKEY());if(raw)state=normalize(JSON.parse(raw))}catch(e){}round=null;resetArm=false;go('home')}
function saveLocal(){if(!kidKey)return;try{localStorage.setItem(LSKEY(),JSON.stringify(state))}catch(e){}}
/* ---------- cloud sync (Supabase, see cloud.js) ----------
   Every change saves to this device first (instant, works offline), then to
   the cloud 0.8 s later. Between devices, the newest progress wins. */
let cloudOn=false,saving=false,dirty=false,saveTimer=null,syncMode='local';
function persist(){state.updatedAt=Date.now();saveLocal();if(!cloudOn)return;clearTimeout(saveTimer);saveTimer=setTimeout(flush,800)}
function adopt(remote){state=normalize(JSON.parse(JSON.stringify(remote)));saveLocal();refreshIdle()}
function expired(){cloudOn=false;clearTimeout(saveTimer);syncMode='local';if(typeof PinScreen!=='undefined')PinScreen.lock('Time to type your secret code again.')}
async function flush(){
  if(!cloudOn)return;if(saving){dirty=true;return}saving=true;
  try{
    const r=await Cloud.save(JSON.parse(JSON.stringify(state)));
    if(r.ok)syncMode='cloud';
    else if(r.error==='stale'&&r.progress){adopt(r.progress);syncMode='cloud'}  /* another device saved newer progress */
    else if(r.error==='expired')expired();
  }catch(e){syncMode='local'}  /* offline: it's still saved on this device, and retried on the next change */
  finally{saving=false;if(dirty){dirty=false;flush()}}
}
async function pull(){
  if(!cloudOn||saving)return;
  const who=kidKey;
  try{
    const r=await Cloud.load();
    if(who!==kidKey||!cloudOn)return;  /* someone else signed in while we waited */
    if(!r.ok){if(r.error==='expired')expired();return}
    const remote=r.progress;
    if(remote&&(remote.updatedAt||0)>(state.updatedAt||0))adopt(remote);
    else if(state.updatedAt&&(!remote||(remote.updatedAt||0)<state.updatedAt))flush();
    syncMode='cloud';
  }catch(e){syncMode='local'}
}
async function initStore(){
  if(!Cloud.configured||!Cloud.token)return;
  if(kidKey!==Cloud.kid)loadKid();  /* same kid coming back keeps their place */
  cloudOn=true;await pull();
}
/* Save, forget who was signed in, and reload so nothing carries over to the next kid. */
async function logOut(){
  hush();clearTimeout(saveTimer);
  if(cloudOn&&state.updatedAt)try{await Promise.race([Cloud.save(state),new Promise(r=>setTimeout(r,3000))])}catch(e){}
  Cloud.signOut();location.reload();
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pull()});  /* catch up when the iPad wakes */
window.addEventListener('online',()=>{if(cloudOn)flush()});
function refreshIdle(){updateTop();if(view==='home'||view==='parent'||view==='shelf')render()}
function skill(id){return state.skills[id]||(state.skills[id]={level:1,right:0,total:0,recent:[],run:0})}
function markDay(){
  const t=todayStr();if(state.lastDay===t)return;
  const y=new Date();y.setDate(y.getDate()-1);state.streak=state.lastDay===todayStr(y)?state.streak+1:1;state.lastDay=t;
  if(!state.days.includes(t))state.days.push(t);state.days=state.days.slice(-120);
}

/* ---------- UI plumbing ---------- */
let view='home',round=null,gateQ=null,resetArm=false;
function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2200)}
function updateTop(){$('#starPill').innerHTML=`${ICON.star}<span>${state.stars}</span><span class="sr"> stars</span>`;$('#streakPill').innerHTML=`${ICON.flame}<span>${state.streak||0}</span><span class="sr"> day streak</span>`}
function go(v){hush();view=v;render();window.scrollTo({top:0})}
function render(){updateTop();document.body.dataset.v=view;const app=$('#app');
  if(view==='home')app.innerHTML=homeView();
  else if(view==='quiz')app.innerHTML=quizView();
  else if(view==='shelf')app.innerHTML=shelfView();
  else if(view==='story')app.innerHTML=storyView();
  else if(view==='result')app.innerHTML=resultView();
  else if(view==='gate')app.innerHTML=gateView();
  else if(view==='parent')app.innerHTML=parentView();
  if(view==='quiz')setupPad();
  if(view==='quiz'){const i=$('#spellIn');if(i){i.value=round.q.typed||'';i.focus()}}
  if(view==='gate'){const i=$('#gateIn');if(i)i.focus()}
}
function glyph(id){if(SKILLS[id].glyph==='clock')return `<svg viewBox="-50 -50 100 100"><circle r="44" fill="var(--card)" stroke="currentColor" stroke-width="7"/><line x1="0" y1="0" x2="0" y2="-24" stroke="currentColor" stroke-width="8" stroke-linecap="round" transform="rotate(100)"/><line x1="0" y1="0" x2="0" y2="-34" stroke="currentColor" stroke-width="6" stroke-linecap="round" transform="rotate(270)"/></svg>`;return SKILLS[id].glyph}
function acc(sk){const r=sk.recent;return r.length?Math.round(100*r.filter(Boolean).length/r.length):null}
function suggestion(){
  const ids=Object.keys(SKILLS);const untried=ids.filter(id=>!state.skills[id]||!state.skills[id].total);
  if(untried.length)return{id:untried[0],why:'You haven\'t tried this one yet.'};
  let worst=null;ids.forEach(id=>{const a=acc(skill(id));if(a!==null&&(worst===null||a<worst.a))worst={id,a}});
  return{id:worst.id,why:'A little more practice will make this one easy.'};
}
function homeView(){
  const hr=new Date().getHours(),greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
  const sg=suggestion();
  const tiles=subj=>Object.entries(SKILLS).filter(([,s])=>s.subj===subj).map(([id,s])=>{const sk=state.skills[id];const L=sk?sk.level:1;const a=sk?acc(sk):null;
    return `<button class="tile" data-act="start" data-id="${id}"><div class="glyph">${glyph(id)}</div><div><b>${s.name}</b><span class="blurb">${s.blurb}</span></div><div class="lvl"><div class="pips">${[1,2,3].map(i=>`<i class="${i<=L?'on':''}"></i>`).join('')}</div>${a===null?'New':a+'%'}</div></button>`}).join('');
  return `<section class="hello"><div><h2>${greet}${Cloud.name?', '+esc(Cloud.name):''}!</h2><p>Pick something to practice. Right answers earn stars. In Adding, Subtracting and Word Problems, a right answer on any try counts!</p></div>
    <button class="pickday" data-act="start" data-id="${sg.id}">${ICON.star}<div><b>Try this: ${SKILLS[sg.id].name}</b><span>${sg.why}</span></div></button></section>
  <div class="subjects"><section class="subject math"><header><h3>Math</h3><span class="tag">6 trails</span></header><div class="tiles">${tiles('math')}</div></section>
  <section class="subject read"><header><h3>Reading</h3><span class="tag">4 trails</span></header><div class="tiles">${tiles('read')}</div></section></div>`;
}

/* ---------- rounds ---------- */
const GEN={add:genAdd,sub:genSub,word:genWord,place:genPlace,money:genMoney,time:genTime,spell:genSpell,sight:genSight,phonics:genPhonics};
function startSkill(id){
  if(id==='story'){go('shelf');return}
  round={skill:id,len:(id==='add'||id==='sub')?15:state.settings.roundLen,i:0, /* Adding & Subtracting: always 15 */
  results:[],stars:0,keys:new Set(),levelMsg:null,startLevel:skill(id).level};
  nextQ();go('quiz');speakQ();
}
function makeQ(){const L=skill(round.skill).level;const g=(WORDMIX[round.skill]&&round.i%4===3)?WORDMIX[round.skill]:GEN[round.skill]; /* every 4th question in Adding, Subtracting, Money is a word problem */
  let q;for(let t=0;t<25;t++){q=g(L);if(!round.keys.has(q.key))break}round.keys.add(q.key);return q}
function nextQ(){
  if(round.story){const s=round.story,raw=s.qs[round.i];const opts=shuffle(raw[1]);round.q={type:'mc',prompt:esc(raw[0]),speak:raw[0]+' '+opts.join('. ')+'.',options:opts,answer:raw[1][0],explain:raw[2],hint:'Look back at the story. Tap "Look back" to find the answer.',story:true}}
  else round.q=makeQ();
  Object.assign(round.q,{tries:0,wrongs:[],status:'ask',typed:'',strokes:[]});
}
function speakQ(){if(!round||!round.q)return;setTimeout(()=>{if(round&&round.q)say(round.q.speak)},250)}
const GOOD=['Great job!','You got it!','Super!','Nailed it!','Awesome thinking!','Way to go!'];
function answer(val){
  const q=round.q;if(q.status==='done')return;
  const norm=s=>String(s).trim().toLowerCase();
  const right=norm(val)===norm(q.answer);
  if(right){
    q.status='done';q.firstTry=q.tries===0;q.given=val;
    q.ok=q.firstTry||MULTI(round.skill); /* Adding, Subtracting & Word Problems: right on any of the 3 tries counts */
    if(q.ok){state.stars++;round.stars++}
    q.msg={cls:'good',h:pick(GOOD)+(q.ok?' +1 star':''),p:q.explain};
    say(q.ok?q.msg.h.replace(' +1 star',''):'You got it!');
  }else{
    q.tries++;q.wrongs.push(val);q.typed='';
    const maxTries=MULTI(round.skill)?3:2;
    if(q.tries>=maxTries||q.options&&q.options.length<=2){q.status='done';q.firstTry=false;q.given=val;q.msg={cls:'show',h:`The answer is ${esc(q.answer)}${q.unit||''}`,p:q.explain};say('Here is how to do it.')}
    else if(maxTries===3){const last=q.tries===2;q.status='retry';q.msg={cls:'retry',h:last?'Not quite. One more try!':'Not quite. Try again!',p:last?'Take your time and check each column again.':'Take a breath and give it another go.'};say(q.msg.h)}
    else{q.status='retry';q.msg={cls:'retry',h:'Almost! Try again.',p:q.hint};say('Almost! Try again.');}
  }
  if(q.status==='done')record(q);
  render();
}
function record(q){
  markDay();
  const id=round.skill,sk=skill(id);sk.total++;if(q.ok)sk.right++;sk.recent.push(!!q.ok);sk.recent=sk.recent.slice(-20);
  round.results.push(!!q.ok);
  const dl=dayLog(),ds=dl.skills[id]||(dl.skills[id]={n:0,right:0});ds.n++;if(q.ok){ds.right++;dl.stars++}
  if(!q.firstTry){const plain=(q.speak||'').slice(0,220);state.missed.unshift({d:todayStr(),skill:id,q:plain,given:String(q.wrongs[0]??q.given),answer:String(q.answer)+(q.unit||'')});state.missed=state.missed.slice(0,40)}
  if(!round.story){
    if(q.firstTry){sk.run=Math.max(sk.run,0)+1;if(sk.run>=4&&sk.level<3){sk.level++;sk.run=0;round.levelMsg=`Level up! ${SKILLS[id].name} is now at ${LEVEL_NAMES[sk.level]}.`;toast('Level up!')}}
    else if(q.ok){sk.run=Math.max(sk.run,0)} /* right on a later try: no level change either way */
    else{sk.run=Math.min(sk.run,0)-1;if(sk.run<=-2&&sk.level>1){sk.level--;sk.run=0}}
  }
  persist();
}
function advance(){
  round.i++;
  const len=round.story?round.story.qs.length:round.len;
  if(round.i>=len){finishRound();return}
  nextQ();render();speakQ();window.scrollTo({top:0});
}
function finishRound(){
  const right=round.results.filter(Boolean).length,total=round.results.length;
  round.bonus=total&&right/total>=.8?3:0;state.stars+=round.bonus;round.stars+=round.bonus;
  const dl=dayLog();dl.rounds++;dl.stars+=round.bonus;
  state.rounds.unshift({d:todayStr(),skill:round.skill,title:round.story?round.story.title:null,right,total,stars:round.stars});state.rounds=state.rounds.slice(0,100);
  if(round.story){const prev=state.stories[round.story.id]||0;state.stories[round.story.id]=Math.max(prev,right)}
  persist();go('result');
  say(right===total?`Perfect! ${right} out of ${total}!`:`You got ${right} out of ${total}. Nice work!`);
}
function quizView(){
  const q=round.q,s=SKILLS[round.skill],len=round.story?round.story.qs.length:round.len;
  const trail=Array.from({length:len},(_,i)=>{const r=round.results[i];return `<i class="${i<round.results.length?(r?'star':'done'):i===round.i?'cur':''}"></i>`}).join('');
  let ans='';
  if(q.type==='mc'){
    const long=q.options.some(o=>o.length>18);
    ans=`<div class="opts ${long?'one':''}">${q.options.map((o,i)=>{let c='';if(q.status==='done'&&o===q.answer)c='right';else if(q.wrongs.includes(o))c='wrong';return `<button class="opt ${c}" data-act="pick" data-i="${i}" ${q.status==='done'||q.wrongs.includes(o)?'disabled':''}>${q.labels?q.labels[o]:esc(o)}</button>`}).join('')}</div>`;
  }else if(q.type==='num'){
    const t=q.typed;
    ans=q.status==='done'?'':`<div class="entry"><div class="display ${t?'':'empty'}" aria-live="polite">${t?esc(t)+(q.unit||''):'?'}</div><div class="keypad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="key" data-act="key" data-k="${n}">${n}</button>`).join('')}<button class="key" data-act="key" data-k="del" aria-label="Erase">⌫</button><button class="key" data-act="key" data-k="0">0</button><button class="key go" data-act="key" data-k="ok">Check</button></div></div>`;
  }else{
    ans=q.status==='done'?'':`<form class="entry" data-form="spell" autocomplete="off"><div class="row"><button type="button" class="btn read small" data-act="hear">${ICON.speak} Hear the word</button>${canSpeak?'':'<button type="button" class="btn ghost small" data-act="peek">Peek at it</button>'}</div><label class="sr" for="spellIn">Type the word</label><input id="spellIn" class="spellin" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="20"><button class="btn" type="submit">Check</button></form>`;
  }
  const fb=q.msg?`<div class="feedback ${q.msg.cls}"><h4>${q.msg.h}</h4><p>${esc(q.msg.p)}</p></div>`:'';
  const look=round.story?`<details class="look"><summary>Look back at the story</summary>${round.story.text.map(p=>`<p>${esc(p)}</p>`).join('')}</details>`:'';
  const next=q.status==='done'?`<div class="nextrow"><button class="btn ${s.subj}" data-act="next">${round.i+1>=len?'See my stars':'Next'} ›</button></div>`:'';
  const usePad=!round.story&&(MULTI(round.skill)||q.word);
  const body=usePad?`<div class="work${next?' done':''}"><div class="workq">${q.visual?`<div class="visual">${q.visual}</div>`:''}${ans}</div>${padHTML(q)}<div class="fbrow">${fb}${next}</div></div>`:`${q.visual?`<div class="visual">${q.visual}</div>`:''}${ans}`;
  return `<div class="quizbar"><button class="btn ghost small" data-act="quit">${ICON.back} Quit</button><div class="qtitle">${round.story?esc(round.story.title):s.name}</div><div class="trail" aria-label="Question ${round.i+1} of ${len}">${trail}</div></div>
  <section class="qcard ${s.subj==='read'?'readq':''}"><div class="qhead"><div class="prompt${q.word?' wp':''}">${q.prompt}</div>${canSpeak?`<button class="say" data-act="sayq" aria-label="Read it to me">${ICON.speak}</button>`:''}</div>
  ${body}${usePad||!(fb||next)?'':`<div class="fbrow">${fb}${next}</div>`}${look}</section>`;
}

/* story screens */
function shelfView(){
  return `<div class="quizbar"><button class="btn ghost small" data-act="home">${ICON.back} Home</button><div class="qtitle">Story Time: pick a story</div></div>
  <div class="shelf">${STORIES.map(s=>{const best=state.stories[s.id];return `<button class="book" data-act="openstory" data-id="${s.id}"><span>${s.len} story · ${s.qs.length} questions</span><b>${esc(s.title)}</b>${best!==undefined?`<span class="done">Best: ${best} of ${s.qs.length}</span>`:'<span>Not read yet</span>'}</button>`}).join('')}</div>`;
}
let reading=false;
function storyView(){
  const s=round.story;
  const paras=s.text.map(p=>{const sents=(p.replace(/\b(Mr|Mrs|Ms|Dr)\./g,'$1\u2024').match(/[^.!?]+[.!?]+["']?\s*/g)||[p]).map(x=>x.replace(/\u2024/g,'.'));return `<p>${sents.map(se=>`<span class="sent" data-text="${esc(se.trim())}">${se.trim().split(/\s+/).map(w=>`<span class="w" data-w="${esc(w.replace(/[^A-Za-z']/g,''))}">${esc(w)}</span>`).join(' ')}</span>`).join(' ')}</p>`}).join('');
  return `<div class="quizbar"><button class="btn ghost small" data-act="shelf">${ICON.back} Stories</button></div>
  <article class="story"><h2>${esc(s.title)}</h2><div class="tools">${canSpeak?`<button class="btn read small" data-act="readall" id="readBtn">${ICON.speak} Read it to me</button>`:''}<button class="btn small" data-act="storyqs">I'm ready for questions ›</button></div>
  ${canSpeak?'<p class="tip">Stuck on a word? Tap it to hear it.</p>':''}${paras}
  <div class="row" style="justify-content:flex-start"><button class="btn" data-act="storyqs">I'm ready for questions ›</button></div></article>`;
}
function readAll(){
  if(reading){reading=false;hush();document.querySelectorAll('.sent.on').forEach(e=>e.classList.remove('on'));$('#readBtn')&&($('#readBtn').lastChild.textContent=' Read it to me');return}
  const sents=[...document.querySelectorAll('.story .sent')];let i=0;reading=true;hush();
  const b=$('#readBtn');if(b)b.lastChild.textContent=' Stop reading';
  const step=()=>{document.querySelectorAll('.sent.on').forEach(e=>e.classList.remove('on'));
    if(!reading||i>=sents.length||view!=='story'){reading=false;const bb=$('#readBtn');if(bb)bb.lastChild.textContent=' Read it to me';return}
    const el=sents[i];el.classList.add('on');try{el.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}
    const u=utter(el.dataset.text);u.onend=()=>{i++;step()};u.onerror=()=>{reading=false;step()};speechSynthesis.speak(u)};
  step();
}

function resultView(){
  const right=round.results.filter(Boolean).length,total=round.results.length,s=SKILLS[round.skill];
  const msg=right===total?'Perfect round!':right/total>=.8?'Fantastic work!':right/total>=.5?'Good job! Keep practicing.':'Nice try! Every round makes you stronger.';
  const stars=Array.from({length:Math.min(round.stars,20)},(_,i)=>`<span style="display:contents">${ICON.star.replace('<svg ',`<svg style="animation-delay:${i*80}ms" `)}</span>`).join('');
  return `<section class="result"><h2>${msg}</h2><div class="score">${right}<span class="muted" style="font-size:36px"> of ${total}</span></div><p class="muted" style="margin:0">${MULTI(round.skill)?'right':'right on the first try'}</p>
  <div class="starsrow">${stars||'<span class="muted">No stars this time. You\'ll get them next round!</span>'}</div>
  <p style="margin:0"><b>+${round.stars} star${round.stars===1?'':'s'}</b>${round.bonus?` (including a 3-star bonus for 80% or better)`:''}</p>
  ${round.levelMsg?`<div class="levelup">${esc(round.levelMsg)}</div>`:''}
  <div class="row"><button class="btn ${s.subj}" data-act="${round.story?'shelf':'again'}">${round.story?'Another story':'Play again'}</button><button class="btn ghost" data-act="home">Pick something else</button></div></section>`;
}

/* ---------- parent view ---------- */
function gateView(){if(!gateQ)gateQ=[rnd(6,9),rnd(6,9)];
  return `<form class="gate" data-form="gate"><h2>Grown-ups only</h2><p class="muted" style="margin:0">Answer to open the progress page.</p><label for="gateIn" class="big">${gateQ[0]} × ${gateQ[1]} = ?</label><input id="gateIn" inputmode="numeric" autocomplete="off"><div class="row"><button class="btn" type="submit">Open</button><button class="btn ghost" type="button" data-act="home">Back</button></div><p id="gateMsg" class="danger" style="margin:0"></p></form>`}
function status(sk){if(!sk||!sk.total)return '<span class="chip n">Not started</span>';const a=acc(sk);if(sk.recent.length<5)return '<span class="chip n">Just started</span>';if(a>=85&&sk.level===3)return '<span class="chip g">Mastered</span>';if(a>=70)return '<span class="chip g">Doing well</span>';if(a>=50)return '<span class="chip y">Growing</span>';return '<span class="chip r">Needs practice</span>'}
let logDay=null; /* null = today */
const toDate=d=>{const[y,m,x]=d.split('-').map(Number);return new Date(y,m-1,x)};
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
function dayTotals(e){const v=Object.values(e.skills);return{n:v.reduce((a,k)=>a+k.n,0),right:v.reduce((a,k)=>a+k.right,0)}}
function dayBody(){
  const d=logDay||todayStr(),e=state.log[d];
  const label=toDate(d).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+(d===todayStr()?' (today)':'');
  let out=`<p style="margin:12px 0 8px"><b>${esc(label)}</b></p>`;
  if(!e)out+='<p class="empty" style="margin:0">No practice on this day.</p>';
  else{const t=dayTotals(e);
    out+=t.n?`<div class="stats"><div class="stat"><div class="n">${t.n}</div><div class="l">Questions</div></div><div class="stat"><div class="n">${t.right}</div><div class="l">Right</div></div><div class="stat"><div class="n">${e.rounds}</div><div class="l">Rounds finished</div></div><div class="stat"><div class="n">${e.stars}</div><div class="l">Stars</div></div></div>
    <ul class="list" style="margin-top:8px">${Object.keys(SKILLS).filter(id=>e.skills[id]).map(id=>{const k=e.skills[id];return `<li><span><b>${SKILLS[id].name}</b></span><span class="meta">${plural(k.n,'question')} · ${k.right} right (${Math.round(100*k.right/k.n)}%)</span></li>`}).join('')}</ul>`:'<p class="empty" style="margin:0">Practiced on this day, but the amount was not saved.</p>';
    if(e.old&&t.n)out+='<p class="muted" style="margin:8px 0 0;font-size:14px">This day started before the daily log was added, so rounds that were not finished may be missing.</p>';
  }
  const days=Object.keys(state.log).sort().reverse().slice(0,31);
  if(days.length)out+=`<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">All recent practice days</summary><ul class="list">${days.map(x=>{const t=dayTotals(state.log[x]);return `<li style="align-items:center"><button class="btn ghost small" data-act="logday" data-d="${esc(x)}">${esc(toDate(x).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}))}</button><span class="meta">${t.n?`${plural(t.n,'question')} · ${t.right} right`:'Amount not saved'}</span></li>`}).join('')}</ul></details>`;
  return out;
}
function dayPanel(){return `<div class="panel"><h3>Work by day</h3><p class="muted" style="margin:0 0 8px;font-size:14px">Pick a date to see how much was done that day.</p><div class="row" style="justify-content:flex-start;align-items:center"><button class="btn ghost small" data-act="logstep" data-n="-1" aria-label="Day before">‹</button><input type="date" id="logDate" class="vsel" aria-label="Date" max="${todayStr()}" value="${logDay||todayStr()}"><button class="btn ghost small" data-act="logstep" data-n="1" aria-label="Day after">›</button></div><div id="logBody" aria-live="polite">${dayBody()}</div></div>`}
function showDay(d){if(!d||d>todayStr())d=todayStr();logDay=d;const i=$('#logDate');if(i&&i.value!==d)i.value=d;const b=$('#logBody');if(b)b.innerHTML=dayBody()}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='logDate')showDay(e.target.value)});
function parentView(){
  const total=Object.values(state.skills).reduce((s,k)=>s+k.total,0),right=Object.values(state.skills).reduce((s,k)=>s+k.right,0);
  const wk=[];for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);wk.push(todayStr(d))}const week=state.days.filter(d=>wk.includes(d)).length;
  const rows=Object.entries(SKILLS).map(([id,s])=>{const sk=state.skills[id];const a=sk?acc(sk):null;const cls=a===null?'':a>=70?'':a>=50?'mid':'low';
    return `<tr><td><b>${s.name}</b><br><span class="muted" style="font-size:13px">${s.subj==='math'?'Math':'Reading'}</span></td><td>${id==='story'?`${Object.keys(state.stories).length} of ${STORIES.length} read`:sk?`${sk.level} · ${LEVEL_NAMES[sk.level]}`:'—'}</td><td class="num">${a===null?'<span class="muted">—</span>':`<span class="bar"><i class="${cls}" style="width:${a}%"></i></span>${a}%`}</td><td class="num">${sk?sk.total:0}</td><td>${status(sk)}</td></tr>`}).join('');
  const strong=Object.entries(state.skills).filter(([,k])=>k.recent.length>=5&&acc(k)>=80).map(([id])=>SKILLS[id].name);
  const weak=Object.entries(state.skills).filter(([,k])=>k.recent.length>=5&&acc(k)<60).map(([id])=>SKILLS[id].name);
  const note=!total?'No practice yet. Results show up here after the first round.':`${strong.length?`Strong: ${strong.join(', ')}. `:''}${weak.length?`Worth more practice: ${weak.join(', ')}.`:'No weak spots right now.'}`;
  return `<div class="dash">
  <div class="quizbar"><button class="btn ghost small" data-act="home">${ICON.back} Back to practice</button><h2>${Cloud.name?esc(Cloud.name)+': progress':'Progress'}</h2></div>
  <div class="stats"><div class="stat"><div class="n">${state.stars}</div><div class="l">Stars</div></div><div class="stat"><div class="n">${state.streak||0}</div><div class="l">Day streak</div></div><div class="stat"><div class="n">${week}/7</div><div class="l">Days this week</div></div><div class="stat"><div class="n">${total}</div><div class="l">Questions</div></div><div class="stat"><div class="n">${total?Math.round(100*right/total)+'%':'—'}</div><div class="l">Right</div></div></div>
  <div class="panel"><h3>At a glance</h3><p style="margin:0">${esc(note)}</p></div>
  <div class="panel"><h3>Skills</h3><p class="muted" style="margin:0 0 8px;font-size:14px">Level moves up after 4 right in a row and down after 2 misses in a row. Accuracy is from the last 20 answers.</p><div class="tablewrap"><table><thead><tr><th>Skill</th><th>Level</th><th>Recent accuracy</th><th>Answered</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div></div>
  ${dayPanel()}
  <div class="panel"><h3>Recent rounds</h3>${state.rounds.length?`<ul class="list">${state.rounds.slice(0,12).map(r=>`<li><span><b>${SKILLS[r.skill].name}</b>${r.title?` · ${esc(r.title)}`:''}</span><span class="meta">${esc(r.d)} · ${r.right}/${r.total} right · +${r.stars} stars</span></li>`).join('')}</ul>`:'<p class="empty">No rounds yet.</p>'}</div>
  <div class="panel"><h3>Needs another look</h3><p class="muted" style="margin:0 0 8px;font-size:14px">Questions missed on the first try, newest first (in Adding, Subtracting and Word Problems, some were then answered right on a later try).</p>${state.missed.length?`<ul class="list">${state.missed.slice(0,15).map(m=>`<li><span>${esc(m.q)}</span><span class="meta">${SKILLS[m.skill]?SKILLS[m.skill].name:''} · said <b>${esc(m.given)}</b> · answer <b>${esc(m.answer)}</b></span></li>`).join('')}</ul>`:'<p class="empty">Nothing missed yet.</p>'}</div>
  <div class="panel"><h3>Settings</h3>
   <div class="setrow"><span>Questions per round<br><small class="meta">Adding and Subtracting are always 15.</small></span><span class="seg">${[5,10,15].map(n=>`<button data-act="setlen" data-n="${n}" class="${state.settings.roundLen===n?'on':''}">${n}</button>`).join('')}</span></div>
   <div class="setrow"><span>Read-aloud speed</span><span class="seg">${[[0.8,'Slow'],[0.95,'Normal'],[1.05,'Quick']].map(([r,l])=>`<button data-act="setrate" data-r="${r}" class="${state.settings.rate===r?'on':''}">${l}</button>`).join('')}</span></div>
   ${voicePanel()}
   <div class="setrow"><span>${cloudOn?'Progress is saved to the cloud, so it shows on any device where you open this page.':'Progress is saved in this browser only.'}</span></div>
   <div class="setrow"><span>Start over from zero</span>${resetArm?`<span class="row"><span class="danger">Erase all stars and progress?</span><button class="btn small" style="background:var(--retry);color:#fff;box-shadow:none" data-act="reset2">Yes, erase</button><button class="btn ghost small" data-act="reset0">Cancel</button></span>`:`<button class="btn ghost small" data-act="reset1">Reset progress</button>`}</div>
  </div></div>`;
}

/* ---------- notepad (scratch work for adding / subtracting) ---------- */
let padTool='pen',penSeen=false,padRO=null;
const PADICON={
  pen:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L15.5 4.5a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="2"/></svg>',
  eraser:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 20h12M5.5 15.5l9-9a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L13 18H8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  undo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7L4 12l5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" transform="translate(0 -4)"/></svg>',
  clear:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
};
function padHTML(q){
  return `<div class="pad"><div class="padtools"><span class="lbl">My notepad</span>
  <button class="ptool ${padTool==='pen'?'on':''}" data-act="padtool" data-t="pen" aria-pressed="${padTool==='pen'}">${PADICON.pen} Pencil</button>
  <button class="ptool ${padTool==='eraser'?'on':''}" data-act="padtool" data-t="eraser" aria-pressed="${padTool==='eraser'}">${PADICON.eraser} Eraser</button>
  <button class="ptool" data-act="padundo" aria-label="Undo">${PADICON.undo} Undo</button>
  <button class="ptool" data-act="padclear">${PADICON.clear} Clear</button></div>
  <div class="padbox" id="padbox"><canvas id="pad" aria-label="Notepad for working out the problem"></canvas>${q.strokes&&q.strokes.length?'':'<div class="ph" id="padph">Work it out here with your finger, then type your answer.</div>'}</div></div>`;
}
function padCtx(){const c=$('#pad');if(!c)return null;const r=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  const W=Math.max(1,Math.round(r.width*dpr)),H=Math.max(1,Math.round(r.height*dpr));if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  return{c,ctx:c.getContext('2d'),w:r.width,dpr}}
function strokeStyle(ctx,s,w,dpr){ctx.lineCap='round';ctx.lineJoin='round';
  if(s.t==='eraser'){ctx.globalCompositeOperation='destination-out';ctx.lineWidth=28*dpr}else{ctx.globalCompositeOperation='source-over';ctx.strokeStyle='#1B2744';ctx.lineWidth=5*dpr}}
function drawStroke(P,s){const{ctx,w,dpr}=P;strokeStyle(ctx,s,w,dpr);const k=w*dpr,p=s.pts;
  if(p.length===1){ctx.beginPath();ctx.arc(p[0][0]*k,p[0][1]*k,ctx.lineWidth/2,0,Math.PI*2);ctx.fillStyle=s.t==='eraser'?'#000':'#1B2744';ctx.fill();return}
  ctx.beginPath();ctx.moveTo(p[0][0]*k,p[0][1]*k);
  for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2*k,my=(p[i][1]+p[i+1][1])/2*k;ctx.quadraticCurveTo(p[i][0]*k,p[i][1]*k,mx,my)}
  const L=p[p.length-1];ctx.lineTo(L[0]*k,L[1]*k);ctx.stroke()}
function redrawPad(){const P=padCtx();if(!P||!round||!round.q)return;P.ctx.clearRect(0,0,P.c.width,P.c.height);(round.q.strokes||[]).forEach(s=>drawStroke(P,s));P.ctx.globalCompositeOperation='source-over'}
function setupPad(){
  const c=$('#pad');if(padRO){padRO.disconnect();padRO=null}if(!c)return;
  redrawPad();
  try{padRO=new ResizeObserver(()=>redrawPad());padRO.observe(c)}catch(e){}
  let cur=null,pid=null;
  const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.width]};
  c.addEventListener('pointerdown',e=>{
    if(e.pointerType==='pen')penSeen=true;
    if(penSeen&&e.pointerType==='touch')return; /* ignore resting palm once a stylus is used */
    if(cur)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}
    pid=e.pointerId;cur={t:padTool,pts:[pt(e)]};round.q.strokes.push(cur);
    const ph=$('#padph');if(ph)ph.remove();redrawPad();
  });
  c.addEventListener('pointermove',e=>{
    if(!cur||e.pointerId!==pid)return;e.preventDefault();
    const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];(evs.length?evs:[e]).forEach(ev=>cur.pts.push(pt(ev)));
    const P=padCtx();if(!P)return;const p=cur.pts,n=p.length,k=P.w*P.dpr;strokeStyle(P.ctx,cur,P.w,P.dpr);
    P.ctx.beginPath();P.ctx.moveTo(p[Math.max(0,n-1-evs.length)][0]*k,p[Math.max(0,n-1-evs.length)][1]*k);
    for(let i=Math.max(1,n-evs.length);i<n;i++)P.ctx.lineTo(p[i][0]*k,p[i][1]*k);P.ctx.stroke();P.ctx.globalCompositeOperation='source-over';
  });
  const end=e=>{if(!cur||e.pointerId!==pid)return;cur=null;pid=null;redrawPad()};
  c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
  c.addEventListener('touchstart',e=>e.preventDefault(),{passive:false}); /* stop iPad scroll / zoom while writing */
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');
  const w=e.target.closest('.w');
  if(w&&!b){say(w.dataset.w||w.textContent);w.classList.add('flash');setTimeout(()=>w.classList.remove('flash'),600);return}
  if(!b)return;const a=b.dataset.act;
  if(a==='logout')logOut();
  else if(a==='home'){round=null;resetArm=false;go('home')}
  else if(a==='parent'){gateQ=null;logDay=null;go('gate')}
  else if(a==='start')startSkill(b.dataset.id);
  else if(a==='again')startSkill(round.skill);
  else if(a==='quit'){round=null;go('home')}
  else if(a==='sayq')say(round.q.speak);
  else if(a==='hear')say(round.q.speak);
  else if(a==='peek'){const inp=$('#spellIn');const v=inp.value;inp.value=round.q.word;inp.disabled=true;setTimeout(()=>{inp.disabled=false;inp.value=v;inp.focus()},2500)}
  else if(a==='pick'){answer(round.q.options[+b.dataset.i])}
  else if(a==='key'){const q=round.q,k=b.dataset.k;if(k==='ok'){if(q.typed)answer(q.typed)}else if(k==='del')q.typed=q.typed.slice(0,-1);else if(q.typed.length<4)q.typed+=k;if(k!=='ok'||!q.typed)render()}
  else if(a==='padtool'){padTool=b.dataset.t;document.querySelectorAll('[data-act="padtool"]').forEach(x=>{const on=x.dataset.t===padTool;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}
  else if(a==='padundo'){if(round&&round.q&&round.q.strokes){round.q.strokes.pop();redrawPad()}}
  else if(a==='padclear'){if(round&&round.q){round.q.strokes=[];redrawPad()}}
  else if(a==='next')advance();
  else if(a==='shelf')go('shelf');
  else if(a==='openstory'){const s=STORIES.find(x=>x.id===b.dataset.id);round={skill:'story',story:s,i:0,results:[],stars:0,keys:new Set()};go('story')}
  else if(a==='readall')readAll();
  else if(a==='storyqs'){reading=false;hush();nextQ();go('quiz');speakQ()}
  else if(a==='setlen'){state.settings.roundLen=+b.dataset.n;persist();render()}
  else if(a==='setrate'){state.settings.rate=+b.dataset.r;persist();render();say('This is how fast I will read.')}
  else if(a==='logday')showDay(b.dataset.d);
  else if(a==='logstep'){const x=toDate(logDay||todayStr());x.setDate(x.getDate()+(+b.dataset.n));showDay(todayStr(x))}
  else if(a==='reset1'){resetArm=true;render()}
  else if(a==='reset0'){resetArm=false;render()}
  else if(a==='reset2'){const keep=state.settings;state=fresh();state.settings=keep;resetArm=false;persist();render();toast('Progress erased')}
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target.dataset.form;
  if(f==='spell'){const v=$('#spellIn').value.trim();if(!v)return;round.q.typed='';answer(v)}
  if(f==='gate'){const v=+$('#gateIn').value;if(v===gateQ[0]*gateQ[1]){go('parent')}else{$('#gateMsg').textContent='Not quite. Try again.';$('#gateIn').value=''}}
});
document.addEventListener('input',e=>{if(e.target.id==='spellIn'&&round&&round.q)round.q.typed=e.target.value});
document.addEventListener('keydown',e=>{
  if(view!=='quiz'||!round||!round.q)return;const q=round.q;
  if(q.status==='done'&&e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();advance();return}
  if(q.type==='num'&&q.status!=='done'){
    if(/^[0-9]$/.test(e.key)&&q.typed.length<4){q.typed+=e.key;render()}
    else if(e.key==='Backspace'){q.typed=q.typed.slice(0,-1);render()}
    else if(e.key==='Enter'&&q.typed){e.preventDefault();answer(q.typed)}
  }
});

render();
initStore();
