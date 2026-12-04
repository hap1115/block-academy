import fs from 'node:fs';
import path from 'node:path';
import { manifestSchema, validateQuestions } from '../src/types/content';

const root=path.resolve('public/content');
const manifest=manifestSchema.parse(JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8')));
const ids=new Set<string>();let drafts=0, verified=0;
for (const course of manifest.courses) {
  for (const ch of course.chapters) {
    const file=path.join(root,course.id,ch.file);
    const questions=validateQuestions(JSON.parse(fs.readFileSync(file,'utf8')),course.id,ch.id);
    if (questions.length>ch.target) throw Error(`${course.id}/${ch.id}: 目標数を超えています`);
    for (const q of questions){if(ids.has(q.id))throw Error(`ID重複: ${q.id}`); ids.add(q.id);q.verification.status==='verified'?verified++:drafts++;}
  }
}
console.log(`教材検査 OK: ${ids.size}問（実機検証済み ${verified} / 確認待ち ${drafts}）`);
