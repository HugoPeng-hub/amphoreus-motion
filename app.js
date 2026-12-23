const $=q=>document.querySelector(q),demo=$('#demo'),range=$('input'),pause=$('#pause')
const names=["雨伞 · 撑开落雨","挂锁 · 落锁","备份 · 双页展开","护盾 · 星轨入场","雨伞 · 无底","挂锁 · 无底","备份 · 无底","护盾 · 无底","星盘 · 旋转","底部声波 · 循环","声波与星盘 · 原片下沿","列车 · 驶过","复听 · 划线与中译","词义 · 双行注释","原声 · 第二句重音","原声 · 词块揭示","听辨 · 倒数揭晓","听辨 · 选项亮起","辨析 · 场景切换","思考 · 星标进度","转场 · 双向交错","转场 · 逐行扫描","品牌 · 完整片头","片头 · 星轨","片头 · 跳字","片尾 · 列车与星标","栏目 · 期号","原句 · 词义分解","辨析 · 完整双句","口语 · 题目与示范","例句 · 出行","例句 · 防盗","例句 · 备份","原声 · 第一句","人物 · 半圆镜框","转场 · 字幕擦入","金雨 · 循环","办公室","家","星芒 · 呼吸"]
const groups={
 '品牌':[22,23,24,25,26,34],
 '听辨':[16,17,14,15,33,19,12],
 '讲解':[18,27,28,29,30,31,32,13],
 '图形':[0,1,2,3,4,5,6,7,37,38],
 '转场与装饰':[20,21,35,8,9,10,11,36,39]
}
const order=[0,22,16,18,8,29,1,24,17,20,2,37]
const all=[...new Set([...order,...Object.values(groups).flat()])]
const num=i=>String(i+1).padStart(2,'0')
function choose(i){
 $('#current').textContent=names[i];$('#number').textContent=num(i)+' / 40'
 for(const tile of $('#tiles').children)tile.setAttribute('aria-pressed',Number(tile.dataset.id)===i)
 demo.poster='preview/t'+i+'.jpg';demo.src='preview/m'+i+'.mp4'
 demo.play().catch(()=>{if(demo.paused)pause.textContent='播放'})
}
for(const [name,ids] of Object.entries({'全部':all,...groups})){
 const f=document.createElement('button');f.textContent=name+' '+ids.length
 f.onclick=()=>{
  for(const el of $('#filters').children)el.setAttribute('aria-pressed',el===f)
  $('#tiles').replaceChildren(...ids.map(i=>{
   const t=document.createElement('button');t.dataset.id=i
   t.innerHTML='<img alt="" src="preview/t'+i+'.jpg"><span>'+num(i)+'</span>'+names[i]
   t.onclick=()=>choose(i);return t
  }))
  $('#tiles').scrollTop=0;choose(ids[0])
 }
 $('#filters').append(f)
}
$('#filters button').click()
pause.onclick=()=>demo.paused?demo.play():demo.pause()
demo.onplay=()=>pause.textContent='暂停'
demo.onpause=()=>pause.textContent='播放'
demo.onloadedmetadata=()=>{range.max=demo.duration;range.step=.01}
demo.ontimeupdate=()=>{range.value=demo.currentTime;$('output').textContent=demo.currentTime.toFixed(1)+' s'}
range.oninput=()=>{demo.pause();demo.currentTime=+range.value}
;['原色','青绿','紫色','暖橙'].forEach((name,i)=>{
 const b=document.createElement('button'),f='hue-rotate('+[0,-58,58,157][i]+'deg)'
 b.title=name;b.setAttribute('aria-label',name);b.style.background='#2448c6';b.style.filter=f
 b.onclick=()=>{demo.style.filter=f;for(let x of $('#colors').children)x.setAttribute('aria-pressed',String(x===b))}
 $('#colors').append(b);if(!i)b.click()
})
const titles=['宣传片 · 台词精读','001 · in tow','002 · get across','003 · for all I know','004 · out of thin air']
const cuts=[[0,1,6,'英文单词沿曲线落下'],[1,6,19,'从拖车到随行：插画换景'],[2,24,37,'固定句型，替换关键词'],[3,0,5,'蓝金星盘片头'],[3,19,31,'办公室与家：对照两种语境'],[4,15,30,'friend 与 foe：图形辨析']]
const d=$('dialog'),v=$('dialog video')
let end,resume
function play(i,a,z,t){
 resume=!demo.paused;demo.pause();end=z
 $('strong').textContent=t;v.src='preview/'+i+'.mp4';v.currentTime=a;d.showModal();v.play().catch(()=>{})
}
v.controlsList?.add('nodownload');v.disablePictureInPicture=true
v.ontimeupdate=()=>{if(end&&v.currentTime>=end){v.pause();end=null}}
$('#close').onclick=()=>d.close()
d.onclose=()=>{v.pause();v.removeAttribute('src');v.load();if(resume)demo.play()}
titles.forEach((t,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<figure><img alt="" src="preview/'+i+'.jpg"><b>▶　'+['00:29','01:13','00:50','01:04','00:58'][i]+'</b></figure>'+t
 b.onclick=()=>play(i,0,null,t);$('.films').append(b)
})
cuts.forEach(([i,a,z,t])=>{
 const b=document.createElement('button')
 b.innerHTML='<small>'+titles[i].split(' · ')[0]+'　'+a+'–'+z+' 秒</small>'+t+' ↗'
 b.onclick=()=>play(i,a,z,t);$('.cuts').append(b)
})
