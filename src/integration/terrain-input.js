// Capture immutable terrain inputs after the authored world has initialized, not before title.
// Structured clone retains building identity across the original island chunk buckets.
window.MaxxiaTerrainInput=()=>{
 const copies=new Map(), building=b=>{if(!copies.has(b))copies.set(b,{x:b.x,z:b.z,w:b.w,d:b.d,h:b.h,facing:b.facing});return copies.get(b)};
 return {island:{east:island.east,north:island.north,south:island.south,block:island.block,roads:island.roads,chunks:new Map([...island.chunks].map(([k,v])=>[k,Array.from(v,building)]))},maps:Object.fromEntries(Object.entries(maps).map(([k,v])=>[k,{layout:v.layout}])),vaultSolids:vault.solids,MB07Pool,MB20Basin,MB23Reef};
};
