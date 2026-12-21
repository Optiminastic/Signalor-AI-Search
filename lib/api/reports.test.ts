import { beforeEach, describe, expect, it, vi } from 'vitest'

import { downloadMonthlyReport, monthlyReportPath } from '@/lib/api/reports'

const client = vi.hoisted(() => ({ apiGetBlob: vi.fn() }))
vi.mock('@/lib/api/client', () => client)

describe('monthly report API', () => {
  beforeEach(() => client.apiGetBlob.mockReset())

  it('points at the brand-scoped report endpoint', () => {
    expect(monthlyReportPath('acme-1')).toBe('/api/analyzer/runs/s/acme-1/report/qbr/')
  })

  it('asks for a blob and sends the trimmed agency name', async () => {
    client.apiGetBlob.mockResolvedValue(new Blob(['%PDF']))
    await downloadMonthlyReport('acme-1', '  Acme Agency ')
    const [path, opts] = client.apiGetBlob.mock.calls[0]
    expect(path).toBe('/api/analyzer/runs/s/acme-1/report/qbr/')
    expect(opts.params).toEqual({ prepared_by: 'Acme Agency' })
  })

  it('omits prepared_by when the name is blank', async () => {
    client.apiGetBlob.mockResolvedValue(new Blob(['%PDF']))
    await downloadMonthlyReport('acme-1', '   ')
    expect(client.apiGetBlob.mock.calls[0][1].params).toEqual({ prepared_by: undefined })
  })
})
