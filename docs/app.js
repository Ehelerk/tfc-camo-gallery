const $=id=>document.getElementById(id)
const weapon=$('weapon'), grid=$('grid'), query=$('query')
const base=location.hostname.endsWith('.github.io')?'https://github.com/'+location.hostname.split('.')[0]+'/'+location.pathname.split('/')[1]+'/releases/download/packs-v4/':'../packs/'
const url=p=>base+p.id+'.zip'
const defaults={id:'field_tested_default',title:'Field Tested (Default)',group:'Original',size:defaultMB}
const photo=id=>'img/'+(id===defaults.id?'original':id)+'/'+weapon.value+'.webp'
const wide=()=>/rpg|tfgl|nailgun|flame|12gauge|kar98k/.test(weapon.value)?'wide':''
for(const [key,label] of Object.entries(weapons))weapon.add(new Option(label,key))
let group='All', current=defaults, visible=packs
const picks=['overdrive','afterhours','black_weave','gold_tiger','nebula','alpine','etching','foxtrail','magma','woodland_skulls','dark_matter_bo6_glow','digital_arctic','damascus_primary','harmonic_breach_thumb','zircon_scale_l1','pearl_relief']
packs.sort((a,b)=>(picks.indexOf(a.id)+1||100)-(picks.indexOf(b.id)+1||100))
let mode='reskin'
const modes=document.querySelectorAll('[data-mode]')
const stage=$('stage'), split=$('split')
let cut=50
function changeView(next){
 mode=next
 for(const button of modes)button.setAttribute('aria-pressed',button.dataset.mode===mode)
 document.querySelector('.modes').hidden=current===defaults
 const comparing=current!==defaults&&mode==='compare'
 stage.classList.toggle('wipe',comparing)
 stage.classList.toggle('portrait',!wide())
 $('before').hidden=split.hidden=$('legend').hidden=!comparing
 $('after').src=photo(mode==='original'?'original':current.id)
 $('after').alt=(mode==='original'?'Field Tested Default':current.title)+' '+weapons[weapon.value]
 $('before').src=photo('original')
 $('before').alt='Field Tested Default '+weapons[weapon.value]
 $('before').className=$('after').className=wide()
 $('originals').href='originals.html#'+weapon.value
 compare()
}
for(const button of modes)button.onclick=()=>changeView(button.dataset.mode)
function compare(n=cut){
 cut=Math.max(0,Math.min(100,Math.round(n)))
 $('before').style.clipPath='inset(0 '+(100-cut)+'% 0 0)'
 split.style.left=cut+'%'
 split.setAttribute('aria-valuenow',cut)
}
split.onkeydown=e=>{
 const steps={ArrowRight:2,ArrowUp:2,ArrowLeft:-2,ArrowDown:-2,Home:-100,End:100}
 if(!(e.key in steps))return
 e.preventDefault()
 compare(cut+steps[e.key])
}
function drag(e){
 const box=stage.getBoundingClientRect()
 compare(100*(e.clientX-box.left)/box.width)
}
stage.onpointerdown=e=>{
 if(current===defaults||mode!=='compare'||!e.isPrimary||e.button!==0)return
 stage.setPointerCapture(e.pointerId)
 split.focus({preventScroll:true})
 drag(e)
}
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))drag(e)}
function show(p){
 current=p
 $('title').textContent=p.title
 $('download').firstChild.textContent=p===defaults?'↓ Download defaults ':'↓ Download reskin '
 $('type').textContent=p===defaults?'// Original models':'// '+p.group+'  /  All metal'
 $('model').textContent=weapons[weapon.value]
 $('download').href=url(p)
 $('size').textContent=p.size+' MB'
 changeView(mode)
 const list=visible.length?visible:packs
 $('position').textContent=(list.indexOf(p)+1)+' / '+list.length
 for(const card of grid.children)card.classList.toggle('active',card.dataset.id===p.id)
}
function render(){
 visible=packs.filter(p=>(group==='All'||p.group===group)&&p.title.toLowerCase().includes(query.value.trim().toLowerCase()))
 const term=query.value.trim().toLowerCase()
 $('empty').hidden=visible.length>0||defaults.title.toLowerCase().includes(term)
 visible.unshift(defaults)
 $('total').textContent=visible.length+(visible.length===1?' pack':' packs')
 $('prev').disabled=$('next').disabled=visible.length===1
 for(const btn of $('filters').children)btn.setAttribute('aria-pressed',btn.textContent===group)
 grid.replaceChildren()
 for(const p of visible){
  const card=document.createElement('article')
  card.className='card'
  card.dataset.id=p.id
  card.innerHTML='<button class="photo" aria-label="Inspect '+p.title+'"><img class="'+wide()+'" loading="lazy" src="'+photo(p.id)+'" alt="'+p.title+'"></button><div class="caption"><div><h3>'+p.title+'</h3><small>'+p.group+' / '+p.size+' MB</small></div><a download href="'+url(p)+'" aria-label="Download '+p.title+'" title="Download '+p.title+'">&#8595;</a></div>'
  card.firstChild.onclick=()=>{if(mode!=='compare')mode='reskin';show(p);(p===defaults?$('download'):document.querySelector('[data-mode][aria-pressed=true]')).focus({preventScroll:true});$('inspect').scrollIntoView()}
  grid.append(card)
 }
 show(visible.includes(current)?current:visible[1]||defaults)
}
for(const label of ['All',...new Set(packs.map(p=>p.group))]){
 const b=document.createElement('button')
 b.textContent=label
 b.onclick=()=>{group=label;render()}
 $('filters').append(b)
}
function step(delta){
 const list=visible.length?visible:packs
 show(list[(list.indexOf(current)+delta+list.length)%list.length])
}
$('next').onclick=()=>step(1)
$('prev').onclick=()=>step(-1)
$('guide').onclick=()=>$('help').showModal()
$('reset').onclick=()=>{group='All';query.value='';render()}

weapon.onchange=render
query.oninput=()=>{render();if(query.value.trim()&&current===defaults&&visible[1])show(visible[1])}
compare()
render()

$('equipment').onclick=()=>$('gear').showModal()
