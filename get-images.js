// Copies the mech datasheets from Figma into public/cards. Run: node get-images.js YOUR_FIGMA_TOKEN
const fs=require('fs'),token=process.argv[2];
const ids={protean:'1:48',mindflayer:'1:207',lonestar:'1:360',zeroday:'1:541',skyfall:'1:864',blink:'1:1029',chimera:'1:1187',lodestone:'1:1338',ishtar:'1:1497',orchid:'1:1654'};
(async()=>{if(!token)return console.log('Add your token: node get-images.js YOUR_TOKEN');
 const r=await fetch('https://api.figma.com/v1/images/rkNUzHkOG3fdo5pm3RcE56?format=png&ids='+Object.values(ids).join(','),{headers:{'X-Figma-Token':token}});
 const j=await r.json();if(!j.images)return console.log('Figma said:',j);
 for(const[name,id]of Object.entries(ids)){if(!j.images[id]){console.log('No image for',name);continue}
  fs.writeFileSync(`public/cards/${name}.png`,Buffer.from(await(await fetch(j.images[id])).arrayBuffer()));console.log('Saved',name)}})();
