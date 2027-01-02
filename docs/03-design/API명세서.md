# API 명세서

> 근거가 되는 결정은 팀이 합의했다 (결정기록). **(제안)** 과 🟡가 붙은 것은 아직 제안이다.
> 백엔드와 프론트엔드가 **동시에 시작할 수 있도록** 공통 규칙과 핵심 API의 값만 정한다. 나머지 API는 [도메인 문서](../02-planning/domains/README.md)의 표를 보고, 구현한 뒤에는 springdoc 명세가 원본이다. 바꾸면 같은 PR에서 이 문서도 고친다.

## 1. 공통 규칙

모든 API가 따른다. 2장부터는 여기와 다른 것만 적는다.

### 1-1. 요청과 응답

- 주소는 `/api`로 시작하고 JSON을 쓴다(파일 등록만 `multipart/form-data`). 이름은 `camelCase`.
- 로그인은 세션 쿠키로 한다. 프론트엔드는 토큰을 저장하지 않는다.
- **CSRF:** `GET`이 아닌 요청에는 `XSRF-TOKEN` 쿠키의 값을 `X-XSRF-TOKEN` 헤더에 넣는다. 화면을 열면 `GET /api/me`를 먼저 부르고, 서버는 401일 때도 이 쿠키를 준다. 쿠키의 값은 따로 보관하지 않고 요청마다 읽는다. 로그인과 로그아웃을 하면 값이 바뀌므로 `GET /api/me`를 다시 부른다.
- **저절로 보내는 요청:** 사용자가 누르지 않았는데 화면이 뒤에서 저절로 보내는 요청에는 `X-Background: true` 헤더를 넣는다. 서버는 이 요청을 쓴 것으로 보지 않아 로그인이 이어지는 시간을 늘리지 않는다 (D-098, [D01](../02-planning/domains/D01_계정.md)). 앱을 열 때 부르는 `GET /api/me`에는 넣지 않는다.
- 성공하면 응답에 값을 바로 넣는다. `data` 같은 칸으로 한 번 더 감싸지 않는다.

  | 상태 | 언제 |
  | --- | --- |
  | 200 | 조회, 저장. 여러 번 불러도 같은 것을 주는 세트 만들기도 200이다 |
  | 201 | 가입 |
  | 204 | 돌려줄 값이 없음. 본문이 비어 있다 |

- 요청에 모르는 칸이 있으면 무시한다. 가입 요청에 역할을 넣어도 학습자가 된다.
- 고를 수 있는 값은 `LEARNER`처럼 대문자로 쓴다. 문제의 유형 이름만 우리말 그대로 쓴다.
- 모든 응답의 `X-Request-Id` 헤더에 요청 번호가 있다. 문의를 받으면 이 번호로 로그를 찾는다 ([아키텍처](../01-overview/아키텍처.md) 5장).
- 모든 응답의 `Date` 헤더는 서버 시각이다. 종료 알림이 휴대폰 시계와의 차이를 구할 때 쓴다 ([화면설계](화면설계.md) 3-2).

### 1-2. 목록

- 쪽을 나누는 목록은 `?page=0&size=20`으로 부르고 `{ "items": [], "page": 0, "hasNext": false }`로 받는다. `size`는 최대 50.
- `page`는 0부터다. 넣지 않으면 `page`는 0, `size`는 20이다. `page`가 음수이거나 `size`가 1~50 밖이면 400 `INVALID_INPUT`.
- 결과가 없거나 끝을 지난 쪽이면 404가 아니라 빈 `items`와 `hasNext: false`를 준다.
- 순서는 서버가 정하고, 값이 같으면 번호가 큰 것을 먼저 둔다. 부를 때마다 순서가 바뀌지 않게 하기 위해서다.
- 전체 개수는 주지 않는다. 쪽을 나누지 않는 목록은 `page`와 `hasNext`가 없고, 화면에 필요한 다른 수는 그 API에서 더한다.

### 1-3. 날짜와 시각

- 날짜는 `2027-01-13`, 시각은 `2027-01-13T09:00:00+09:00`. "오늘"은 서버가 준 날짜를 쓴다.
- 날짜는 모두 KST다. 어느 날의 답인지는 **서버가 답을 받은 시각**으로 정한다. 00:00:00부터 다음 날이고 유예는 없다 (D-054).
- 걸린 시간은 이름 끝에 단위를 붙인다: `elapsedMs`(밀리초), `studySecondsToday`(초).

### 1-4. 값이 없을 때

- 응답의 칸은 빼지 않는다. 값이 없으면 `null`, 목록이 비었으면 `[]`다.
- **예외: 답을 내기 전에는 정답, 해설, 해석, 유형, 보기별 오답 이유의 칸 자체를 넣지 않는다.** `"answer": null`도 안 된다. 어휘 테스트도 같다. 한 세트에 이미 답을 낸 문제가 섞여 있으면 그 문제에만 넣는다. 복습과 미리 풀기는 전에 푼 문제여도 **이번 답을 내기 전에는** 넣지 않는다 (개발규칙 1-1).

  ```json
  { "itemId": 101, "part": 5, "group": null, "sentence": "The meeting will be held ------- Friday.", "choices": { "A": "on", "B": "in", "C": "at", "D": "of" }, "excluded": false, "result": null }
  ```

- 0과 `null`은 다르다. 0은 계산했더니 0인 것이고 `null`은 계산하지 않은 것이다. 표본 부족과 미산정처럼 까닭을 화면에 보여야 하면 서버가 까닭을 알리는 칸을 함께 준다 (기획안 5-3).
- 요청에서 꼭 필요한 칸이 없으면 400 `INVALID_INPUT`이다.
- **JSON 본문에서 형식이 다른 값은 바꿔 읽지 않고 400 `INVALID_INPUT`이다** (제안). 정수 칸의 `700.9`와 `"12"`, 글자 칸의 `1`과 `true`, 날짜 칸의 `""`와 `[2099,1,13]`, 시각 칸의 `1`, UUID 칸의 `""`, `choice`처럼 정해진 값만 받는 칸의 `1`이 그렇다. 모든 API가 같다.

### 1-5. 같은 요청이 두 번 올 때

연결이 끊기면 화면은 같은 요청을 다시 보낸다. 아래 표의 요청은 서버가 한 번만 저장하고 다시 온 것에는 표의 결과를 준다. 표에 없는 요청(숨기기, 인증번호 요청 등)은 1-6의 오류를 따른다. 이미 저장된 답인지를 날짜보다 먼저 보므로, 자정 전에 저장된 답은 자정 뒤에 다시 보내도 처음 결과를 받는다.

| 요청 | 무엇이 같으면 같은 요청인가 | 다시 오면 | 내용이 다르면 |
| --- | --- | --- | --- |
| 답 제출, 어휘 답 제출 | `itemId` | 처음 결과 | 409 `ALREADY_ANSWERED` |
| 복습 제출 | `reviewId`, `round` | 처음 결과 | 409 `ALREADY_ANSWERED` |
| 미리 풀기 제출 | `reviewId`, `attemptId` | 처음 결과 | 409 `ALREADY_ANSWERED` |
| 원인 고르기 | `answerId` | 처음 결과 | 409 `ALREADY_ANSWERED` |
| 오늘의 학습, 어휘 테스트 열기 | 학습자, 날짜 | 같은 세트 | - |
| 자유 학습 열기 | 학습자, 날짜, 파트, 유형. 다 풀지 않은 세트가 있을 때 | 같은 세트 | 새 세트 |
| 짧은 진단 열기 | 학습자, 날짜. 다 풀지 않은 진단 세트가 있을 때 | 같은 세트 | - |
| 이번 주 계획 열기 | 학습자, 주 | 같은 계획 | 목표가 바뀌었으면 새 계획 |
| 문제 오류 알리기 | 학습자, 문제 | 처음 접수한 결과 | 처음 접수한 것을 그대로 둔다 |
| 고친 문제로 바꾸기 | `questionId` | 처음 결과 | 409 `INVALID_QUESTION_STATUS` |
| 파일 등록 | 자료 종류, 파일의 내용 전체. **등록에 성공한 것만** | 처음 결과 | 이미 있는 번호가 있으면 400 |
| 목표 저장 | - | 같은 값을 다시 저장한다 | **보낸 칸만** 바꾼다. 같은 칸이면 나중 값이 남는다 |
| AI 분석 동의 저장 | - | 바꾸지 않고 200을 준다 | 나중 값으로 바꾼다. 켤 때 문구 버전이 다르면 400 (2장, 제안) |

- 목표를 저장할 때 화면은 바꾼 칸만 보낸다. 칸이 없으면 그대로 두고, `null`이면 비운다. 두 기기에서 서로 다른 칸을 바꿔도 둘 다 남는다 (기획안 5-1).
- `attemptId`는 화면이 문제를 보일 때 만드는 UUID다. 미리 풀기는 회차가 없고 같은 문제를 여러 번 풀 수 있어, 이 값으로 다시 보낸 것과 새로 푼 것을 가른다. 다시 보낼 때는 같은 값을 쓴다.
- 처음에 저장한 `elapsedMs`를 쓰고, 다시 온 요청의 시간은 버린다.
- 가입과 비밀번호 재설정은 처음 요청이 성공했으면 인증번호가 이미 쓰여, 다시 보내면 400 `INVALID_EMAIL_CODE`가 온다. 응답을 못 받은 화면은 다시 보내지 않고, 방금 정한 이메일과 비밀번호로 로그인해 보게 한다. 세션 쿠키도 그 응답에 실려 오므로 `GET /api/me`로는 성공했는지 알 수 없다.

### 1-6. 오류 응답

```json
{ "code": "ALREADY_ANSWERED", "message": "이미 답을 낸 문제예요.", "fields": [] }
```

`fields`는 400에서만 채운다: `[{ "name": "email", "message": "이메일 형식이 아니에요." }]`. 화면은 `message`가 아니라 `code`로 동작을 나눈다.

| 상태 | `code` | 언제 | 화면이 할 일 |
| --- | --- | --- | --- |
| 400 | `INVALID_INPUT` | 값이 틀림 | `fields`의 글을 그 칸 아래에 보인다. 입력한 값은 지우지 않는다 |
| 400 | `INVALID_EMAIL_CODE` · `EXPIRED_EMAIL_CODE` | 메일의 인증번호가 틀림(5번 틀려 못 쓰게 된 것 포함) · 번호는 맞지만 만료됨 | 번호 칸 아래에 알리고 [다시 받기]를 보인다 |
| 401 | `UNAUTHENTICATED` | 로그인 안 함, 세션 끝남 | 로그인 화면으로 보내고, 로그인하면 보던 화면으로 돌아온다. 같은 계정이면 고르던 답을 되살린다 |
| 401 | `LOGIN_FAILED` | 이메일이나 비밀번호가 틀림 (어느 쪽인지 알리지 않음) | 로그인 화면에 그대로 두고 알린다 |
| 403 | `FORBIDDEN` | 역할이 다름 | 볼 수 없는 화면이라고 알리고 자기 역할의 첫 화면으로 보낸다 |
| 403 | `CSRF_INVALID` | CSRF 토큰이 없거나 틀림 | `GET /api/me`로 쿠키를 새로 받고 **한 번만** 다시 보낸다 |
| 404 | `NOT_FOUND` | 없음, 남의 것 | 찾을 수 없다고 알리고 앞 화면으로 보낸다. 남의 것이라는 말은 쓰지 않는다 |
| 409 | `EMAIL_TAKEN` | 번호를 받은 사이에 같은 이메일로 먼저 가입함 | 로그인 화면으로 안내한다 |
| 409 | `INVALID_QUESTION_STATUS` | 문제, 단어, 개념 자료, 문제 오류의 지금 상태에서 할 수 없는 변경 (D02) | 이미 바뀌었다고 알리고 다시 불러온다. 고치던 글은 남긴다 |
| 409 | `ALREADY_ANSWERED` | 이미 낸 문제에 다른 답 | 세트와 어휘는 다시 불러와 처음 낸 답과 채점을 보인다. 복습과 미리 풀기는 이미 냈다고 알리고 목록을 다시 불러온다 |
| 409 | `QUESTION_HIDDEN` | 연 뒤에 숨겨진 문제에 새 답. 저장하지 않는다 (D-042) | 빠진 문제라고 알리고, 세트나 복습을 다시 불러와 다음 문제로 간다 |
| 409 | `SET_CLOSED` | 날짜가 바뀐 세트에 새 답 | "날짜가 바뀌었어요"라고 알리고 오늘 세트를 불러온다 |
| 409 | `REVIEW_NOT_DUE` · `REVIEW_ROUND_MISMATCH` | 복습일 전 · 회차가 지금과 다름 | 복습 목록을 다시 불러온다. 복습일 전이면 미리 풀기로 안내한다 |
| 409 | `REVIEW_ALREADY_DUE` | 미리 풀기를 냈는데 복습일이 이미 됨. 저장하지 않는다 (D-060) | 오늘 복습으로 안내한다 |
| 413 | `FILE_TOO_LARGE` | 등록 파일이 5MB를 넘음 | 올리기 전에 화면이 크기를 먼저 본다. 상한을 알리고 파일을 나누게 한다 |
| 405 · 415 | `UNSUPPORTED_REQUEST` | 주소는 맞지만 메서드나 본문의 형식이 틀림 | 화면의 버그다. 500처럼 다룬다 |
| 429 | `TOO_MANY_ATTEMPTS` | 너무 많이 실패했거나 번호를 너무 자주 청함. 로그인이 몰림 | `Retry-After` 헤더의 초만큼 버튼을 막고 남은 시간을 보인다 |
| 429 | `MAIL_LIMIT_REACHED` | 메일 요청의 하루 한도에 닿음. 가입, 재설정(탈퇴용 번호 포함, D-105), IP마다 따로 센다 (D-094, D01) | 오늘은 메일을 더 보낼 수 없으니 내일 다시 시도하라고 알린다 |
| 429 | `FREE_STUDY_LIMIT_REACHED` | 오늘 새로 연 자유 학습이 10회임 (D-090) | 오늘은 더 열 수 없으니 내일 다시 열라고 알린다 |
| 500 | `INTERNAL_ERROR` | 서버의 오류 | 고른 답과 입력한 값을 남기고 [다시 시도]를 보인다 |
| 응답 없음 | - | 연결이 끊김, 시간 초과 | 500과 같다. 10초를 기다린다. 답 제출이면 [다시 보내기]를 보인다. 가입과 비밀번호 재설정은 다시 보내지 않고 로그인해 보게 한다 (D-097). 파일 등록은 60초를 기다린다 (김예린, 2026-12-31, #172). CloudFront와 ALB의 응답 대기 시간도 60초 이상인지 배포할 때 확인한다 (#115). AI는 따로 정한다 |

- 한 요청에 틀린 것이 여럿이면 CSRF → 로그인 → 역할 → 값 → 있는지와 본인 것인지 → 지금 상태 순서로 보고, 처음 걸린 하나만 준다. 429는 값을 본 다음에 본다. 다만 `PUT /api/me/password`와 `DELETE /api/me`는 비밀번호를 맞춰 보기 전에 429를 먼저 본다 (2장). 값이 틀린 칸은 `fields`에 모두 넣는다. 숫자 자리에 글자가 온 것처럼 읽지 못한 값이 있으면 그 칸 하나만 넣는다.
- 없는 것과 남의 것은 상태, `code`, `message`가 모두 같다. 다르면 남의 기록이 있다는 것이 드러난다.
- 가입한 이메일인지 드러나지 않게, 없는 이메일의 로그인 실패도 똑같이 세어 같은 때에 429를 준다.
- **로그인은 1~4번째로 틀리면 401 `LOGIN_FAILED`, 5번째로 틀리면 바로 429 `TOO_MANY_ATTEMPTS`와 `Retry-After: 60`이다** (PM, 2026-12-31). 풀린 뒤에도 같고, 그때는 `Retry-After: 180`이다. 비밀번호 변경과 탈퇴도 5번째로 틀린 요청부터 429다. 한 IP에서 10분에 100번을 넘은 로그인도 429 `TOO_MANY_ATTEMPTS`이고, `Retry-After`는 다시 받을 수 있을 때까지의 초다 (PM, 2026-12-31). 세는 방법은 [D01](../02-planning/domains/D01_계정.md)에 있다 (D-098).
- **로그인이 한꺼번에 몰려 비밀번호를 확인할 차례가 오지 않아도 429 `TOO_MANY_ATTEMPTS`와 `Retry-After: 3`이다** (제안). 비밀번호를 보지 않았으므로 틀린 횟수에는 세지 않고, 한 IP의 10분에 100번에는 센다. 가입, 비밀번호 재설정과 변경, 탈퇴처럼 비밀번호를 계산하는 다른 API도 몰리면 같은 429다 (제안).
- 로그인의 이메일은 254자, 비밀번호는 128자까지 받고 넘으면 400이다 (제안). 가입하는 비밀번호는 64자까지지만(D-097) 이모지는 하나가 2자로 세어져 128자로 둔다. 짝이 없는 유니코드처럼 저장할 수 없는 글자도 400이다.
- `message`에는 정답, 이메일, SQL, 예외 이름을 넣지 않는다.
- 새 `code`가 필요하면 이 표에 먼저 더한다. 화면은 모르는 `code`를 받으면 상태로 나누고, 그것도 없으면 500처럼 다룬다.

### 1-7. 예외 응답 예시

값이 틀림 (400)

```json
{ "code": "INVALID_INPUT", "message": "입력한 내용을 확인해 주세요.", "fields": [ { "name": "dailyCount", "message": "10, 20, 30 가운데 골라 주세요." } ] }
```

등록 파일의 줄이 틀림 (400). `fields`에 `row`를 더하고 **틀린 줄을 모두** 넣는다. `row`는 제목 줄을 1로 센 줄 번호, `name`은 파일의 칸 이름 그대로다. 한 파일은 5MB, 제목 줄을 빼고 1,000줄까지다(시작 값). 줄이 너무 많거나 UTF-8이 아닌 것처럼 파일 전체가 틀리면 `name`은 `file`, `row`는 `null`이다. 칸의 수가 제목 줄과 다른 줄은 어느 칸인지 알 수 없어 `name`은 `file`이고 `row`에 줄 번호가 있다. `row`는 줄을 검사한 오류에만 있고, `file`을 보내지 않은 것 같은 다른 400에는 없다.

```json
{
  "code": "INVALID_INPUT",
  "message": "틀린 줄이 있어 하나도 등록하지 않았어요.",
  "fields": [
    { "row": 12, "name": "answer", "message": "정답은 A~D 가운데 하나여야 해요." },
    { "row": 40, "name": "permission_status", "message": "사용 허락을 받은 자료만 등록할 수 있어요." }
  ]
}
```

세션이 끝남 (401)

```json
{ "code": "UNAUTHENTICATED", "message": "다시 로그인해 주세요.", "fields": [] }
```

학습자가 관리자 API를 부름 (403)

```json
{ "code": "FORBIDDEN", "message": "볼 수 없는 화면이에요.", "fields": [] }
```

없는 것이거나 남의 것 (404)

```json
{ "code": "NOT_FOUND", "message": "찾을 수 없어요.", "fields": [] }
```

23:59에 연 문제의 답이 00:01에 옴 (409)

```json
{ "code": "SET_CLOSED", "message": "날짜가 바뀌었어요. 오늘의 학습을 새로 열어 주세요.", "fields": [] }
```

인증번호를 너무 자주 청함 (429). 헤더는 `Retry-After: 42`. 가입한 이메일인지와 상관없이 같다.

```json
{ "code": "TOO_MANY_ATTEMPTS", "message": "잠시 뒤에 다시 시도해 주세요.", "fields": [] }
```

서버의 오류 (500)

```json
{ "code": "INTERNAL_ERROR", "message": "잠시 뒤 다시 시도해 주세요.", "fields": [] }
```

### 1-8. API별 권한

누가 어떤 API를 쓸 수 있는지는 이 표가 원본이다. 행위별 권한과 남길 기록은 [업무분석_백오피스](../02-planning/업무분석_백오피스.md) 2장에 있다. O는 쓸 수 있음, 숫자는 받는 상태다.

| API | 로그인 안 함 | 학습자 | 콘텐츠 관리자 | 운영 관리자 | 404가 나는 때 |
| --- | --- | --- | --- | --- | --- |
| `GET /api/auth/consent`, `POST /api/auth/email-codes` · `signup` · `login` · `password-resets`, `PUT /api/auth/password-resets` | O | O | O | O | - |
| `POST /api/auth/logout`, `GET /api/me`, `PUT /api/me/password` | 401 | O | O | O | - |
| `PUT /api/me/goal` · `ai-consent`, `DELETE /api/me` | 401 | O | 403 | 403 | - |
| `GET /api/me/plan` · `progress` · `analysis` | 401 | 본인 것 | 403 | 403 | - |
| `POST /api/study/today` · `free` · `short-diagnosis` | 401 | 본인 것 | 403 | 403 | - |
| `POST /api/study/items/{itemId}/answer` | 401 | 본인 것 | 403 | 403 | 없거나 남의 세트 문제 |
| `GET /api/answers` | 401 | 본인 것 | 403 | 403 | - |
| `GET /api/answers/{answerId}`, `PUT /api/answers/{answerId}/cause`, `POST /api/answers/{answerId}/report` | 401 | 본인 것 | 403 | 403 | 없거나 남의 풀이 |
| `GET /api/reviews` · `reviews/today` | 401 | 본인 것 | 403 | 403 | - |
| `POST /api/reviews/{reviewId}/answer` · `early-practice` | 401 | 본인 것 | 403 | 403 | 없거나 남의 복습 |
| `GET /api/words`, `POST /api/words/today` | 401 | 본인 것 | 403 | 403 | - |
| `POST /api/words/items/{itemId}/answer` | 401 | 본인 것 | 403 | 403 | 없거나 남의 테스트 문제 |
| `GET /api/lessons/today` | 401 | O | 403 | 403 | - |
| `GET /api/lessons/{lessonId}` | 401 | O | 403 | 403 | 없거나 숨긴 자료 |
| `GET /api/admin/questions` · `question-stock` · `words` · `lessons` · `question-reports` | 401 | 403 | O | 403 | - |
| `POST /api/admin/questions/import` · `words/import` · `lessons/import` | 401 | 403 | O | 403 | - |
| `GET /api/admin/questions/{questionId}`, `PATCH /api/admin/questions/{questionId}`, `PUT /api/admin/questions/{questionId}/explanation` · `replacement` | 401 | 403 | O | 403 | 없는 번호 |
| `PATCH /api/admin/words/{wordId}` · `lessons/{lessonId}`, `POST /api/admin/question-reports/{questionId}/close` | 401 | 403 | O | 403 | 없는 번호 |

- **로그인 안 함의 401은 `UNAUTHENTICATED`, 역할이 다를 때의 403은 `FORBIDDEN`이다.** 로그인에 실패한 401은 `LOGIN_FAILED`로 따로 있다.
- 역할을 먼저 보고 그다음에 있는지와 본인 것인지를 본다(1-6). 그래서 관리자가 학습자의 번호를 넣어도 404가 아니라 403이다. 있는 번호인지 드러나지 않는다.
- 남의 것은 403이 아니라 404다. 없는 번호와 응답이 같다.
- `GET`이 아닌 요청은 CSRF 토큰이 없으면 이 표보다 먼저 403 `CSRF_INVALID`다. 표의 401은 토큰이 맞을 때다. 로그인하지 않고 쓰는 가입과 로그인도 토큰이 있어야 한다.
- 역할은 요청마다 지금 값을 본다. 권한을 바꾸면 그 계정의 세션도 끊는다(이벤트스토밍 EV-O3). 그래서 다음 요청은 401이고, 다시 로그인하면 새 역할로 본다.
- **만들었는데 이 표에 없는 API는 막는다.** 로그인하지 않으면 401, 로그인했으면 어느 역할이든 403이다. 새 API를 만들면 이 표에 먼저 더한다. 로그인한 사람이 없는 주소를 부르면 404, 메서드가 틀리면 405다(1-6).
- 운영 관리자만 쓰는 API는 M1에 없다. M2에 정하면 콘텐츠 관리자와 학습자는 403이다.

## 2. 가입·로그인

`GET /api/auth/consent` → 200. 지금 쓰는 동의의 글과 버전이다. 로그인하지 않아도 부른다. 단계 M1, 요구 FR-ACC-001, FR-ACC-007 (PM, 2026-12-31, #171).

```json
{
  "version": "2026-12-v1",
  "items": [
    {
      "code": "PRIVACY",
      "required": true,
      "label": "[필수] 개인정보 수집과 이용에 동의해요",
      "description": null,
      "detail": [
        { "kind": "TEXT", "text": "학습 서비스를 드리려고 아래 정보를 모아요." },
        { "kind": "TABLE", "headers": ["모으는 정보", "쓰는 곳", "보관하는 기간"], "rows": [["목표 점수, 시험일, 하루 문제 수", "학습 계획", "탈퇴할 때까지"]] },
        { "kind": "LIST", "items": [ { "text": "내 풀이는 나만 볼 수 있어요. 관리자도 한 사람의 풀이는 보지 않아요.", "items": [] } ] }
      ]
    },
    { "code": "AGE_18", "required": true, "label": "[필수] 만 18세 이상이에요", "description": "생일은 묻지 않아요. 만 18세가 되지 않았다면 가입할 수 없어요.", "detail": null },
    {
      "code": "AI_ANALYSIS",
      "required": false,
      "label": "[선택] AI가 내 학습 결과를 분석하는 데 동의해요",
      "description": "동의하지 않아도 모든 문제를 풀 수 있고, 기본 분석을 보여 드려요. 내 정보에서 언제든 바꿀 수 있어요.",
      "detail": [ { "kind": "TEXT", "text": "약한 부분을 글로 설명해 드리려고 아래 값을 Google의 AI(Gemini)에 보내요." } ]
    }
  ]
}
```

- 위의 `detail`은 일부만 적은 것이다. 글의 원본은 [동의 문구](../02-planning/동의_문구.md)이고 글자까지 같아야 한다. `version`은 `consentVersion`으로 보내는 값이다. 글을 고치면 버전도 바꾼다.
- `items`는 화면에 보일 순서다. `label`은 체크 옆의 글, `description`은 그 아래의 글, `detail`은 [자세히 보기]의 글이다. 없으면 `null`이다.
- `detail`은 `TEXT`, `LIST`, `TABLE`을 보일 순서대로 준다 (제안). `LIST`의 줄마다 `items`에 딸린 줄을 글자 목록으로 넣고, 없으면 빈 배열이다. HTML을 주지 않고 화면은 글자로만 그린다.
- 화면은 글을 따로 갖고 있지 않는다. 버전이 달라 400을 받으면 이 API를 다시 부른다.

`POST /api/auth/email-codes` → 204. 요청은 `{ "email": "…", "consentVersion": "2026-12-v1" }`. `consentVersion`이 없거나 지금 버전과 다르면 400 `INVALID_INPUT`이고 `fields`에 `consentVersion`을 넣는다. 번호를 보내지 않고 횟수도 세지 않는다. 이 답도 가입한 이메일인지와 상관없이 같다. 동의한 버전과 시각은 여기서 남기지 않고 가입할 때 남긴다. 이미 가입한 이메일이어도 응답은 같다. 화면은 `Date` 헤더에 유효 시간 10분과 다시 받기 1분을 더해 남은 시간을 보이고, 마지막에 받은 번호만 쓸 수 있다고 알린다 (D-097).

`POST /api/auth/signup` → 201, 로그인된 상태가 되고 응답은 `GET /api/me`와 같다.

```json
{ "name": "김토익", "email": "learner@example.com", "password": "…", "emailCode": "123456", "consentVersion": "2026-12-v1", "aiConsent": true }
```

동의 문구에는 만 18세 이상이라는 확인이 들어 있다. 화면은 체크해야만 이 요청을 보낼 수 있게 한다 (D-021). `consentVersion`이 서버의 현재 문구 버전과 다르면 400 `INVALID_INPUT`이고 `fields`에 `consentVersion`을 넣는다. 이때 인증번호는 쓰지 않은 것으로 둔다 (D-099).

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
- `targetScore`는 10~990 사이의 5의 배수, `examDate`는 오늘이나 그 뒤의 날짜, `dailyCount`는 10·20·30이다. 모두 비울 수 있고, `dailyCount`가 `null`이면 학습 계획이 정한다.
- 저장하면 이번 주 계획을 다시 만든다. 화면은 이어서 `GET /api/me/plan`을 부른다. 오늘 세트를 이미 만들었으면 바꾼 하루 문제 수는 내일 세트부터 쓴다. 화면은 저장하기 전에 적용일을 보인다 (D-100). 적용일은 서버가 주고, 칸 이름은 #173에서 정한다 ❓. 첫 세트는 10·20·30을 고르면 20·20·30문제다.
- 시험일이 지나면 값은 그대로 주고, 계획은 시험일이 없는 것으로 만든다.

`PUT /api/me/ai-consent` → 200, 응답은 `GET /api/me`와 같다. 학습자만 쓴다 (다른 역할은 403). 끌 때는 `{ "aiConsent": false }`, 켤 때는 읽은 글의 버전을 함께 보낸다 (제안, #171).

```json
{ "aiConsent": true, "consentVersion": "2026-12-v1" }
```

- 켤 때 `consentVersion`이 없거나 지금 버전과 다르면 400 `INVALID_INPUT`이고 `fields`에 `consentVersion`을 넣는다. 동의는 켜지 않고 이력도 남기지 않는다. 화면은 `GET /api/auth/consent`를 다시 불러 바뀐 글을 보이고, 스스로 다시 보내지 않는다.
- 끌 때는 `consentVersion`을 받지 않는다. 글을 불러오지 못했거나 버전이 바뀌었어도 끌 수 있어야 하기 때문이다. 보내도 무시한다.
- 이미 그 값이면 200을 주고 동의 시각과 이력을 바꾸지 않는다. 켤 때의 버전은 이때도 먼저 확인한다.

`PUT /api/me/password` → 204 (D-087). 요청은 `currentPassword`, `newPassword`. 현재 비밀번호가 틀리면 400 `INVALID_INPUT`이고 `fields`에 `currentPassword`를 넣는다. 401을 쓰면 화면이 로그인으로 보내기 때문이다. 틀린 횟수는 로그인과 따로 세고, 막는 방법은 같다 (D-098). **비밀번호를 맞춰 보기 전에 429를 먼저 본다. 막힌 동안에는 맞는 비밀번호도 429다.** 그러지 않으면 400과 429의 차이로 맞는 비밀번호인지 드러난다. 바꾸면 세션 ID를 새로 만들고 다른 세션을 모두 끊는다.

`DELETE /api/me` → 204 (D-087). 학습자만 쓴다. 요청은 `password`이고, 틀렸을 때와 막혔을 때는 비밀번호 변경과 같다. 계정과 학습 기록을 한 트랜잭션으로 지우고 세션을 모두 끊는다. 화면은 되돌릴 수 없다고 확인창으로 알린다. 관리자 계정은 개발팀이 처리한다.

## 3. 오늘의 학습

모두 학습자만 쓴다. 다른 역할은 403, 남의 것은 404, 로그인 안 함은 401이다.

| API | 하는 일 | 단계 | 이 API의 오류 | 요구 |
| --- | --- | --- | --- | --- |
| `POST /api/study/today` | 오늘의 학습 열기 | M0 | - | FR-LRN-001 |
| `POST /api/study/items/{itemId}/answer` | 답 제출. 자유 학습과 짧은 진단도 같다 | M0 | 400 `INVALID_INPUT`, 404, 409 `ALREADY_ANSWERED` `QUESTION_HIDDEN` `SET_CLOSED` | FR-LRN-002, 005, FR-ETC-002 |
| `PUT /api/answers/{answerId}/cause` | 알 수 없는 원인을 학습자가 고르기 | M1 | 400 `INVALID_INPUT`, 404, 409 `ALREADY_ANSWERED` | FR-LRN-005 |
| `POST /api/study/free` | 자유 학습 열기 | M1 | 400 `INVALID_INPUT`, 429 `FREE_STUDY_LIMIT_REACHED` | FR-LRN-017 |
| `POST /api/study/short-diagnosis` | 짧은 진단 열기 | M1 | - | FR-LRN-018 |

### 3-1. 세트 열기

`POST /api/study/today` → 200. 요청 본문은 없다. 여러 번 불러도 같은 세트를 준다.

```json
{
  "date": "2027-01-13",
  "requestedCount": 20,
  "pickedBy": "RULE",
  "typeReasons": [
    { "part": 5, "type": "전치사", "solved": 10, "correct": 4, "picked": 10, "reason": "LOW_ACCURACY" },
    { "part": 5, "type": "문맥 어휘", "solved": 3, "correct": 2, "picked": 2, "reason": "LESS_SOLVED" }
  ],
  "items": [
    {
      "itemId": 101,
      "part": 5,
      "group": null,
      "sentence": "The meeting will be held ------- Friday.",
      "choices": { "A": "on", "B": "in", "C": "at", "D": "of" },
      "excluded": false,
      "result": null
    }
  ]
}
```

- `items`는 풀 순서대로다. `result`가 `null`인 첫 문제부터 이어 푼다. 이미 푼 문제의 `result`에는 아래 답 제출의 응답이 그대로 들어간다. 예시의 `items`와 `typeReasons`는 일부만 적었다.
- **`result`가 `null`인 문제에는 정답, 해설, 해석, 유형, 보기별 오답 이유를 넣지 않는다.** 유형도 힌트가 될 수 있고, 오답 이유가 없는 보기는 곧 정답이다. 문제마다의 유형은 알리지 않고, `items`의 순서는 유형과 상관없이 섞는다. `typeReasons`의 유형별 수로 남은 문제의 유형을 짐작할 수 있는 것은 받아들인다. 추천 이유를 보이는 것이 요구이고 정답은 드러나지 않는다.
- `requestedCount`는 세트를 만들 때 정한 값이다. 나중에 하루 문제 수를 바꿔도 그대로다. 이번 주 계획의 값이고, 첫 세트는 최소 20이다.
- `pickedBy`는 문제를 고른 방법이다: `RULE`, `FREE`(자유 학습), `DIAGNOSIS`(짧은 진단), `AI`. M1의 오늘의 학습은 항상 `RULE`이다. `AI`는 AI의 구성을 켠 뒤에만 나오고, 그때만 화면에 "AI가 구성한 학습"이라고 쓴다 (D-039).
- `typeReasons`는 추천 이유다. 세트를 만들 때의 값이라 그날은 바뀌지 않는다. `picked`를 더하면 만들 때 담은 문제 수와 같다.
- `solved`와 `correct`는 `GET /api/me/progress`와 같은 계산이다. 숨긴 문제를 빼고 최근 20문제까지만 센다.
- `reason`은 `LOW_ACCURACY`(5문제 이상 풀었고 정답률이 낮음) 또는 `LESS_SOLVED`(적게 풂). `LOW_ACCURACY`라도 `solved`가 10보다 작으면 화면은 "약한 유형"이라고 부르지 않는다 (D-045). 모두 `LESS_SOLVED`면 아직 약한 유형을 찾는 중이거나 정답률이 낮은 유형이 없는 것이다. 어느 쪽인지는 `GET /api/me/progress`로 안다.
- 안 푼 문제가 숨겨지면 `items`에서 뺀다. 푼 뒤에 숨겨진 문제는 남기고 `excluded`를 `true`로, `result`의 `nextReviewDate`를 `null`로 준다. 화면은 맞힘과 틀림에 넣지 않고 "채점 제외"로 센다 (D-042).
- `choices`는 Part 2에서 3개다. `group`은 Part 5를 뺀 모든 파트에 있다(M1, D-102). 모양은 #174에서 정하고, Part 5에서는 항상 `null`이다.
- 남은 문제가 모자라면 `items`가 `requestedCount`보다 적다. 하나도 없으면 빈 배열이고 화면은 복습으로 안내한다.

`POST /api/study/free` → 200. 응답은 위와 같고 `requestedCount`는 10, `typeReasons`는 빈 배열이다. Part 6·7은 10문제 이상이 될 때까지 묶음을 통째로 더하므로 `items`가 14개까지 될 수 있다 (D-103). 오늘 세트가 없으면 서버가 먼저 만든다. 같은 파트와 유형의 다 풀지 않은 오늘 세트가 있으면 그것을 주고, 다르면 새로 만든다. 새로 만드는 것은 하루 10회까지다 (D-090). 한도에 닿으면 429 `FREE_STUDY_LIMIT_REACHED`다. 문제가 모자란 것(빈 배열)과 구분한다. 이어 풀 세트가 있으면 한도와 상관없이 그것을 준다.

```json
{ "part": 5, "type": "전치사" }
```

`type`이 `null`이면 그 파트 전체에서 고른다. `items`가 10개보다 적으면 "오늘은 2문제까지 풀 수 있어요"처럼 알리고, 빈 배열이면 복습으로 안내한다. 다 푼 자유 학습과 짧은 진단은 다시 열 수 없으므로, 마지막 문제에서 409 `ALREADY_ANSWERED`를 받으면 이미 푼 문제라고 알리고 푼 문제 다시 보기(`GET /api/answers`)로 안내한다.

`POST /api/study/short-diagnosis` → 200. 요청 본문은 없다. 응답은 자유 학습과 같고 `pickedBy`만 `DIAGNOSIS`다. 오늘 세트가 없으면 서버가 먼저 만들어 그 몫을 남긴다. 첫 진단이 끝난 뒤에도, 안 푼 문제가 있으면 몇 번이든 할 수 있다 (D-064).

### 3-2. 답 제출

`POST /api/study/items/{itemId}/answer` → 200

```json
{ "choice": "B", "elapsedMs": 21500 }
```

```json
{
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
```

- `choice`는 `A` `B` `C` `D` 또는 **`DONT_KNOW`("모르겠어요")**다. 문제에 없는 보기나 `null`이면 400.
- `DONT_KNOW`는 틀린 것으로 채점하고 복습에 넣는다. 응답은 `correct`가 `false`, `cause`가 `null`이다 (D-047). 푼 답으로 저장되므로 다시 보내면 1장의 중복 요청 규칙을 그대로 따른다.
- `answerId`는 저장된 첫 풀이의 번호다. 원인 고르기와 문제 오류 알리기에 쓴다.
- `elapsedMs`는 문제가 보인 때부터 걸린 시간이다. 모르면 `null`을 보낸다. 0 이하는 `null`로, 300000을 넘으면 300000으로 저장한다. 다시 보낸 요청의 시간은 버린다. 응답에는 저장한 값을 주고, 오늘 결과의 걸린 시간은 화면이 이 값을 더해 보인다.
- `cause`는 `TRAP` `VOCA` `GRAMMAR` `RUSHED` `CONCEPT` `UNKNOWN`. 맞혔거나 "모르겠어요"면 `null`. 채점 응답에는 `RUSHED`와 `CONCEPT`가 나오지 않고, 학습자가 고른 때에만 쓴다 (D-108). 뜻은 기획안 5-5.
- `choiceReasons`는 정답이 아닌 보기마다의 오답 이유다. 꼭 있어야 하는 칸이라 정답이 아닌 보기에는 모두 있다 (D-052).
- 같은 답을 다시 보내면 처음 결과를 그대로 준다. 다른 답이면 409 `ALREADY_ANSWERED`. 검사 순서는 [D03](../02-planning/domains/D03_학습.md)에 있고, 날짜가 지났으면서 숨겨진 문제면 `SET_CLOSED`가 먼저다.
- `source`는 `PARTNER`(협력 학원) 또는 `AI`(AI가 만들고 강사가 확인, M2).
- 자료에 해석이 없으면 `translation`은 `null`. 맞힌 문제는 `nextReviewDate`가 `null`.

`PUT /api/answers/{answerId}/cause` → 204. `cause`가 `UNKNOWN`일 때 채점한 화면에서 한 번만 묻는다. 건너뛰면 부르지 않는다.

```json
{ "cause": "VOCA" }
```

- `TRAP` `VOCA` `GRAMMAR` `RUSHED` `CONCEPT` 가운데 하나. 채점할 때 붙은 원인이 `UNKNOWN`이 아닌 답이면 409 `ALREADY_ANSWERED`이고 저장하지 않는다.
- 첫 풀이는 고치지 않고 학습자가 고른 값을 따로 남긴다. 그 뒤의 조회에는 `cause`에 이 값을 준다.
- 같은 값을 다시 보내면 204, 다른 값이면 409 `ALREADY_ANSWERED`.

## 4. 오답 복습

모두 학습자만 쓴다. 다른 역할은 403, 남의 것은 404, 로그인 안 함은 401이다.

| API | 하는 일 | 단계 | 이 API의 오류 | 요구 |
| --- | --- | --- | --- | --- |
| `GET /api/reviews/today` | 오늘 복습 | M0 | - | FR-LRN-006 |
| `POST /api/reviews/{reviewId}/answer` | 복습 답 제출 | M0 | 400 `INVALID_INPUT`, 404, 409 `ALREADY_ANSWERED` `REVIEW_ROUND_MISMATCH` `REVIEW_NOT_DUE` `QUESTION_HIDDEN` | FR-LRN-006 |
| `GET /api/reviews` | 틀린 문제 모두 보기 | M1 | 400 `INVALID_INPUT` | FR-LRN-006 |
| `POST /api/reviews/{reviewId}/early-practice` | 미리 풀기 제출 | M1 | 400 `INVALID_INPUT`, 404, 409 `ALREADY_ANSWERED` `REVIEW_ROUND_MISMATCH` `REVIEW_ALREADY_DUE` `QUESTION_HIDDEN` | FR-LRN-006 (D-057) |

### 4-1. 복습할 문제

`GET /api/reviews/today` → 200

```json
{
  "items": [
    {
      "reviewId": 31,
      "round": 2,
      "part": 5,
      "group": null,
      "sentence": "Please submit the form ------- noon.",
      "choices": { "A": "by", "B": "until", "C": "on", "D": "in" },
      "nextReviewDate": "2027-01-13"
    }
  ],
  "restCount": 3
}
```

- **정답, 해설, 해석, 유형, 전에 고른 답을 넣지 않는다.** 전에 푼 문제여도 같다.
- 복습일이 된 것을 오래된 것부터 하루 5개까지 고르고, 그 가운데 아직 안 푼 것을 준다 (D-044). 복습일이 같으면 `reviewId`가 작은 것부터다. 숨긴 문제는 빼고 센다.
- 고른 5개는 그날 바뀌지 않는다 (D-065). 나머지를 먼저 풀어도 줄거나 늘지 않는다. 고른 뒤 숨겨진 문제는 `items`에서 빼고 다른 문제로 채우지 않는다. 오늘 세트를 만들 때 함께 골라 (계정, 날짜, 복습)으로 한 줄씩 저장한다. 그날 낸 수가 남으므로 복습 이행률도 이것으로 센다. 화면은 복습을 바로 열어도 `POST /api/study/today`를 먼저 부른다.
- `restCount`는 복습일이 됐지만 `items`에 넣지 않은 수다. 1 이상이면 "나머지 N개는 다음에 나와요"라고 보인다.
- `items`가 비어 있고 `restCount`가 1 이상이면 오늘 복습을 마친 것이다. 홈의 복습 칸은 **둘 다 비었을 때만** 숨긴다.

`GET /api/reviews?status=DUE&page=0&size=20` → 200. 하루 5개를 넘은 나머지와 미리 풀 문제를 볼 때 쓴다. 쪽을 나누는 목록이고 `items`의 모양은 위와 같다.

- `status`는 꼭 넣는다. `DUE`는 복습일이 된 것 모두이고 답은 정식 복습으로 낸다. `UPCOMING`은 복습일 전의 것이고 답은 미리 풀기로 낸다.
- 순서는 `nextReviewDate`가 이른 것부터, 같으면 `reviewId`가 작은 것부터다. 복습을 완료한 문제와 숨긴 문제는 나오지 않는다.

### 4-2. 복습 답 제출

`POST /api/reviews/{reviewId}/answer` → 200. 받은 `round`를 그대로 보낸다. `choice`의 값은 3-2와 같다.

```json
{ "round": 2, "choice": "A", "elapsedMs": 9800 }
```

- 응답은 3-2의 답 제출과 같고 `cause`만 항상 `null`이다. `answerId`는 그 문제의 첫 풀이 번호다. 정답 오류로 새 문제에 넘어간 복습이면 새 문제의 첫 풀이가 없으므로 `null`이고 (D-065), 화면은 [문제 오류 알리기]를 보이지 않는다.
- 맞히면 `nextReviewDate`가 다음 복습일이고, 7일 뒤 복습까지 맞혀 끝나면 `null`이다. 틀리거나 "모르겠어요"면 다음 날이다.
- 같은 `round`에 같은 답을 다시 보내면 처음 결과를 주고, 다른 답이면 409 `ALREADY_ANSWERED`. `round`가 지금과 다르거나 이미 끝난 복습이면 409 `REVIEW_ROUND_MISMATCH`.
- 복습은 세트가 아니므로 자정을 넘겨 내도 받는다. 푼 날은 서버가 답을 받은 날이다.

### 4-3. 미리 풀기

`POST /api/reviews/{reviewId}/early-practice` → 200

```json
{ "attemptId": "5f0c1c1e-6a0f-4d0e-9a55-0c4f2f0b7a11", "choice": "A", "elapsedMs": 12000 }
```

- `attemptId`는 문제를 보일 때 화면이 만드는 UUID다. 다시 보낼 때는 같은 값을, 같은 문제를 새로 풀 때는 새 값을 쓴다.
- 응답은 복습 답 제출과 같다. 단계와 다음 복습일이 바뀌지 않으므로 `nextReviewDate`는 원래 날짜 그대로다.
- 같은 `attemptId`에 같은 답이면 처음 결과, 다른 답이면 409 `ALREADY_ANSWERED`. 이 검사를 복습일보다 먼저 한다.
- 서버가 답을 받은 때 복습일이 이미 됐으면 저장하지 않고 409 `REVIEW_ALREADY_DUE` (D-060). 이미 끝난 복습이면 409 `REVIEW_ROUND_MISMATCH`.

## 5. 내 학습 현황과 AI 분석

`GET /api/me/progress` → 200

```json
{
  "types": [
    { "part": 5, "type": "품사", "solved": 9, "correct": 7, "accuracy": 78, "accuracyReason": null, "change": -2, "changeReason": null, "weak": false, "checkMore": false },
    { "part": 5, "type": "문장 구조", "solved": 9, "correct": 8, "accuracy": 89, "accuracyReason": null, "change": 9, "changeReason": null, "weak": false, "checkMore": false },
    { "part": 5, "type": "시제", "solved": 20, "correct": 15, "accuracy": 75, "accuracyReason": null, "change": 35, "changeReason": null, "weak": false, "checkMore": false },
    { "part": 5, "type": "준동사", "solved": 8, "correct": 7, "accuracy": 88, "accuracyReason": null, "change": 8, "changeReason": null, "weak": false, "checkMore": false },
    { "part": 5, "type": "전치사", "solved": 12, "correct": 5, "accuracy": 42, "accuracyReason": null, "change": 2, "changeReason": null, "weak": true, "checkMore": false },
    { "part": 5, "type": "접속사", "solved": 9, "correct": 4, "accuracy": 44, "accuracyReason": null, "change": -16, "changeReason": null, "weak": false, "checkMore": true },
    { "part": 5, "type": "문맥 어휘", "solved": 8, "correct": 7, "accuracy": 88, "accuracyReason": null, "change": 8, "changeReason": null, "weak": false, "checkMore": false },
    { "part": 5, "type": "관용 표현", "solved": 8, "correct": 7, "accuracy": 88, "accuracyReason": null, "change": 8, "changeReason": null, "weak": false, "checkMore": false }
  ],
  "minSolved": 5,
  "initialDiagnosis": { "solved": 84, "required": 20 },
  "typeGroups": [
    { "code": "TG01", "name": "품사·문장 구조", "solved": 18, "correct": 15, "accuracy": 83, "accuracyReason": null },
    { "code": "TG02", "name": "동사·준동사", "solved": 28, "correct": 22, "accuracy": 79, "accuracyReason": null },
    { "code": "TG03", "name": "전치사·접속사", "solved": 21, "correct": 9, "accuracy": 43, "accuracyReason": null },
    { "code": "TG04", "name": "어휘·표현", "solved": 16, "correct": 14, "accuracy": 88, "accuracyReason": null }
  ],
  "levels": [ { "part": 5, "level": 5 } ],
  "causes": [ { "cause": "TRAP", "count": 10 }, { "cause": "UNKNOWN", "count": 6 }, { "cause": "RUSHED", "count": 2 }, { "cause": "VOCA", "count": 2 }, { "cause": "GRAMMAR", "count": 1 }, { "cause": "CONCEPT", "count": 1 } ],
  "solvedThisWeek": 44,
  "correctThisWeek": 33,
  "wrongThisWeek": 10,
  "excludedThisWeek": 1,
  "reviewedThisWeek": 5,
  "wordsThisWeek": 10,
  "studySecondsToday": 0,
  "studySecondsThisWeek": 1218,
  "studyDates": ["2027-01-07", "2027-01-08", "2027-01-11", "2027-01-12"],
  "estimatedScore": { "status": "NOT_READY", "missing": ["LC", "PART6", "PART7"], "lc": null, "rc": null, "total": null }
}
```

3문제만 푼 유형은 `types`에 이렇게 들어간다.

```json
{ "part": 5, "type": "시제", "solved": 3, "correct": 2, "accuracy": null, "accuracyReason": "INSUFFICIENT_SAMPLE", "change": null, "changeReason": "NOT_AVAILABLE", "weak": false, "checkMore": false }
```

- `solved`와 `correct`는 숨긴 문제를 빼고 최근 첫 풀이 20문제까지만 센다 (D-042). `minSolved`보다 적게 푼 유형은 `accuracy`가 `null`이다.
- `change`는 지난주가 끝났을 때의 정답률과 지금의 차이(%p)다. 비교할 수 없으면 `null`.
- **값이 없는 이유:** `accuracy`가 `null`이면 `accuracyReason`은 `INSUFFICIENT_SAMPLE`(표본 부족)이고 화면은 "3/5문제 풀었어요"를 보인다. `change`가 `null`이면 `changeReason`은 `NOT_AVAILABLE`(미산정)이고 화면은 "아직 비교할 기록이 없어요"를 보인다. 값이 있으면 이유는 `null`이다 (기획안 5-3).
- `solvedThisWeek`는 **푼 문제 수**이고 화면에는 "이번 주에 해결한 문제"로 보인다. `correctThisWeek`(맞힘), `wrongThisWeek`(틀림), `excludedThisWeek`(채점 제외)를 더하면 이 수와 같다. "모르겠어요"는 틀림에 넣는다. 채점 제외는 1개 이상일 때만 보인다 (D-042, D-043). 목표에 들어간 문제와 지난주 실적은 6장 `plan`의 `countedThisWeek`와 `lastWeek`다.
- `reviewedThisWeek`는 이번 주에 한 복습의 수, `wordsThisWeek`는 이번 주에 한 어휘의 수다. `solvedThisWeek`에는 들어가지 않는다 (D-043). 세는 법은 기획안 5-7의 표에 있다(제안).
- `weak`는 약한 유형(10문제 이상, 70% 미만 가운데 가장 낮은 2개), `checkMore`는 "더 확인해 볼 유형"(5~9문제, 70% 미만)이다. 둘이 함께 `true`인 일은 없다. 70%와 견줄 때는 반올림하지 않은 값을 쓴다 (D-045, 기획안 5-3).
- `initialDiagnosis`는 첫 진단이다. `solved`는 지금까지의 **Part 5** 첫 풀이 수(오늘의 학습, 자유 학습, 짧은 진단. D-103)이고, 숨긴 문제도 센다 (D-042). 이 수가 `required`보다 적으면 유형 묶음의 결과를 보이지 않는다.
- `typeGroups`는 첫 결과의 유형 묶음 네 개이고 늘 모두 준다. `solved`와 `correct`는 `types`와 같은 풀이를 묶음별로 더한 값이라 여기서도 숨긴 문제를 빼고, `minSolved`보다 적으면 `accuracy`가 `null`이다. 화면은 "아직 확인 중"이라고 표시하고 "약한 유형"이라고 부르지 않는다 (D-045, D-058).
- `causes`는 첫 풀이만 센다. 알 수 없는 원인을 학습자가 골랐으면 고른 원인으로 세고, 건너뛰었으면 `UNKNOWN`으로 센다. 숨긴 문제와 "모르겠어요"는 세지 않는다. 처음 붙은 원인은 그대로 두고 고른 값은 따로 저장한다.
- 한 주는 월요일에 시작한다 🟡. `studyDates`는 최근 30일의 학습한 날이다. 미리 풀기만 한 날은 넣지 않는다.
- `estimatedScore`는 M1에서 항상 `NOT_READY`다. `READY`가 되면 `lc`·`rc`·`total`에 `{ "min": 300, "max": 350 }`처럼 범위를 준다 (기획안 5-12).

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
- 실패 이유는 응답에 넣지 않는다. 동의하지 않은 것은 `GET /api/me`의 `aiConsent`로 안다. 규칙은 [D04](../02-planning/domains/D04_AI분석.md)에 있다.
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
- 한 사람이 같은 문제에 한 번이다. 다시 보내면 이유가 달라도 처음 접수한 것을 준다. 처리 결과는 알리지 않는다.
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
  "lastWeek": { "counted": 40, "target": 80, "achievementRate": 50 },
  "comment": { "status": "FALLBACK", "message": "이번 주는 전치사에 집중해요.", "tips": [] }
}
```

- `countedThisWeek`는 **목표 인정량**이다. 자유 학습과 짧은 진단을 넣지 않는다. 이 둘까지 센 푼 문제 수는 5장 `progress`의 `solvedThisWeek`다.
- `targetThisWeek`는 이번 주 목표, `achievementRate`는 주간 달성률(%)이다. 목표가 0이면 `achievementRate`는 `null`(미산정)이다. 산식은 기획안 5-7에 있다.
- `lastWeek`는 월요일 00:00에 확정한 지난주 실적이다: 목표 인정량, 그 주의 목표, 주간 달성률(%). 확정한 뒤에는 바뀌지 않는다. 가입한 주이거나 지난주에 계획이 없었으면 `null`이고, 목표가 0이었으면 `achievementRate`만 `null`이다 (D-043, D-054, 기획안 5-7). 내 학습 현황에 M1부터 보인다 (D-085).
- `focusTypes`는 약한 유형(10문제부터) 최대 2개다. 비어 있으면 "여러 유형 고르게"라고 보인다.
- `decidedBy`는 M1에서 항상 `RULE`이다. `AI`는 AI의 조정을 켠 뒤에만 나온다 (D-056). `chosenByLearner`가 `true`면 학습자가 직접 고른 하루 문제 수다.
- `comment.status`의 뜻은 분석과 같고 `NONE`은 없다. M1은 계획에 AI를 부르지 않으므로 항상 `FALLBACK`이고 `message`는 정해진 문장이다. 점수가 오른다고 쓰지 않는다.

`GET /api/lessons/today` → 200. 약한 유형의 자료가 없으면 빈 배열이고 화면은 그 칸을 숨긴다.

```json
{ "items": [ { "lessonId": 7, "part": 5, "type": "전치사", "title": "시간 전치사", "body": "…" } ] }
```

`GET /api/lessons/{lessonId}` → 200. 응답은 위 `items`의 하나와 같다. 없거나 숨긴 자료면 404. 본문은 글자로만 그린다.

## 7. 어휘

모두 학습자만 쓴다. 다른 역할은 403, 남의 것은 404, 로그인 안 함은 401이다.

| API | 하는 일 | 단계 | 이 API의 오류 | 요구 |
| --- | --- | --- | --- | --- |
| `GET /api/words` | 단어 카드 | M0 | 400 `INVALID_INPUT` | FR-LRN-007 |
| `POST /api/words/today` | 오늘의 어휘 테스트 열기 | M0 | - | FR-LRN-008 |
| `POST /api/words/items/{itemId}/answer` | 어휘 테스트의 답 제출 | M0 | 400 `INVALID_INPUT`, 404, 409 `ALREADY_ANSWERED` `QUESTION_HIDDEN` `SET_CLOSED` | FR-LRN-008 |

### 7-1. 단어 카드

`GET /api/words?page=0&size=20` → 200

```json
{
  "items": [
    { "wordId": 501, "word": "postpone", "meaning": "미루다", "example": "They postponed the meeting.", "exampleMeaning": "그들은 회의를 미뤘다." }
  ],
  "page": 0,
  "hasNext": true
}
```

- 공부하려고 보는 것이라 뜻이 보인다. 넘겨 본 기록은 남기지 않는다.
- 숨긴 단어는 나오지 않는다. 학습자의 수준에 가까운 난이도부터, 난이도가 없는 단어는 뒤에 등록한 순서로 준다.
- 예문이 없으면 `example`과 `exampleMeaning`은 `null`이다. 뜻과 예문은 하나만 준다.

### 7-2. 어휘 테스트

`POST /api/words/today` → 200. 요청 본문은 없다. 여러 번 불러도 같은 테스트를 준다. 단어의 난이도에 쓸 수준은 오늘의 학습을 처음 열 때 정해지므로, 화면은 어휘를 바로 열어도 `POST /api/study/today`를 먼저 부른다.

```json
{
  "date": "2027-01-13",
  "items": [
    {
      "itemId": 701,
      "word": "postpone",
      "choices": { "A": "취소하다", "B": "미루다", "C": "참석하다", "D": "제안하다" },
      "result": null
    }
  ]
}
```

- **`result`가 `null`인 단어에는 정답, 뜻, 예문, 예문 해석을 넣지 않는다.** 이미 푼 단어의 `result`에는 아래 제출의 응답이 그대로 들어간다.
- **단어 문제의 종류 (M1, D-104):** 위 예시는 뜻 고르기다. 종류와 빈칸 예문의 칸 이름은 #177에서 정한다.
  - **예문 빈칸:** 그 단어가 정답이므로 **`word`와 뜻을 넣지 않고** 단어를 빈칸으로 바꾼 예문만 준다. 보기는 단어다. 원래 예문과 예문 해석은 답을 낸 뒤에 준다.
  - **듣고 고르기:** 브라우저가 읽어 줄 `word`를 주고 보기는 뜻이다. 화면은 답을 내기 전에 단어를 글자로 보이지 않는다 (제안).
- 하루 10개까지다. 복습일이 된 단어를 먼저 넣고 남은 자리를 새 단어로 채운다. 모자라면 있는 만큼, 없으면 빈 배열이다.
- 보기의 뜻은 서로 다르고, 테스트를 만들 때 정해 그날은 순서도 바뀌지 않는다.
- 안 푼 단어가 숨겨지면 `items`에서 뺀다.

`POST /api/words/items/{itemId}/answer` → 200

```json
{ "choice": "A", "elapsedMs": 4200 }
```

```json
{
  "choice": "A",
  "correct": false,
  "answer": "B",
  "wordId": 501,
  "meaning": "미루다",
  "example": "They postponed the meeting.",
  "exampleMeaning": "그들은 회의를 미뤘다.",
  "nextReviewDate": "2027-01-14"
}
```

- `choice`는 `A` `B` `C` `D`다. 어휘에는 "모르겠어요"가 없다. `elapsedMs`는 3-2와 같다.
- 처음 맞힌 단어의 `nextReviewDate`는 7일 뒤다. 복습까지 끝난 단어는 `null`이다 (D-044).
- 같은 답을 다시 보내면 처음 결과, 다른 답이면 409 `ALREADY_ANSWERED`. 지난 날짜의 테스트면 409 `SET_CLOSED`. 연 뒤에 숨겨진 단어면 409 `QUESTION_HIDDEN`이고 저장하지 않는다.

## 8. 콘텐츠 관리자

모두 콘텐츠 관리자만 쓴다. 로그인 안 함은 401, 학습자와 운영 관리자는 403이다. 행위별 권한과 남길 기록은 [업무분석_백오피스](../02-planning/업무분석_백오피스.md) 2장에 있다. **어느 응답에도 학습자 한 명의 풀이, 이름, 이메일이 없다** (D-025). 운영 관리자의 API는 M2에 정한다.

| API | 하는 일 | 단계 | 이 API의 오류 | 요구 |
| --- | --- | --- | --- | --- |
| `GET /api/admin/questions` | 문제 목록 | M0 | 400 | FR-CNT-004 |
| `GET /api/admin/questions/{questionId}` | 문제 하나와 정답, 해설 | M0 | 404 | FR-CNT-004 |
| `PATCH /api/admin/questions/{questionId}` | 숨기기, 다시 공개 | M0 | 400, 404, 409 `INVALID_QUESTION_STATUS` | FR-CNT-004 |
| `GET /api/admin/question-stock` | 안 푼 문제 수 | M0 | - | FR-CNT-009 |
| `PUT /api/admin/questions/{questionId}/explanation` | 해설 고치기 | M1 | 400, 404, 409 `INVALID_QUESTION_STATUS` | FR-CNT-007 |
| `PUT /api/admin/questions/{questionId}/replacement` | 고친 문제로 바꾸기 | M1 | 400, 404, 409 `INVALID_QUESTION_STATUS` | FR-CNT-008 |
| `POST /api/admin/questions/import` · `words/import` · `lessons/import` | 파일 등록 | M1 | 400, 413 `FILE_TOO_LARGE` | FR-CNT-001~003 |
| `GET /api/admin/words` · `lessons` | 어휘, 개념 자료 목록 | M1 | 400 | FR-CNT-002, 003 |
| `PATCH /api/admin/words/{wordId}` · `lessons/{lessonId}` | 어휘, 개념 자료 숨기기와 다시 공개 | M1 | 400, 404, 409 `INVALID_QUESTION_STATUS` | FR-CNT-002, 003 |
| `GET /api/admin/question-reports` | 접수된 문제 오류 | M1 | 400 | FR-ETC-003 |
| `POST /api/admin/question-reports/{questionId}/close` | 문제 오류 닫기 | M1 | 400, 404, 409 `INVALID_QUESTION_STATUS` | FR-ETC-003 |

400은 모두 `INVALID_INPUT`이다. `INVALID_QUESTION_STATUS`는 문제뿐 아니라 단어, 개념 자료, 문제 오류에도 쓴다. 지금 상태에서 할 수 없는 변경이라는 뜻이다.

### 8-1. 문제 목록과 숨기기

`GET /api/admin/questions?part=5&type=전치사&status=PUBLISHED&page=0&size=20` → 200. 거르는 값은 모두 넣지 않아도 된다. 번호가 작은 것부터다.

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

- `hidden`은 공개된 문제면 `null`이다. `solvedCount`는 푼 사람의 수이고 누구인지는 알리지 않는다. 학습 쪽과 이어지기 전에는 `null`이다. 0으로 주면 아무도 풀지 않은 것으로 보이기 때문이다. 이 값과 8-2의 수는 풀이 기록을 가진 학습 쪽이 계산해 준다. 방법은 D02에서 정한다.
- `permissionStatus`는 `UNCHECKED`(확인 전) `ALLOWED`(허용) `STOPPED`(중지).
- `version`은 문제가 바뀔 때마다 1씩 는다. 해설을 고칠 때 보낸다.

`PATCH /api/admin/questions/{questionId}` → 200. 응답은 위와 같다.

```json
{ "status": "HIDDEN", "reasonCode": "WRONG_ANSWER", "reason": "보기 두 개가 정답이 됨" }
```

- `status`는 `HIDDEN`(숨기기) 또는 `PUBLISHED`(다시 공개). 이미 그 상태면 409이고 기록을 남기지 않는다.
- `reasonCode`는 숨길 때 꼭 넣는다: `WRONG_ANSWER`(정답 오류) `WRONG_CONTENT`(그 밖의 내용 오류) `RIGHTS`(권리 확인) `OTHER`. 다시 공개할 때는 넣지 않는다. `reason`은 둘 다 꼭 넣고 200자까지다.
- 고친 문제로 바꾼 옛 문제는 다시 공개할 수 없다(409). 같은 문제가 두 번 나오기 때문이다.
- 허락 상태가 "허용"이 아닌 문제도 다시 공개할 수 없다(409). 화면은 이런 문제에 [다시 공개]를 보이지 않는다. 권리 때문에 숨긴 문제가 이유만 적으면 다시 나오는 일을 막는다.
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
- 안 푼 문제는 학습자마다 다르고, 뜻은 [D03](../02-planning/domains/D03_학습.md) 「안 푼 문제」를 따른다. 다만 "같은 날 만든 다른 세트에도 없는 것"은 세트를 고를 때만 쓰는 조건이라 이 수에는 쓰지 않는다 (제안). `lowUnsolvedAverage`는 **최근 7일에 학습한 사람 가운데 적게 남은 다섯 사람의 평균**(소수점 아래는 버림)이다. 학습한 사람이 5명보다 적으면 `null`이다. 한 사람의 값을 주면 그 사람이 몇 문제를 풀었는지 드러나기 때문이다 (D-025).
- M0은 가짜 수를 보이고, 가상 학습자의 수와 상관없이 값을 채운다.
- 화면은 적은 것부터 보이고, M1부터 평균이 10개보다 적으면 "모자람"을 붙인다 (D-087).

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
- 이으면 남은 복습이 새 문제로 넘어간다. 학습 쪽이 오늘 세트를 만들 때 문제를 고르기 전에 연결을 보고, 오늘 복습 5개에 들지 않은 남은 복습까지 모두 넘긴다 ([D03](../02-planning/domains/D03_학습.md) 「고친 문제로 바뀜」, 이벤트스토밍 13장) (제안). 단계와 다음 복습일은 그대로 두고, 새 문제를 이미 푼 사람의 복습은 넘기지 않고 끝낸다 (D-067).
- 이미 이었는지를 새 문제의 상태보다 먼저 본다. 같은 번호를 다시 보내면 처음 결과를 준다. 이은 뒤에는 다른 번호로 바꿀 수 없다(409).

### 8-4. 파일 등록과 어휘·개념 자료

`POST /api/admin/questions/import` → 200. `multipart/form-data`의 `file`에 UTF-8 CSV 하나를 넣는다. 어휘와 개념 자료도 같다.

```json
{ "fileName": "fake-questions.csv", "importedCount": 100, "importedAt": "2027-01-13T10:20:00+09:00" }
```

- 칸은 기획안 6장과 같다. 제공처와 허락 상태는 자료마다 저장한다(D-052).
- 한 줄이라도 틀리면 하나도 저장하지 않고 400으로 틀린 줄을 모두 준다. 줄의 모양은 1장의 예시와 같다.
- 등록하면 바로 공개된다(D-041). 다음에 만드는 세트부터 나온다. 내용이 모두 같은 파일을 다시 올리면 처음 결과를 준다.

`GET /api/admin/words?status=PUBLISHED&page=0&size=20` → 200. 최근에 등록한 것부터다.

```json
{ "items": [ { "wordId": 501, "word": "postpone", "meaning": "미루다", "example": "They postponed the meeting.", "exampleMeaning": "그들은 회의를 미뤘다.", "level": 2, "status": "PUBLISHED", "permissionStatus": "ALLOWED" } ], "page": 0, "hasNext": false }
```

`GET /api/admin/lessons`도 같고 `items`는 `lessonId` `part` `type` `title` `body` `status` `permissionStatus`다.

`PATCH /api/admin/words/{wordId}`와 `PATCH /api/admin/lessons/{lessonId}` → 200. 요청은 `{ "status": "HIDDEN", "reason": "뜻이 틀림" }`이고 응답은 목록의 하나와 같다. `reason`은 꼭 넣는다. 이미 그 상태이거나, 허락 상태가 "허용"이 아닌 것을 다시 공개하면 409다. 고치는 화면은 M2다.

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

- 운영 관리자(M2), 실제 성적 입력(M2), 음원·지문 묶음의 값(M1, D-102), 지문 묶음을 한 번에 숨기는 API(M1, #172), 보기를 고르는 이유의 값(M1, #172), 단어 문제의 종류와 예문 빈칸의 값(M1, D-104, #177), 간편 로그인의 경로와 값(M1, #202). 맡은 사람이 구현을 시작할 때 이 문서에 더한다.
- 이 문서의 CSRF 쿠키 방식, 405·413·415와 필터에서 난 오류도 1-6의 모양으로 나오는지, 없는 주소와 표에 없는 API가 1-8대로 나뉘는지는 스캐폴딩 때 실제로 되는지 확인한다.

## 수정 기록

| 날짜 | 바꾼 내용 | 이슈 |
| --- | --- | --- |
| 2027-01-01 | 형식이 다른 값은 400이고, 로그인이 몰려 차례가 오지 않아도 429이며, 로그인의 이메일은 254자, 비밀번호는 128자까지라고 적음 (제안) | #171 |
| 2026-12-31 | 학습 쪽과 이어지기 전의 `solvedCount`는 `null`이고, 등록 파일에서 칸의 수가 다른 줄을 알리는 모양을 적음 | #172 |
| 2026-12-31 | 5번째로 틀린 로그인과 한 IP에서 10분에 100번을 넘은 로그인의 응답을 429로 정함 (PM) | #171 |
| 2026-12-31 | 1-1에 화면이 저절로 보내는 요청의 `X-Background` 헤더를 더함 (D-098) | #167 |
| 2026-12-31 | 파일 등록을 기다리는 시간을 60초로 정하고, 묶음을 한 번에 숨기는 API와 보기를 고르는 이유의 값을 정할 것에 더함 (김예린) | #172 |
| 2026-12-31 | AI 분석 동의를 켤 때 `consentVersion`을 받고, 지금 버전과 다르면 400으로 거절하고, 이미 그 값이면 바꾸지 않는 것을 적음 (제안) | #171 |
| 2026-12-31 | 자유 학습의 한도에 닿았을 때의 응답(429 `FREE_STUDY_LIMIT_REACHED`)을 정함 | #163 |
| 2026-12-31 | 동의의 글과 버전을 주는 `GET /api/auth/consent`를 더하고, 가입할 인증번호를 청할 때 `consentVersion`을 받음 | #171 |
| 2026-12-31 | 채점할 때 붙이지 않는 원인을 적음 (D-108) | #195 |
| 2026-12-31 | 첫 진단을 Part 5로 고치고 M1에 더 적을 값을 적음 (D-102, D-103) | #191 |
| 2026-12-31 | 인증번호의 남은 시간, 응답을 기다리는 시간, 실패를 따로 세는 것, 적용일을 적음 (D-097, D-098, D-100) | #188 |
| 2026-12-31 | 메일 한도의 기준을 D-094로 고침 | #160 |
| 2026-12-30 | 자유 학습의 오류 칸에 하루 한도의 429(검토안)를 더함 | #161 |
| 2026-12-30 | 자유 학습의 하루 횟수를 적고, 한도에 닿았을 때의 응답을 검토안으로 적음 (D-090) | #179 |
| 2026-12-30 | 비밀번호 변경과 탈퇴의 값을 더하고, 지난주 실적을 보이는 것(D-085)과 메일 한도를 넘을 때, 막힌 동안 비밀번호를 맞춰 보기 전에 429를 주는 것을 적음 (D-087) | #156 |
| 2026-12-30 | 보기별 오답 이유를 D-052에 맞추고 풀이 전에 뺄 칸에도 적고, 종료 알림이 쓰는 `Date` 헤더를 1-1에 적음 | #155 |
| 2026-12-29 | 8-3의 복습을 넘기는 때를 D03에 맞추고, 8-2의 안 푼 문제가 D03의 뜻을 따른다고 적음 | #134, #141 |
| 2026-12-29 | 짧은 진단의 요구사항 번호를 FR-LRN-018로 바꿈 | #146 |
| 2026-12-29 | 8-1 문제 목록의 순서를 번호가 작은 것부터로 바꿈 | #56 |
| 2026-12-29 | `studyDates`에 미리 풀기만 한 날을 넣지 않는 것을 확정해 (제안)을 뺌 | #97 |
| 2026-12-28 | AI 분석의 도메인 번호를 D05에서 D04로 바꿈 (D-053) | #19 |
| 2026-12-28 | 내 학습 현황에 이번 주에 한 복습(`reviewedThisWeek`)과 어휘(`wordsThisWeek`)의 수, "더 확인해 볼 유형"(`checkMore`)을 더함. 미리 풀기만 한 날은 학습한 날에 넣지 않음(제안) | #31 |
| 2026-12-28 | 1-8에 API별 권한표(허용, 401·403·404)를 더함. 허락 상태가 "허용"이 아닌 자료는 다시 공개하지 못하게 하고, 콘텐츠 관리자 API에 요구 번호(FR-CNT-007~009)를 적음. 파일의 칸은 기획안 6장을 가리킴 | #34 |
| 2026-12-28 | 내 학습 현황에 맞힘·틀림·채점 제외와 값이 없는 이유를, 학습 계획에 지난주 실적을 더함 (D-043). 현황의 예시 숫자를 한 학습자의 기록으로 맞춤 | #34 |
| 2026-12-28 | 목표(바꾼 칸만 저장), AI 분석, 학습 계획을 고치고 내 학습 현황에 유형 묶음과 첫 진단을 더함. 푼 문제 다시 보기, 문제 오류 알리기, 8장 콘텐츠 관리자를 더함. 계획은 규칙으로 정하는 예시로 바꾸고(D-056) `solvedThisWeek`를 `countedThisWeek`로 바꿈 | #34 |
| 2026-12-28 | 3·4장을 고치고 7장 어휘를 더함: "모르겠어요", 원인 고르기, 짧은 진단, 오늘 복습 5개와 나머지, 미리 풀기, 보기별 오답 이유, 숨긴 문제. `weakTypes`를 `typeReasons`로 바꾸고 `pickedBy`의 예시를 규칙에 맞춤. 짧은 진단과 오늘 복습에 D-064, D-065 반영 | #34 |
| 2026-12-28 | 1장의 공통 규칙을 채움: 목록, 날짜, 값이 없을 때, 중복 요청, 오류마다 화면이 할 일, 예외 예시. `CSRF_INVALID`·`QUESTION_HIDDEN`·`REVIEW_ALREADY_DUE`·`FILE_TOO_LARGE`·`UNSUPPORTED_REQUEST`·`INTERNAL_ERROR`를 더함 | #34 |
| 2026-12-24 | 반 코드를 없애고 이메일 확인·재설정·자유 학습 추가, `pickedBy`·`decidedBy`·`source` 추가(D-023~D-029), 분석 응답에 `lesson`·`wrongAnswerIds` 추가, 수정 기록 추가, 새 폴더 구조에 맞춤 | #10 |
| 2026-12-24 | 요구 기능을 모두 범위에 넣고, 12/31까지는 프로토타입만 만들도록 단계와 일정을 바꿈 | #8 |
| 2026-12-24 | 처음 작성 | #6 |
