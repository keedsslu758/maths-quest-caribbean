"use strict";
(() => {
  const landmarks = [
    ["Pigeon Island", "Saint Lucia", 1],
    ["Fort Shirley", "Dominica", 2],
    ["Fort George", "Grenada", 3],
    ["La Soufrière", "St. Vincent", 5],
    ["Nelson’s Dockyard", "Antigua", 8],
    ["Brimstone Hill", "St. Kitts", 10],
    ["Soufrière Hills", "Montserrat", 12],
    ["Shoal Bay", "Anguilla", 15],
    ["The Baths", "Virgin Gorda", 18]
  ];
  let revision = 0;
  const byId = id => document.getElementById(id);
  function weekStart(ms) {
    // Monday at midnight in Saint Lucia, UTC−4 throughout the year.
    const d = new Date(ms - 14400000);
    d.setUTCDate(d.getUTCDate() - (d.getUTCDay()+6)%7);
    return d.setUTCHours(4,0,0,0);
  }
  function goal(id,title,value,target,prize){
    const box=byId(id), bar=document.createElement('progress');
    bar.max=target;bar.value=Math.min(value,target);
    bar.setAttribute('aria-label',title);
    const name=document.createElement('strong');
    name.textContent=title+' · '+value+' / '+target;
    const note=document.createElement('small');
    note.textContent=value>=target?'★ '+prize+' earned':(target-value)+' more for '+prize;
    box.replaceChildren(name,bar,note);
  }
  function reset(){
    revision++;
    for(const id of ['weekSolo','weekClass','journeyPrizes','landmarkCount','weekDate'])byId(id)?.replaceChildren();
    for(const stamp of document.querySelectorAll('.landmark-stamp'))stamp.remove();
  }
  async function update(owner,rows){
    reset();
    if(!owner||owner.role!=='student'||!byId('weekSolo'))return;
    const ticket=revision, now=Date.now(),start=weekStart(now);
    const rounds=rows.filter(r=>r.total>0);
    const recent=rounds.filter(r=>Date.parse(r.completed_at)>=start&&Date.parse(r.completed_at)<=now);
    byId('weekDate').textContent='Week of '+new Date(start).toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'America/St_Lucia'})+' · Starts again Monday in Saint Lucia.';
    goal('weekSolo','My saved rounds',recent.length,3,'Weekly Explorer');
    const stops=document.querySelectorAll('#journeyStops .journey-stop');
    let collected=0;
    landmarks.forEach(([name,island,minimum],i)=>{
      if(!stops[i])return;
      const stamp=document.createElement('small');
      const earned=rounds.length>=minimum;
      if(earned)collected++;
      stamp.className='landmark-stamp'+(earned?' earned':'');
      stamp.textContent=earned?'★ '+name:'Unlock at '+minimum+(minimum===1?' round':' rounds');
      stamp.title=name+' · '+island;
      stops[i].append(stamp);
    });
    byId('landmarkCount').textContent=collected+' of '+landmarks.length+' landmarks collected';
    const wins=[
      [rounds.some(r=>r.mode==='Arcade'&&r.correct>=10),'Arcade Ace'],
      [rounds.some(r=>r.total>=10&&r.correct===r.total),'Perfect Ten'],
      [new Set(rounds.map(r=>r.mode)).size>=3,'All-Rounder'],
      [collected===landmarks.length,'Island Champion']
    ];
    for(const [earned,name] of wins){
      const chip=document.createElement('span');
      chip.className=earned?'earned':'';
      chip.textContent=(earned?'★ ':'☆ ')+name;
      byId('journeyPrizes').append(chip);
    }
    if(!owner.classId)return;
    byId('weekClass').textContent='Checking the class challenge…';
    try{
      const group=await MQC_API.weeklyJourney();
      if(ticket!==revision)return;
      if(group)goal('weekClass','Our class together',group.rounds,group.goal,'Island Crew');
      else byId('weekClass').textContent='The class challenge opens when two pupils are enrolled.';
    }catch{
      if(ticket===revision)byId('weekClass').textContent='Class progress unavailable. Try refreshing when connected.';
    }
  }
  window.MQRewards={update,reset,weekStart};
  byId('logout')?.addEventListener('click',reset);
  byId('journeyRefresh')?.addEventListener('click',async()=>{
    const button=byId('journeyRefresh');
    button.disabled=true;
    try{await dashboard()}catch{byId('weekClass').textContent='Could not refresh. Check your connection.'}
    finally{button.disabled=false}
  });
})();
