const $=s=>document.querySelector(s),KEY='vega.trades';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
let locked=false,trades=[];
try{trades=JSON.parse(get(KEY)||'[]');if(!Array.isArray(trades))throw 0}catch{trades=[];locked=true}
let tab='cal',month=new Date(),day=iso(new Date()),group='symbol';
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function toast(m){const t=$('#toast');t.textContent=m;t.className='show';setTimeout(()=>t.className='',2500)}
function save(next){if(locked){toast('Данные повреждены, запись отключена');return false}
 try{localStorage.setItem(KEY,JSON.stringify(next));trades=next;return true}catch{toast('Не удалось сохранить');return false}}
const num=v=>v===''||v==null?NaN:Number(String(v).replace(',','.'));
function R(t){const m=num(t.manual);if(isFinite(m))return m;const e=num(t.entry),s=num(t.stop),x=num(t.exit),r=(x-e)/(e-s);return isFinite(r)?r:null}
const fmt=r=>(r>0?'+':'')+r.toFixed(2)+'R',cls=r=>r>0?'up':r<0?'dn':'mut',span=r=>`<span class="${cls(r)}">${fmt(r)}</span>`;
const closed=()=>trades.filter(t=>R(t)!==null).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
const sum=a=>a.reduce((s,t)=>s+R(t),0);
function stats(a){const v=a.map(R),w=v.filter(x=>x>0),l=v.filter(x=>x<0),gw=w.reduce((s,x)=>s+x,0),gl=-l.reduce((s,x)=>s+x,0);
 let eq=0,peak=0,dd=0,st=0,max=0,curve=[0];for(const x of v){eq+=x;curve.push(eq);peak=Math.max(peak,eq);dd=Math.max(dd,peak-eq);st=x<0?st+1:0;max=Math.max(max,st)}
 return{n:v.length,wr:w.length+l.length?Math.round(w.length/(w.length+l.length)*100)+'%':'—',pf:gl?(gw/gl).toFixed(2):gw?'∞':'—',avg:v.length?eq/v.length:0,total:eq,dd,max,curve}}
const item=t=>{const r=R(t);return`<button class="trade card" data-edit="${esc(t.id)}"><span><b>${esc(t.symbol)}</b> <span class="mut">${t.side} · ${t.date}</span></span><span>${r===null?'<span class="mut">открыта</span>':span(r)}${num(t.risk)&&r!==null?` <span class="mut">${(r*num(t.risk)).toFixed(2)}$</span>`:''}</span></button>`};
let unit='R';
const D={'Терминал':['#08090b','#111316','#34d27b'],'Графит':['#000000','#0e0e10','#f4f4f5'],'Закат':['#14100c','#1f1812','#e8994a'],'Океан':['#090e1a','#111929','#5b8cff'],'Лагуна':['#061214','#0d1d20','#2cc5b5'],'Неон':['#100b1a','#1a1329','#a27bff'],'Рубин':['#150a10','#211119','#f25c8a'],'Лайм':['#0c1108','#151c0f','#a4e23f'],
'Снег':['#f4f5f6','#ffffff','#15181c',1],'Небо':['#eef3fb','#ffffff','#2f6fe0',1],'Туман':['#edeff2','#fafbfc','#46505f',1],'Мята':['#eef7f2','#ffffff','#12885a',1],'Песок':['#f8f3ea','#fffdf8','#a85f1c',1],'Олива':['#f3f4ea','#fdfdf7','#657a1f',1],'Пион':['#fbf0f2','#fffafb','#b83d63',1]};
const vars=([bg,card,ac,l])=>`--bg:${bg};--card:${card};--ac:${ac};--tx:${l?'#14181d':'#f2f4f3'};--mut:${l?'#5f6870':'#858d92'};--up:${l?'#0b7d4d':'#34d27b'};--dn:${l?'#c4313f':'#f05b5b'};--line:color-mix(in srgb,${l?'#14181d':'#f2f4f3'} 11%,transparent)`;
const candles=()=>'<svg viewBox="0 0 120 46" aria-hidden="true">'+[[8,26,12,1],[22,18,14,0],[36,20,16,1],[50,22,9,1],[64,20,10,0],[78,8,18,0],[92,12,11,1],[106,6,13,1]].map(([x,y,h,u])=>`<path d="M${x+3} ${y-4}v${h+8}" stroke="var(--${u?'up':'dn'})"/><rect x="${x}" y="${y}" width="6" height="${h}" rx="1" fill="var(--${u?'up':'dn'})"/>`).join('')+'<path d="M6 42L34 34L60 37L112 14" fill="none" stroke="var(--ac)" stroke-width="2"/></svg>';
const money=a=>a.reduce((s,t)=>s+R(t)*(num(t.risk)||0),0);
function val(a){if(unit==='R')return span(sum(a));const dep=num(get('vega.dep')),v=money(a);if(unit==='%'&&!(dep>0))return'—';const x=unit==='%'?v/dep*100:v;return`<span class="${cls(x)}">${x>0?'+':''}${x.toFixed(unit==='%'?1:0)}${unit}</span>`}
const chip=t=>{const r=R(t);return`<em class="${r===null?'mut':cls(r)}">${r===null?'•':r>0?'TP':r<0?'SL':'BE'}</em>`};
const views={
cal(){const y=month.getFullYear(),m=month.getMonth(),pre=iso(new Date(y,m,1)).slice(0,7),off=(new Date(y,m,1).getDay()+6)%7,len=new Date(y,m+1,0).getDate(),mt=closed().filter(t=>t.date.startsWith(pre));
 let h=['Пн','Вт','Ср','Чт','Пт','Сб','Вс','Итог'].map(x=>`<small>${x}</small>`).join(''),week=[];
 for(let i=0;i<Math.ceil((off+len)/7)*7;i++){const d=i-off+1;
  if(d<1||d>len)h+='<span></span>';else{const k=iso(new Date(y,m,d)),all=trades.filter(t=>t.date===k),a=mt.filter(t=>t.date===k),r=sum(a);week.push(...a);
   h+=`<button data-day="${k}" class="${r>0?'win':r<0?'loss':''} ${k===day?'sel':''}"><span class="mut">${d}</span><span class="chips">${all.slice(0,4).map(chip).join('')}</span>${a.length?`<b>${val(a)}</b>`:''}</button>`}
  if(i%7===6){h+=`<div class="week"><span class="mut">Неделя</span><b>${week.length?val(week):'—'}</b><span class="mut">${week.length?'сделок: '+week.length:''}</span></div>`;week=[]}}
 const days=[...new Set(mt.map(t=>t.date))],list=trades.filter(t=>t.date===day);
 return`<div class="card"><div class="row"><div><button data-month="-1" aria-label="Назад">‹</button><b>${month.toLocaleDateString('ru',{month:'long',year:'numeric'})}</b><button data-month="1" aria-label="Вперёд">›</button><button data-act="today">Сегодня</button></div><div>${['R','$','%'].map(u=>`<button data-unit="${u}" class="${u===unit?'on':''}">${u}</button>`).join('')}</div></div>
 <div class="row mut"><span>Итог месяца ${val(mt)}</span><span>Сделок: ${mt.length}</span><span>Дней в плюсе: ${days.filter(d=>sum(mt.filter(t=>t.date===d))>0).length} из ${days.length}</span></div><div class="cal">${h}</div></div>${list.map(item).join('')||'<p class="mut">В этот день сделок нет. Нажмите «+ Сделка».</p>'}`},
stats(){const a=closed(),s=stats(a),lo=Math.min(...s.curve),hi=Math.max(...s.curve),d=hi-lo||1,n=s.curve.length-1||1,w=a.filter(t=>R(t)>0).length,l=a.filter(t=>R(t)<0).length;
 const pts=s.curve.map((v,i)=>`${i/n*600},${180-(v-lo)/d*160}`).join(' '),zero=180+lo/d*160,g={};
 for(const t of a)if(t.setup)(g[t.setup+' + '+t.emotion]??=[]).push(t);
 const best=Object.entries(g).sort((x,y)=>sum(y[1])/y[1].length-sum(x[1])/x[1].length)[0];
 return`<div class="grid">${[['Сделок',s.n,'закрытые'],['Winrate',s.wr,`прибыльных ${w}, убыточных ${l}`],['Profit factor',s.pf,'прибыль / убыток в R'],['Средний R',span(s.avg),'на сделку'],['Всего R',span(s.total),'сумма по закрытым'],['Макс. просадка',`<span class="dn">${s.dd.toFixed(2)}R</span>`,'от пика до дна'],['Серия убытков',s.max,'самая длинная'],['Лучшая связка',best?esc(best[0]):'—',best?`в среднем ${fmt(sum(best[1])/best[1].length)}`:'сетап и эмоция']].map(([a,b,c])=>`<div class="card"><span class="mut">${a}</span><b>${b}</b><span class="mut">${c}</span></div>`).join('')}</div>
 <div class="card"><div class="row"><span class="mut">Кривая доходности</span>${span(s.total)}</div><svg class="chart" viewBox="0 0 600 200" preserveAspectRatio="none"><linearGradient id="g" x2="0" y2="1"><stop stop-color="var(--ac)" stop-opacity=".35"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></linearGradient><line x2="600" y1="${zero}" y2="${zero}" stroke="var(--mut)" stroke-dasharray="4"/><polygon points="0,${zero} ${pts} ${a.length?600:0},${zero}" fill="url(#g)"/><polyline points="${pts}" fill="none" stroke="var(--ac)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg></div>`},
ana(){const names={symbol:'Монеты',week:'Дни недели',side:'Направление',setup:'Сетапы',emotion:'Эмоции'},g={};
 for(const t of closed()){const k=group==='week'?new Date(t.date+'T12:00').toLocaleDateString('ru',{weekday:'long'}):t[group]||'Не указано';(g[k]??=[]).push(t)}
 return`<div class="row">${Object.entries(names).map(([k,v])=>`<button data-group="${k}" class="${k===group?'on':''}">${v}</button>`).join('')}</div><div class="card scroll"><table><tr><th></th><th>Сделок</th><th>Winrate</th><th>Средний R</th><th>Итог R</th></tr>${Object.entries(g).sort((a,b)=>sum(b[1])-sum(a[1])).map(([k,a])=>{const s=stats(a);return`<tr><td>${esc(k)}</td><td>${s.n}</td><td>${s.wr}</td><td>${span(s.avg)}</td><td>${span(s.total)}</td></tr>`}).join('')}</table>${closed().length?'':'<p class="mut">Добавьте закрытую сделку, чтобы увидеть разбивку.</p>'}</div>`},
set(){const cur=get('vega.theme')||'Терминал';
 const list=light=>`<div class="themes">${Object.entries(D).filter(([,v])=>!!v[3]===light).map(([k,v])=>`<button data-theme="${k}" style="${vars(v)}" class="${k===cur?'sel':''}">${candles()}${k}</button>`).join('')}</div>`;
 return`<div class="card"><b>Тёмные темы</b>${list(false)}<b>Светлые темы</b>${list(true)}<b>Акцент</b><div class="row"><div style="flex-wrap:wrap">${['#34d27b','#e8994a','#5b8cff','#2cc5b5','#a27bff','#f25c8a','#a4e23f','#e6b93d','#8b96a8'].map(c=>`<button class="dot" data-accent="${c}" style="background:${c}" aria-label="Акцент ${c}"></button>`).join('')}</div></div></div>
 <div class="card"><label>Депозит для %, $<input id="dep" inputmode="decimal" value="${esc(get('vega.dep'))}"></label><p class="mut">Сделки хранятся только на этом устройстве.</p><div class="row"><div><button data-act="csv">Скачать CSV</button><button data-act="restore">Загрузить из CSV</button></div></div><input type="file" id="file" accept=".csv,.json" hidden></div>`}};
const COL=['id','date','symbol','side','risk','entry','stop','take','exit','manual','setup','emotion','note'];
const toCSV=()=>[COL,...trades.map(t=>COL.map(k=>t[k]??''))].map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
function fromCSV(s){const rows=[[]];for(const m of s.replace(/^\uFEFF/,'').replace(/\r/g,'').matchAll(/("(?:[^"]|"")*"|[^",\n]*)(,|\n|$)/g)){rows.at(-1).push(m[1].startsWith('"')?m[1].slice(1,-1).replace(/""/g,'"'):m[1]);if(m[2]==='\n')rows.push([]);else if(!m[2])break}
 const [head,...body]=rows;return body.filter(r=>r.length>1).map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]??''])))}
const tabs={cal:'Календарь',stats:'Статистика',ana:'Аналитика',set:'Настройки'};
const SUB={cal:'Записывай сделки: вход, стоп, тейк и причину входа.',stats:'Все цифры считаются сами.',ana:'Что у тебя работает, а что только кажется.',set:'Темы, акцент и копии данных.'};
function render(){$('#title').textContent=tab==='cal'?'Журнал сделок':tabs[tab];$('#sub').textContent=SUB[tab];$('#art').innerHTML=candles();$('#view').innerHTML=views[tab]();
 $('#nav').innerHTML=Object.entries(tabs).map(([k,v])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${v}</button>`).join('')}
function theme(k){if(!D[k])k='Терминал';const ac=get('vega.accent');document.documentElement.style.cssText=vars(D[k])+(ac?';--ac:'+ac:'')+';color-scheme:'+(D[k][3]?'light':'dark');
 $('meta[name=theme-color]').content=D[k][0]}
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{toast('Не удалось сохранить')}};
function edit(t={date:day,side:'Long'}){
 const inp=(n,l,type='text',extra='')=>`<label>${l}<input name="${n}" type="${type}" value="${esc(t[n])}" ${extra}></label>`,dec='inputmode="decimal"';
 const sel=(n,l,o)=>`<label>${l}<select name="${n}">${o.map(x=>`<option ${x===t[n]?'selected':''}>${x}</option>`).join('')}</select></label>`;
 $('#dlg').innerHTML=`<form>${inp('date','Дата','date','required')}${inp('symbol','Инструмент','text','required placeholder="BTCUSDT"')}${sel('side','Направление',['Long','Short'])}${inp('risk','Риск, $','text',dec)}${inp('entry','Вход','text',dec)}${inp('stop','Стоп','text',dec)}${inp('take','Тейк','text',dec)}${inp('exit','Выход (пусто = открыта)','text',dec)}${inp('setup','Сетап','text','placeholder="FVG"')}${sel('emotion','Эмоция',['Спокойствие','Уверенность','Страх','FOMO','Азарт','Злость'])}
 <label class="wide">Результат вручную, R (если без цен)<input name="manual" ${dec} value="${esc(t.manual)}"></label><label class="wide">Почему зашёл<textarea name="note" rows="3">${esc(t.note)}</textarea></label>
 <button class="primary wide">Сохранить сделку</button><button type="button" data-act="close">Отмена</button>${t.id?`<button type="button" class="dn" data-del="${esc(t.id)}">Удалить</button>`:''}</form>`;
 $('#dlg form').onsubmit=ev=>{ev.preventDefault();const o={...Object.fromEntries(new FormData(ev.target)),id:t.id||Date.now().toString(36)+Math.random().toString(36).slice(2,6)};
  o.symbol=o.symbol.trim().toUpperCase();if(!o.symbol)return toast('Укажите инструмент');
  if(['risk','entry','stop','take','exit','manual'].some(k=>o[k].trim()&&!isFinite(num(o[k]))))return toast('Проверьте числа');
  const e=num(o.entry),s=num(o.stop);if(isFinite(e)&&isFinite(s)&&(o.side==='Long'?s>=e:s<=e))return toast(o.side==='Long'?'В Long стоп должен быть ниже входа':'В Short стоп должен быть выше входа');
  if(o.exit.trim()&&!o.manual.trim()&&!(isFinite(e)&&isFinite(s)))return toast('Нужны вход и стоп');
  if(save([...trades.filter(x=>x.id!==o.id),o])){day=o.date;month=new Date(day+'T12:00');$('#dlg').close();render();toast('Сделка сохранена')}};
 $('#dlg').showModal()}
let armed;
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id==='add')return edit();
 if(d.tab)tab=d.tab;else if(d.day)day=d.day;else if(d.group)group=d.group;else if(d.theme){put('vega.theme',d.theme);put('vega.accent','');theme(d.theme)}
 else if(d.accent){put('vega.accent',d.accent);theme(get('vega.theme'))}
 else if(d.unit)unit=d.unit;else if(d.act==='today'){month=new Date();day=iso(month)}
 else if(d.month){month=new Date(month.getFullYear(),month.getMonth()+ +d.month,1);day=iso(month)}
 else if(d.edit)return edit(trades.find(t=>t.id===d.edit));
 else if(d.del){if(armed!==b){armed=b;b.textContent='Точно удалить?';return}if(!save(trades.filter(t=>t.id!==d.del)))return;$('#dlg').close();toast('Сделка удалена')}
 else if(d.act==='close')return $('#dlg').close();
 else if(d.act==='csv'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+toCSV()],{type:'text/csv'}));a.download='vega-'+iso(new Date())+'.csv';a.click();return}
 else if(d.act==='restore')return $('#file').click();else return;
 render()});
document.addEventListener('change',async e=>{if(e.target.id==='dep'){put('vega.dep',e.target.value.trim());return}if(e.target.id!=='file')return;try{const f=e.target.files[0],x=await f.text(),a=f.name.endsWith('.json')?JSON.parse(x):fromCSV(x);
 if(!Array.isArray(a)||!a.every(t=>t&&typeof t.id==='string'&&/^\d{4}-\d\d-\d\d$/.test(t.date)&&typeof t.symbol==='string'&&['Long','Short'].includes(t.side)))throw 0;
 const m=new Map([...trades,...a].map(t=>[t.id,t]));if(save([...m.values()])){render();toast('Сделки загружены')}}catch{toast('Это не файл сделок Vega')}});
theme(get('vega.theme'));render();if(locked)toast('Не удалось прочитать данные');
navigator.storage?.persist?.();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
