(function(){
var CATS={in:["Pocket money","Gift","Other income"],out:["Food & snacks","Travel","Books","Entertainment","Other"]};
var ICON={"Pocket money":"💰","Gift":"🎁","Other income":"➕","Food & snacks":"🍟","Travel":"🚌","Books":"📚","Entertainment":"🎮","Other":"🧾"};
var COLORS=["var(--c0)","var(--c1)","var(--c2)","var(--c3)","var(--c4)","var(--c5)","var(--c6)"];
var S={tx:[],goal:null,budget:null},type="out",editId=null,delArm=null;
var $=function(i){return document.getElementById(i)};
function load(){try{var d=JSON.parse(localStorage.getItem("moneywise")||"null");if(d){S.tx=d.tx||[];S.goal=d.goal||null;S.budget=d.budget||null}}catch(e){}}
function save(){try{localStorage.setItem("moneywise",JSON.stringify(S))}catch(e){}}
function pad(n){return n<10?"0"+n:""+n}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function today(){return iso(new Date())}
function utc(s){var p=s.split("-");return Date.UTC(+p[0],+p[1]-1,+p[2])}
function diff(a,b){return Math.round((utc(a)-utc(b))/864e5)}
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;var p=s.split("-"),d=new Date(+p[0],+p[1]-1,+p[2]);return iso(d)===s&&+p[0]>=2000}
function inr(n){return "₹"+Number(n).toLocaleString("en-IN",{maximumFractionDigits:2})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function sum(a){return a.reduce(function(x,t){return x+t.amt},0)}
function ins(){return S.tx.filter(function(t){return t.type==="in"})}
function outs(){return S.tx.filter(function(t){return t.type==="out"})}

function fillCats(sel,list,all){sel.innerHTML=(all?'<option value="">All categories</option>':"")+list.map(function(c){return"<option>"+esc(c)+"</option>"}).join("")}
function setType(t){type=t;[].forEach.call($("seg").children,function(b){b.classList.toggle("on",b.dataset.t===t)});fillCats($("fCat"),CATS[t])}

function submitTx(e){e.preventDefault();var d=$("fDate").value,a=parseFloat($("fAmt").value),c=$("fCat").value,n=$("fNote").value.trim(),m="";
 if(!d)m="Please choose a date.";else if(!validDate(d))m="That date isn’t valid.";else if(d>today())m="Date can’t be in the future.";
 else if($("fAmt").value==="")m="Please enter an amount.";else if(isNaN(a)||a<=0)m="Amount must be more than ₹0.";else if(a>10000000)m="That amount looks too large.";
 else if(!c)m="Please pick a category.";
 $("fErr").textContent=m;if(m)return;
 a=Math.round(a*100)/100;
 if(editId){S.tx=S.tx.map(function(t){return t.id===editId?{id:t.id,date:d,type:type,cat:c,amt:a,note:n}:t})}
 else S.tx.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),date:d,type:type,cat:c,amt:a,note:n});
 resetForm();save();render()}
function resetForm(){editId=null;$("txForm").reset();$("fDate").value=today();$("fDate").max=today();setType("out");$("fSave").textContent="Add entry";$("formTitle").textContent="➕ Add an entry";$("fCancel").hidden=true;$("fErr").textContent=""}
function startEdit(id){var t=S.tx.filter(function(x){return x.id===id})[0];if(!t)return;editId=id;setType(t.type);$("fDate").value=t.date;$("fAmt").value=t.amt;$("fCat").value=t.cat;$("fNote").value=t.note||"";
 $("fSave").textContent="Update entry";$("formTitle").textContent="✏️ Edit entry";$("fCancel").hidden=false;$("txForm").scrollIntoView({behavior:"smooth",block:"center"})}

function submitGoal(e){e.preventDefault();var n=$("gName").value.trim(),a=parseFloat($("gAmt").value),d=$("gDate").value,m="";
 if(!n)m="Give your goal a name.";else if(isNaN(a)||a<=0)m="Target must be more than ₹0.";else if(!d||!validDate(d))m="Choose a valid target date.";else if(d<=today())m="Target date must be after today.";
 $("gErr").textContent=m;if(m)return;S.goal={name:n,amt:Math.round(a),date:d};save();render()}

function goalInfo(){var g=S.goal;if(!g)return null;var bal=sum(ins())-sum(outs()),pct=Math.max(0,Math.min(100,bal/g.amt*100)),need=Math.max(0,g.amt-bal),days=diff(g.date,today());return{g:g,bal:bal,pct:pct,need:need,days:days}}

function render(){
 var tin=sum(ins()),tout=sum(outs()),bal=tin-tout;
 $("sIn").textContent=inr(tin);$("sOut").textContent=inr(tout);$("sBal").textContent=inr(bal);
 // goal view
 var gi=goalInfo(),gv=$("goalView");
 if(!gi)gv.innerHTML='<div class="empty">Set a goal above to see your progress.</div>';
 else{gv.innerHTML='<div style="display:flex;justify-content:space-between"><b>'+esc(gi.g.name)+'</b><span>'+Math.round(gi.pct)+'%</span></div><div class="bar" role="progressbar" aria-valuenow="'+Math.round(gi.pct)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+gi.pct+'%"></i></div><div class="sub">'+inr(Math.max(0,gi.bal))+' of '+inr(gi.g.amt)+' · by '+new Date(utc(gi.g.date)).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"})+'</div>';
  if(document.activeElement.id!=="gName"&&!$("gName").value){$("gName").value=gi.g.name;$("gAmt").value=gi.g.amt;$("gDate").value=gi.g.date}}
 alerts(gi,tout);chart(tout);habits();budgetView();badges();coach();list();
}

function alerts(gi,tout){var a=[],t=today();
 if(gi){if(gi.need<=0)a.push(["🎉","Goal reached! You have "+inr(gi.bal)+" for “"+esc(gi.g.name)+"”."]);
  else if(gi.days<=0)a.push(["⏰","Your goal date has passed. You still need "+inr(gi.need)+" for “"+esc(gi.g.name)+"”.","warn"]);
  else a.push(["💡","Save "+inr(Math.ceil(gi.need/gi.days))+" a day to reach your goal in "+gi.days+" day"+(gi.days>1?"s":"")+"."])}
 else a.push(["🎯","Set a savings goal to get a daily saving target."]);
 var o=outs();
 if(o.length){var m=catTotals(),top=m[0],p=Math.round(top[1]/tout*100);a.push(["📊",esc(top[0])+" are "+p+"% of your spending."+(p>=40?" That’s your biggest slice.":""),p>=50?"warn":""])}
 if(S.tx.length){var last=S.tx.map(function(x){return x.date}).sort().pop(),gap=diff(t,last);if(gap>=3)a.push(["🕒","No entries for "+gap+" days. Add recent money in or out to stay accurate.","warn"])}
 var w=weekSums();if(w.prev>0&&w.cur>w.prev*1.2)a.push(["📈","You spent "+inr(w.cur)+" in the last 7 days, "+Math.round((w.cur/w.prev-1)*100)+"% more than the week before.","warn"]);
 else if(w.cur>0&&w.prev>0&&w.cur<w.prev)a.push(["👏","Nice! You spent "+inr(w.cur)+" this week, less than last week’s "+inr(w.prev)+"."]);
 if(S.budget){var bm=monthInfo(),br=bm.sp/S.budget;if(br>1)a.push(["🚨","You’re "+inr(bm.sp-S.budget)+" over your monthly budget.","warn"]);else if(br>=.8)a.push(["⚠️","You’ve used "+Math.round(br*100)+"% of your monthly budget with "+bm.left+" days left.","warn"])}
 $("alerts").innerHTML=a.map(function(x){return'<div class="alert '+(x[2]||"")+'"><span>'+x[0]+'</span><span>'+x[1]+'</span></div>'}).join("")}

function weekSums(){var t=today(),c=0,p=0;outs().forEach(function(x){var d=diff(t,x.date);if(d>=0&&d<=6)c+=x.amt;else if(d>=7&&d<=13)p+=x.amt});return{cur:c,prev:p}}
function catTotals(){var m={};outs().forEach(function(x){m[x.cat]=(m[x.cat]||0)+x.amt});return Object.keys(m).map(function(k){return[k,m[k]]}).sort(function(a,b){return b[1]-a[1]})}

function chart(tout){var m=catTotals(),el=$("chart");
 if(!m.length){el.innerHTML='<div class="empty">Add an expense to see where your money goes.</div>';return}
 var R=60,C=2*Math.PI*R,off=0,svg='<svg viewBox="0 0 160 160" role="img" aria-label="Spending by category"><circle cx="80" cy="80" r="'+R+'" fill="none" stroke="var(--line)" stroke-width="24"/>';
 m.forEach(function(x,i){var len=x[1]/tout*C;svg+='<circle cx="80" cy="80" r="'+R+'" fill="none" stroke="'+COLORS[i%7]+'" stroke-width="24" stroke-dasharray="'+len+" "+(C-len)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 80 80)"/>';off+=len});
 svg+='<text x="80" y="78" text-anchor="middle" font-size="11" fill="var(--mute)">Spent</text><text x="80" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">'+inr(tout)+'</text></svg>';
 el.innerHTML='<div class="donut">'+svg+'<div class="legend">'+m.map(function(x,i){return'<div><span class="dot" style="background:'+COLORS[i%7]+'"></span>'+esc(x[0])+'<b>'+Math.round(x[1]/tout*100)+'%</b></div>'}).join("")+'</div></div>'}

function monthInfo(){var t=today(),ym=t.slice(0,7),sp=0;outs().forEach(function(x){if(x.date.slice(0,7)===ym)sp+=x.amt});var p=t.split("-"),dim=new Date(+p[0],+p[1],0).getDate(),day=+p[2];return{sp:sp,dim:dim,day:day,left:dim-day+1}}
function streak(){if(!S.tx.length)return 0;var days={};outs().forEach(function(x){days[x.date]=1});var first=S.tx.map(function(x){return x.date}).sort()[0],s=0,n=diff(today(),first);for(var i=0;i<=n;i++){var d=new Date();d.setDate(d.getDate()-i);if(days[iso(d)])break;s++}return s}

function habits(){var s=streak(),w=weekSums(),avg=w.cur/7;
 $("habits").innerHTML='<div class="stat"><div class="l">No-spend streak</div><div class="v">'+s+' day'+(s===1?"":"s")+'</div></div><div class="stat" style="margin-top:10px"><div class="l">Last 7 days spent</div><div class="v">'+inr(w.cur)+'</div><div class="sub">about '+inr(Math.round(avg))+' per day</div></div>'}

function submitBudget(e){e.preventDefault();var a=parseFloat($("bAmt").value),m="";
 if($("bAmt").value==="")m="Enter a monthly budget.";else if(isNaN(a)||a<=0)m="Budget must be more than ₹0.";else if(a>10000000)m="That budget looks too large.";
 $("bErr").textContent=m;if(m)return;S.budget=Math.round(a);save();render()}

function budgetView(){var el=$("budgetView");
 if(!S.budget){el.innerHTML='<div class="empty">Set a monthly budget to track this month’s spending.</div>';return}
 var mi=monthInfo(),ratio=mi.sp/S.budget,pct=Math.min(100,ratio*100),over=mi.sp>S.budget,rem=S.budget-mi.sp;
 if(document.activeElement.id!=="bAmt"&&!$("bAmt").value)$("bAmt").value=S.budget;
 el.innerHTML='<div style="display:flex;justify-content:space-between"><b>This month</b><span>'+Math.round(ratio*100)+'%</span></div><div class="bar" role="progressbar" aria-valuenow="'+Math.round(pct)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%;'+(over?"background:var(--out)":ratio>=.8?"background:var(--c1)":"")+'"></i></div><div class="sub">'+inr(mi.sp)+' of '+inr(S.budget)+' spent · '+(over?inr(-rem)+" over budget":inr(rem)+" left")+'</div>'+(!over&&rem>0?'<div class="sub">You can spend about '+inr(Math.floor(rem/mi.left))+' a day for the rest of this month ('+mi.left+' days left).</div>':"")}

function badges(){var gi=goalInfo(),s=streak(),mi=monthInfo(),p=gi?gi.pct:0;
 var B=[["🌱","First entry",S.tx.length>0],["🔥","3-day no-spend streak",s>=3],["🏆","7-day no-spend streak",s>=7],["🥉","25% of goal",p>=25],["🥈","50% of goal",p>=50],["🥇","75% of goal",p>=75],["🎉","Goal reached",!!gi&&gi.need<=0],["🛡️","Within monthly budget",!!S.budget&&mi.sp>0&&mi.sp<=S.budget]];
 var n=B.filter(function(b){return b[2]}).length;
 $("badges").innerHTML='<div class="sub" style="margin-bottom:8px">'+n+' of '+B.length+' earned</div><div class="badges">'+B.map(function(b){return'<div class="badge'+(b[2]?"":" locked")+'"><span>'+b[0]+'</span>'+b[1]+'</div>'}).join("")+'</div>'}

function coach(){var el=$("coach"),t=[];
 if(!S.tx.length){el.innerHTML='<div class="empty">Add a few entries and the coach will suggest next steps from your own data.</div>';return}
 var o=outs(),tout=sum(o),gi=goalInfo(),w=weekSums(),s=streak(),mi=monthInfo();
 if(o.length){var first=o.map(function(x){return x.date}).sort()[0],span=Math.max(7,diff(today(),first)+1),top=catTotals()[0];
  t.push("🍟 "+top[0]+" is your biggest spending area. Trimming it by 20% would free up about "+inr(Math.round(top[1]/span*7*.2))+" a week.")}
 if(gi){if(gi.need<=0)t.push("🎉 You’ve reached your goal! Set a new target to keep the habit going.");
  else if(gi.days<=0)t.push("📅 Your goal date has passed. Pick a new date that fits the "+inr(gi.need)+" you still need.");
  else t.push("🎯 Reaching “"+gi.g.name+"” means setting aside "+inr(Math.ceil(gi.need/gi.days))+" a day. Your spending in the last 7 days averaged "+inr(Math.round(w.cur/7))+" a day, so choose which days you can skip.")}
 else t.push("🎯 Set a savings goal and the coach will turn it into a daily plan.");
 if(S.budget){var proj=Math.round(mi.sp/mi.day*mi.dim);
  t.push(proj>S.budget?"📅 At this pace you’ll spend about "+inr(proj)+" this month, above your "+inr(S.budget)+" budget. Slow down on your top category.":"✅ You’re on track: at this pace you’ll finish the month near "+inr(proj)+" of your "+inr(S.budget)+" budget.")}
 if(o.length){t.push(s>0?"🔥 You’re on a "+s+"-day no-spend streak. Keep it going!":"🌱 Try one no-spend day tomorrow to start a streak and earn a badge.")}
 el.innerHTML='<ul class="tips">'+t.slice(0,4).map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+'</ul><div class="sub">Tips are generated on your device from your own entries. No AI service, account or key is used.</div>'}

function list(){var q=$("q").value.trim().toLowerCase(),c=$("fc").value,f=$("ff").value,t=$("ft").value;
 var r=S.tx.filter(function(x){return(!c||x.cat===c)&&(!f||x.date>=f)&&(!t||x.date<=t)&&(!q||(x.note||"").toLowerCase().indexOf(q)>-1||x.cat.toLowerCase().indexOf(q)>-1)})
  .sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1)});
 $("count").textContent=r.length+(r.length===S.tx.length?"":" of "+S.tx.length);
 $("list").innerHTML=r.length?r.map(function(x){var arm=delArm===x.id;return'<div class="tx"><div class="ic">'+(ICON[x.cat]||"🧾")+'</div><div class="m"><b>'+esc(x.cat)+'</b><small>'+new Date(utc(x.date)).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"})+(x.note?" · "+esc(x.note):"")+'</small></div><div class="a '+(x.type==="in"?"pos":"neg")+'">'+(x.type==="in"?"+":"−")+inr(x.amt)+'</div><div class="acts"><button class="btn ghost sm" data-e="'+x.id+'">Edit</button><button class="btn ghost sm danger" data-d="'+x.id+'">'+(arm?"Sure?":"Delete")+'</button></div></div>'}).join(""):'<div class="empty">'+(S.tx.length?"No entries match your filters.":"No entries yet. Add your first one, or load sample data.")+'</div>'}

function sample(){var o=function(n){var d=new Date();d.setDate(d.getDate()-n);return iso(d)},g=new Date();g.setDate(g.getDate()+20);
 var rows=[[27,"in","Pocket money",1500,"Monthly allowance"],[24,"out","Food & snacks",60,"Samosa"],[22,"out","Travel",40,"Bus pass top-up"],[19,"out","Food & snacks",90,"Canteen lunch"],[16,"out","Entertainment",199,"Movie with friends"],[13,"out","Books",250,"Maths guide"],[10,"in","Gift",500,"Birthday money"],[8,"out","Food & snacks",120,"Pizza slice"],[5,"out","Food & snacks",70,"Chips and juice"],[3,"out","Travel",50,"Auto fare"],[1,"out","Food & snacks",55,"Snacks"]];
 S.tx=rows.map(function(r,i){return{id:"s"+i,date:o(r[0]),type:r[1],cat:r[2],amt:r[3],note:r[4]}});
 S.goal={name:"Headphones",amt:2000,date:iso(g)};S.budget=1500;$("bAmt").value="";$("gName").value="";save();render()}

function init(){load();
 fillCats($("fc"),CATS.in.concat(CATS.out),true);resetForm();$("gDate").min=today();
 $("seg").onclick=function(e){var b=e.target.closest("button");if(b)setType(b.dataset.t)};
 $("txForm").onsubmit=submitTx;$("goalForm").onsubmit=submitGoal;$("budgetForm").onsubmit=submitBudget;$("bClear").onclick=function(){S.budget=null;$("bAmt").value="";$("bErr").textContent="";save();render()};$("fCancel").onclick=resetForm;$("sample").onclick=sample;
 ["q","fc","ff","ft"].forEach(function(i){$(i).oninput=list});
 $("list").onclick=function(e){var b=e.target.closest("button");if(!b)return;
  if(b.dataset.e){startEdit(b.dataset.e);return}
  var id=b.dataset.d;if(!id)return;
  if(delArm===id){S.tx=S.tx.filter(function(x){return x.id!==id});delArm=null;if(editId===id)resetForm();save();render()}else{delArm=id;list();setTimeout(function(){if(delArm===id){delArm=null;list()}},3000)}};
 $("theme").onclick=function(){var r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=dark?"light":"dark"};
 render()}
init();
})();
