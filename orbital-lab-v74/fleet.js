// Coordinates are local to a 512px cell. Mount order is the firing order.
const heavyFleet=[
 ["titan","HEAVY GUNSHIP","gggml",184,5,170,630,340,6.45,7,105000,330,1,3,[[114,135],[398,135],[256,145],[256,325],[256,61]],[[180,460],[332,460]]],
 ["leviathan","MISSILE BARGE","ggmmml",169,4.5,179,770,440,7.25,8,142000,440,2,1,[[187,98],[325,98],[181,223],[331,223],[256,315],[256,192]],[[185,480],[327,480]]],
 ["apocalypse","DREADNOUGHT","gggmmll",180,4.3,186,880,560,8,9,182000,535,2,3,[[110,339],[402,339],[256,300],[167,269],[345,269],[159,153],[353,153]],[[200,412],[312,412]]],
 ["dominion","COMMAND CRUISER","ggmmmlll",195,5,191,1020,665,8.95,10,226000,665,3,2,[[86,370],[426,370],[156,314],[356,314],[256,308],[205,187],[307,187],[256,93]],[[171,456],[256,483],[341,456]]],
 ["eternity","FLEET FLAGSHIP","gggmmmlll",184,4.7,197,1200,810,10,11,280000,780,4,1,[[105,215],[407,215],[256,340],[180,280],[332,280],[256,415],[202,161],[310,161],[256,94]],[[210,384],[256,463],[302,384]]]
].map(([key,role,weapons,speed,turn,w,hp,shield,power,cost,gold,cores,sector,boss,ports,engines],i)=>({
 key,role,slots:[...weapons].map(x=>({g:"gun",m:"missile",l:"laser"})[x]).concat("shield"),
 speed,turn,w,hp,shield,power,cost,gold,cores,sector,boss,ports,engines,i,
 name:key.toUpperCase()+" · X"+(i+6),type:role+" / CAPITAL",range:460,
 doctrine:role+" / "+["Triple kinetic batteries","Saturation barrages","Split arcs of fire","Mobile combined arms","Axial command laser"][i]
}));
function expandFleet(){
 for(const h of heavyFleet){
  const k=h.key, prev=names.at(-1);
  names.push(k);
  Rules.unlocks.push({ship:k,previous:prev,boss:h.boss,sector:h.sector,gold:h.gold,cores:h.cores,hull:10,gun:10});
  for(const id of ["hp","shield","power"])Rules[id].push(h[id]);
  const x=h.i%3*512,y=h.i<3?0:512,shift=points=>points.map(([a,b])=>[a+x,b+y]);
  frames[k]=[282,301,316].map(span=>rig([x,y,512,512],span,shift(h.ports),shift(h.engines)));
  document.querySelector(".shipChoices").insertAdjacentHTML("beforeend",'<button id="'+k+'Select" class="shipChoice"><img id="'+k+'Thumb" alt=""><span>'+k.toUpperCase()+'<small>'+h.role+' · '+h.slots.length+' SLOTS</small><em id="'+k+'State"></em></span></button>');
  $("siegeImg").insertAdjacentHTML("afterend",'<img hidden id="'+k+'Img" alt="">');
 }
}
