import { test, expect } from '@playwright/test';

test('章の問題に回答し、解説と保存済み記録を確認する',async({page})=>{
  await page.goto('./#/lesson/blocks/1');
  await expect(page.getByText('砂は、下の支えがなくなると落ちる。')).toBeVisible();
  await page.getByRole('button',{name:'○ 正しい'}).click();
  await page.getByRole('button',{name:'答え合わせ'}).click();
  await expect(page.getByRole('status').getByText('正解です')).toBeVisible();
  await page.reload();
  await page.goto('./#/analytics');
  await expect(page.getByText('初回正答率')).toBeVisible();
  await expect(page.getByText('100%')).toBeVisible();
});

test('回路を配置して信号の変化と真理値表を試す',async({page})=>{
  await page.goto('./#/simulator');
  await page.getByRole('button',{name:'１ステップ'}).click();
  await expect(page.getByRole('gridcell',{name:/5列 3行 lamp 強度15/})).toBeVisible();
  await page.getByRole('button',{name:'操作',exact:true}).click();
  await page.getByRole('gridcell',{name:/2列 3行 lever/}).click();
  await page.getByRole('button',{name:'１ステップ'}).click();
  await expect(page.getByRole('gridcell',{name:'5列 3行 lamp'})).toBeVisible();
  await page.getByRole('button',{name:'レバー',exact:true}).click();
  await page.getByRole('gridcell',{name:'3列 4行 空'}).click();
  await expect(page.getByText('OR の結果: 4 / 4')).toBeVisible();
});

test('開発版では検証待ちの状態を明示する',async({page})=>{
  await page.goto('./#/');
  await expect(page.getByText(/Minecraft Educationで実機確認した問題だけを公開します/)).toBeVisible();
});

test('コース一覧から章を開ける',async({page})=>{
  await page.goto('./#/');
  await page.getByRole('link',{name:'コースを見る'}).click();
  await expect(page.getByRole('heading',{name:'Block Master',exact:true})).toBeVisible();
  await page.getByRole('link',{name:/01 基本ブロック/}).click();
  await expect(page.getByText('砂は、下の支えがなくなると落ちる。')).toBeVisible();
});
