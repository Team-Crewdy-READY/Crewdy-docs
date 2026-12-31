# API 예시

> 🟡 화면(Mock), Postman, 서버 테스트가 함께 쓰는 요청과 응답이다. 칸과 오류의 원본은 [API명세서](API명세서.md), 문제와 학습자의 원본은 [가상데이터](가상데이터.md), 기대값의 원본은 [검증시나리오](검증시나리오.md) 2~7장이다. 다르면 그쪽이 맞다.
> **❓** 는 아직 정하지 않은 것이라 통과와 실패를 가리지 않는다.

## 1. 읽는 법

- 사례마다 시작 데이터로 되돌리고 `Clock`을 적힌 시각에 고정한다. 날짜는 2027년, 시각은 KST다. 번호를 만드는 식은 가상데이터 1장에 있다.
- JSON은 모든 칸을 적는다. 긴 목록은 앞의 하나만 적고 전체 개수를 옆에 쓴다.
- **DB**는 그 요청으로 늘어난 줄의 수다. 적지 않은 학습 표는 0이다.
- `message`는 예시다. 화면은 `code`로 동작을 나눈다 (API명세서 1-6).
- `GET`이 아닌 요청에는 `X-XSRF-TOKEN` 헤더를 넣는다 (API명세서 1-1).

**답을 내기 전에 있으면 안 되는 키** (개발규칙 1-1). 풀이, 복습, 미리 풀기, 어휘를 같은 검사로 본다.

| 어디 | 키 |
| --- | --- |
| `result`가 `null`인 문제, 복습할 문제 | `answer` `type` `explanation` `translation` `choiceReasons` `cause` `correct` `choice` |
| `result`가 `null`인 단어 | `answer` `meaning` `example` `exampleMeaning` `correct` `choice` |

세트의 `typeReasons`에 있는 `type`과 `correct`(맞힌 수)는 추천 이유라 괜찮다 (API명세서 3-1).

| 사례 | 무엇 | [검증시나리오](검증시나리오.md)의 단계 |
| --- | --- | --- |
| [T01](#t01-오늘-세트를-두-번-연다) | 오늘 세트를 두 번 연다 | 2장 2·3 (학습자는 L2) |
| [T02](#t02-같은-답과-다른-답) | 같은 답과 다른 답 | 2장 4~6 |
| [T03](#t03-복습과-어휘는-정답률을-바꾸지-않는다) | 복습과 어휘는 정답률을 바꾸지 않는다 | 5장 |
| [T04](#t04-표본-부족) | 표본 부족 | 2장 「끝났을 때」 |
| [T05](#t05-ai-미동의와-시간-초과) | AI 미동의와 시간 초과 | 7장 |
| [T06](#t06-빈-결과와-남의-번호) | 빈 결과와 남의 번호 | 새 사례 |
| [T07](#t07-어휘를-바로-연다) | 어휘를 바로 연다 | 2장 9 |
| [T08](#t08-모르겠어요) | 모르겠어요 | 2장 7 |
| [T09](#t09-복습과-회차-불일치) | 복습과 회차 불일치 | 3장 3~5 |
| [T10](#t10-미리-풀기) | 미리 풀기 | 4장 「미리 풀기와 자정」 |
| [T11](#t11-답을-보내다-끊김) | 답을 보내다 끊김 | 새 사례 |
| [T12](#t12-자정) | 자정 | 4장 |
| [T13](#t13-열어-둔-문제가-숨겨짐) | 열어 둔 문제가 숨겨짐 | 6장 ③ |
| [T14](#t14-숨긴-뒤-다시-공개) | 숨긴 뒤 다시 공개 | 6장 ①·③ |
| [T15](#t15-분석을-기다리다-동의를-끔) | 분석을 기다리다 동의를 끔 | 7장 「조건 바뀜」 |
| [T16](#t16-탈퇴) | 탈퇴 | 새 사례 |

**다른 곳에 있는 예시:** 입력 오류, 세션 만료, 역할이 다름, 429, 500은 API명세서 1-7에, 현황의 전체 응답(L2의 시작 값)은 5장에, 계획은 6장에 있다. 틀린 답의 채점 결과는 가상데이터 7장에 있다. 자유 학습의 하루 한도는 429 `FREE_STUDY_LIMIT_REACHED`이고, 예시는 #179에서 적는다.

## 2. 오늘의 학습

### T01 오늘 세트를 두 번 연다

**시작:** L2, 01-13 09:00. 이번 주 계획이 있다. `POST /api/study/today`를 두 번 부른다. 둘 다 200이고 응답이 같다. `items`는 20개다.

```json
{
  "date": "2027-01-13",
  "requestedCount": 20,
  "pickedBy": "RULE",
  "typeReasons": [
    { "part": 5, "type": "품사", "solved": 9, "correct": 7, "picked": 3, "reason": "LESS_SOLVED" },
    { "part": 5, "type": "문장 구조", "solved": 9, "correct": 8, "picked": 2, "reason": "LESS_SOLVED" },
    { "part": 5, "type": "준동사", "solved": 8, "correct": 7, "picked": 3, "reason": "LESS_SOLVED" },
    { "part": 5, "type": "전치사", "solved": 12, "correct": 5, "picked": 3, "reason": "LOW_ACCURACY" },
    { "part": 5, "type": "접속사", "solved": 9, "correct": 4, "picked": 3, "reason": "LOW_ACCURACY" },
    { "part": 5, "type": "문맥 어휘", "solved": 8, "correct": 7, "picked": 3, "reason": "LESS_SOLVED" },
    { "part": 5, "type": "관용 표현", "solved": 8, "correct": 7, "picked": 3, "reason": "LESS_SOLVED" }
  ],
  "items": [
    {
      "itemId": 2001,
      "part": 5,
      "group": null,
      "sentence": "Attendance at the workshop is -------, so employees may choose whether to join.",
      "choices": { "A": "fragile", "B": "mandatory", "C": "overdue", "D": "optional" },
      "excluded": false,
      "result": null
    }
  ]
}
```

- **DB:** 처음 `study_set` 1, `study_item` 20, `today_review` 5, 커밋한 뒤 01-12 세트의 `ai_report` 1. 두 번째 0. 동시에 두 번 불러도 합이 같다.
- **화면:** `result`가 `null`인 첫 문제부터 연다.

### T02 같은 답과 다른 답

**시작:** L1이 01-13 오늘 세트를 열었다. 첫 문제는 Q008이다. `POST /api/study/items/1001/answer`

| 순서 | 요청 | 응답 | DB |
| --- | --- | --- | --- |
| 1 | `{ "choice": "D", "elapsedMs": 25000 }` | 200, 아래 JSON | `answer` 1 |
| 2 | 1과 같음 | 200, 1과 같음 | 0 |
| 3 | `{ "choice": "A", "elapsedMs": 9000 }` | 409 `ALREADY_ANSWERED` | 0 |

```json
{
  "answerId": 100008,
  "choice": "D",
  "correct": true,
  "answer": "D",
  "type": "시제",
  "cause": null,
  "elapsedMs": 25000,
  "source": "PARTNER",
  "explanation": "계약서는 서명을 받는 쪽이고 last Thursday가 있으므로 과거 수동태다.",
  "choiceReasons": {
    "A": "계약서가 스스로 서명할 수 없다",
    "B": "능동태이고 last Thursday와 함께 쓰지 못한다",
    "C": "능동태이고 과거의 때와 맞지 않는다"
  },
  "translation": "그 계약서는 지난 목요일에 두 회사가 서명했다.",
  "nextReviewDate": null
}
```

```json
{ "code": "ALREADY_ANSWERED", "message": "이미 답을 낸 문제예요.", "fields": [] }
```

- **화면:** 409면 `POST /api/study/today`를 다시 불러 처음 낸 답 D와 채점을 보인다.

### T08 모르겠어요

**시작:** T02와 같다. Q009는 열다섯째 문제다. `POST /api/study/items/1015/answer` → 200

```json
{ "choice": "DONT_KNOW", "elapsedMs": 25000 }
```

```json
{
  "answerId": 100009,
  "choice": "DONT_KNOW",
  "correct": false,
  "answer": "A",
  "type": "시제",
  "cause": null,
  "elapsedMs": 25000,
  "source": "PARTNER",
  "explanation": "미래의 어느 때까지 끝날 일이므로 미래완료를 쓴다.",
  "choiceReasons": {
    "B": "과거보다 앞선 일에 쓴다",
    "C": "next week와 맞지 않는다",
    "D": "뒤에 목적어가 있어 수동태를 쓸 수 없다"
  },
  "translation": "다음 주에 감사관들이 도착할 때쯤이면 우리는 영수증을 모두 정리했을 것이다.",
  "nextReviewDate": "2027-01-14"
}
```

- **DB:** `answer` 1, `review` 1.
- **화면:** 틀림으로 보이고 틀린 원인은 보이지 않는다.

### T11 답을 보내다 끊김

**시작:** T02와 같다. 요청은 T02의 1과 같다.

| 경우 | 끊긴 뒤 DB | 같은 날 다시 보냄 | 합 |
| --- | --- | --- | --- |
| 서버에 닿기 전에 끊김 | 0 | 200, T02의 JSON. `answer` 1 | `answer` 1 |
| 저장한 뒤 응답만 끊김 | `answer` 1 | 200, T02의 JSON. 0 | `answer` 1 |

- **화면:** 두 경우 모두 고른 답을 남기고 [다시 보내기]를 보인다. 어느 쪽인지 화면은 모른다.
- 저장한 뒤 새로고침하면 `POST /api/study/today`에서 1001의 `result`에 T02의 JSON이 들어 있고, 다음 문제(1002)부터 이어 푼다.

### T12 자정

**시작:** L2, 01-13 세트의 앞 다섯 문제를 풀었다. Q022는 2006, Q015는 2007이다.

| 시각 | 요청 | 응답 | DB |
| --- | --- | --- | --- |
| 23:59:59 | 2006에 `{ "choice": "C", "elapsedMs": 25000 }` | 200인데 화면이 받지 못함 | `answer` 1 |
| 00:00:05 | 같은 요청 | 200, 저장된 처음 결과 | 0 |
| 00:00:10 | 2007에 `{ "choice": "B", "elapsedMs": 25000 }` | 409 `SET_CLOSED` | 0 |

```json
{ "code": "SET_CLOSED", "message": "날짜가 바뀌었어요. 오늘의 학습을 새로 열어 주세요.", "fields": [] }
```

- **화면:** 2006은 채점 결과를 보인다. 2007은 저장되지 않았다고 알 수 있게 "날짜가 바뀌었어요"를 보이고 `POST /api/study/today`로 01-14 세트를 연다.

### T13 열어 둔 문제가 숨겨짐

**시작:** L2, 01-13 10:00. 오늘 세트를 만들고 아직 풀지 않았다. 셋째 문제 Q018(2003)을 열어 둔 사이 관리자가 숨겼다. `POST /api/study/items/2003/answer`에 `{ "choice": "D", "elapsedMs": 25000 }` → 409

```json
{ "code": "QUESTION_HIDDEN", "message": "빠진 문제예요. 다음 문제로 넘어갈게요.", "fields": [] }
```

- **DB:** 0.
- **화면:** 빠진 문제라고 알리고 `POST /api/study/today`를 다시 부른다. `items`는 2003이 빠진 19개이고, `requestedCount` 20과 `typeReasons`는 그대로다.

## 3. 오답 복습

### T09 복습과 회차 불일치

**시작:** L1이 첫날을 끝냈고 01-14 09:00에 오늘 세트를 열었다. `GET /api/reviews/today` → 200. `items`는 Q002, Q003, Q009, Q011, Q014의 5개다.

```json
{
  "items": [
    {
      "reviewId": 10002,
      "round": 1,
      "part": 5,
      "group": null,
      "sentence": "Ms. Harlow's ------- of the new filing system saved the office two hours a day.",
      "choices": { "A": "adopt", "B": "adopted", "C": "adoption", "D": "adoptive" },
      "nextReviewDate": "2027-01-14"
    }
  ],
  "restCount": 2
}
```

`POST /api/reviews/10002/answer`를 차례로 보낸다.

| 순서 | 요청 | 응답 | DB |
| --- | --- | --- | --- |
| 1 | `{ "round": 1, "choice": "C", "elapsedMs": 15000 }` | 200, 아래 JSON | `review_answer` 1. `review`는 줄이 늘지 않고 3일 단계, 회차 2로 바뀜 |
| 2 | 1과 같음 | 200, 1과 같음 | 0 |
| 3 | `round` 1에 `B` | 409 `ALREADY_ANSWERED` | 0 |
| 4 | `round` 3에 `C` | 409 `REVIEW_ROUND_MISMATCH` | 0 |
| 5 | `round` 2에 `C` | 409 `REVIEW_NOT_DUE` (복습일은 01-17) | 0 |

```json
{
  "answerId": 100002,
  "choice": "C",
  "correct": true,
  "answer": "C",
  "type": "품사",
  "cause": null,
  "elapsedMs": 15000,
  "source": "PARTNER",
  "explanation": "소유격 뒤이고 of 앞이므로 명사가 온다.",
  "choiceReasons": {
    "A": "동사는 소유격 뒤에 올 수 없다",
    "B": "뒤에 꾸밀 명사가 없다",
    "D": "뒤에 꾸밀 명사가 없다"
  },
  "translation": "할로 씨가 새 문서 정리 방식을 도입해 사무실은 하루 두 시간을 아꼈다.",
  "nextReviewDate": "2027-01-17"
}
```

```json
{ "code": "REVIEW_ROUND_MISMATCH", "message": "복습 목록이 바뀌었어요. 다시 불러올게요.", "fields": [] }
```

- **화면:** 3~5는 모두 복습 목록을 다시 불러온다. 5는 미리 풀기로 안내한다.
- 첫 풀이(`answer`)는 틀림 그대로이고 정답률도 바뀌지 않는다.

### T10 미리 풀기

**시작:** L1이 01-13에 첫날을 끝냈다. Q002의 복습일은 01-14다. `POST /api/reviews/10002/early-practice`

```json
{ "attemptId": "5f0c1c1e-6a0f-4d0e-9a55-0c4f2f0b7a11", "choice": "C", "elapsedMs": 15000 }
```

| 언제 | 요청 | 응답 | DB |
| --- | --- | --- | --- |
| 01-13 23:59:59 | 위와 같음 | 200, T09의 JSON에서 `nextReviewDate`만 `2027-01-14` | `early_practice` 1. `review`는 그대로 |
| 01-14 00:00:05 | 같은 `attemptId`, 같은 답 | 200, 처음 결과 | 0 |
| 01-14 00:00:06 | 같은 `attemptId`에 `B` | 409 `ALREADY_ANSWERED` | 0 |
| 01-14 00:00:10 | 새 `attemptId` | 409 `REVIEW_ALREADY_DUE` | 0 |

```json
{ "code": "REVIEW_ALREADY_DUE", "message": "오늘 복습할 문제가 됐어요. 오늘 복습에서 풀어 주세요.", "fields": [] }
```

- **화면:** `REVIEW_ALREADY_DUE`면 오늘 복습으로 안내한다.

## 4. 현황과 AI 분석

### T03 복습과 어휘는 정답률을 바꾸지 않는다

**시작:** L2, 검증시나리오 5장의 3단계까지 끝낸 상태. 정식 복습 5개, 나머지 복습 1개, 미리 풀기 2개, 단어 10개를 차례로 낸다. 단계마다 `GET /api/me/progress`의 전치사 줄이 아래와 같다.

```json
{ "part": 5, "type": "전치사", "solved": 20, "correct": 16, "accuracy": 80, "accuracyReason": null, "change": 40, "changeReason": null, "weak": false, "checkMore": false }
```

- **DB:** `review_answer` 6, `early_practice` 2. 어휘 테스트를 열 때 `word_set` 1, `word_item` 10. 단어를 내면 `word_review` 7(새 단어 W11~W17)이고 W03, W06, W08은 있던 줄이 바뀐다. `answer`는 0이다.
- `change`는 80 − 40(지난주까지 5문제 중 2개)이다. `solvedThisWeek`도 84 그대로다.
- 그 앞의 1·2단계에서는 오늘 세트 20문제와 자유 학습 10문제를 차례로 끝낼 때 `progress`의 `solvedThisWeek`가 44 → 64 → 74, `plan`의 `countedThisWeek`가 34 → 54 → 54, 달성률이 24 → 39 → 39%다.

### T04 표본 부족

**시작:** L1이 첫날을 끝냈다. 문맥 어휘 3문제를 모두 맞혔다. `GET /api/me/progress` → 200의 `types`에서

```json
{ "part": 5, "type": "문맥 어휘", "solved": 3, "correct": 3, "accuracy": null, "accuracyReason": "INSUFFICIENT_SAMPLE", "change": null, "changeReason": "NOT_AVAILABLE", "weak": false, "checkMore": false }
```

- **화면:** "3/5문제 풀었어요"를 보인다. 0%나 100%로 보이면 실패다.

### T05 AI 미동의와 시간 초과

**미동의:** L3, 01-13 09:00. `GET /api/me/analysis` → 200. AI를 부른 횟수는 0이고 L3의 값을 하나도 보내지 않는다.

```json
{
  "date": "2027-01-12",
  "status": "FALLBACK",
  "summary": "문장 구조와 문맥 어휘는 더 확인해 볼 유형이에요.",
  "points": [
    { "part": 5, "type": "문장 구조", "finding": "5문제 중 3개를 맞혔어요.", "action": "틀린 문제의 해설부터 다시 읽어 보세요.", "lesson": null, "wrongAnswerIds": [300125] },
    { "part": 5, "type": "문맥 어휘", "finding": "5문제 중 3개를 맞혔어요.", "action": "틀린 문제의 해설부터 다시 읽어 보세요.", "lesson": null, "wrongAnswerIds": [300136] }
  ]
}
```

**시간 초과:** L2, 01-13 09:00. AI 대역이 15초 안에 답하지 않는다. `POST /api/study/today`는 기다리지 않고 바로 200이다. 이어서 `GET /api/me/analysis`를 부르면 처음에는 `PENDING`, 시간을 넘긴 뒤에는 `FALLBACK`이다.

```json
{ "date": "2027-01-12", "status": "PENDING", "summary": null, "points": [] }
```

```json
{
  "date": "2027-01-12",
  "status": "FALLBACK",
  "summary": "전치사 12문제 중 5개를 맞혔어요. 이 유형부터 살펴보세요.",
  "points": [
    { "part": 5, "type": "전치사", "finding": "12문제 중 5개를 맞혔어요.", "action": "틀린 문제의 해설부터 다시 읽어 보세요.", "lesson": null, "wrongAnswerIds": [200167, 200168] }
  ]
}
```

- **DB:** 미동의 0(01-12에 세트를 다 풀었을 때 이미 저장했다). 시간 초과는 T01의 처음과 같고(그 가운데 `ai_report` 1), `PENDING`에서 `FALLBACK`으로 바뀔 때는 늘지 않는다.
- **화면:** "기본 분석"이라고 쓴다. "AI 분석"이라고 쓰면 실패다.
- `wrongAnswerIds`는 M1의 값이다. M0은 빈 배열로 둔다 (가상데이터 6-5).

### T15 분석을 기다리다 동의를 끔

**시작:** L2, 01-13 09:00에 `POST /api/study/today`를 불러 분석이 `PENDING`이다. AI 대역은 동의를 끈 뒤, 15초 안에 정상 응답을 준다. `PUT /api/me/ai-consent`에 `{ "aiConsent": false }` → 200

```json
{
  "accountId": 2,
  "name": "이연습",
  "role": "LEARNER",
  "aiConsent": false,
  "goal": { "targetScore": 700, "examDate": "2027-02-28", "dailyCount": null },
  "today": "2027-01-13",
  "demo": false
}
```

- 그 뒤에는 AI에 새로 보내지 않는다. 이미 보낸 요청의 결과가 오면 버리고, 그 뒤의 `GET /api/me/analysis`는 T05의 시간 초과와 같은 `FALLBACK`이다. 이유는 "조건 바뀜"으로 남기고 응답에는 넣지 않는다.
- **DB:** `ai_report` 0. 상태만 바뀐다. `ai_consent_log` 1(끔). 저장한 풀이와 오늘 세트는 그대로다.
- 동의를 끄기 전에 받은 지난 `READY` 글은 다음 분석이 나올 때까지 그대로 준다. 화면은 날짜와 끄기 전에 만든 글이라는 안내를 함께 보인다 (D-095).

## 5. 숨기기와 다시 공개

### T14 숨긴 뒤 다시 공개

**푼 문제:** L2, 01-13 10:00. Q167(전치사, 이번 주에 틀림)을 숨겼다가 다시 공개한다. `GET /api/me/progress`에서 바뀌는 주요 칸이다.

| 때 | 전치사 `solved` · `correct` · `accuracy` · `change` | `correctThisWeek` · `wrongThisWeek` · `excludedThisWeek` |
| --- | --- | --- |
| 숨기기 전 | 12 · 5 · 42 · 2 | 33 · 10 · 1 |
| 숨김 | 11 · 5 · 45 · 5 | 33 · 9 · 2 |
| 다시 공개 | 12 · 5 · 42 · 2 | 33 · 10 · 1 |

- `solvedThisWeek`는 늘 44다. 숨겼다가 다시 공개하기를 되풀이해도 한 번만 센다.
- 같은 때 `typeGroups`의 TG03은 9/21 = 43% → 9/20 = 45% → 43%, `causes`의 `CONCEPT`는 1 → 0 → 1이다.

**안 푼 문제:** 같은 때에 오늘 세트의 Q018(2003)을 숨겼다가 그날 다시 공개한다. `GET /api/me/plan`의 `targetThisWeek`는 140 → 139 → 140이고, `POST /api/study/today`의 `items`는 20 → 19 → 20개다.

- **DB:** 두 경우 모두 학습 표는 0이고 `answer`를 고치지 않는다.

## 6. 어휘

### T07 어휘를 바로 연다

**시작:** L1이 목표를 저장했고 이번 주 계획과 오늘 세트는 아직 없다. 01-13 09:00. 화면이 `POST /api/study/today` → `POST /api/words/today` 순서로 부른다. `items`는 W01~W10의 10개다.

```json
{
  "date": "2027-01-13",
  "items": [
    { "itemId": 101, "word": "invoice", "choices": { "A": "창고", "B": "청구서", "C": "미루다", "D": "일시적인" }, "result": null }
  ]
}
```

이어서 `POST /api/words/items/101/answer`에 `{ "choice": "B", "elapsedMs": 6000 }` → 200

```json
{
  "choice": "B",
  "correct": true,
  "answer": "B",
  "wordId": 1,
  "meaning": "청구서",
  "example": "Please send the invoice by email.",
  "exampleMeaning": "청구서를 이메일로 보내 주세요.",
  "nextReviewDate": "2027-01-20"
}
```

- **DB:** 세트를 열 때 `study_plan` 1, `study_set` 1, `study_item` 20, `learner_level` 1. 어휘를 열 때 `word_set` 1, `word_item` 10. 둘 다 다시 부르면 0이고 응답이 같다. 답을 내면 `word_review` 1.
- **화면:** 어휘를 바로 열어도 오늘의 학습이 만들어져 있다. 답을 내기 전에는 학습한 날이 아니다.

## 7. 빈 결과, 남의 번호, 탈퇴

### T06 빈 결과와 남의 번호

**빈 결과**는 모두 200이다. 오류 화면이 아니라 다음에 할 일을 보인다.

| 시작 | 요청 | 응답 | DB | 화면 |
| --- | --- | --- | --- | --- |
| L1이 검증시나리오 3장을 끝냈다(새 문제 4개, 복습 5개). 01-15 09:00 | `POST /api/study/today` | 아래 첫째 JSON | `study_set` 1, `today_review` 4 | 새 문제가 없다고 알리고 복습으로 안내 |
| 위에 이어서 | `POST /api/study/free`에 `{ "part": 5, "type": null }` | 아래 둘째 JSON | 0 | 복습으로 안내 |
| L1이 첫날 오늘 세트를 열었다 | `GET /api/reviews/today` | `{ "items": [], "restCount": 0 }` | 0 | 홈의 복습 칸을 숨김 |
| 위와 같음 | `GET /api/answers` | `{ "items": [], "page": 0, "hasNext": false }` | 0 | 아직 푼 문제가 없다고 알림 |
| L1이 첫날을 끝냈다 | `GET /api/me/analysis` | `{ "date": null, "status": "NONE", "summary": null, "points": [] }` | 0 | "아직 약한 유형을 찾는 중이에요" |

```json
{ "date": "2027-01-15", "requestedCount": 20, "pickedBy": "RULE", "typeReasons": [], "items": [] }
```

```json
{ "date": "2027-01-15", "requestedCount": 10, "pickedBy": "FREE", "typeReasons": [], "items": [] }
```

- 01-15의 오늘 복습은 Q016, Q022(01-14에 남긴 것), Q014, Q018의 4개다.

**남의 번호:** L1과 L2가 01-13의 오늘 세트와 어휘 테스트를 열었다. L1의 세션으로 L2의 번호를 부르면 모두 404이고, 없는 번호(999999)를 불러도 응답이 똑같다. DB는 0이다.

| 요청 | L2의 무엇 |
| --- | --- |
| `POST /api/study/items/2001/answer`에 `{ "choice": "D", "elapsedMs": 25000 }` | 세트 문제 |
| `GET /api/answers/200103` | 푼 문제 |
| `POST /api/reviews/20130/answer`에 `{ "round": 1, "choice": "A", "elapsedMs": 15000 }` | 복습 |
| `POST /api/words/items/201/answer`에 `{ "choice": "A", "elapsedMs": 6000 }` | 어휘 테스트 |

```json
{ "code": "NOT_FOUND", "message": "찾을 수 없어요.", "fields": [] }
```

- **화면:** 찾을 수 없다고 알리고 앞 화면으로 보낸다. 남의 것이라고 쓰면 실패다.

### T16 탈퇴

**시작:** L1이 첫날을 끝냈다. 두 기기에서 로그인했다. `DELETE /api/me`에 `{ "password": "…" }` → 204, 본문 없음. 그다음 두 기기의 `GET /api/me`는 모두 401이다.

```json
{ "code": "UNAUTHENTICATED", "message": "다시 로그인해 주세요.", "fields": [] }
```

- **DB:** L1의 `account`, `learning_goal`, `ai_consent_log`, 학습 표, `ai_report`가 모두 0줄이 되고 `withdrawal_log` 1(`processed_by`는 비움, `processed_note`는 `SELF`). L2와 L3의 줄은 그대로다. 지우다 하나라도 실패하면 아무것도 지우지 않는다.
- **세션:** 위의 것을 커밋한 직후에 두 기기의 세션을 모두 끊어 0줄이 된다. 끊기가 실패해도 탈퇴는 204이고, 계정이 없어 두 기기는 401이다 (D-118).
- **화면:** 보내기 전에 되돌릴 수 없다고 확인창으로 알린다.
- 비밀번호가 틀리면 400 `INVALID_INPUT`이고 아무것도 지우지 않는다.

## 수정 기록

| 날짜 | 바꾼 내용 | 이슈 |
| --- | --- | --- |
| 2026-12-31 | T16에서 세션은 계정을 지운 뒤에 따로 끊는 것으로 고침 (D-118) | #167 |
| 2026-12-31 | 자유 학습의 한도에 닿았을 때의 응답이 정해진 것을 적음 | #163 |
| 2026-12-31 | 동의를 끌 때와 탈퇴할 때의 `ai_consent_log`를 더함 | #166 |
| 2026-12-31 | 동의를 끈 뒤에도 지난 `READY` 글을 주는 것을 적음 (D-095) | #188 |
| 2026-12-30 | 처음 작성. 내부 인터페이스 문서의 T01~T07을 옮기고 T08~T16을 더함 | #164 |
