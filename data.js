async function loadCatalog(){
 async function read(path){
  const response=await fetch(path);
  if(!response.ok)throw Error(path);
  return response.json()
 }
 const names=['ChatGPT','Muse','Gemini'];
 const profiles=Object.fromEntries(await Promise.all(names.map(async name=>[name,await read('skills/'+name.toLowerCase()+'/prompts.json')])));
 window.DATA={styles:await read('catalog.json'),profiles};
 const app=document.createElement('script');app.src='app.js';document.body.append(app)
}
loadCatalog().catch(()=>{document.getElementById('status').textContent='読み込みに失敗しました。単体版 Style-Forge.html をお使いください。'})
