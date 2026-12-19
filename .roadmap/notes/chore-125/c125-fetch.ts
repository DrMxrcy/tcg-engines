
const UA = "card-audit-script/1.0";
const dir = process.argv[2];
const fs = require("fs");
async function get(url:string, file:string){
  const p = dir+"/"+file;
  if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p,"utf8"));
  const r = await fetch(url,{headers:{"User-Agent":UA,"Accept":"application/json"}});
  if (!r.ok) throw new Error(url+" "+r.status);
  const t = await r.text(); fs.writeFileSync(p,t); await Bun.sleep(150); return JSON.parse(t);
}
const sets = await get("https://api.lorcast.com/v0/sets","lorcast-sets.json");
let n=0;
for (const s of sets.results) { const cards = await get("https://api.lorcast.com/v0/sets/"+s.id+"/cards","lorcast-set-"+s.code+".json"); n+=cards.length; }
console.log("lorcast sets", sets.results.length, "cards", n, sets.results.map((s:any)=>s.code+":"+s.name).join(" | "));
const lj = await get("https://lorcanajson.org/files/current/en/allCards.json","lorcanajson-allCards.json");
console.log("lorcanajson cards", lj.cards.length, "sets", Object.keys(lj.sets).join(","));
