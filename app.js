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
const views={
cal(){const y=month.getFullYear(),m=month.getMonth(),pre=month.getFullYear()+'-'+String(m+1).padStart(2,'0');
 const mt=closed().filter(t=>t.date.startsWith(pre));let h='<small>Пн</small><small>Вт</small><small>Ср</small><small>Чт</small><small>Пт</small><small>Сб</small><small>Вс</small>'+'<span></span>'.repeat((new Date(y,m,1).getDay()+6)%7);
 const weeks={};for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=iso(new Date(y,m,d)),a=mt.filter(t=>t.date===k),r=sum(a),open=trades.some(t=>t.date===k&&R(t)===null);
  if(a.length){const w=Math.ceil((d+(new Date(y,m,1).getDay()+6)%7)/7);weeks[w]=(weeks[w]||0)+r}
  h+=`<button data-day="${k}" class="${r>0?'win':r<0?'loss':''} ${k===day?'sel':''}">${d}${a.length?`<i class="${cls(r)}">${r.toFixed(1)}R</i>`:open?'<i>•</i>':''}</button>`}
 const list=trades.filter(t=>t.date===day);
 return`<div class="row"><button data-month="-1" aria-label="Назад">‹</button><b>${month.toLocaleDateString('ru',{month:'long',year:'numeric'})}</b><button data-month="1" aria-label="Вперёд">›</button></div>
 <div class="card"><div class="row"><span>Итог месяца ${span(sum(mt))}</span><span class="mut">сделок: ${mt.length}</span></div><div class="cal">${h}</div></div>
 <div class="row mut">${Object.entries(weeks).map(([w,r])=>`<span>Неделя ${w}: ${span(r)}</span>`).join('')}</div>${list.map(item).join('')||'<p class="mut">В этот день сделок нет. Нажмите «+ Сделка».</p>'}`},
stats(){const s=stats(closed()),lo=Math.min(...s.curve),hi=Math.max(...s.curve),d=hi-lo||1,n=s.curve.length-1||1;
 const pts=s.curve.map((v,i)=>`${i/n*600},${150-(v-lo)/d*140}`).join(' '),zero=150+lo/d*140;
 return`<div class="grid">${[['Сделок',s.n],['Winrate',s.wr],['Profit factor',s.pf],['Средний R',span(s.avg)],['Всего R',span(s.total)],['Макс. просадка',s.dd.toFixed(2)+'R'],['Серия убытков',s.max]].map(([a,b])=>`<div class="card"><span class="mut">${a}</span><b>${b}</b></div>`).join('')}</div>
 <div class="card"><span class="mut">Кривая доходности</span><svg viewBox="0 0 600 160" preserveAspectRatio="none"><line x2="600" y1="${zero}" y2="${zero}" stroke="var(--line)"/><polyline points="${pts}" fill="none" stroke="var(--ac)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg></div>`},
ana(){const names={symbol:'Монеты',week:'Дни',side:'Направление',setup:'Сетапы',emotion:'Эмоции'},g={};
 for(const t of closed()){const k=group==='week'?new Date(t.date+'T12:00').toLocaleDateString('ru',{weekday:'long'}):t[group]||'Не указано';(g[k]??=[]).push(t)}
 return`<div class="row">${Object.entries(names).map(([k,v])=>`<button data-group="${k}" class="${k===group?'on':''}">${v}</button>`).join('')}</div><div class="card scroll"><table><tr><th></th><th>Сделок</th><th>Winrate</th><th>Средний</th><th>Итог</th></tr>${Object.entries(g).sort((a,b)=>sum(b[1])-sum(a[1])).map(([k,a])=>{const s=stats(a);return`<tr><td>${esc(k)}</td><td>${s.n}</td><td>${s.wr}</td><td>${span(s.avg)}</td><td>${span(s.total)}</td></tr>`}).join('')}</table>${closed().length?'':'<p class="mut">Добавьте закрытую сделку, чтобы увидеть разбивку.</p>'}</div>`},
set(){const cur=document.documentElement.dataset.t;
 return`<div class="card themes">${Object.entries({night:'Ночь',aurora:'Аврора',amber:'Янтарь',plum:'Слива',carbon:'Карбон',paper:'Бумага',mint:'Мята',rose:'Пудра'}).map(([k,v])=>`<button data-t="${k}" data-theme="${k}" class="${k===cur?'sel':''}">${v}</button>`).join('')}</div>
 <div class="card"><p class="mut">Сделки хранятся только на этом устройстве. Регулярно сохраняйте копию.</p><div class="row"><button data-act="backup">Скачать копию</button><button data-act="restore">Восстановить</button></div><input type="file" id="file" accept=".json" hidden></div>`}};
const tabs={cal:'Календарь',stats:'Статистика',ana:'Аналитика',set:'Настройки'};
function render(){$('#title').textContent=tab==='cal'?'Журнал сделок':tabs[tab];$('#view').innerHTML=views[tab]();
 $('#nav').innerHTML=Object.entries(tabs).map(([k,v])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${v}</button>`).join('')}
function theme(k){document.documentElement.dataset.t=k;try{localStorage.setItem('vega.theme',k)}catch{}
 $('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg')}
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
 if(d.tab)tab=d.tab;else if(d.day)day=d.day;else if(d.group)group=d.group;else if(d.theme)theme(d.theme);
 else if(d.month){month=new Date(month.getFullYear(),month.getMonth()+ +d.month,1);day=iso(month)}
 else if(d.edit)return edit(trades.find(t=>t.id===d.edit));
 else if(d.del){if(armed!==b){armed=b;b.textContent='Точно удалить?';return}if(!save(trades.filter(t=>t.id!==d.del)))return;$('#dlg').close();toast('Сделка удалена')}
 else if(d.act==='close')return $('#dlg').close();
 else if(d.act==='backup'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(trades)],{type:'application/json'}));a.download='vega-'+iso(new Date())+'.json';a.click();return}
 else if(d.act==='restore')return $('#file').click();else return;
 render()});
document.addEventListener('change',async e=>{if(e.target.id!=='file')return;try{const a=JSON.parse(await e.target.files[0].text());
 if(!Array.isArray(a)||!a.every(t=>t&&typeof t.id==='string'&&/^\d{4}-\d\d-\d\d$/.test(t.date)&&typeof t.symbol==='string'&&['Long','Short'].includes(t.side)))throw 0;
 const m=new Map([...trades,...a].map(t=>[t.id,t]));if(save([...m.values()])){render();toast('Копия восстановлена')}}catch{toast('Это не файл копии Vega')}});
theme(get('vega.theme')||'night');render();if(locked)toast('Не удалось прочитать данные');
navigator.storage?.persist?.();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
