'use strict';
const $=id=>document.getElementById(id);
const {styles,profiles}=DATA;
let current=styles.find(s=>s.id==="09")||styles[0],idea=0,favs=new Set();
$("browse").textContent+="　"+styles.length;
try{favs=new Set(JSON.parse(localStorage.getItem('sf-stars')||'[]'))}catch{}
const fields={
 composition:['構図','三分割','中央配置','左右対称','対角線','額縁構図','一点透視','余白を広く','前景越し'],
 lens:['レンズ（35mm換算）','14mm 超広角','24mm 広角','35mm 準広角','50mm 標準','85mm 中望遠','135mm 望遠','200mm 超望遠','100mm マクロ','魚眼'],
 angle:['視点','目線の高さ','ローアングル','ハイアングル','真上から','地面すれすれ','真横から','斜め後ろ'],
 distance:['距離感','極端な寄り','クローズアップ','胸から上','全身','引きの全景','超遠景'],
 ratio:['画像比率','1:1','4:5','2:3','9:16','3:2','4:3','16:9','2.39:1'],
 time:['時間帯','夜明け','朝','昼','夕暮れ','日没直後','深夜'],
 lighting:['光','逆光','斜光','木漏れ日','曇天の拡散光','窓からの自然光','硬い直射光','間接照明','ネオン'],
 focus:['ピント','全体に合わせる','背景を軽くぼかす','浅い被写界深度','前景をぼかす','動体ぶれを残す']
};
function options(s,values){s.replaceChildren(new Option('おまかせ',''),...values.map(x=>new Option(x,x)))}
for(const [id,[label,...values]] of Object.entries(fields)){
 const el=document.createElement('label'),s=document.createElement('select');
 el.textContent=label;s.id=id;options(s,values);el.append(s);
 $(['lighting','focus'].includes(id)?'more':'fields').append(el)
}
for(const name of new Set(styles.map(s=>s.category)))$('filter').add(new Option(name))
function art(s){
 const el=document.createElement(s.image?'img':'span');
 if(s.image){el.src=s.image;el.alt=(s.approved||s.trial).title}
 else{el.className='abstract';el.textContent=s.id}
 return el
}
function tile(s,grid){
 const b=document.createElement('button');b.append(art(s));b.setAttribute('aria-label',s.id+' '+s.name);
 b.dataset.style=s.id;b.setAttribute('aria-current',s===current);
 if(grid)b.append(s.id+'　'+s.name+(s.trial?'（調整中）':'')+(favs.has(s.id)?' ★':''));
 b.onclick=()=>{if(grid)$('library').close();choose(s)};return b
}
$('rail').replaceChildren(...styles.map(s=>tile(s,false)));
function showGrid(){
 const q=$('search').value.normalize('NFKC').toLowerCase().trim(),f=$('filter').value;
 const items=styles.filter(s=>(f==='すべて'||(f==='お気に入り'?favs.has(s.id):s.category===f))&&
 [s.id,s.name,s.category,s.board,s.approved?.title||s.trial?.title,...(s.aliases||[])].join(' ').toLowerCase().includes(q));
 $('grid').replaceChildren(...items.map(s=>tile(s,true)));
 if(!items.length)$('grid').textContent=f==='お気に入り'&&!favs.size?'見本の☆で登録できます。':'該当する絵柄がありません。'
}
$('browse').onclick=()=>{$('search').value='';$('filter').selectedIndex=0;showGrid();$('library').showModal()};
$('filter').onchange=$('search').oninput=showGrid;
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('zoom').onclick=()=>{const im=$('light').querySelector('img');const preview=$('zoom').querySelector('img');im.src=preview.src;im.alt=preview.alt;$('light').showModal()};
function star(){const on=favs.has(current.id);$('star').textContent=on?'★':'☆';$('star').setAttribute('aria-pressed',on)}
$('star').onclick=()=>{const k=current.id;favs.has(k)?favs.delete(k):favs.add(k);star();try{localStorage.setItem('sf-stars',JSON.stringify([...favs]))}catch{$('status').textContent='この画面を開いている間だけ保存します'}};
const topics=['人物','建築・街並み','自然風景','動物','静物','乗り物','空想世界','抽象表現'];
function choose(s){
 const v=$('topic').value;current=s;idea=0;
 options($('topic'),[...s.ideas,...topics]);if(topics.includes(v))$('topic').value=v;
 $('num').textContent=s.id;$('title').textContent=s.name;
 $('desc').textContent=(s.trial?'調整中　「'+s.trial.title+'」　':s.approved?'「'+(s.approved||s.trial).title+'」　':'配色見本　')+s.description;
 $('colors').replaceChildren(...s.palette_guide.map(c=>{const e=document.createElement('i');e.style.background=c;e.title=c;return e}));
 $('zoom').replaceChildren(art(s));$('zoom').disabled=!s.image;star();
 for(const b of $('rail').children){const active=b.dataset.style===s.id;b.setAttribute('aria-current',active);if(active)$('rail').scrollLeft=b.offsetLeft-$('rail').firstChild.offsetLeft-$('rail').clientWidth/2+b.clientWidth/2}
 render()
}
$('shuffle').onclick=()=>{const pool=styles.filter(x=>x!==current);choose(pool[Math.floor(Math.random()*pool.length)])};
function render(){
 const s=current, engine=$('target').value,custom=profiles[engine]?.[s.id],t=$('topic').value;
 const subject=[t,$('subject').value.trim()].filter(Boolean).join('／')||s.ideas[idea];
 if(s.examples){
  const sample=s.examples.find(x=>x.subject===t)||s;
  const preview=$('zoom').querySelector('img');
  if(preview.getAttribute('src')!==sample.image){
   preview.src=sample.image;
   preview.alt=sample.title||s.approved.title;
   $('desc').textContent='「'+preview.alt+'」　'+s.description;
  }
 }
 const settings=Object.entries(fields).filter(([k])=>$(k).value).map(([k,[label]])=>label+'：'+$(k).value);
 const extra=$('extra').value.trim();
 $('mode').textContent=custom?'専用設定':engine==='共通'?'共通設定':'共通設定を使用';
 const style=custom||s.description+s.required.join('。')+'。';
 $('out').textContent=['次の条件で一枚の独立した画像を生成してください。','題材：'+subject,...settings,
 extra?'追加指定：'+extra:'','画風：'+s.name+'。'+style,
 '避ける表現：'+s.avoid.join('、')+'。',
 $('lens').value?'レンズは画角の目安。描画媒体は維持する。':'',
 '明示した題材と設定を優先し、合わない画風の例は省く。未指定の構図や光は画風に合わせて選ぶ。説明文や署名は入れない。'].filter(Boolean).join('\n');
 $('status').textContent=''
}
$('params').oninput=render;$('target').onchange=render;
$('clear').onclick=()=>{$('params').reset();idea=0;render()};
$('copy').onclick=async()=>{
 const t=$('out').textContent;
 try{await navigator.clipboard.writeText(t)}
 catch{const sel=window.getSelection();sel.selectAllChildren($('out'));let ok=false;try{ok=document.execCommand('copy')}catch{}
 if(!ok){$('status').textContent='本文を選択しました。長押しでコピーしてください';return}sel.removeAllRanges()}
 $('status').textContent='コピーしました'
};
const next=document.createElement('button');next.type='button';next.textContent='別の題材を提案';
next.onclick=()=>{idea=(Math.max(0,current.ideas.indexOf($("topic").value))+1)%current.ideas.length;$('topic').value=current.ideas[idea];render()};
$('topic').parentNode.after(next);
choose(current);
