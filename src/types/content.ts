import { z } from 'zod';

export const cellSchema = z.object({ x: z.number().int().min(0), y: z.number().int().min(0), kind: z.string().min(1) });
export const questionSchema = z.object({
  id: z.string().regex(/^(BLOCK|RED)-\d{2}-\d{3}$/),
  revision: z.number().int().positive(),
  course: z.enum(['blocks', 'redstone']),
  chapter: z.number().int().min(1).max(12),
  type: z.enum(['true_false','single_choice','multiple_choice','image_identification','location_selection','block_placement','prediction','debugging','truth_table','application']),
  difficulty: z.number().int().min(1).max(3),
  question: z.string().min(5),
  options: z.array(z.object({ id: z.string().min(1), text: z.string().min(1), reason: z.string().min(1) })).default([]),
  correctAnswers: z.array(z.string()).default([]),
  explanation: z.string().min(5),
  practicalUse: z.string().min(5),
  conditions: z.array(z.string()).default([]),
  tags: z.array(z.string()).min(1),
  edition: z.literal('education'),
  image: z.string().optional(),
  grid: z.object({ width:z.number().int().min(1).max(10), height:z.number().int().min(1).max(10), cells:z.array(cellSchema).default([]), required:z.array(cellSchema).default([]) }).optional(),
  verification: z.object({
    status: z.enum(['pending','verified']),
    gameVersion: z.string().nullable(),
    verifiedAt: z.string().nullable(),
    sources: z.array(z.string().url()).default([]),
    evidence: z.string().nullable().default(null)
  })
});
export type Question = z.infer<typeof questionSchema>;
export type GridCell = z.infer<typeof cellSchema>;

export const chapterSchema = z.object({ id:z.number().int().positive(), title:z.string(), target:z.number().int().positive(), file:z.string() });
export const courseSchema = z.object({ id:z.enum(['blocks','redstone']), name:z.string(), kicker:z.string(), chapters:z.array(chapterSchema) });
export const manifestSchema = z.object({ version:z.number(), courses:z.array(courseSchema), blocks:z.array(z.object({ id:z.string(), name:z.string(), glyph:z.string(), topic:z.string(), detail:z.string(), use:z.string(), source:z.string().url(), verification:z.literal('reference_only') })) });
export type Manifest = z.infer<typeof manifestSchema>;

export function validateQuestions(raw: unknown, course: 'blocks'|'redstone', chapter: number): Question[] {
  const questions = z.array(questionSchema).parse(raw);
  const ids = new Set<string>();
  for (const q of questions) {
    if (q.course !== course || q.chapter !== chapter || ids.has(q.id)) throw new Error(`教材のコース・章・IDを確認: ${q.id}`);
    ids.add(q.id);
    if (q.verification.status === 'verified' && (!q.verification.gameVersion || !q.verification.verifiedAt || !q.verification.sources.length || !q.verification.evidence)) throw new Error(`実機検証の証跡が不足: ${q.id}`);
    const optionIds = q.options.map(o=>o.id);
    if (optionIds.length !== new Set(optionIds).size || (q.type !== 'truth_table' && q.correctAnswers.some(a=>!optionIds.includes(a)))) throw new Error(`選択肢が不正: ${q.id}`);
    if (q.type === 'block_placement' && (!q.grid || !q.grid.required.length)) throw new Error(`配置条件が不足: ${q.id}`);
    if (q.type === 'image_identification' && !q.image) throw new Error(`図版が不足: ${q.id}`);
    if (q.type !== 'block_placement' && q.type !== 'truth_table' && !q.correctAnswers.length) throw new Error(`正解が不足: ${q.id}`);
  }
  return questions;
}
