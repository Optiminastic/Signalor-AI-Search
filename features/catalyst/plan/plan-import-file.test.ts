import { describe, expect, it } from 'vitest'

import { PLAN_FILE_MAX_BYTES, readPlanFile } from '@/features/catalyst/plan/plan-import-file'

const file = (name: string, text: string): File => new File([text], name)

describe('readPlanFile', () => {
  it('reads csv and markdown by extension', async () => {
    const csv = await readPlanFile(file('plan.csv', 'Task,Pillar\nAdd llms.txt,Technical'))
    expect(csv.rows[0]).toMatchObject({ title: 'Add llms.txt', pillar: 'technical' })
    const md = await readPlanFile(file('plan.md', '- Write a pricing FAQ'))
    expect(md.rows[0]?.pillar).toBe('content')
  })

  it('explains old Office formats and unknown types', async () => {
    await expect(readPlanFile(file('plan.xls', 'x'))).rejects.toThrow('Save it as .xlsx')
    await expect(readPlanFile(file('plan.pdf', 'x'))).rejects.toThrow('Choose an Excel')
  })

  it('turns a broken Office file into a plain message', async () => {
    await expect(readPlanFile(file('plan.docx', 'not really a docx'))).rejects.toThrow(
      "Couldn't read",
    )
  })

  it('refuses files over 5 MB', async () => {
    const big = new File([new Uint8Array(PLAN_FILE_MAX_BYTES + 1)], 'big.xlsx')
    await expect(readPlanFile(big)).rejects.toThrow('larger than 5 MB')
  })
})
