import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/client'
import { getPlan, getProgress, openTodayStudy, submitAnswer } from './api'

export const todayStudyKey = ['study', 'today'] as const

export const useTodayStudy = () => useQuery({ queryKey: todayStudyKey, queryFn: openTodayStudy })

export const progressKey = ['progress'] as const

export const useProgress = (enabled = true) => useQuery({ queryKey: progressKey, queryFn: getProgress, enabled })

export const planKey = ['plan'] as const

export const usePlan = () => useQuery({ queryKey: planKey, queryFn: getPlan })

export function useSubmitAnswer() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: todayStudyKey })
  return useMutation({
    mutationFn: submitAnswer,
    onSuccess: refresh,
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) return refresh()
    },
  })
}
