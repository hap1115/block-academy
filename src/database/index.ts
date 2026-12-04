import Dexie, { type Table } from 'dexie';
import type { Answer } from '../engines/quiz';
import { nextReview, type ReviewState } from '../engines/review';

export type Attempt = { id?:number; questionId:string; course:string; chapter:number; tags:string[]; type:string; correct:boolean; review:boolean; hint:boolean; elapsedMs:number; answeredAt:number; answer:Answer };
export type Progress = ReviewState & { questionId:string; attempts:number; initialCorrect:boolean; bookmark:boolean };
export type SavedCircuit = { id:string; name:string; cells:unknown; updatedAt:number };
export type Setting = { key:string; value:unknown };
class AcademyDB extends Dexie {
  attempts!:Table<Attempt,number>; progress!:Table<Progress,string>; circuits!:Table<SavedCircuit,string>; settings!:Table<Setting,string>;
  constructor(){
    super('block-academy');
    this.version(1).stores({attempts:'++id,questionId,answeredAt,course',progress:'questionId,dueAt,bookmark',circuits:'id,updatedAt',settings:'key'});
    this.version(2).stores({attempts:'++id,questionId,answeredAt,course',progress:'questionId,dueAt,bookmark',circuits:'id,updatedAt',settings:'key'});
  }
}
export const db=new AcademyDB();

export async function recordAttempt(a:Attempt) {
  await db.transaction('rw',db.attempts,db.progress,async()=>{
    const old=await db.progress.get(a.questionId);
    const next=nextReview(old,a.correct,a.answeredAt);
    await db.attempts.add(a);
    await db.progress.put({...next,questionId:a.questionId,attempts:(old?.attempts??0)+1,initialCorrect:old && old.attempts>0?old.initialCorrect:a.correct,bookmark:old?.bookmark??false});
  });
}

export async function exportBackup():Promise<string> {
  const [attempts,progress,circuits,settings]=await Promise.all([db.attempts.toArray(),db.progress.toArray(),db.circuits.toArray(),db.settings.toArray()]);
  return JSON.stringify({format:'block-academy-backup',version:2,exportedAt:new Date().toISOString(),attempts,progress,circuits,settings},null,2);
}

export async function importBackup(text:string) {
  const raw:unknown=JSON.parse(text);
  if (!raw || typeof raw!=='object') throw new Error('バックアップの形式が違います');
  const data=raw as Record<string,unknown>;
  if (data.format!=='block-academy-backup' || ![1,2].includes(data.version as number) || !['attempts','progress','circuits','settings'].every(k=>Array.isArray(data[k]))) throw new Error('対応していないバックアップです');
  const attempts=data.attempts as Attempt[], progress=data.progress as Progress[], circuits=data.circuits as SavedCircuit[], settings=data.settings as Setting[];
  if (attempts.some(a=>typeof a.questionId!=='string' || typeof a.correct!=='boolean' || !Number.isFinite(a.answeredAt)) || progress.some(p=>typeof p.questionId!=='string' || !Number.isFinite(p.dueAt)) || circuits.some(c=>typeof c.id!=='string') || settings.some(s=>typeof s.key!=='string')) throw new Error('記録の内容が不正です');
  await db.transaction('rw',db.attempts,db.progress,db.circuits,db.settings,async()=>{
    await Promise.all([db.attempts.clear(),db.progress.clear(),db.circuits.clear(),db.settings.clear()]);
    await db.attempts.bulkAdd(attempts);
    await db.progress.bulkPut(progress);
    await db.circuits.bulkPut(circuits);
    await db.settings.bulkPut(settings);
  });
}
