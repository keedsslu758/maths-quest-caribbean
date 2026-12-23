"use strict";
window.MQPractice = (() => {
  const memory = new Map();
  function shuffled(list) {
    const out = list.slice();
    for (let i=out.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  function options(q,slot) {
    const indices = q.options.map((_,i)=>i);
    // Printed paper references to answer letters and diagrams must stay in order.
    if (/\b(?:option|choice|answer|diagram|figure)\s+[A-D]\b|\b(?:all|none) of (?:the )?above\b/i.test([q.question,...q.options,q.explanation].join(' ')))
      return {...q,original:indices};
    // Formal questions have no client-side answer key. Shuffle all options without inventing one.
    if (!Number.isInteger(q.answer) || !indices.includes(q.answer)) {
      const order = shuffled(indices);
      return {...q,options:order.map(i=>q.options[i]),original:order};
    }
    const order = shuffled(indices.filter(i=>i!==q.answer));
    const answer = slot ?? Math.floor(Math.random()*indices.length);
    order.splice(answer,0,q.answer);
    return {...q,options:order.map(i=>q.options[i]),answer,original:order};
  }
  function round(list,key) {
    let previous=memory.get(key);
    try {previous=localStorage.getItem(key) ?? previous;}catch{}
    const form=previous==='a'?'b':'a';
    const order=shuffled(list);
    const slots=shuffled(order.map((_,i)=>i%3));
    const offset=Math.floor(Math.random()*3);
    // One full form per round preserves the server's 20 unique question IDs.
    return order.map((row,i)=>{
      const q=form==='b' && row.alternate ? row.alternate : row;
      return {...options(q,(slots[i]+offset)%3),form,key};
    });
  }
  function remember(q) {
    memory.set(q.key,q.form);
    try {localStorage.setItem(q.key,q.form);}catch{}
  }
  return {round,remember,options,shuffled};
})();
