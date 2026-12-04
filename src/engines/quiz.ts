import type { GridCell, Question } from '../types/content';

export type Answer = { selected: string[]; cells?: GridCell[]; table?: Record<string,boolean> };

export function grade(question: Question, answer: Answer): boolean {
  if (question.type === 'block_placement') {
    return Boolean(question.grid && question.grid.required.length === (answer.cells?.length ?? 0) &&
      question.grid.required.every(c=>answer.cells?.some(a=>a.x===c.x && a.y===c.y && a.kind===c.kind)));
  }
  if (question.type === 'truth_table') {
    const expected = Object.fromEntries(question.correctAnswers.map(v=>[v,true]));
    return ['00','01','10','11'].every(key=>typeof answer.table?.[key]==='boolean' && answer.table[key]===Boolean(expected[key]));
  }
  const expected = [...question.correctAnswers].sort();
  const actual = [...new Set(answer.selected)].sort();
  return expected.length===actual.length && expected.every((v,i)=>v===actual[i]);
}

export function explanationFor(question: Question, answer: Answer) {
  const selected = new Set(answer.selected);
  return question.options.filter(o=>selected.has(o.id) || question.correctAnswers.includes(o.id));
}
