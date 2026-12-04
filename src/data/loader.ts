import { manifestSchema, validateQuestions, type Manifest, type Question } from '../types/content';

let manifestPromise:Promise<Manifest>|undefined;
export function loadManifest():Promise<Manifest> {
  manifestPromise??=fetch(`${import.meta.env.BASE_URL}content/manifest.json`).then(r=>{if(!r.ok)throw Error('教材一覧を取得できません');return r.json()}).then(manifestSchema.parse);
  return manifestPromise;
}
export async function loadChapter(course:'blocks'|'redstone', chapter:number):Promise<Question[]> {
  const manifest=await loadManifest();
  const meta=manifest.courses.find(c=>c.id===course)?.chapters.find(c=>c.id===chapter);
  if (!meta) throw Error('章が見つかりません');
  const response=await fetch(`${import.meta.env.BASE_URL}content/${course}/${meta.file}`,{cache:'no-cache'});
  if (!response.ok) throw Error('教材の取得に失敗しました');
  const questions=validateQuestions(await response.json(),course,chapter);
  return import.meta.env.DEV?questions:questions.filter(q=>q.verification.status==='verified');
}
