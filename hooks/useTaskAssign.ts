'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { useActiveProject } from '@/hooks/useActiveProject'
import { useAgencyMembers } from '@/hooks/useAgencyMembers'
import { useAgencyRole } from '@/hooks/useAgencyRole'
import { assignAction } from '@/lib/api/tasks'

interface UseTaskAssignResult {
  /** Who it can go to; empty unless the caller runs an agency team. */
  people: string[]
  assign: (email: string) => void
}

/** Hands an action to someone on the agency team. The server allows only the agency's admin. */
export function useTaskAssign(taskId: number): UseTaskAssignResult {
  const { email } = useActiveProject()
  const { isAdmin, agencyEmail } = useAgencyRole()
  const { members } = useAgencyMembers(isAdmin)
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (assignee: string) => assignAction(taskId, email as string, assignee),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['catalyst', 'tasks'] }),
    onError: () => toast.error('Could not assign the action. Please try again.'),
  })

  const active = members.filter(m => m.status === 'active').map(m => m.member_email)
  const people = isAdmin && agencyEmail ? [agencyEmail, ...active] : []
  return { people, assign: assignee => mutation.mutate(assignee) }
}
