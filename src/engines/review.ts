export type ReviewState = { intervalDays:number; streak:number; dueAt:number };

export function nextReview(previous: ReviewState | undefined, correct: boolean, now: number): ReviewState {
  if (!correct) return {intervalDays:1,streak:0,dueAt:now+86400000};
  const streak=(previous?.streak ?? 0)+1;
  const intervalDays=streak===1?1:streak===2?3:streak===3?7:Math.min(60,(previous?.intervalDays ?? 7)*2);
  return {intervalDays,streak,dueAt:now+intervalDays*86400000};
}
