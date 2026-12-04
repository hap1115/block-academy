export type Kind='lever'|'dust'|'lamp'|'repeater';
export type CircuitCell={x:number;y:number;kind:Kind;on?:boolean;facing?:number};
export type CircuitState={power:Record<string,number>;repeaters:Record<string,{on:boolean;wanted:boolean;elapsed:number}>;tick:number};
export const emptyState=():CircuitState=>({power:{},repeaters:{},tick:0});
export const key=(x:number,y:number)=>`${x},${y}`;
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const near=(x:number,y:number)=>dirs.map(([dx,dy])=>key(x+dx,y+dy));

export function step(cells:CircuitCell[],old:CircuitState):CircuitState {
  const at=new Map(cells.map(c=>[key(c.x,c.y),c]));
  const repeaters={...old.repeaters};
  for(const c of cells.filter(c=>c.kind==='repeater')){
    const id=key(c.x,c.y), facing=(c.facing??0)%4, [dx,dy]=dirs[(facing+2)%4];
    const back=key(c.x+dx,c.y+dy), upstream=at.get(back);
    const input=Boolean(upstream && (upstream.kind==='lever'?upstream.on:upstream.kind==='dust'?old.power[back]>0:upstream.kind==='repeater'?old.repeaters[back]?.on:false));
    const prior=repeaters[id]??{on:false,wanted:false,elapsed:0};
    const elapsed=prior.wanted===input?prior.elapsed+1:1;
    repeaters[id]={on:elapsed>=2?input:prior.on,wanted:input,elapsed};
  }
  const power:Record<string,number>={};
  const queue:{id:string;strength:number}[]=[];
  for(const c of cells){
    if(c.kind==='lever' && c.on) for(const n of near(c.x,c.y)) queue.push({id:n,strength:15});
    if(c.kind==='repeater' && repeaters[key(c.x,c.y)]?.on){const [dx,dy]=dirs[(c.facing??0)%4];queue.push({id:key(c.x+dx,c.y+dy),strength:15});}
  }
  while(queue.length){
    const {id,strength}=queue.shift()!;
    const target=at.get(id);
    if(!target || target.kind!=='dust' || (power[id]??0)>=strength) continue;
    power[id]=strength;
    if(strength>1) for(const n of near(target.x,target.y)) queue.push({id:n,strength:strength-1});
  }
  for(const c of cells.filter(c=>c.kind==='lamp')){
    power[key(c.x,c.y)]=near(c.x,c.y).some(n=>{
      const adjacent=at.get(n);
      if(!adjacent)return false;
      if(adjacent.kind==='lever')return Boolean(adjacent.on);
      if(adjacent.kind==='dust')return power[n]>0;
      if(adjacent.kind==='repeater'){
        const [dx,dy]=dirs[(adjacent.facing??0)%4];
        return adjacent.x+dx===c.x && adjacent.y+dy===c.y && Boolean(repeaters[n]?.on);
      }
      return false;
    })?15:0;
  }
  return {power,repeaters,tick:old.tick+1};
}

export function settle(cells:CircuitCell[],steps=20):CircuitState {
  let state=emptyState();for(let i=0;i<steps;i++)state=step(cells,state);return state;
}
export function truthTable(cells:CircuitCell[]) {
  const levers=cells.filter(c=>c.kind==='lever').sort((a,b)=>a.y-b.y||a.x-b.x);
  const lamps=cells.filter(c=>c.kind==='lamp');
  if(levers.length!==2 || lamps.length!==1)return null;
  return [false,true].flatMap(a=>[false,true].map(b=>{
    const temp=cells.map(c=>c===levers[0]?{...c,on:a}:c===levers[1]?{...c,on:b}:c);
    const s=settle(temp);
    return {a,b,out:Boolean(s.power[key(lamps[0].x,lamps[0].y)])};
  }));
}
export const sampleCircuit:CircuitCell[]=[{x:1,y:2,kind:'lever',on:true},{x:2,y:2,kind:'dust'},{x:3,y:2,kind:'dust'},{x:4,y:2,kind:'lamp'}];
