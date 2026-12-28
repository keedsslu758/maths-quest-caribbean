'use strict';
(()=>{
 const form=document.getElementById('pupilReset');
 const code=document.getElementById('classCodeDisplay');
 const note=form.querySelector('[role=status]');
 const button=form.querySelector('button');
 const clear=()=>{form.reset();note.textContent=''};
 new MutationObserver(clear).observe(code,{childList:true});
 document.getElementById('logout')?.addEventListener('click',clear);
 form.onsubmit=async event=>{
  event.preventDefault();
  const name=form.elements.nickname.value;
  const owner=profile;
  if(button.disabled||owner?.role!=='teacher'||!confirm('Change the password for '+name+' in class '+code.textContent+'?'))return;
  button.disabled=true;
  note.textContent='Changing password…';
  try{
   const result=await MQC_API.createPupil({action:'reset',code:code.textContent,name,password:form.elements.newPassword.value});
   if(profile===owner)note.textContent=result.message;
  }catch(error){if(profile===owner)note.textContent=error.message}
  finally{form.reset();button.disabled=false}
 };
})();
