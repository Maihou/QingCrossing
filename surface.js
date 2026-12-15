const $=s=>document.querySelector(s), src=n=>'surface-media/134/'+n+'.png'
function group(id,items,fn){
const buttons=items.map(([name,key,desc],i)=>{
const b=document.createElement('button')
b.textContent=name
if(id==='steps')b.append(Object.assign(document.createElement('b'),{textContent:desc}))
$('#'+id).append(b)
b.onclick=()=>{buttons.forEach(t=>{t.classList.toggle('on',t===b);t.setAttribute('aria-pressed',t===b)});fn(key,desc)}
return b})
buttons[0].click()
return buttons}
group('steps',[['01　复制资料','clipboard','先复制一段准备引用的文字。'],['02　开始收集','collect','把同一主题下的内容放到一起。'],['03　继续浏览','capsule','收起面板，通过胶囊查看收集状态。'],['04　结束收集','complete','回看本次整理的内容。'],['05　关联日程','linked','把汇报资料放到对应的日程旁。'],['06　重新打开','collect','回到收集面板查看资料。']],k=>$('#collect img').src=src(k))
const tabs=group('tabs',[['日历','calendar','把汇报时间和要用的文件放在一起。'],['随手记','editing','先记思路，再用标题、列表和勾选框理清顺序。'],['下载','quick','从最近下载里找回刚保存的文件。'],['搜索','search','用一个关键词找到文件和相关日程。'],['截图','screenshots','在快捷面板里回看最近的截图。'],['标注','capture-bar','截图时直接添加文字、箭头和标记。'],['窗口组','../course/presets','保存常用窗口组合，下次继续工作。']],(k,d)=>{$('#tools img').src=src(k);$('figcaption').textContent=d})
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tabs[b.dataset.tool].click();$('#tools').scrollIntoView()})
$('#folder').onclick=e=>e.currentTarget.classList.toggle('fold')
$('#clear').onclick=()=>$('#clear').textContent=$('.desk').classList.toggle('hide')?'恢复桌面':'暂时清空桌面'
$('.desk').ondblclick=e=>{if(e.target===$('.desk'))$('#clear').click()}
$('#sort').onclick=()=>{if($('.desk').classList.contains('hide'))$('#clear').click();$('#sort').textContent=$('.desk').classList.toggle('alt')?'恢复排列':'重新排列'}
group('colors',[['清透','none'],['雾面','grayscale(.7) brightness(1.55)'],['暖瓷','invert(1) sepia(.28)'],['墨色','grayscale(1) brightness(.65)']],k=>$('.scene img').style.filter=k)
$('input').oninput=()=>$('.scene img').style.opacity=$('input').value/100
$('input').oninput()
$('#wall').onclick=()=>$('.scene').style.backgroundImage=$('.scene').style.backgroundImage?'':'url(surface-media/134/forest.jpg)'
group('install',[['安装位置','start'],['安装进度','progress50'],['安装完成','done']],k=>$('#wizard').src=src('install-'+k))
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#file').href);$('#copy').textContent='已复制'}catch{prompt('复制下载地址',$('#file').href)}}
