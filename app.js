const $=s=>document.getElementById(s),colors=['#54e5c2','#6daeff','#ffbc69','#bd95ff'],names=['增材打印','减材加工','图形转移','混合工艺']
const routes=[
['喷墨导电',0,'M5 3h14v5l-5 4h-4L5 8ZM7 7h10M12 15v2M7 17v2M17 17v2M4 22h16','通过喷头沉积导电墨水，形成电路图案。'],
['浆料直写',0,'M8 3h8v10l-4 5-4-5ZM8 11h8M12 18v3h9M3 21h5','用针头挤出导电浆料，直接绘制导线。'],
['多材料FDM/直写',0,'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5','结合结构材料与导电材料，构建带线路的三维结构。'],
['激光辅助增材',0,'M7 2h10v6H7ZM12 8v6M3 13l4 3M21 13l-4 3M3 21h18M9 18h6','利用激光转移或固化材料形成线路。'],
['喷墨/气溶胶',0,'M7 2h10l-3 7h-4ZM12 12v1M8 14v1M16 14v1M5 18h.5M18 18h.5M12 17v1M3 22h18','通过液滴或聚焦气溶胶沉积功能材料。'],
['微纳沉积',0,'M4 3h16M8 4l4 10 4-10M4 21h16M7 17h1M12 17h1M17 17h1','精细沉积微小结构，作为技术边界参照。'],
['CNC减材',1,'M7 2h10v7H7ZM10 9v8l2 2 2-2V9M10 14l4-2M3 17v5h18v-5','用数控铣刀去除覆铜板上的多余铜箔，隔离出线路。'],
['激光减材',1,'M8 2h8v6H8ZM12 8v8M4 11l4 4M20 11l-4 4M3 20h18M12 20l-4-2M12 20l4-2','通过激光去除材料，形成导电图案或隔离槽。'],
['光刻/蚀刻',2,'M3 3h18M7 6l-3 7M12 6v7M17 6l3 7M3 16h6v3h6v-3h6v6H3Z','曝光或转印形成保护图案，通常还需要后续蚀刻。'],
['笔式绘图/掩膜',2,'M3 21l2-6L18 2l4 4L9 19ZM5 15l4 4M14 21h8','用绘图笔等工具绘制掩膜，再处理未保护区域。'],
['混合一体化',3,'M3 3h7v7H3ZM14 14h7v7h-7ZM14 6h4v4M6 14v4h4','集成多种工艺，具体能力因型号而异。']]
let route='',db,src,zoom=1,x=0,y=0,drag,moved=false
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),color=r=>colors[routes.find(t=>t[0]===r)[1]],tag=r=>'<span class="tag" style="--c:'+color(r)+'"><i></i>'+r+'</span>'
$('legend').innerHTML=names.map((n,i)=>'<span style="--c:'+colors[i]+'"><i></i>'+n+'</span>').join('')
function draw(){
const base=db.filter(r=>(!$('scope').value||($('scope').value==='consumer'&&r[17])||r[5]===$('scope').value)&&(!$('statusFilter').value||r[7]===$('statusFilter').value)&&r.slice(0,10).concat(r[17]?.company,r[17]?.model).join(' ').toLowerCase().includes($('q').value.trim().toLowerCase()))
modes(base.filter(r=>!route||route===r[6]))
const rows=base.filter(r=>!mode||check(r)[0]===mode)
let lines='',html='',mobile=innerWidth<=630
routes.forEach(([name,c,d],i)=>{
let left=i<6,j=left?i:i-6,a=left?1:-1,cy=left?8+j*16:10+j*20,cx=left?(mobile?19:18):(mobile?81:82),start=mobile?41:42.5,end=mobile?37:32,sy=50+(j-(left?2.5:2))*3.2,bend=mobile?40:35+Math.abs(j-(left?2.5:2))*1.6,n=rows.filter(r=>r[6]===name).length,dim=route&&route!==name||!n
lines+='<g transform="translate('+(left?0:1000)+' 0) scale('+a+' 1)" stroke="'+colors[c]+'" opacity="'+(dim?.18:.81)+'" fill="none" stroke-width="1.65"><path d="M'+start*10+' '+sy*6+' H'+bend*10+' L'+(bend-2)*10+' '+(sy*6+Math.sign(cy-sy)*20)+' V'+(cy*6-Math.sign(cy-sy)*14)+' L'+(bend-3.4)*10+' '+cy*6+' H'+end*10+'"/><circle cx="'+(bend*10-20)+'" cy="'+(cy*6-Math.sign(cy-sy)*14)+'" r="3.7" fill="#101c26"/></g>'
html+='<button class="node '+(dim?'dim':'')+(route===name?' active':'')+'" style="left:'+cx+'%;top:'+cy+'%;--c:'+colors[c]+'" data-n="'+i+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'+name.replace('多材料FDM/直写','多材料直写')+'<b>'+n+'</b></button>'
})
$('board').innerHTML='<svg width="100%" height="100%" viewBox="0 0 1000 600" preserveAspectRatio="none">'+lines+'</svg>'+html+'<button class="chip" data-n="-1"><b>'+rows.length+'</b><span>全部产品</span></button>'
let sel=rows.filter(r=>!route||route===r[6])
$('head').innerHTML='<b>'+(route||'全部产品')+'</b><span class="count">'+sel.length+'</span>'+(route||rows.length!==db.length?'<button id="clear">重置筛选</button>':'')+(route?'<p>'+routes.find(t=>t[0]===route)[3]+'</p>':'')+($('work').classList.contains('full')?'<select id="pick" aria-label="技术路线"><option value="">全部路线</option>'+routes.map(t=>'<option '+(t[0]===route?'selected':'')+'>'+t[0]+'</option>').join('')+'</select>':'')
guide();if($('pick'))$('pick').onchange=e=>{route=e.target.value;draw()}
if($('clear'))$('clear').onclick=clearAll
$('list').innerHTML=sel.map(r=>'<button class="item '+check(r)[0]+'" data-id="'+r[0]+'"><div class="row">'+esc(r[1])+'</div><small>'+badge(r)+esc(r[2])+' · '+esc(r[3])+'</small><div class="row">'+tag(r[6])+'<span class="status">'+esc(r[0]==='P064'?'历史发货报道':r[7])+'</span></div></button>').join('')||'<div class="empty">未找到匹配的产品。<button onclick="clearAll()">清除筛选</button></div>'
$('list').scrollTop=0
}
function clearAll(){mode=route=$('scope').value=$('q').value=$('statusFilter').value='';draw()}
function show(h){$('modal').innerHTML='<button aria-label="关闭" onclick="this.parentNode.close()">×</button>'+h;$('modal').showModal();$('modal').scrollTop=0}
$('modal').onclick=e=>{if(e.target===$('modal')&&e.clientX<$('modal').getBoundingClientRect().left)$('modal').close()}
$('help').onclick=()=>show('<h2>研究说明</h2><p>2026年12月26日复核。绿色表示有公司及公开经营迹象（产品销售、服务、采购或近期活动），不保证某型号仍在售，也不代表工商或财务尽调结论。灰色标注第三方报道停运、仅见原型或众筹未达标的记录，不代表项目永久失败。其他包含在研、开源、收购转让及资料不足的项目。点击产品查看依据。</p><p>数据截至 2026 年 12 月 25 日。按主要工艺归类，每条记录代表型号、产品系列或原型。图中数字为筛选后的记录数，不代表销量或市场份额。</p><p>核心 69 项，涵盖桌面专用制板设备与原型。近邻 47 项，包括通用桌面设备与专业功能印刷。边界 7 项，用于对照工业设备、附件或研究方法。</p><p>以英语、中文、日语公开资料为主，补充其他语种。历史资料、已下线项目及未公开团队可能遗漏。最早证据年不一定是上市年份，预售和目录信息不能证明实际交付。</p>')
$('list').onclick=e=>detail(e.target.closest('button')?.dataset.id);function detail(id){let r=db.find(r=>r[0]===id);if(!r)return;show(tag(r[6])+'<h2>'+esc(r[1])+'</h2><p>'+esc(r[2])+' · '+esc(r[3])+'</p><p>'+r[5]+'　/　最早证据 '+(r[4]||'待核')+'</p>'+financing(r[2])+evidence(r)+(r[17]?"<section class=\"audit\"><small>消费级研究 · "+esc(r[17].scope)+"</small><p>"+[r[17].company,r[17].model,r[17].team,r[17].note,r[17].stage].map(esc).join("<br>")+"</p></section>":"")+[9,8,10,11].map((k,i)=>'<small>'+['制造能力与限制（标称）','原始商业状态（复核前）','价格记录（截至研究日）','证据等级'][i]+'</small><p>'+esc(r[k]||'待核')+'</p>').join('')+'<small>原始证据</small>'+r[12].split('；').map(k=>src[k]?'<a href="'+src[k][1]+'" target="_blank" rel="noopener noreferrer">'+k+'　'+esc(src[k][0])+'</a>':'').join(''))}
$('board').onclick=e=>{let b=e.target.closest('button');if(!b||moved)return;let n=routes[b.dataset.n]?.[0]||'';route=route===n?'':n;draw();if(innerWidth<=990)$('head').scrollIntoView({behavior:'smooth'})}
function transform(){ $('board').style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';$('percent').textContent=Math.round(zoom*100)+'%'}
$('plus').onclick=()=>{zoom=Math.min(2.5,zoom+.25);transform()};$('minus').onclick=()=>{zoom=Math.max(.75,zoom-.25);transform()};$('reset').onclick=()=>{x=y=0;zoom=1;transform()}
$('area').onpointerdown=e=>{moved=false;drag=[e.clientX-x,e.clientY-y]}
$('area').onpointermove=e=>{if(!drag)return;let a=e.clientX-drag[0],b=e.clientY-drag[1];if(Math.hypot(a-x,b-y)>5||moved){moved=true;x=a;y=b;transform()}}
window.onpointerup=window.onpointercancel=()=>drag=null
fetch('data.json?v=20261228').then(r=>r.json()).then(data=>{[db,src]=data;for(let [id,i] of [['scope',5],['statusFilter',7]])for(let v of new Set(db.map(r=>r[i])))$(id).add(new Option(v,v))
for(let id of ['q','scope','statusFilter'])$(id).oninput=()=>{if(id==='q')route='';draw()}
for(let id of ['cards','graph'])$(id).onclick=()=>{leaveCompare();$('work').classList.toggle('full',id==='cards');$('cards').classList.toggle('on',id==='cards');$('graph').classList.toggle('on',id==='graph');draw()}
let narrow=innerWidth<=630;window.onresize=()=>{if(!comparing&&narrow!==(innerWidth<=630)){narrow=!narrow;draw()}};$('compare').onclick=()=>compareView();draw();detail(new URLSearchParams(location.search).get('product'))})

const guides=[
['装填墨水|喷射液滴|形成导线','将与喷头匹配的导电墨水装入墨盒。|喷头按线路图逐点落墨，液滴在基材上连成线。|按墨水要求干燥或烧结，使颗粒形成导电通路。','导电墨水，涂层纸、薄膜或处理过的基板','非接触沉积，适合轻薄图案','喷嘴堵塞、墨滴铺展和固化温度','双面需套准，层间连接另需填孔或专用工艺','柔性传感器、天线和低电流样板'],
['针头定位|挤出浆料|固化','测量板面高度，确定针头与基板的间距。|针头沿走线连续挤出高黏度导电浆料。|固化后检查通断，焊接条件取决于浆料。','银浆等功能浆料，刚性板或薄膜','可切换材料，部分机型能点锡膏','针径、出料压力和板面平整度','部分机型可翻板，用铆钉等方式连接两面','教学电路、材料实验、现场改版'],
['打印结构|嵌入线路|覆盖封装','熔融沉积成型（FDM）先打印绝缘结构。|切换功能材料喷头，在预留槽内沉积导体。|保留接触区域，在部分线路上方继续堆叠绝缘层。','热塑性塑料与导电材料','可把导线嵌进三维结构','材料附着、热兼容和导体电阻','可设计垂直互联，需逐层对准和验证导通','带传感功能的外壳、嵌入式电路'],
['铺设材料|激光选区|逐层构建','示例采用激光选择性烧结，先铺设材料层。|激光沿目标路径提供局部能量，形成导电区。|清除未结合材料，再按设计叠加介电层。','可激光处理的导体与介电材料','局部加工，适合探索立体互联','材料吸收率、局部热影响与设备成本','多层方案需预留互联窗口，依赖具体平台','非平面线路、多层互联研发'],
['雾化|聚焦沉积|后处理','以气溶胶为例，液体墨水先被雾化成微滴。|鞘气将微滴聚成细束，沉积到指定区域。|按材料要求处理图案。喷墨分支则直接按需喷滴。','可雾化墨水或喷墨材料，多种基材','气溶胶可在一定距离下进行共形沉积','气流稳定性、过喷与材料窗口','沉积能力本身不包含钻孔或孔壁金属化','共形天线、功能薄膜、材料开发'],
['探针定位|局部沉积|检测','以探针沉积为例，精密定位至目标表面。|探针在局部转移少量功能材料，形成微小图案。|检查图形连续性与尺寸，再决定后续加工。','专用功能墨水及受控表面','面向局部精细结构','有效加工面积、速度和环境控制','通常只承担局部加工，需配套互联工艺','微电极、器件研究，属边界路线'],
['装夹测高|铣削隔离|钻孔','固定覆铜板并测量板面，设定切削深度。|旋转刀具沿线路边缘铣掉铜箔，形成绝缘槽。|换钻头开孔，孔壁导电仍需单独处理。','覆铜板、铣刀与钻头','保留原铜箔，可集成钻孔和切边','板面高度、刀具磨耗、毛刺与粉尘','可翻板对位，钻孔后另行铆接或金属化','常规单面及双面铜板快速打样'],
['确定焦面|激光去铜|检查隔离','定位板面和焦点，匹配铜层及基材。|激光扫描并去除指定区域的铜，露出绝缘基材。|检查沟槽残铜与热影响，确认线路相互隔离。','兼容的覆铜板，部分设备需专用板材','无刀具接触，适合细小隔离图案','光源成本、基材损伤及烟尘处理','双面需对位，打孔与导通取决于机型和板材','细间距原型、薄板及高频线路实验'],
['曝光|显影|蚀刻','以负性光刻胶为例，光照使保留区域的胶层固化。|显影去除未固化的胶层，露出待去除的铜。|蚀刻裸铜，再去掉保护层，留下铜线路。','覆铜板、感光层与显影蚀刻耗材','可整面转移复杂图形','曝光一致性、侧蚀与废液管理','双面需两面套准，孔金属化为独立工序','密集平面图案、实验室小批量制板'],
['装笔|绘制掩膜|蚀刻','将耐蚀墨水笔装入绘图机构，固定覆铜板。|在需要保留的铜线上绘制保护层。|蚀刻未覆盖区域，去掉墨层后露出导线。','覆铜板、耐蚀笔及蚀刻耗材','绘图结构简单，便于改装','笔尖宽度、断墨及掩膜针孔','翻面对准难度较高，需单独连接两面','教学演示、简单低密度板'],
['线路成形|点锡膏|贴装','以制板与装配组合为例，先在基材上形成导电线路。|更换工具，在元件焊盘位置定量点锡膏。|贴装元件，按配置进行回流或外部焊接。','依设备组合使用导电材料、焊膏及元件','减少工序间搬运与重复定位','多工具标定、维护和工序良率','需逐机核实钻孔、互联、贴装等模块','完整功能原型或多工序实验']
]
let comparing=false,choice=[6,0,7],timer
function illustration(i,k){
let copper='#e49a56',mint='#54e5c2',base='#24685f',mask='#9086ff',metal='#aec6dc',c=colors[routes[i][1]]
const box=(x,y,w,h,f,cl='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1" fill="'+f+'" class="'+cl+'"/>',dot=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>',path=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>'
let out=box(21,96,258,16,base)+box(21,112,258,4,'#163d40'),head='',moving=k===1
const tracks=(y,col)=>[44,122,200].map(x=>box(x,y,56,8,col)).join('')
const nozzle=box(29,10,38,30,metal)+box(33,14,30,19,'#39526b')+path('M29 40H67L54 53H42Z',metal)
const laser=box(29,12,38,24,metal)+box(35,36,26,7,'#486a87')+path('M39 43L48 89L57 43Z','#6cbfff65')+box(47,43,2,46,'#bdfaff')+'<g class="pulse">'+dot(48,87,6,'#ffbc69')+'</g>'
if(i===8||i===9){
out+=k===2?tracks(88,copper):box(21,88,258,8,copper)
if(k<2)out+=i===8?(k===0?box(21,80,258,8,'#4c4984'):tracks(80,mask)):k===1?tracks(80,mask):''
if(i===8&&k===0)out+='<g class="pulse">'+[44,122,200].map(x=>box(x,25,56,55,'#b09bff50')+box(x,18,56,7,mask)).join('')+'</g>'
if(i===9&&k<2)head=box(40,14,16,48,mask)+path('M40 62H56L48 81Z',metal)
if(k===2)out+=[110,189].map(x=>'<path d="M'+x+' 20v52m-5-7 5 7 5-7" fill="none" stroke="#ffbb73" stroke-width="2"/>').join('')
}else if(i===6||i===7){
out+=box(21,87,258,9,copper)
if(k===1)out+=box(48,87,204,9,base,'trace')
if(k===2){out+=box(105,87,12,9,base)+box(183,87,12,9,base);if(i===6)out+=box(145,87,10,29,'#09131e')}
head=i===6?box(32,10,32,33,metal)+box(38,43,20,12,'#567696')+box(44,55,8,37,metal)+'<path stroke="#244058" stroke-width="2" d="M44 63l8-5m-8 13 8-5m-8 13 8-5m-8 13 8-5"/>':laser
if(k===0)head='<g transform="translate(0 -10)">'+(i===7?box(29,32,38,24,metal)+box(47,56,2,29,c):head)+'</g>'
if(k===2)head=i===6?'<g transform="translate(0 14)">'+head+'</g>':''
}else if(i===10&&k>0){
out+=box(48,89,204,7,copper)+[75,211].map(x=>box(x,82,14,7,metal)).join('')
if(k===2)out+=box(75,62,150,20,'#53758c')+box(92,52,116,30,'#304351')+box(108,59,13,4,metal)
else head=nozzle+box(46,53,4,23,metal)
}else{
if(i===2)out+=box(21,88,258,8,'#54689a')
if(i===3&&k<2)out+=box(21,87,258,9,'#885a38')
if(k===1||k===2||i===10)out+=box(48,i===2?81:88,204,8,k===2?copper:mint,k===1?'trace':'')
if(k===2&&(i===2||i===3))out+=box(76,i===2?72:79,148,9,'#708cc5')
if(k<2)head=i===3?laser:i===5?path('M22 16H74L48 88Z',metal):nozzle
if(k===1)head+=i===0?[62,74,85].map(y=>dot(48,y,3,mint)).join(''):i===4?path('M37 53H59L51 88H45Z','#60f6c95c')+Array.from({length:22},(_,j)=>dot(48+Math.sin(j*8)*(8-j/3),54+j*1.5,1,mint)).join(''):i===1||i===2?box(46,53,4,35,mint):''
if(k===0&&i===4)head+=Array.from({length:14},(_,j)=>dot(48+Math.sin(j*5)*11,16+j,1,mint)).join('')
}
return '<svg viewBox="0 0 300 128" aria-label="工艺剖面示意，非等比例">'+out+'<g '+(moving?'class="travel"':'transform="translate(102 0)"')+'>'+head+'</g></svg>'
}
function lesson(i){return '<div class="lesson" data-i="'+i+'" data-k="1" style="--c:'+colors[routes[i][1]]+'"></div>'}
function frame(el,k,paused){
let i=+el.dataset.i,g=guides[i];el.dataset.k=k;el.classList.toggle('paused',paused)
el.innerHTML=illustration(i,k)+'<figcaption>'+g[1].split('|')[k]+'</figcaption><footer>'+g[0].split('|').map((a,j)=>'<button class="'+(j===k?'selected':'')+'" data-step="'+j+'">'+a+'</button>').join('')+'<button data-step="-1">'+(paused?'播放':'暂停')+'</button></footer>'
}
function run(){
clearInterval(timer);document.querySelectorAll('.lesson').forEach(el=>frame(el,1,matchMedia('(prefers-reduced-motion: reduce)').matches))
timer=setInterval(()=>document.querySelectorAll('.lesson:not(.paused)').forEach(el=>{if(!el.contains(document.activeElement))frame(el,(+el.dataset.k+1)%3,false)}),3600)
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-step]');if(!b)return;let el=b.closest('.lesson'),k=+b.dataset.step;frame(el,k<0?+el.dataset.k:k,k>=0||!el.classList.contains('paused'))})
function guide(){
clearInterval(timer)
if(!route)return
let i=routes.findIndex(t=>t[0]===route)
$('head').insertAdjacentHTML('beforeend',lesson(i)+'<button class="versus" style="--c:'+color(route)+'" id="addC">与其他路线对比</button>')
$('addC').onclick=()=>{choice=[i,...choice.filter(j=>j!==i)].slice(0,3);compareView()}
run()
}
function leaveCompare(){comparing=false;$('matrix').hidden=true;$('matrix').innerHTML='';$('work').hidden=false;document.querySelector('.tools').hidden=false;$('compare').classList.remove('on')}
function compareView(){
comparing=true;$('work').hidden=true;document.querySelector('.tools').hidden=true;$('matrix').hidden=false
document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.id==='compare'))
$('head').innerHTML=''
let cols=fn=>choice.map((i,n)=>'<td style="--c:'+colors[routes[i][1]]+'">'+fn(i,n)+'</td>').join(''),row=(label,fn)=>'<tr><th>'+label+'</th>'+cols(fn)+'</tr>',items=i=>db.filter(r=>r[6]===routes[i][0])
$('matrix').innerHTML='<div class="comparebar"><h2>技术路线对比</h2><button class="boxed" id="preset">桌面制板</button><button class="boxed" id="print">印刷电子</button><button class="boxed" id="add" '+(choice.length>=4?'disabled':'')+'>＋ 添加路线</button></div><div class="tablebox"><table style="min-width:'+(choice.length*306+110)+'px"><thead>'+row('技术路线',(i,n)=>'<select aria-label="路线 '+(n+1)+'" data-col="'+n+'">'+routes.map(([name],j)=>'<option value="'+j+'" '+(i===j?'selected':choice.includes(j)?'disabled':'')+'>'+name+'</option>').join('')+'</select>'+(choice.length>2?'<button class="remove" aria-label="移除'+routes[i][0]+'" data-del="'+n+'">×</button>':'')+'<small>'+names[routes[i][1]]+' · '+items(i).length+' 条记录</small>')+'</thead><tbody>'+row('工艺原理',i=>routes[i][3])+row('分步示意',lesson)+['材料与基板','主要优势','主要限制','双面与过孔','适用场景'].map((a,j)=>row(a,i=>guides[i][j+2])).join('')+row('产品与来源',i=>items(i).slice(0,2).map(r=>'<button class="switch '+check(r)[0]+'" data-ref="'+r[0]+'">'+esc(r[1])+badge(r)+'</button>').join('')+'<button class="switch" data-go="'+i+'">查看该路线全部记录</button>')+'</tbody></table></div><p class="guideNote">示意图按典型流程绘制，非等比例。对比基于工艺原理，具体能力请查阅产品与来源。记录数含近邻及边界项目，不受图谱筛选影响。</p>'
$('preset').onclick=()=>{choice=[6,7,8];compareView()};$('print').onclick=()=>{choice=[0,1,4];compareView()};$('add').onclick=()=>{choice.push(routes.findIndex((_,i)=>!choice.includes(i)));compareView();let t=document.querySelector('.tablebox');t.scrollLeft=t.scrollWidth}
run()
}
$('matrix').onchange=e=>{let x=document.querySelector('.tablebox').scrollLeft;choice[+e.target.dataset.col]=+e.target.value;compareView();document.querySelector('.tablebox').scrollLeft=x}
$('matrix').onclick=e=>{let d=e.target.dataset;if(d.del!=null){choice.splice(+d.del,1);compareView()}if(d.ref)detail(d.ref);if(d.go!=null){mode=$('q').value=$('scope').value=$('statusFilter').value='';route=routes[+d.go][0];$('cards').click()}}
// Company-level disclosures, newest first. Source URL may be overridden per event.
function financing(company){
  const records = {
  "梦之墨": [
    "https://pitchhub.36kr.com/project/1678515077018627",
    [
      "2024.12",
      "C+ 轮",
      "金额未披露",
      "江北产业基金、中科先行创投"
    ],
    [
      "2023.09",
      "C 轮",
      "金额未披露",
      "中关村科学城"
    ],
    [
      "2022.01",
      "B+ 轮",
      "数千万元人民币",
      "北京国管、海南省中芯科技、融溢资本、京国创创辉投资"
    ],
    [
      "2021.09",
      "B 轮",
      "近亿元人民币",
      "中芯聚源、融汇资本"
    ],
    [
      "2020.03",
      "A+ 轮",
      "数千万元人民币",
      "中冀投资、麦星投资、屹唐华睿"
    ]
  ],
  "快造 · Snapmaker": [
    "https://pitchhub.36kr.com/project/1678222077883395",
    [
      "2026.07",
      "C 轮",
      "10 亿元人民币",
      "凯辉基金、好未来、美团战投、美团龙珠、高瓴创投、顺为资本"
    ],
    [
      "2025.12",
      "B 轮",
      "数亿元人民币",
      "高瓴创投、美团战投、顺为资本、美团龙珠、南山战新投等"
    ],
    [
      "2024.12",
      "Pre-B 轮",
      "金额未披露",
      "东证资本、Makeblock"
    ],
    [
      "2021.03",
      "A 轮",
      "数千万元人民币",
      "经纬创投、同创伟业"
    ],
    [
      "2019.02",
      "Pre-A 轮",
      "2,000 万元人民币",
      "同创伟业"
    ]
  ],
  "幂方科技": [
    "https://pitchhub.36kr.com/project/1678414819456001",
    [
      "2021.08",
      "A+ 轮",
      "金额未披露",
      "奇绩创坛"
    ],
    [
      "2018.08",
      "A 轮",
      "数千万元人民币",
      "上海硕赛、上海容恒"
    ],
    [
      "2017.10",
      "Pre-A 轮",
      "1,500 万元人民币",
      "壹诺创投、PreAngel、喔赢资本、观池文化"
    ],
    [
      "2015.11",
      "天使轮",
      "445 万元人民币",
      "PreAngel、十维资本"
    ]
  ],
  "德中技术": [
    "https://pitchhub.36kr.com/project/1818795108012161",
    [
      "2019.07",
      "定向增发",
      "1,586 万元人民币",
      "苏州生茂、在册股东"
    ],
    [
      "2018.04",
      "定向增发",
      "1,366.4 万元人民币",
      "招商证券、中信证券、在册员工、首创证券"
    ]
  ],
  "Makera": [
    "https://www.brandark.com/kx/4tpAHgZG",
    [
      "2026",
      "A 轮",
      "数亿元人民币",
      "华映资本、北京市人工智能产业投资基金联合领投，元禾璞华、中科创星、清科创投、启明创投跟投"
    ],
    [
      "2025.10",
      "Pre-A 轮",
      "数千万元人民币",
      "启明创投独家领投",
      "https://www.qimingvc.com/cn/node/7420"
    ]
  ],
  "Voltera": [
    "https://www.bdc.ca/en/bdc-capital/venture-capital/portfolio/voltera",
    [
      "2016",
      "基金投资",
      "金额未披露",
      "BDC Capital · Seed Venture Fund，投资方未列明具体轮次"
    ]
  ],
  "BotFactory": [
    "https://iconnect007.com/index.php/article/100384/botfactory-raises-1m-to-expand-mission-to-bring-pcb-fabrication-and-assembly-to-your-desktop/100387?skin=pcb",
    [
      "2016",
      "种子轮",
      "100 万美元",
      "New York Angels 领投"
    ]
  ],
  "Voxel8": [
    "https://www.braemarenergy.com/news/pr/2015/07/voxel8-series-a.html",
    [
      "2015.07",
      "A 轮",
      "1,200 万美元",
      "Braemar Energy Ventures 与 ARCH Venture Partners 领投，Autodesk、In-Q-Tel 参投"
    ]
  ],
  "Electroninks": [
    "https://electroninks.com/electroninks-closes-series-a-investment-to-commercialize-particle-free-silver-and-copper-conductive-inks-for-the-consumer-electronics-and-e-textiles-industries/",
    [
      "2017",
      "A 轮",
      "390 万美元",
      "Bandgap Ventures、Applied Ventures 领投"
    ]
  ],
  "AgIC / Elephantech": [
    "https://elephantech.com/en/news/press_release_20261224/",
    [
      "2026.12",
      "F 轮",
      "110 亿日元",
      "含 3 月首关的 40 亿日元。GLOBIS Capital Partners 领投第二次交割。"
    ],
    [
      "2024.03",
      "E 轮",
      "约 30 亿日元",
      "通过 J-Ships 完成，野村证券提供支持。",
      "https://elephantech.com/en/news/press_release_20240329/"
    ],
    [
      "2023.11",
      "D 轮",
      "39 亿日元",
      "ME Innovation Fund、味之素、Future Creation Capital 等",
      "https://elephantech.com/en/news/press_release_20231101/"
    ],
    [
      "2016.02",
      "定向增资",
      "1.75 亿日元",
      "AgIC 时期，Beyond Next Ventures 旗下基金领投，Cemedine 参与。",
      "https://prtimes.jp/main/html/rd/p/000000005.000009615.html"
    ]
  ],
  "LPKF": [
    "https://www.lpkf.com/en/investor-relations/share/",
    [
      "1998.11",
      "首次公开发行",
      "约 1,639 万欧元",
      "含超额配售。承销团包括 Commerzbank、DG Bank 等。"
    ]
  ],
  "Nano Dimension": [
    "https://investors.nano-di.com/press-releases/news-details/2021/Nano-Dimension-Closes-500-Million-Registered-Direct-Offering/default.aspx",
    [
      "2021",
      "注册直接发行",
      "约 5 亿美元",
      "美国存托股发行，未逐一列出认购方。"
    ],
    [
      "2020",
      "公开发行",
      "350 万美元",
      "公开市场融资，未逐一列出认购方。",
      "https://investors.nano-di.com/press-releases/news-details/2020/Nano-Dimension-Announces-Closing-of-35-Million-Public-Offering/default.aspx"
    ]
  ],
  "Other Machine Co. / Bantam Tools": [
    "https://www.gaebler.com/VC-Funding-EED21DC7-29BD-449A-B830-D9FC84FC64E7-Other-Machine-06-30-2015",
    [
      "2015.06",
      "轮次未列明",
      "280 万美元",
      "原公司 Other Machine Co. 融资，O’Reilly AlphaTech Ventures 参与。"
    ]
  ]
}
  const item = records[company]
  const heading = '<h3 style="font-size:15px;margin:0 0 8px;color:inherit">公司历史融资</h3>'
  const box = '<section style="margin:18px 0;padding:15px;border:1px solid #708ba450;border-radius:12px;background:#749cbc0a;line-height:1.65;overflow-wrap:anywhere;font-size:13px">'+heading
  const supplement={"Cartesian Co.": "2015 年 Techstars 提供 US$118,000，报道对应股权 7% 至 10%。", "AgIC / Elephantech": "2017 年公司披露 5 亿日元融资，后续多轮为公司整体融资。", "BotFactory": "2016 年 New York Angels 领投。公司公告 US$100 万，TechCrunch 报道 US$130 万，按同轮处理。", "Voltera": "BDC 记录 2016 年种子基金投资。加拿大政府 2024 至 2027 年协议 C$170 万用于装配方案。", "PewCB": "未核实", "IterxAI 词元开物": "深圳科创学院孵化，奇绩创坛列为校友路演项目。股权轮次及金额未核实。", "Other Machine Co. / Bantam Tools": "2017 年创始人访谈报道累计投资 US$650 万。", "Zippy Robotics": "未核实", "Makera": "2025 年启明领投数千万元 Pre-A。2026 年华映资本和北京市人工智能产业投资基金联合领投数亿元 A 轮。", "Genmitsu / SainSmart": "未核实", "Beta Electronics": "未核实", "珠海CTC电子": "36氪记录 2014 年 12 月获西证股权投资数百万美元 A 轮。", "巢匠科技 · NestWorks": "2026 年披露数亿元天使及天使+轮，红杉中国、蓝驰、钟鼎、祥峰、元璟参与。", "俩棵树 · TwoTrees": "未核实公开股权融资。", "河南仑业 · LUNYEE": "未核实公开股权融资。", "快造 · Snapmaker": "36氪记录 2025 年数亿元 B 轮，2026 年 7 月 10 亿元 C 轮，凯辉、高瓴、美团等参与。", "创客工场 · xTool": "36氪项目库列示 2018 年 3 亿元 C 轮、2025 年 11 月 2 亿美元 Pre-IPO 轮，后者交易结构待核。", "梦之墨 · Dream Ink": "36氪记录 2021 年近亿元 B 轮、2024 年 12 月 C+ 轮，后者投资方为江北产业基金和中科先行创投，金额未披露。", "通量三維股份有限公司 FLUX": "未核实公开股权轮次。", "Lumi Industries": "未核实", "FABtotum": "媒体报道早期天使投资 US$15 万。收购金额未核实。", "ZMorph": "2020 年披露 500 万波兰兹罗提融资，Warsaw Equity Group 领投。", "株式会社オリジナルマインド ORIGINALMIND": "未核实", "Carbide 3D LLC": "未核实", "WEGSTR s.r.o.": "未核实", "InMachines Ingrassia GmbH": "未核实"}
  if(!item && supplement[company])return box+esc(supplement[company])+"</section>"
  if(!item) return box + (/开源|项目|团队|University|FabLab|Michael|Georgia|NTU|Beri|Diyouware/.test(company) ? '个人、开源或科研项目，暂不适用公司融资口径。' : '暂无可核实的公开融资记录。未收录不代表未融资。') + '</section>'
  const [source,...events] = item
  const rows = events.map(([date,kind,amount,who,url=source])=>
    '<div style="border-left:2px solid #54e5c28a;padding:0 0 0 12px;margin:12px 0"><div style="display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:space-between"><span>'+date+'　'+kind+'</span><strong style="color:#54e5c2">'+amount+'</strong></div><div style="margin-top:4px">'+who+' <a style="display:inline;padding:0;border:none;background:none;font-size:12px;color:#86beff" target="_blank" rel="noopener noreferrer" href="'+url+'">'+new URL(url).hostname.replace(/^www[.]/,'')+' ↗</a></div></div>'
  ).join('')
  return box+'<div style="opacity:.8;font-size:12px">'+company+' · 收录 '+events.length+' 笔 · 截至 2026.12.27</div>'+rows+'<div style="font-size:12px;opacity:.8">按披露时间倒序，仅列可核实的部分记录，不含产品预售及众筹。</div></section>'
}