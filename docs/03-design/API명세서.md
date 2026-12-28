# API 명세서

> 🟡 팀 합의 전
> 백엔드와 프론트엔드가 **동시에 시작할 수 있도록** 공통 규칙과 핵심 API의 값만 정한다. 나머지 API는 [도메인 문서](../02-planning/domains/README.md)의 표를 보고, 구현한 뒤에는 springdoc 명세가 원본이다. 바꾸면 같은 PR에서 이 문서도 고친다.

## 1. 공통 규칙

- 주소는 `/api`로 시작하고 JSON을 쓴다(파일 등록만 `multipart/form-data`). 이름은 `camelCase`.
- 날짜는 `2027-01-13`, 시각은 `2027-01-13T09:00:00+09:00`. "오늘"은 서버가 준 날짜를 쓴다.
- 로그인은 세션 쿠키로 한다. 프론트엔드는 토큰을 저장하지 않는다.
- **CSRF:** `GET`이 아닌 요청에는 `XSRF-TOKEN` 쿠키의 값을 `X-XSRF-TOKEN` 헤더에 넣는다. 화면을 열면 `GET /api/me`를 먼저 부르고, 서버는 401일 때도 이 쿠키를 준다.
- 목록은 `?page=0&size=20`으로 부르고 `{ "items": [], "page": 0, "hasNext": false }`로 받는다. `size`는 최대 50.

**오류 응답**

```json
{ "code": "ALREADY_ANSWERED", "message": "이미 답을 낸 문제예요.", "fields": [] }
```

`fields`는 400에서만 채운다: `[{ "name": "email", "message": "이메일 형식이 아니에요." }]`. 화면은 `message`가 아니라 `code`로 동작을 나눈다.

| 상태 | `code` | 언제 |
| --- | --- | --- |
| 400 | `INVALID_INPUT` | 값이 틀림 |
| 400 | `INVALID_EMAIL_CODE` · `EXPIRED_EMAIL_CODE` | 메일의 확인 번호가 틀림(5번 틀려 못 쓰게 된 것 포함) · 번호는 맞지만 만료됨 |
| 401 | `UNAUTHENTICATED` | 로그인 안 함, 세션 끝남 |
| 401 | `LOGIN_FAILED` | 이메일이나 비밀번호가 틀림 (어느 쪽인지 알리지 않음) |
| 403 | `FORBIDDEN` | 역할이 다름, CSRF 토큰 없음 |
| 404 | `NOT_FOUND` | 없음, 남의 것 |
| 409 | `EMAIL_TAKEN` | 번호를 받은 사이에 같은 이메일로 먼저 가입함 |
| 409 | `INVALID_QUESTION_STATUS` | 지금 상태에서 할 수 없는 문제 변경 (D02) |
| 409 | `ALREADY_ANSWERED` | 이미 낸 문제에 다른 답 |
| 409 | `SET_CLOSED` | 날짜가 바뀐 세트에 새 답 |
| 409 | `REVIEW_NOT_DUE` · `REVIEW_ROUND_MISMATCH` | 복습일 전 · 회차가 지금과 다름 |
| 429 | `TOO_MANY_ATTEMPTS` | 너무 많이 실패했거나 번호를 너무 자주 청함 |

## 2. 가입·로그인

`POST /api/auth/email-codes` → 204. 요청은 `{ "email": "…" }`. 이미 가입한 이메일이어도 응답은 같다.

`POST /api/auth/signup` → 201, 로그인된 상태가 되고 응답은 `GET /api/me`와 같다.

```json
{ "name": "김토익", "email": "learner@example.com", "password": "…", "emailCode": "123456", "consentVersion": "2026-12-v1", "aiConsent": true }
```

동의 문구에는 만 18세 이상이라는 확인이 들어 있다. 화면은 체크해야만 이 요청을 보낼 수 있게 한다 (D-021). `consentVersion`이 서버의 현재 문구 버전과 다르면 400 `INVALID_INPUT`.

`POST /api/auth/login` → 200, 응답은 `GET /api/me`와 같다. 요청은 `email`, `password`.

`POST /api/auth/logout` → 204

`POST /api/auth/password-resets` → 204. 요청은 `email`. 없는 이메일이어도 응답은 같다.

`PUT /api/auth/password-resets` → 204. 요청은 `email`, `emailCode`, `newPassword`. 그 계정의 세션을 모두 끊으므로 다시 로그인한다.

`GET /api/me` → 200

```json
{
  "accountId": 12,
  "name": "김토익",
  "role": "LEARNER",
  "aiConsent": true,
  "goal": { "targetScore": 700, "examDate": "2027-02-28", "dailyCount": null },
  "today": "2027-01-13",
  "demo": false
}
```

`accountId`는 본인의 번호다. 다시 로그인했을 때 같은 계정이면 고르던 답을 되살리는 데만 쓴다. `role`은 `LEARNER`, `CONTENT_ADMIN`, `OPS_ADMIN` 🟡. 목표를 정하기 전과 관리자는 `goal`이 `null`이다. `targetScore`와 `examDate`는 건너뛰면 `null`이다.

`PUT /api/me/goal` → 200. 학습자만 쓴다 (다른 역할은 403). 응답은 `GET /api/me`와 같다. 단계 M0, 요구 FR-ACC-003, 오류는 400 `INVALID_INPUT`.

```json
{ "targetScore": 700, "dailyCount": 20 }
```

- **바꾼 칸만 보낸다.** 보내지 않은 칸은 그대로 두고, `null`을 보내면 비운다. 두 기기에서 서로 다른 칸을 바꿔도 둘 다 남고, 같은 칸이면 나중 값이 남는다 (기획안 5-1). 처음 설정할 때 모두 건너뛰면 `{}`를 보낸다. 그 뒤 `goal`은 `null`이 아니라 칸이 모두 `null`인 값이라, 목표를 정하기 전과 구분된다.
- `targetScore`는 10~990 사이의 5의 배수, `examDate`는 오늘이나 그 뒤의 날짜(제안), `dailyCount`는 10·20·30이다. 모두 비울 수 있고, `dailyCount`가 `null`이면 학습 계획이 정한다.
- 저장하면 이번 주 계획을 다시 만든다. 화면은 이어서 `GET /api/me/plan`을 부른다. 오늘 세트를 이미 만들었으면 바꾼 하루 문제 수는 내일 세트부터 쓴다. 10을 골라도 첫 세트는 최소 20문제다.
- 시험일이 지나면 값은 그대로 주고, 계획은 시험일이 없는 것으로 만든다.

`PUT /api/me/ai-consent` → 200, 응답은 `GET /api/me`와 같다. 요청은 `{ "aiConsent": false }`.

## 3. 오늘의 학습

`POST /api/study/today` → 200. 요청 본문은 없다. 여러 번 불러도 같은 세트를 준다.

```json
{
  "date": "2027-01-13",
  "requestedCount": 20,
  "pickedBy": "AI",
  "weakTypes": [
    { "part": 5, "type": "전치사", "solved": 10, "correct": 4, "picked": 10 }
  ],
  "items": [
    {
      "itemId": 101,
      "part": 5,
      "group": null,
      "sentence": "The meeting will be held ------- Friday.",
      "choices": { "A": "on", "B": "in", "C": "at", "D": "of" },
      "result": null
    }
  ]
}
```

- `items`는 풀 순서대로다. `result`가 `null`인 첫 문제부터 이어 푼다. 이미 푼 문제의 `result`에는 아래 답 제출의 응답이 그대로 들어간다.
- **`result`가 `null`인 문제에는 정답, 해설, 해석, 유형을 넣지 않는다.** 유형도 힌트가 될 수 있다.
- `pickedBy`는 유형 구성을 누가 정했는지다: `AI`, `RULE`, `FREE`(자유 학습). `AI`일 때만 화면에 "AI가 구성한 학습"이라고 쓴다.
- `weakTypes`가 비어 있으면 아직 약한 유형을 찾는 중이거나 약한 유형이 없는 것이다. 어느 쪽인지는 `GET /api/me/progress`로 안다.
- `requestedCount`는 세트를 만들 때 정한 값이다. 나중에 하루 문제 수를 바꿔도 그대로다. 이번 주 계획의 값이고, 첫 세트는 최소 20이다.
- `choices`는 Part 2에서 3개다. `group`은 Part 5를 뺀 모든 파트에 있다(②). 모양은 그때 정하고, Part 5에서는 항상 `null`이다.
- 남은 문제가 모자라면 `items`가 `requestedCount`보다 적다. 하나도 없으면 빈 배열이다.

`POST /api/study/free` → 200. 응답은 위와 같고 `weakTypes`는 빈 배열이다. 같은 파트와 유형의 다 풀지 않은 오늘 세트가 있으면 그것을 주고, 다르면 새로 만든다. 넣을 문제가 없으면 `items`가 빈 배열이다.

```json
{ "part": 5, "type": "전치사" }
```

`type`이 `null`이면 그 파트 전체에서 고른다.

`POST /api/study/items/{itemId}/answer` → 200. 자유 학습도 같다.

```json
{ "choice": "B", "elapsedMs": 21500 }
```

```json
{
  "choice": "B",
  "correct": false,
  "answer": "A",
  "type": "전치사",
  "cause": "TRAP",
  "source": "PARTNER",
  "explanation": "요일 앞에는 on을 쓴다.",
  "translation": "회의는 금요일에 열린다.",
  "nextReviewDate": "2027-01-14"
}
```

- `elapsedMs`는 문제가 보인 때부터 걸린 시간이다. 모르면 `null`을 보낸다. 0 이하는 `null`로, 300000을 넘으면 300000으로 저장한다. 다시 보낸 요청의 시간은 버린다.
- `cause`는 `TRAP` `VOCA` `GRAMMAR` `RUSHED` `CONCEPT` `UNKNOWN`. 맞히면 `null`. 뜻은 기획안 5-5.
- 같은 답을 다시 보내면 처음 결과를 그대로 준다. 다른 답이면 409 `ALREADY_ANSWERED`. 검사 순서는 [D03](../02-planning/domains/D03_학습.md)에 있다.
- `source`는 `PARTNER`(협력 학원) 또는 `AI`(AI가 만들고 강사가 확인, ②).
- 자료에 해석이 없으면 `translation`은 `null`. 맞힌 문제는 `nextReviewDate`가 `null`.

## 4. 오답 복습

`GET /api/reviews/today` → 200

```json
{
  "items": [
    { "reviewId": 31, "round": 2, "sentence": "…", "choices": { "A": "…", "B": "…", "C": "…", "D": "…" } }
  ]
}
```

3장과 같이 풀기 전에는 정답, 해설, 해석, 유형을 넣지 않는다.

`POST /api/reviews/{reviewId}/answer` → 200. 받은 `round`를 그대로 보낸다.

```json
{ "round": 2, "choice": "A", "elapsedMs": 9800 }
```

- 응답은 3장의 답 제출과 같고 `cause`만 항상 `null`이다. 7일 뒤 복습까지 맞혀 끝나면 `nextReviewDate`가 `null`이다.
- 같은 `round`에 같은 답을 다시 보내면 처음 결과를 주고, 다른 답이면 409 `ALREADY_ANSWERED`. `round`가 지금과 다르거나 이미 끝난 복습이면 409 `REVIEW_ROUND_MISMATCH`.

## 5. 내 학습 현황과 AI 분석

`GET /api/me/progress` → 200

```json
{
  "types": [
    { "part": 5, "type": "전치사", "solved": 10, "correct": 4, "accuracy": 40, "change": -10, "weak": true },
    { "part": 5, "type": "시제", "solved": 3, "correct": 2, "accuracy": null, "change": null, "weak": false }
  ],
  "minSolved": 5,
  "initialDiagnosis": { "solved": 39, "required": 20 },
  "typeGroups": [
    { "code": "TG01", "name": "품사·문장 구조", "solved": 12, "correct": 9, "accuracy": 75 },
    { "code": "TG02", "name": "동사·준동사", "solved": 3, "correct": 2, "accuracy": null },
    { "code": "TG03", "name": "전치사·접속사", "solved": 10, "correct": 4, "accuracy": 40 },
    { "code": "TG04", "name": "어휘·표현", "solved": 14, "correct": 11, "accuracy": 79 }
  ],
  "levels": [ { "part": 5, "level": 3 } ],
  "causes": [ { "cause": "TRAP", "count": 4 }, { "cause": "RUSHED", "count": 2 } ],
  "solvedThisWeek": 34,
  "studySecondsToday": 780,
  "studySecondsThisWeek": 3120,
  "studyDates": ["2027-01-11", "2027-01-12"],
  "estimatedScore": { "status": "NOT_READY", "missing": ["LC", "PART6", "PART7"], "lc": null, "rc": null, "total": null }
}
```

- `solved`와 `correct`는 최근 첫 풀이 20문제까지만 센다. `minSolved`보다 적게 푼 유형은 `accuracy`가 `null`이다.
- `change`는 지난주가 끝났을 때의 정답률과 지금의 차이(%p)다. 비교할 수 없으면 `null`.
- `initialDiagnosis`는 첫 진단이다. `solved`는 지금까지의 첫 풀이 수(오늘의 학습, 자유 학습, 짧은 진단)이고, 숨긴 문제도 센다(제안). 이 수가 `required`보다 적으면 유형 묶음의 결과를 보이지 않는다.
- `typeGroups`는 첫 결과의 유형 묶음 네 개이고 늘 모두 준다. `solved`와 `correct`는 `types`와 같은 풀이를 묶음별로 더한 값이고, `minSolved`보다 적으면 `accuracy`가 `null`이다. 화면은 "아직 확인 중"이라고 표시하고 "약한 유형"이라고 부르지 않는다 (D-045, D-058).
- `causes`는 첫 풀이만 센다. 알 수 없는 원인을 학습자가 골랐으면 고른 원인으로 세고, 건너뛰었으면 `UNKNOWN`으로 센다. 숨긴 문제와 "모르겠어요"는 세지 않는다. 처음 붙은 원인은 그대로 두고 고른 값은 따로 저장한다.
- 한 주는 월요일에 시작한다 🟡. `studyDates`는 최근 30일.
- `estimatedScore`는 ①에서 항상 `NOT_READY`다. `READY`가 되면 `lc`·`rc`·`total`에 `{ "min": 300, "max": 350 }`처럼 범위를 준다 (기획안 5-12).

`GET /api/me/analysis` → 200. 학습자만 쓰고 본인 것만 나온다. 단계 M0 예시·M1, 요구 FR-AI-001. 따로 있는 오류는 없다.

```json
{
  "date": "2027-01-13",
  "status": "READY",
  "summary": "전치사에서 시간 표현을 자주 헷갈리고 있어요.",
  "points": [
    { "part": 5, "type": "전치사", "finding": "빨리 고른 문제에서 많이 틀렸어요.", "action": "빈칸 뒤의 시간 표현을 먼저 확인해 보세요.",
      "lesson": { "lessonId": 7, "title": "시간 전치사" }, "wrongAnswerIds": [91, 94] }
  ]
}
```

| `status` | 뜻 | 화면 |
| --- | --- | --- |
| `NONE` | 만든 분석이 하나도 없다. 5문제 이상 푼 유형이 없거나 아직 끝난 세트가 없다 | "아직 약한 유형을 찾는 중이에요" |
| `PENDING` | 만드는 중 | "분석하고 있어요". 2초마다 다시 묻고 20초가 지나면 멈춘다 |
| `READY` | AI가 쓰고 서버의 검사를 통과한 글 | "AI 분석"이라고 표시하고 틀릴 수 있다고 알린다 |
| `FALLBACK` | 정해진 문장. 동의하지 않았거나 AI를 쓰지 못했다 | "기본 분석"이라고 쓰고 정해진 문장이라고 알린다 |

- M0의 문장은 미리 써 둔 것이므로 상태와 상관없이 "예시"라고 함께 표시한다.
- `date`는 분석한 세트의 날짜다. 가장 최근 것을 주므로 오늘 것인지 화면이 확인한다. `NONE`이면 `date`와 `summary`는 `null`, `points`는 빈 배열이다. `PENDING`이면 `summary`가 `null`, `points`가 빈 배열이다.
- `lesson`은 그 유형의 개념 자료이고 없으면 `null`. `wrongAnswerIds`는 분석한 세트에서 그 유형을 틀린 본인의 답 번호이고, 이미 채점한 것만 있다. 둘 다 서버가 붙인다 (D-022). 화면은 `GET /api/lessons/{lessonId}`와 `GET /api/answers/{answerId}`로 연다.
- AI가 정한 다음 구성(`next`)은 응답에 넣지 않는다. M1의 세트는 규칙으로 고른다 (D-039).
- 실패 이유는 응답에 넣지 않는다. 동의하지 않은 것은 `GET /api/me`의 `aiConsent`로 안다. 규칙은 [D05](../02-planning/domains/D05_AI분석.md)에 있다.
- 오늘 결과의 맞힌 수와 틀린 문제는 `POST /api/study/today`의 `result`로, 유형 묶음은 `GET /api/me/progress`의 `typeGroups`로 보인다.

### 푼 문제 다시 보기 (M1)

학습자만 쓰고 본인 것만 나온다. 첫 풀이만 있다. 요구 FR-LRN-015.

`GET /api/answers?wrongOnly=true&page=0&size=20` → 200. 쪽을 나누는 목록이고 최근에 푼 것부터다. `wrongOnly`를 넣지 않으면 모두 준다. `true`면 채점 제외인 문제는 뺀다. 오류는 400 `INVALID_INPUT`.

```json
{
  "items": [
    { "answerId": 91, "part": 5, "type": "전치사", "sentence": "The meeting will be held ------- Friday.", "choice": "B", "correct": false, "excluded": false, "answeredAt": "2027-01-13T09:12:30+09:00" }
  ],
  "page": 0,
  "hasNext": false
}
```

`GET /api/answers/{answerId}` → 200. 없거나 남의 것이면 404.

```json
{
  "answerId": 91,
  "part": 5,
  "group": null,
  "sentence": "The meeting will be held ------- Friday.",
  "choices": { "A": "on", "B": "in", "C": "at", "D": "of" },
  "excluded": false,
  "reported": false,
  "answeredAt": "2027-01-13T09:12:30+09:00",
  "result": {
    "answerId": 91,
    "choice": "B",
    "correct": false,
    "answer": "A",
    "type": "전치사",
    "cause": "TRAP",
    "elapsedMs": 21500,
    "source": "PARTNER",
    "explanation": "요일 앞에는 on을 쓴다.",
    "choiceReasons": { "B": "in은 월이나 연도 앞에 쓴다.", "C": "at은 시각 앞에 쓴다.", "D": "of는 때를 나타내지 않는다." },
    "translation": "회의는 금요일에 열린다.",
    "nextReviewDate": "2027-01-14"
  }
}
```

- `result`는 답 제출의 응답과 같은 모양이다. 해설을 고쳤으면 고친 해설을, `nextReviewDate`는 지금의 다음 복습일을 준다. 복습할 것이 없으면 `null`이다.
- 숨긴 문제도 볼 수 있다. `excluded`가 `true`이고 화면은 "채점 제외"로 보인다.
- `reported`는 본인이 이 문제의 오류를 이미 알렸는지다.

### 문제 오류 알리기 (M0은 화면만, M1)

`POST /api/answers/{answerId}/report` → 200. 학습자가 채점한 문제에만 쓴다. 없거나 남의 답이면 404, 이유가 틀리면 400 `INVALID_INPUT`. 요구 FR-ETC-003.

```json
{ "reason": "WRONG_ANSWER" }
```

```json
{ "reason": "WRONG_ANSWER", "reportedAt": "2027-01-13T09:15:00+09:00" }
```

- `reason`은 `WRONG_ANSWER`(정답이 틀림) `WRONG_EXPLANATION`(해설이나 해석이 틀림) `TYPO`(오타) `OTHER`(그 밖). 글은 받지 않는다. 개인정보가 섞여 들어오지 않게 하기 위해서다.
- 한 사람이 같은 문제에 한 번이다(제안). 다시 보내면 이유가 달라도 처음 접수한 것을 준다. 처리 결과는 알리지 않는다.
- M0의 화면은 이 API를 부르지 않고 "접수됐어요"만 보인다.

## 6. 학습 계획과 개념 자료

학습자만 쓴다. 다른 역할은 403이다.

| API | 하는 일 | 단계 | 이 API의 오류 | 요구 |
| --- | --- | --- | --- | --- |
| `GET /api/me/plan` | 이번 주 계획. 없으면 만든다 | M0 | - | FR-LRN-010 |
| `GET /api/lessons/today` | 약한 유형의 개념 자료 | M0 홈의 칸만, M1 | - | FR-LRN-011 |
| `GET /api/lessons/{lessonId}` | 개념 자료 하나 | M1 | 404 | FR-LRN-011 |

`GET /api/me/plan` → 200

```json
{
  "weekStart": "2027-01-11",
  "dailyCount": 20,
  "chosenByLearner": false,
  "decidedBy": "RULE",
  "focusTypes": [ { "part": 5, "type": "전치사" } ],
  "wordCount": 10,
  "countedThisWeek": 34,
  "targetThisWeek": 140,
  "achievementRate": 24,
  "comment": { "status": "FALLBACK", "message": "이번 주는 전치사에 집중해요.", "tips": [] }
}
```

- `countedThisWeek`는 **목표 인정량**이다. 자유 학습과 짧은 진단을 넣지 않는다. 이 둘까지 센 푼 문제 수는 5장 `progress`의 `solvedThisWeek`다.
- `targetThisWeek`는 이번 주 목표, `achievementRate`는 주간 달성률(%)이다. 목표가 0이면 `achievementRate`는 `null`(미산정)이다. 산식은 기획안 5-7에 있다.
- `focusTypes`는 약한 유형(10문제부터) 최대 2개다. 비어 있으면 "여러 유형 고르게"라고 보인다.
- `decidedBy`는 M1에서 항상 `RULE`이다. `AI`는 AI의 조정을 켠 뒤에만 나온다 (D-056). `chosenByLearner`가 `true`면 학습자가 직접 고른 하루 문제 수다.
- `comment.status`의 뜻은 분석과 같고 `NONE`은 없다. M1은 계획에 AI를 부르지 않으므로 항상 `FALLBACK`이고 `message`는 정해진 문장이다. 점수가 오른다고 쓰지 않는다.

`GET /api/lessons/today` → 200. 약한 유형의 자료가 없으면 빈 배열이고 화면은 그 칸을 숨긴다.

```json
{ "items": [ { "lessonId": 7, "part": 5, "type": "전치사", "title": "시간 전치사", "body": "…" } ] }
```

`GET /api/lessons/{lessonId}` → 200. 응답은 위 `items`의 하나와 같다. 없거나 숨긴 자료면 404. 본문은 글자로만 그린다.

## 8. 콘텐츠 관리자

모두 콘텐츠 관리자만 쓴다. 로그인 안 함은 401, 학습자와 운영 관리자는 403이다. 행위별 권한과 남길 기록은 [업무분석_백오피스](../02-planning/업무분석_백오피스.md) 2장에 있다. **어느 응답에도 학습자 한 명의 풀이, 이름, 이메일이 없다** (D-025). 운영 관리자의 API는 M2에 정한다.

| API | 하는 일 | 단계 | 이 API의 오류 | 요구 |
| --- | --- | --- | --- | --- |
| `GET /api/admin/questions` | 문제 목록 | M0 | 400 | FR-CNT-004 |
| `GET /api/admin/questions/{questionId}` | 문제 하나와 정답, 해설 | M0 | 404 | FR-CNT-004 |
| `PATCH /api/admin/questions/{questionId}` | 숨기기, 다시 공개 | M0 | 400, 404, 409 `INVALID_QUESTION_STATUS` | FR-CNT-004 |
| `GET /api/admin/question-stock` | 안 푼 문제 수 | M0 | - | 새 기능 (B-09) |
| `PUT /api/admin/questions/{questionId}/explanation` | 해설 고치기 | M1 | 400, 404, 409 `INVALID_QUESTION_STATUS` | 새 기능 (B-04) |
| `PUT /api/admin/questions/{questionId}/replacement` | 고친 문제로 바꾸기 | M1 | 400, 404, 409 `INVALID_QUESTION_STATUS` | 새 기능 (B-05) |
| `POST /api/admin/questions/import` · `words/import` · `lessons/import` | 파일 등록 | M1 | 400, 413 `FILE_TOO_LARGE` | FR-CNT-001~003 |
| `GET /api/admin/words` · `lessons` | 어휘, 개념 자료 목록 | M1 | 400 | FR-CNT-002, 003 |
| `PATCH /api/admin/words/{wordId}` · `lessons/{lessonId}` | 어휘, 개념 자료 숨기기와 다시 공개 | M1 | 400, 404, 409 `INVALID_QUESTION_STATUS` | FR-CNT-002, 003 |
| `GET /api/admin/question-reports` | 접수된 문제 오류 | M1 | 400 | FR-ETC-003 |
| `POST /api/admin/question-reports/{questionId}/close` | 문제 오류 닫기 | M1 | 400, 404, 409 `INVALID_QUESTION_STATUS` | FR-ETC-003 |

400은 모두 `INVALID_INPUT`이다. `INVALID_QUESTION_STATUS`는 문제뿐 아니라 단어, 개념 자료, 문제 오류에도 쓴다. 지금 상태에서 할 수 없는 변경이라는 뜻이다.

### 8-1. 문제 목록과 숨기기

`GET /api/admin/questions?part=5&type=전치사&status=PUBLISHED&page=0&size=20` → 200. 거르는 값은 모두 넣지 않아도 된다. 최근에 등록한 것부터다.

```json
{
  "items": [
    { "questionId": 301, "code": "FAKE-0301", "part": 5, "type": "전치사", "level": 3, "source": "PARTNER", "status": "PUBLISHED", "sentence": "The meeting will be held ------- Friday.", "openReportCount": 2 }
  ],
  "page": 0,
  "hasNext": false
}
```

- `status`는 `PUBLISHED` `HIDDEN`. `DRAFT`와 `REJECTED`는 AI 문제가 생기는 M2부터 나온다.
- 문제를 한꺼번에 내려받는 API는 만들지 않는다. 목록에는 정답과 해설을 넣지 않는다.

`GET /api/admin/questions/{questionId}` → 200

```json
{
  "questionId": 301,
  "code": "FAKE-0301",
  "part": 5,
  "type": "전치사",
  "level": 3,
  "source": "PARTNER",
  "status": "HIDDEN",
  "sentence": "The meeting will be held ------- Friday.",
  "choices": { "A": "on", "B": "in", "C": "at", "D": "of" },
  "answer": "A",
  "explanation": "요일 앞에는 on을 쓴다.",
  "choiceReasons": { "B": "in은 월이나 연도 앞에 쓴다.", "C": "at은 시각 앞에 쓴다.", "D": "of는 때를 나타내지 않는다." },
  "translation": "회의는 금요일에 열린다.",
  "provider": "가짜 제공처",
  "permissionStatus": "ALLOWED",
  "hidden": { "reasonCode": "WRONG_ANSWER", "reason": "보기 두 개가 정답이 됨", "at": "2027-01-13T10:00:00+09:00" },
  "replacementCode": null,
  "solvedCount": 12,
  "openReportCount": 2,
  "version": 3
}
```

- `hidden`은 공개된 문제면 `null`이다. `solvedCount`는 푼 사람의 수이고 누구인지는 알리지 않는다. 이 값과 8-2의 수는 풀이 기록을 가진 학습 쪽이 계산해 준다. 방법은 D02에서 정한다.
- `permissionStatus`는 `UNCHECKED`(확인 전) `ALLOWED`(허용) `STOPPED`(중지).
- `version`은 문제가 바뀔 때마다 1씩 는다. 해설을 고칠 때 보낸다.

`PATCH /api/admin/questions/{questionId}` → 200. 응답은 위와 같다.

```json
{ "status": "HIDDEN", "reasonCode": "WRONG_ANSWER", "reason": "보기 두 개가 정답이 됨" }
```

- `status`는 `HIDDEN`(숨기기) 또는 `PUBLISHED`(다시 공개). 이미 그 상태면 409이고 기록을 남기지 않는다.
- `reasonCode`는 숨길 때 꼭 넣는다: `WRONG_ANSWER`(정답 오류) `WRONG_CONTENT`(그 밖의 내용 오류) `RIGHTS`(권리 확인) `OTHER`. 다시 공개할 때는 넣지 않는다. `reason`은 둘 다 꼭 넣고 200자까지다.
- 고친 문제로 바꾼 옛 문제는 다시 공개할 수 없다(409). 같은 문제가 두 번 나오기 때문이다.
- 숨기면 새 세트와 복습에서 바로 빠진다. 푼 기록은 남는다 (D-042). 화면은 확인창을 먼저 보인다.

### 8-2. 안 푼 문제 수

`GET /api/admin/question-stock` → 200

```json
{
  "activeLearnerCount": 24,
  "items": [ { "part": 5, "type": "전치사", "level": 3, "publishedCount": 40, "lowUnsolvedAverage": 8 } ]
}
```

- 유형과 난이도마다 한 줄이다. 공개된 문제가 0개인 칸도 준다.
- 안 푼 문제는 학습자마다 다르다. `lowUnsolvedAverage`는 **최근 7일에 학습한 사람 가운데 적게 남은 다섯 사람의 평균**(소수점 아래는 버림)이다(제안). 학습한 사람이 5명보다 적으면 `null`이다. 한 사람의 값을 주면 그 사람이 몇 문제를 풀었는지 드러나기 때문이다 (D-025).
- M0은 가짜 수를 보이고, 가상 학습자의 수와 상관없이 값을 채운다.
- 모자란다고 볼 기준 개수는 정하지 않았으므로 화면은 적은 것부터 보인다.

### 8-3. 해설 고치기와 문제 바꾸기

`PUT /api/admin/questions/{questionId}/explanation` → 200. 응답은 문제 하나와 같다.

```json
{ "explanation": "요일과 날짜 앞에는 on을 쓴다.", "translation": "회의는 금요일에 열린다.", "reason": "설명을 더함", "version": 3 }
```

- 해설과 해석만 고친다. 문장, 보기, 정답을 고치는 API는 없다. `explanation`과 `reason`은 비울 수 없고 `translation`은 `null`이 될 수 있다.
- 공개된 문제만 고친다. 숨긴 문제이거나 `version`이 지금과 다르면 409다. 두 사람이 함께 고칠 때 나중 사람이 앞의 것을 덮지 않게 한다. 화면은 고치던 글을 남긴 채 지금 해설을 다시 불러와 함께 보인다.

`PUT /api/admin/questions/{questionId}/replacement` → 200. 정답이 틀린 문제를 고친 새 문제와 잇는다. 응답은 문제 하나와 같다.

```json
{ "replacementCode": "FAKE-0412" }
```

- 옛 문제는 `WRONG_ANSWER`나 `WRONG_CONTENT`로 숨긴 것이어야 하고, 아니면 409다. 새 문제는 공개된 같은 파트의 문제여야 하고, 아니거나 없는 번호면 400(`fields`의 `replacementCode`)이다. 새 문제 하나는 옛 문제 하나에만 잇는다. 이미 다른 문제와 이은 번호도 400이다.
- 이으면 남은 복습이 새 문제로 넘어간다. 학습 쪽이 오늘 복습을 고를 때 연결을 보고 넘긴다 (이벤트스토밍 13장). 단계와 다음 복습일은 그대로 두고, 새 문제를 이미 푼 사람의 복습은 넘기지 않고 끝낸다(제안).
- 이미 이었는지를 새 문제의 상태보다 먼저 본다. 같은 번호를 다시 보내면 처음 결과를 준다. 이은 뒤에는 다른 번호로 바꿀 수 없다(409).

### 8-4. 파일 등록과 어휘·개념 자료

`POST /api/admin/questions/import` → 200. `multipart/form-data`의 `file`에 UTF-8 CSV 하나를 넣는다. 어휘와 개념 자료도 같다.

```json
{ "fileName": "fake-questions.csv", "importedCount": 100, "importedAt": "2027-01-13T10:20:00+09:00" }
```

- 칸은 기획안 6장과 같고, 거기서 이름을 정하지 않은 칸은 이렇게 받는다. 보기별 오답 이유는 `reason_a`~`reason_d`(정답 보기는 비움), 제공처는 `provider`, 허락 상태는 `permission_status`로 받는다. 이 둘은 자료마다 저장하므로(D-052) 어휘와 개념 자료에도 꼭 있어야 한다. `permission_status`는 `확인 전` `허용` `중지`이고 **`허용`이 아닌 줄이 있으면 등록을 거절한다.**
- 한 줄이라도 틀리면 하나도 저장하지 않고 400으로 틀린 줄을 모두 준다. 줄의 모양은 1장의 예시와 같다.
- 등록하면 바로 공개된다(D-041). 다음에 만드는 세트부터 나온다. 내용이 모두 같은 파일을 다시 올리면 처음 결과를 준다.

`GET /api/admin/words?status=PUBLISHED&page=0&size=20` → 200. 최근에 등록한 것부터다.

```json
{ "items": [ { "wordId": 501, "word": "postpone", "meaning": "미루다", "example": "They postponed the meeting.", "exampleMeaning": "그들은 회의를 미뤘다.", "level": 2, "status": "PUBLISHED" } ], "page": 0, "hasNext": false }
```

`GET /api/admin/lessons`도 같고 `items`는 `lessonId` `part` `type` `title` `body` `status`다.

`PATCH /api/admin/words/{wordId}`와 `PATCH /api/admin/lessons/{lessonId}` → 200. 요청은 `{ "status": "HIDDEN", "reason": "뜻이 틀림" }`이고 응답은 목록의 하나와 같다. `reason`은 꼭 넣는다. 이미 그 상태면 409다. 고치는 화면은 M2다.

### 8-5. 문제 오류 처리

`GET /api/admin/question-reports?status=OPEN&page=0&size=20` → 200. 같은 문제에 온 것은 한 줄로 묶고, 오래 기다린 것부터 준다. 알린 사람은 보이지 않는다.

```json
{
  "items": [
    { "questionId": 301, "code": "FAKE-0301", "part": 5, "type": "전치사", "sentence": "The meeting will be held ------- Friday.", "questionStatus": "PUBLISHED", "reasons": { "WRONG_ANSWER": 2 }, "firstReportedAt": "2027-01-13T09:15:00+09:00", "lastReportId": 88, "result": null }
  ],
  "page": 0,
  "hasNext": false
}
```

`POST /api/admin/question-reports/{questionId}/close` → 204

```json
{ "result": "HIDDEN", "lastReportId": 88 }
```

- `result`는 `HIDDEN`(숨김) `EXPLANATION_FIXED`(해설 고침) `NO_PROBLEM`(문제없음). 숨기기와 해설 고치기를 **먼저** 하고 닫는다. 숨기지 않은 문제를 `HIDDEN`으로 닫으면 409다.
- 목록에서 받은 `lastReportId`를 그대로 보낸다. 그 문제에 접수된 번호가 아니면 400이다. 그 번호까지 온 것만 닫는다. 화면을 보는 사이에 새로 온 것은 열린 채로 남는다. 닫을 것이 없으면 409다.
- `status`는 `OPEN` 또는 `CLOSED`. `reasons`는 그 상태의 것만 센다. `CLOSED`는 최근에 닫은 것부터이고, 여러 번 닫았으면 `result`는 마지막 처리 결과다.

## 9. 아직 정하지 않은 것

- 비밀번호 변경, 운영 관리자(M2), 실제 성적 입력, 음원·지문 묶음의 값. 맡은 사람이 구현을 시작할 때 이 문서에 더한다.
- 이 문서의 CSRF 쿠키 방식은 스캐폴딩 때 실제로 되는지 확인한다.

## 수정 기록

| 날짜 | 바꾼 내용 | 이슈 |
| --- | --- | --- |
| 2026-12-28 | 목표(바꾼 칸만 저장), AI 분석, 학습 계획을 고치고 내 학습 현황에 유형 묶음과 첫 진단을 더함. 푼 문제 다시 보기, 문제 오류 알리기, 8장 콘텐츠 관리자를 더함. 계획은 규칙으로 정하는 예시로 바꾸고(D-056) `solvedThisWeek`를 `countedThisWeek`로 바꿈 | #34 |
| 2026-12-24 | 반 코드를 없애고 이메일 확인·재설정·자유 학습 추가, `pickedBy`·`decidedBy`·`source` 추가(D-023~D-029), 분석 응답에 `lesson`·`wrongAnswerIds` 추가, 수정 기록 추가, 새 폴더 구조에 맞춤 | #10 |
| 2026-12-24 | 요구 기능을 모두 범위에 넣고, 12/31까지는 프로토타입만 만들도록 단계와 일정을 바꿈 | #8 |
| 2026-12-24 | 처음 작성 | #6 |
