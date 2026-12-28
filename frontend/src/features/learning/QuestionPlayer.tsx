import { useEffect, useRef, useState } from 'react'
import { Button } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/Icon'
import { ChoiceList } from './ChoiceList'
import { Explanation } from './Explanation'
import type { AnswerResult, Cause, Choice, StudyItem } from './types'

interface QuestionPlayerProps {
  question: Pick<StudyItem, 'part' | 'sentence' | 'choices'>
  /** 세트에서 몇 번째 문제인지 */
  number: number
  onSubmit: (choice: Choice, elapsedMs: number | null) => Promise<AnswerResult>
  onNext: () => void
}

const causeNames: Record<Cause, string> = {
  TRAP: '함정 보기',
  VOCA: '어휘',
  GRAMMAR: '문법',
  RUSHED: '서두름',
  CONCEPT: '개념 부족',
  UNKNOWN: '알 수 없음',
}

/** 서버가 준 날짜(YYYY-MM-DD)를 그대로 읽는다. 기기의 시간대로 바꾸지 않는다. */
const toMonthDay = (date: string) => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일`

/** 한 문제를 푼다. 문제가 바뀌면 부르는 쪽이 key를 바꿔 새로 연다. */
export function QuestionPlayer({ question, number, onSubmit, onNext }: QuestionPlayerProps) {
  const [choice, setChoice] = useState<Choice | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed'>('idle')
  const [result, setResult] = useState<AnswerResult | null>(null)
  const startedAt = useRef(0)
  const sentenceRef = useRef<HTMLHeadingElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)

  // 화면 읽기 프로그램이 바뀐 것을 알 수 있게 초점을 옮긴다 (화면설계 3-3)
  useEffect(() => {
    startedAt.current = performance.now()
    sentenceRef.current?.focus()
  }, [])
  useEffect(() => {
    if (result) resultRef.current?.focus()
  }, [result])

  async function submit() {
    if (!choice) return
    setStatus('sending')
    try {
      setResult(await onSubmit(choice, Math.round(performance.now() - startedAt.current)))
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section aria-label={`문제 ${number}`} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4">
      <div className="flex items-center justify-between text-small font-bold text-primary">
        <span>문제 {String(number).padStart(2, '0')}</span>
        <span className="rounded-full bg-selected px-3 py-1">PART {question.part}</span>
      </div>
      <h2 ref={sentenceRef} tabIndex={-1} lang="en" className="font-bold wrap-break-word outline-none">
        {question.sentence}
      </h2>
      <ChoiceList choices={question.choices} selected={choice} onSelect={setChoice} disabled={status === 'sending'} result={result} />
      {result ? (
        <>
          <div className={`rounded-xl border p-4 ${result.correct ? 'border-correct bg-correct-bg text-correct' : 'border-wrong bg-wrong-bg text-wrong'}`}>
            <h3 ref={resultRef} tabIndex={-1} className="flex items-center gap-2 font-bold outline-none">
              <Icon name={result.correct ? 'check' : 'cross'} />
              {result.correct ? '정답이에요' : '아쉬워요'}
              {result.cause && ` · ${causeNames[result.cause]}`}
            </h3>
            {!result.correct && result.nextReviewDate && <p className="text-small">다음 복습일 {toMonthDay(result.nextReviewDate)}</p>}
          </div>
          <Explanation result={result} />
          <Button onClick={onNext}>
            다음 문제 <Icon name="arrow" />
          </Button>
        </>
      ) : (
        <>
          {status === 'failed' ? (
            <p role="alert" className="text-small text-wrong">
              답이 전해지지 않았어요. 고른 답은 그대로 있어요.
            </p>
          ) : (
            <p className="text-small text-muted">{choice ? '보기를 선택했어요. 정답을 확인해 보세요.' : '보기를 선택한 뒤 정답을 확인해 보세요.'}</p>
          )}
          <Button disabled={!choice} pending={status === 'sending'} onClick={submit}>
            {status === 'failed' ? '다시 보내기' : '정답 확인'} <Icon name="arrow" />
          </Button>
        </>
      )}
    </section>
  )
}
