import { describe, expect, it } from 'vitest';
import { grade } from '../src/engines/quiz';
import { nextReview } from '../src/engines/review';
import { emptyState, key, sampleCircuit, settle, step, truthTable, type CircuitCell } from '../src/engines/circuit';
import { validateQuestions } from '../src/types/content';
import draft from '../public/content/redstone/chapter-10.json';
import truth from '../public/content/redstone/chapter-08.json';
import blockChoices from '../public/content/blocks/chapter-03.json';

describe('教材を採点する',()=>{
  it('配置は座標とブロックの両方を照合する',()=>{
    const q=validateQuestions(draft,'redstone',10)[0];
    expect(grade(q,{selected:[],cells:[{x:1,y:0,kind:'dust'},{x:2,y:0,kind:'dust'}]})).toBe(true);
    expect(grade(q,{selected:[],cells:[{x:1,y:0,kind:'dust'},{x:3,y:0,kind:'dust'}]})).toBe(false);
  });
  it('真理値表は四つの入力をすべて確認する',()=>{
    const q=validateQuestions(truth,'redstone',8)[0];
    expect(grade(q,{selected:[],table:{'00':false,'01':true,'10':true,'11':true}})).toBe(true);
    expect(grade(q,{selected:[],table:{'00':false,'01':true,'10':true}})).toBe(false);
  });
  it('実機検証の証跡を欠いた公開問題を拒否する',()=>{
    const altered={...draft[0],verification:{...draft[0].verification,status:'verified'}};
    expect(()=>validateQuestions([altered],'redstone',10)).toThrow('実機検証');
  });
  it('四択と複数選択を別々に採点する',()=>{
    const [single,multiple]=validateQuestions(blockChoices,'blocks',3);
    expect(grade(single,{selected:['1']})).toBe(true);
    expect(grade(single,{selected:['1','2']})).toBe(false);
    expect(grade(multiple,{selected:['4','1','2']})).toBe(true);
    expect(grade(multiple,{selected:['1','2']})).toBe(false);
  });
});
describe('回路の簡易モデル',()=>{
  it('レバーを切り替えると隣接したダストが点灯を変える',()=>{
    expect(settle(sampleCircuit).power[key(4,2)]).toBe(15);
    const off=sampleCircuit.map(c=>c.kind==='lever'?{...c,on:false}:c);
    expect(settle(off).power[key(4,2)]).toBe(0);
  });
  it('ダスト上の信号強度を1ずつ減衰させる',()=>{
    const state=step(sampleCircuit,emptyState());
    expect(state.power[key(2,2)]).toBe(15);
    expect(state.power[key(3,2)]).toBe(14);
  });
  it('リピーターは前向きに2ステップ後に伝える',()=>{
    const cells:CircuitCell[]=[{x:0,y:0,kind:'lever',on:true},{x:1,y:0,kind:'repeater',facing:0},{x:2,y:0,kind:'lamp'}];
    const first=step(cells,emptyState());
    expect(first.power[key(2,0)]).toBe(0);
    expect(step(cells,first).power[key(2,0)]).toBe(15);
  });
  it('真理値表は入力4通りを独立に計算する',()=>{
    const cells:CircuitCell[]=[...sampleCircuit,{x:2,y:3,kind:'lever'}];
    const table=truthTable(cells);
    expect(table?.map(r=>r.out)).toEqual([false,true,true,true]);
  });
});
it('誤答は翌日、初回正解も翌日に復習する',()=>{
  const now=Date.UTC(2026,11,5);
  expect(nextReview(undefined,false,now).dueAt).toBe(now+86400000);
  const first=nextReview(undefined,true,now);
  expect(nextReview(first,true,now).intervalDays).toBe(3);
});
