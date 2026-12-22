import { apiGetBlob } from '@/lib/api/client'

/** The PDF takes a few seconds to build, so it gets longer than the client's 10 s default. */
const REPORT_TIMEOUT_MS = 60_000

/** Path of the white-label monthly report for a brand. */
export function monthlyReportPath(slug: string): string {
  return `/api/analyzer/runs/s/${slug}/report/qbr/`
}

/** Download the last 30 days as a PDF; `preparedBy` prints the agency's own name in the header. */
export function downloadMonthlyReport(slug: string, preparedBy: string): Promise<Blob> {
  return apiGetBlob(monthlyReportPath(slug), {
    params: { prepared_by: preparedBy.trim() || undefined },
    signal: AbortSignal.timeout(REPORT_TIMEOUT_MS),
  })
}
