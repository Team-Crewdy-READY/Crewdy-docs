import type { ReviewItem, TodayReviews } from '@/features/learning/types'
import { me } from './account'
import type { MockHandler } from './handler'
import { getHistory } from './history'
import { questions } from './questions'

interface MockReview {
  /** 첫 풀이의 문제 ID. reviewId를 만들 때 쓴다 */
  questionId: number
  /** 본문이 없는 문제라 문장과 보기는 이 문제에서 빌린다 (가상데이터 6-3) */
  bodyOf: number
  round: number
  nextReviewDate: string
}

/** 가상데이터 6-3: 오늘 복습. L1은 틀린 문제의 복습일이 내일이라 없다 */
const L2_REVIEWS: MockReview[] = [
  { questionId: 130, bodyOf: 5, round: 1, nextReviewDate: '2027-01-09' },
  { questionId: 131, bodyOf: 7, round: 1, nextReviewDate: '2027-01-09' },
  { questionId: 135, bodyOf: 8, round: 1, nextReviewDate: '2027-01-09' },
  { questionId: 139, bodyOf: 9, round: 1, nextReviewDate: '2027-01-09' },
  { questionId: 103, bodyOf: 3, round: 2, nextReviewDate: '2027-01-11' },
]
const L3_REVIEWS: MockReview[] = [
  { questionId: 117, bodyOf: 1, round: 2, nextReviewDate: '2027-01-13' },
  { questionId: 125, bodyOf: 11, round: 1, nextReviewDate: '2027-01-13' },
  { questionId: 127, bodyOf: 17, round: 1, nextReviewDate: '2027-01-13' },
  { questionId: 134, bodyOf: 23, round: 1, nextReviewDate: '2027-01-13' },
  { questionId: 136, bodyOf: 3, round: 1, nextReviewDate: '2027-01-13' },
]

const REVIEWS: Record<number, MockReview[]> = { 1: [], 2: L2_REVIEWS, 3: L3_REVIEWS }

function getToday(): TodayReviews {
  const items = REVIEWS[me.accountId]!.map(({ questionId, bodyOf, round, nextReviewDate }): ReviewItem => {
    const { sentence, choices } = questions.find((question) => question.questionId === bodyOf)!
    return { reviewId: me.accountId * 10_000 + questionId, round, part: 5, group: null, sentence, choices, nextReviewDate }
  })
  return { items, restCount: getHistory().restReviews }
}

export const reviewHandlers: MockHandler[] = [{ method: 'GET', path: '/api/reviews/today', handle: getToday }]
