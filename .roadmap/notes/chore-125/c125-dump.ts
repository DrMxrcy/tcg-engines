
import { allCards } from "./src/cards/catalog-data";
const kw = (a:any)=>{ const o:any={}; for (const [k,v] of Object.entries(a)) if (v===null || typeof v!=="object" || k==="cost") o[k]=v; return o; };
const rows = allCards.map((c:any)=>({
  id:c.id, canonicalId:c.canonicalId, name:c.name, version:c.version, cardType:c.cardType, set:c.set, cardNumber:c.cardNumber,
  rarity:c.rarity, specialRarity:c.specialRarity, cost:c.cost, inkable:c.inkable, inkType:c.inkType,
  strength:c.strength, willpower:c.willpower, lore:c.lore, moveCost:c.moveCost, classifications:c.classifications,
  actionSubtype:c.actionSubtype, text:c.text, externalIds:c.externalIds, printings:c.printings, reprints:c.reprints,
  abilities:(c.abilities??[]).map((a:any)=> a.type==="keyword" ? {...kw(a), hasCondition: a.condition!==undefined} : {type:a.type, name:a.name}),
}));
await Bun.write(process.argv[2], JSON.stringify(rows));
console.log("cards", rows.length);
