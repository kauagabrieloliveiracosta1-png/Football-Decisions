const CLUBS = [
 ["Athletico Paranaense","PR","CAP"],["Atlético-MG","MG","CAM"],["Bahia","BA","BAH"],["Botafogo","RJ","BOT"],["Chapecoense","SC","CHA"],
 ["Corinthians","SP","COR"],["Coritiba","PR","CFC"],["Cruzeiro","MG","CRU"],["Flamengo","RJ","FLA"],["Fluminense","RJ","FLU"],
 ["Grêmio","RS","GRE"],["Internacional","RS","INT"],["Mirassol","SP","MIR"],["Palmeiras","SP","PAL"],["Red Bull Bragantino","SP","RBB"],
 ["Remo","PA","REM"],["Santos","SP","SAN"],["São Paulo","SP","SAO"],["Vasco","RJ","VAS"],["Vitória","BA","VIT"]
].map((x,i)=>({id:i,name:x[0],state:x[1],short:x[2]}));

const DEMO_NAMES = ["Caio Mendes","Lucas Andrade","Rafael Nunes","Pedro Henrique","João Vitor","Matheus Lima","Gabriel Rocha","Bruno Alves","Davi Santos","Enzo Martins","Felipe Costa","Igor Ribeiro","Thiago Souza","Arthur Oliveira","Gustavo Reis","Samuel Barros","Vinícius Melo","Leonardo Dias"];
const POSITIONS = ["GOL","ZAG","ZAG","LAT","LAT","VOL","MEI","MEI","ATA","ATA","ATA"];
const MARKET_NAMES = ["André Carvalho","Nicolas Freitas","Eduardo Pires","Renan Cardoso","Marcos Vinícius","Danilo Teixeira"];
let state = null;
const $ = id => document.getElementById(id);
const fmt = n => String(n);
function save(){localStorage.setItem("mc-career",JSON.stringify(state));$("save-indicator").textContent="● Salvo";$("save-indicator").classList.remove("hidden");}
function load(){try{return JSON.parse(localStorage.getItem("mc-career"));}catch(e){return null;}}
function seededSquad(){return DEMO_NAMES.map((name,i)=>({id:"d"+i,name,position:POSITIONS[i%POSITIONS.length],age:19+(i%13),ovr:58+((i*7)%20),demo:true}));}
function init(){
  $("club-select").innerHTML=CLUBS.map(c=>`<option value="${c.id}">${c.name} (${c.state})</option>`).join("");
  const old=load(); if(old){$("continue-career").classList.remove("hidden");$("main-continue").classList.remove("hidden");}
  $("new-career").onclick=()=>{$("main-menu").classList.add("hidden");$("start-screen").classList.remove("hidden");};
  $("main-continue").onclick=()=>{state=load();if(state)showGame();};
  $("open-about").onclick=()=>$("about-panel").classList.toggle("hidden");
  $("back-main-menu").onclick=()=>$("start-screen").classList.add("hidden")||$("main-menu").classList.remove("hidden");
  $("back-to-main").onclick=returnToMainMenu;
  $("start-career").onclick=startCareer;
  $("continue-career").onclick=()=>{state=load();if(state)showGame();};
  document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
  $("play-match").onclick=playMatch;
  $("add-player-open").onclick=()=>$("player-form").classList.toggle("hidden");
  $("cancel-player").onclick=()=>$("player-form").classList.add("hidden");
  $("save-player").onclick=addPlayer;
  $("save-tactics").onclick=saveTactics;
  $("formation-select").onchange=drawFormation;
  $("close-match").onclick=closeMatch;$("match-ok").onclick=closeMatch;
  $("search-club-logo").onclick=searchClubLogo;
  $("choose-club-logo").onclick=()=>$("club-logo-file").click();
  $("club-logo-file").onchange=handleClubLogo;
  $("remove-club-logo").onclick=removeClubLogo;
  $("coach-name").value="";
}
function startCareer(){
  const name=$("coach-name").value.trim()||"Treinador";
  const club=CLUBS.find(c=>c.id===Number($("club-select").value));
  state={coach:name,clubId:club.id,round:1,players:seededSquad(),formation:"4-3-3",mentality:"balanced",tempo:"possession",table:CLUBS.map(c=>({id:c.id,pts:0,j:0,v:0,e:0,d:0,gp:0,gc:0})),history:[],news:["Você foi anunciado como novo treinador. A torcida espera um grande trabalho!"],market:MARKET_NAMES.map((n,i)=>({id:"m"+i,name:n,position:["ATA","MEI","ZAG","VOL","LAT","GOL"][i],age:20+i,ovr:62+i*2,demo:true,price:2+(i%4)*1.5}))};
  save();showGame();
}
function showGame(){
  $("save-indicator").classList.remove("hidden");
  $("main-menu").classList.add("hidden");$("start-screen").classList.add("hidden");$("game-screen").classList.remove("hidden");
  const club=CLUBS[state.clubId];$("club-name").textContent=club.name;$("coach-label").textContent="Treinador: "+state.coach;
  renderClubIdentity();
  $("round-number").textContent=Math.min(state.round,38)+"/38";
  $("formation-select").value=state.formation;$("mentality-select").value=state.mentality;$("tempo-select").value=state.tempo;
  renderAll();switchTab("overview");
}
function switchTab(tab){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));document.querySelectorAll(".tab-panel").forEach(p=>p.classList.add("hidden"));$("tab-"+tab).classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});}
function returnToMainMenu(){
  $("game-screen").classList.add("hidden");
  $("main-menu").classList.remove("hidden");
  $("save-indicator").classList.add("hidden");
  $("main-continue").classList.toggle("hidden",!load());
}
function renderAll(){renderSquad();renderMarket();renderStandings();renderCalendar();renderOverview();drawFormation();renderClubIdentity();}
function renderClubIdentity(){
 const club=CLUBS[state.clubId];
 const logo=state.clubLogo||"";
 $("club-editor-name").textContent=club.name;
 $("club-crest").innerHTML=logo?`<img src="${logo}" alt="Logo de ${esc(club.name)}">`:esc(club.short);
 $("club-logo-preview").innerHTML=logo?`<img src="${logo}" alt="Logo de ${esc(club.name)}">`:esc(club.short);
}
function searchClubLogo(){
 const club=CLUBS[state.clubId];
 const query=`logo png ${club.name}`;
 window.open("https://www.google.com/search?tbm=isch&q="+encodeURIComponent(query),"_blank","noopener");
}
function handleClubLogo(event){
 const file=event.target.files&&event.target.files[0];
 if(!file)return;
 if(!file.type.startsWith("image/")){alert("Escolha um arquivo de imagem.");event.target.value="";return;}
 const reader=new FileReader();
 reader.onload=()=>{
   const img=new Image();
   img.onload=()=>{
     const canvas=document.createElement("canvas");
     const max=512,scale=Math.min(1,max/Math.max(img.width,img.height));
     canvas.width=Math.max(1,Math.round(img.width*scale));
     canvas.height=Math.max(1,Math.round(img.height*scale));
     const ctx=canvas.getContext("2d");
     ctx.clearRect(0,0,canvas.width,canvas.height);
     ctx.drawImage(img,0,0,canvas.width,canvas.height);
     state.clubLogo=canvas.toDataURL("image/png");
     try{save();renderClubIdentity();alert("Logo do clube atualizada!");}
     catch(error){state.clubLogo="";alert("Não foi possível salvar esta imagem. Tente uma imagem menor.");}
     event.target.value="";
   };
   img.onerror=()=>{alert("Não foi possível abrir essa imagem.");event.target.value="";};
   img.src=reader.result;
 };
 reader.onerror=()=>alert("Falha ao ler a imagem selecionada.");
 reader.readAsDataURL(file);
}
function removeClubLogo(){
 state.clubLogo="";
 save();
 renderClubIdentity();
}
function renderOverview(){
 const t=state.table.find(x=>x.id===state.clubId);const sorted=[...state.table].sort((a,b)=>b.pts-a.pts||(b.gp-b.gc)-(a.gp-a.gc)||b.v-a.v);$("position-stat").textContent=(sorted.findIndex(x=>x.id===state.clubId)+1)+"º";$("points-stat").textContent=t.pts;$("wins-stat").textContent=t.v;
 const opp=CLUBS[(state.clubId+state.round*7)%20];$("next-opponent").textContent=opp.name;$("next-match-meta").textContent=`Rodada ${state.round} • ${state.round%2===0?"Fora de casa":"Em casa"} • Brasileirão Série A`;
 $("news-list").innerHTML=state.news.slice(-4).reverse().map(n=>`<div class="news-item">${esc(n)}</div>`).join("");
 $("round-number").textContent=Math.min(state.round,38)+"/38";$("play-match").disabled=state.round>38;$("play-match").textContent=state.round>38?"TEMPORADA ENCERRADA":"SIMULAR PARTIDA →";
}
function renderSquad(){
 $("squad-count").textContent=state.players.length+" atletas";
 $("squad-list").innerHTML=state.players.map(p=>`<div class="player-row"><div class="player-avatar">${p.position}</div><div><div class="player-name">${esc(p.name)} ${p.demo?'<span class="muted tiny">(demo)</span>':''}</div><div class="player-meta">${p.age} anos • ${p.position} ${p.demo?"• atleta fictício":""}</div></div><div class="ovr">${p.ovr}</div></div>`).join("");
}
function renderMarket(){
 $("market-list").innerHTML=state.market.map(p=>`<div class="player-row"><div class="player-avatar">${p.position}</div><div><div class="player-name">${esc(p.name)}</div><div class="player-meta">${p.age} anos • ${p.position} • demonstração</div></div><div><div class="ovr">${p.ovr}</div><button class="player-action" data-buy="${p.id}">Contratar</button></div></div>`).join("");
 document.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>buyPlayer(b.dataset.buy));
}
function addPlayer(){
 const name=$("new-player-name").value.trim(),age=Number($("new-player-age").value),ovr=Number($("new-player-ovr").value),position=$("new-player-position").value;
 if(!name||age<16||age>45||ovr<40||ovr>99){alert("Confira os dados do jogador.");return;}
 state.players.push({id:"u"+Date.now(),name,age,ovr,position,demo:false});state.news.push(`${name} foi cadastrado no elenco.`);$("new-player-name").value="";$("player-form").classList.add("hidden");save();renderAll();
}
function buyPlayer(id){const p=state.market.find(x=>x.id===id);if(!p)return;state.players.push({...p,id:"c"+Date.now(),demo:true});state.market=state.market.filter(x=>x.id!==id);state.news.push(`${p.name} foi contratado para o elenco (jogador fictício de demonstração).`);save();renderAll();}
function saveTactics(){state.formation=$("formation-select").value;state.mentality=$("mentality-select").value;state.tempo=$("tempo-select").value;state.news.push(`Tática atualizada: ${state.formation}, ${state.mentality==="attacking"?"mentalidade ofensiva":state.mentality==="defensive"?"mentalidade defensiva":"mentalidade equilibrada"}.`);save();drawFormation();alert("Táticas salvas!");}
function drawFormation(){const f=$("formation-select").value||state?.formation||"4-3-3";const nums=f.split("-").map(Number);const rows=[1,...nums];$("formation-dots").innerHTML=rows.map(n=>`<div class="formation-row">${Array.from({length:n},()=>'<span class="dot"></span>').join("")}</div>`).join("");}
function playMatch(){
 if(state.round>38)return;
 const opponentId=(state.clubId+state.round*7)%20,opponent=CLUBS[opponentId],home=state.round%2===1;
 const myAvg=state.players.reduce((s,p)=>s+p.ovr,0)/Math.max(1,state.players.length);
 const oppAvg=66+(opponentId%7);
 let tactic=state.mentality==="attacking"?2:state.mentality==="defensive"?-1:0;
 if(state.tempo==="pressing")tactic+=1;if(state.tempo==="counter")tactic+=.5;
 const diff=(myAvg-oppAvg)/11+tactic+(home?.35:-.25);
 const roll=Math.random();let gf=Math.max(0,Math.min(5,Math.round(1.25+diff*.55+(Math.random()-.45)*2.3)));let ga=Math.max(0,Math.min(5,Math.round(1.2-diff*.35+(Math.random()-.45)*2.1)));
 if(roll<.12){gf=0;ga=Math.max(1,ga);}
 const my=state.table.find(x=>x.id===state.clubId),opp=state.table.find(x=>x.id===opponentId);
 my.j++;my.gp+=gf;my.gc+=ga;opp.j++;opp.gp+=ga;opp.gc+=gf;
 let result;if(gf>ga){my.v++;my.pts+=3;opp.d++;result="vitória";}else if(gf===ga){my.e++;my.pts++;opp.e++;opp.pts++;result="empate";}else{my.d++;opp.v++;opp.pts+=3;result="derrota";}
 const myname=CLUBS[state.clubId].name;const title=home?`${myname} x ${opponent.name}`:`${opponent.name} x ${myname}`;const score=home?`${gf} × ${ga}`:`${ga} × ${gf}`;
 const events=[`• ${Math.floor(8+Math.random()*22)}' — Jogo começa com muita intensidade.`,gf>0?`• ${Math.floor(25+Math.random()*25)}' — ${myname} encontra o caminho do gol.`:`• ${Math.floor(25+Math.random()*25)}' — Defesa adversária segura a pressão.`,ga>0?`• ${Math.floor(55+Math.random()*25)}' — ${opponent.name} também marca.`:`• ${Math.floor(55+Math.random()*25)}' — Sua defesa mantém o resultado.`,`• Fim de jogo: ${result.toUpperCase()} para ${myname}.`];
 state.history.push({round:state.round,title,score,result});state.news.push(`${myname} ${score} ${opponent.name}: ${result}.`);state.round++;save();renderAll();
 $("match-score").textContent=score;$("match-title").textContent=title;$("match-events").innerHTML=events.map(x=>`<p>${esc(x)}</p>`).join("");$("match-modal").classList.remove("hidden");
}
function closeMatch(){$("match-modal").classList.add("hidden");switchTab("overview");}
function renderStandings(){
 const sorted=[...state.table].sort((a,b)=>b.pts-a.pts||(b.gp-b.gc)-(a.gp-a.gc)||b.v-a.v);
 $("standings-body").innerHTML=sorted.map((t,i)=>`<tr class="${t.id===state.clubId?"my-team":""}"><td>${i+1}</td><td>${esc(CLUBS[t.id].name)}</td><td><b>${t.pts}</b></td><td>${t.j}</td><td>${t.v}</td><td>${t.gp-t.gc>0?"+":""}${t.gp-t.gc}</td></tr>`).join("");
}
function renderCalendar(){
 $("calendar-list").innerHTML=Array.from({length:38},(_,i)=>{const h=state.history.find(x=>x.round===i+1);const opp=CLUBS[(state.clubId+(i+1)*7)%20];return `<div class="calendar-row"><div class="calendar-round">${String(i+1).padStart(2,"0")}</div><div class="calendar-info">Rodada ${i+1}<small>${h?esc(h.title):`${i%2===0?"Em casa":"Fora"} • ${esc(opp.name)}`}</small></div><div class="calendar-result">${h?esc(h.score):"—"}</div></div>`;}).join("");
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
init();
