# DB 설계

> 🟡 1장은 데이터의 뜻과 관계(개념 ERD)이고, 테이블 사이의 관계 그림은 논리 ERD에서 그린다. **칸과 제약의 원본은 도메인 문서의 「테이블」 표**([D01](../02-planning/domains/D01_계정.md) · [D02](../02-planning/domains/D02_콘텐츠.md) · [D03](../02-planning/domains/D03_학습.md) · [D04](../02-planning/domains/D04_AI분석.md))이고, 구현한 뒤에는 Flyway 파일이다.

## 1. 개념 ERD

> **무엇을 기억해야 하고 서로 어떻게 이어지는지**만 적는다. 칸, 타입, 키, 인덱스는 논리·물리 ERD에서 정한다. 규칙의 원본은 기획안 5장, 데이터 주인의 원본은 D-037과 이벤트스토밍 9장이다. ❓는 저장할 곳이나 주인이 정해지지 않은 것이고, **(제안)**은 데이터 담당의 의견이다.

**읽는 법:** `||`는 꼭 하나, `o|`는 없거나 하나, `o{`는 없거나 여럿, `|{`는 하나 이상이다. 같은 이름이 두 그림에 나오면 같은 것이다.

### 1-1. 회원과 콘텐츠

```mermaid
erDiagram
  account["계정"]
  social["연결된 회사 계정"]
  email_code["인증번호"]
  ai_consent["AI 동의 이력"]
  goal["학습 목표"]
  role_log["권한 기록"]
  view_log["조회 기록"]
  type_group["유형 묶음"]
  type["유형"]
  file["등록 파일"]
  question["문제"]
  group["지문 묶음"]
  word["단어"]
  lesson["개념 자료"]
  edit_log["고친 이력"]
  work_log["콘텐츠 작업 기록"]
  report["문제 오류 알리기"]
  leave_log["탈퇴 처리 기록"]

  account ||--o{ social : "회사마다 하나까지 연결한다"
  account ||--o| goal : "정한다"
  account ||--o{ ai_consent : "켜거나 끈다"
  account ||--o{ role_log : "권한이 바뀐 계정"
  account ||--o{ view_log : "관리자가 찾은 계정"
  type_group |o--|{ type : "묶는다"
  type ||--o{ question : "나눈다"
  type ||--o{ lesson : "설명한다"
  file |o--o{ question : "담는다"
  file |o--o{ word : "담는다"
  file |o--o{ lesson : "담는다"
  group |o--|{ question : "함께 쓴다"
  question |o--o| question : "고친 새 문제로 이어진다"
  question ||--o{ edit_log : "해설을 고친다"
  question |o--o{ work_log : "숨기거나 다시 공개한다"
  word |o--o{ work_log : "숨기거나 다시 공개한다"
  lesson |o--o{ work_log : "숨기거나 다시 공개한다"
  question ||--o{ report : "오류가 접수된다"
  account ||--o{ report : "알린다"
```

- 인증번호는 가입하기 전에도 쓰고, 탈퇴 처리 기록은 계정을 지운 뒤에도 남는다. 그래서 둘 다 계정과 잇지 않는다. 메일 요청 수는 하루 한도를 세는 값이라 그림에 넣지 않았다.
- 권한 기록과 조회 기록의 선은 **대상이 된 계정**이다. 그 일을 한 사람도 함께 남긴다.
- 콘텐츠 작업 기록 하나는 문제, 단어, 개념 자료 가운데 하나에만 붙는다.
- 제공처와 허락 상태는 파일이 아니라 자료마다 저장한다 ([D02](../02-planning/domains/D02_콘텐츠.md)).
- 탈퇴하면 문제 오류 알리기는 알린 계정만 비우고 이유와 접수는 남긴다 (D02).
- AI가 만든 문제(M2)는 등록 파일이 없다. 유형 묶음은 M1 Part 5의 유형에만 있다 (D-058).

### 1-2. 학습

```mermaid
erDiagram
  account["계정"]
  question["문제"]
  word["단어"]
  level["수준"]
  study_set["학습 세트"]
  item["세트 문제"]
  group["지문 묶음"]
  draft["고르던 답"]
  answer["첫 풀이"]
  picked_cause["고른 원인"]
  review["오답 복습"]
  today_review["오늘 복습"]
  review_answer["복습 풀이"]
  early["미리 풀기"]
  word_test["어휘 테스트"]
  word_item["어휘 테스트 문항"]
  word_review["단어 복습"]
  score["공식 성적 (M2)"]

  account ||--o{ level : "파트마다 하나"
  account ||--o{ study_set : "오늘의 학습, 자유 학습, 짧은 진단"
  study_set ||--o{ item : "담는다"
  question ||--o{ item : "나온다"
  study_set ||--o{ draft : "묶음마다 하나까지 둔다"
  group ||--o{ draft : "채점하기 전의 답을 둔다"
  item ||--o| answer : "답을 낸다"
  answer |o--o| review : "틀리면 생긴다"
  answer ||--o| picked_cause : "알 수 없는 원인을 고른다"
  question ||--o{ review : "다시 나온다"
  review ||--o{ today_review : "그날 낼 것으로 뽑힌다"
  review ||--o{ review_answer : "복습일에 푼다"
  review ||--o{ early : "복습일 전에 푼다"
  account ||--o{ word_test : "하루 하나"
  word_test ||--|{ word_item : "담는다"
  word ||--o{ word_item : "나온다"
  account ||--o{ word_review : "단어마다 하나"
  word ||--o{ word_review : "다시 나온다"
  account ||--o{ score : "동의하고 넣는다"
```

- 한 사람은 한 문제를 처음 푸는 일이 한 번뿐이다. 그래서 세트가 달라도 (사람, 문제)마다 첫 풀이는 하나다 (D-009).
- 고친 문제가 새 번호로 올라오면 오답 복습은 단계와 복습일 그대로 새 문제로 넘어가고, 새 문제를 이미 푼 사람의 복습은 끝난다 (D-067). 첫 풀이는 옛 문제에 그대로 남는다 (D-042). 그래서 첫 풀이와 이어지지 않은 오답 복습이 있을 수 있다 (D-065).
- 고르던 답은 지문 묶음을 풀다가 나갔을 때 이어 풀기 위한 것이다. 채점하면 지우고, 첫 풀이와 정답률에 넣지 않는다 (D-102).
- 오늘 복습은 오늘 세트를 만들 때 하루 5개까지 함께 고르고, 그날은 바꾸지 않는다. 한 복습은 하루에 한 번만 뽑힌다. 고른 뒤에 숨겨진 문제는 빼고 센다 (D-065).

### 1-3. 계획과 AI 분석

```mermaid
erDiagram
  account["계정"]
  plan["이번 주 계획"]
  result["확정한 주간 실적"]
  study_set["학습 세트"]
  ai["AI 결과"]

  account ||--o{ plan : "앱을 연 주마다 하나 이상"
  account ||--o{ result : "지난주마다 하나까지"
  account ||--o{ study_set : "학습한다"
  study_set |o--o| ai : "오늘의 학습을 분석한다"
  plan |o--o| ai : "조정안을 받는다 (M2)"
```

- 주중에 목표를 바꾸면 계획을 고치지 않고 새로 만든다. 그래서 한 주에 계획이 여럿일 수 있다.
- AI 결과 하나는 세트나 계획 가운데 하나에만 붙는다. 세트는 오늘의 학습만 분석한다.
- M1의 계획은 규칙으로만 정한다 (D-056).

### 1-4. 엔티티의 뜻과 주인

**주인**은 그 데이터를 쓰는 하나뿐인 책임이다. 다른 책임은 주인이 공개한 값만 읽는다 (D-037). "지금 표"는 3장에 이미 있는 이름이고, 나머지 표 이름은 [2장](#2-논리-erd)에서 정했다 (제안).

| 엔티티 | 뜻 | 주인 | 지금 표 |
| --- | --- | --- | --- |
| 계정 | 로그인하는 사람 하나. 역할 하나와 동의 상태를 가진다 | 회원·목표 | `account` |
| 연결된 회사 계정 | 간편 로그인에 쓰는 구글, 카카오, 네이버 계정. 한 사람이 회사마다 하나씩 연결할 수 있다 (D-093) | 회원·목표 | `social_account` |
| 인증번호 | 메일 주소를 확인하는 번호 | 회원·목표 | `email_code` |
| AI 동의 이력 | AI 분석 동의를 언제 켜고 껐는지. 지금 값은 계정에 있다 (#166) | 회원·목표 | `ai_consent_log` |
| 메일 요청 수 | 인증 메일의 하루 한도를 세는 수. 가입, 재설정과 탈퇴, IP로 나눠 센다 (D-094, D-105) | 회원·목표 | `email_send_count` |
| 학습 목표 | 목표 점수, 시험일, 직접 고른 하루 문제 수 | 회원·목표 | `learning_goal` |
| 권한 기록 | 누구의 권한을 누가, 언제, 왜 바꿨는지. 3년 보관 (D-049) | 계정 운영 | `role_change_log` |
| 조회 기록 | 운영 관리자가 어느 계정을 찾아봤는지. 1년 보관 (D-049) | 계정 운영 | `account_view_log` |
| 탈퇴 처리 기록 | 탈퇴를 처리한 사람과 날짜만 남긴다. 누가 탈퇴했는지는 남기지 않는다 | 회원·목표 (이벤트스토밍 9·12장) | `withdrawal_log`. 3년 보관 (D-082) |
| 유형 | 문제를 나누는 세부 유형. M1 Part 5의 유형은 묶음 하나에만 든다 (D-058) | 콘텐츠 | `question_type` |
| 유형 묶음 | 세부 유형을 합친 네 개의 큰 분류. 임시 기준 (D-058) | 콘텐츠 | `type_group` |
| 등록 파일 | 한 번에 올린 자료. **내용이 같은지 비교할 값과 처음 등록 결과**를 함께 기억해, 같은 파일을 다시 올리면 처음 결과를 준다 (D-052) | 콘텐츠 (제안) | [D02](../02-planning/domains/D02_콘텐츠.md)의 등록 파일 → `import_file` |
| 문제 | 문장, 보기, 정답, 해설. 지우지 않고 숨긴다 | 콘텐츠 | `question`, `question_choice` |
| 이어진 문제 | 정답이 틀린 옛 문제와 고친 새 문제의 관계 (D-042) | 콘텐츠 | `question`의 이어진 새 문제 |
| 지문 묶음 | 지문이나 음원 하나를 함께 쓰는 문제들. M1의 첫 마이그레이션에 만든다 (D-102) | 콘텐츠 | `question_group`, `passage`, `media` |
| 단어 · 개념 자료 | 외울 단어 · 유형을 설명하는 글. 단어 하나에 뜻과 예문이 여럿일 수 있다 (기획안 5-6) | 콘텐츠 | `word`, `word_meaning` · `lesson` |
| 고친 이력 | 공개한 문제의 해설과 해석을 누가, 언제, 왜 고쳤는지 | 콘텐츠 | [D02](../02-planning/domains/D02_콘텐츠.md)의 고친 이력 → `question_edit_log` |
| 콘텐츠 작업 기록 | 문제, 단어, 개념 자료를 누가, 언제, 왜 숨기거나 다시 공개했는지 | 콘텐츠 | [D02](../02-planning/domains/D02_콘텐츠.md)의 콘텐츠 작업 기록 → `content_status_log` |
| 문제 오류 알리기 | 학습자가 알린 오류와 그 처리 결과 (D-041) | 콘텐츠 | [D02](../02-planning/domains/D02_콘텐츠.md)의 문제 오류 → `question_report` |
| 학습 세트 | 한 번에 내는 문제들. **오늘의 학습, 자유 학습, 짧은 진단**의 세 종류. 고른 이유도 함께 남긴다 | 세트·풀이·복습 | `study_set`. 짧은 진단은 고른 방법 `DIAGNOSIS`로 구분한다 |
| 세트 문제 | 세트에 담긴 문제 하나 | 세트·풀이·복습 | `study_item` |
| 고르던 답 | 지문 묶음에서 채점하기 전에 고른 답들과 지금까지 걸린 시간 (D-102) | 세트·풀이·복습 | `group_draft` |
| 첫 풀이 | 처음 낸 답과 결과, 푼 시간, 틀린 원인, 답을 고르는 과정(#195의 B1). 고치지 않는다 | 세트·풀이·복습 | `answer` |
| 고른 원인 | 틀린 원인이 "알 수 없음"일 때 학습자가 고른 원인. 첫 풀이마다 하나까지다. 처음 붙은 원인은 그대로 두고, 원인별 수는 고른 것으로 센다. 건너뛰면 남기지 않는다 (D-047) | 세트·풀이·복습 | `answer_cause` |
| 수준 | 파트마다 1~5 | 세트·풀이·복습 | `learner_level` |
| 오답 복습 | 틀린 문제의 복습 단계와 다음 복습일 | 세트·풀이·복습 | `review` |
| 오늘 복습 | 그날 내기로 고른 오답 복습. 복습 이행률의 "그날 낸 수"가 된다 (D-065) | 세트·풀이·복습 | `today_review` |
| 복습 풀이 | 복습일이 되어 푼 답 | 세트·풀이·복습 | `review_answer` |
| 미리 풀기 | 복습일 전에 푼 기록. 학습 시간에만 넣고 복습 단계를 바꾸지 않는다 (D-057). 두 번 온 요청은 **복습과 `attemptId`**로 가려내며, 이 둘이 같은 기록은 하나뿐이다 | 세트·풀이·복습 | `early_practice` |
| 어휘 테스트 · 문항 | 하루의 단어들과 단어마다 낸 답 | 세트·풀이·복습 | `word_set` · `word_item` |
| 단어 복습 | 단어의 복습 단계와 다음 복습일 | 세트·풀이·복습 | `word_review` |
| 공식 성적 (M2) | 동의한 학습자가 넣는 실제 점수 | 세트·풀이·복습 (D-087) | `official_score` |
| 이번 주 계획 | 이번 주의 하루 문제 수와 집중할 유형. 규칙으로 계산한 값만 담는다 | 추천·계획 | `study_plan` |
| 확정한 주간 실적 | 월요일 00:00에 확정한 지난주의 목표 인정량과 이번 주 목표 (D-043, D-054) | 추천·계획 (D03 책임 표) | `weekly_result` (제안) |
| AI 결과 | 분석 글과 구성안, 쓰지 못한 이유 | AI 분석 | `ai_report` |

**저장하지 않고 계산하는 것:** 정답률, 약한 유형, 푼 문제 수, 목표 인정량, 이번 주 달성률, 학습 시간, 복습 이행률. 첫 풀이, 고른 원인, 오늘 복습, 복습 풀이, 미리 풀기, 어휘 테스트, 세트, 계획이 있으면 다시 계산할 수 있다. 지금 남길 곳이 없는 값은 1-5에 적었다. 그래서 집계·현황이 저장하는 것은 파일럿 지표의 주 1회 합계(`pilot_weekly_metric`)뿐이다.

### 1-5. 논리 ERD 전에 정할 것

> 무엇으로 정했는지는 [2-1](#2-1-1-5에서-정한-것)에 있다.

| 정할 것 | 정하지 않으면 | 누구와 |
| --- | --- | --- |
| 미리 풀기, 고른 원인, 오늘 복습을 담을 곳. 새 표로 둘지 있는 표에 칸을 더할지 | 논리 ERD에 표를 그릴 수 없다 | 세트·풀이·복습 |
| AI의 구성과 견줄 규칙의 구성을 남길 곳 (D-039) | 어느 쪽이 나은지 견줄 수 없다 | 세트·풀이·복습, AI 분석 |
| 확정한 주간 실적의 주인과, `weekly_result`(제안)에 저장할지 | 지난주 달성률이 나중에 바뀐다 | 추천·계획, 집계·현황 |
| 유형과 유형 묶음을 표로 둘지 설정으로 둘지. 유형 목록의 순서도 함께 | 첫 결과와 동점 순서를 정할 수 없다 | 콘텐츠 |
| 단어 하나의 여러 뜻과 예문을 담을 곳 (기획안 5-6). 지금 `word`는 하나씩만 담는다 | 뜻이 여럿인 단어를 등록할 수 없다 | 콘텐츠 |
| 고친 이력, 콘텐츠 작업 기록, 권한 기록, 조회 기록을 한곳에 둘지 나눌지. 권한 기록, 조회 기록, 탈퇴 처리 기록의 주인 | 보관 기간이 다른 기록이 섞인다 | 콘텐츠, 계정 운영, 회원·목표 |
| 문제 오류 알리기의 주인. 학습자가 만들고 콘텐츠 관리자가 처리한다 | 쓰는 곳이 둘이 된다 | 콘텐츠, 세트·풀이·복습 |
| 탈퇴할 때 권한 기록을 지울지 | 탈퇴와 보관 기간이 부딪친다 | 회원·목표, 계정 운영 |
| 지문 묶음의 고르던 답(D-047, D-102로 M1)과 파일럿 지표의 주 1회 합계(PRD)를 저장할 곳과 주인 | M2와 파일럿을 시작할 때 표를 다시 고친다 | 세트·풀이·복습, 집계·현황 |

## 2. 논리 ERD

> 🟡 1장의 엔티티를 표로 옮겼다. 칸과 UNIQUE는 D01~D04의 「테이블」 표를 따르고, 거기 없는 표와 칸은 **(제안)**이다. 칸 이름은 `snake_case`이고(코드컨벤션_BE), 데이터 타입, 길이, 인덱스, 지우는 방법은 3-1에 있다. **M2 표(`official_score`)는 넣지 않았다.** `question_group`, `passage`, `media`는 M1에 쓴다 (D-102). 로그인 세션을 담는 두 표는 Spring Session의 것이라 그림과 2-3에 넣지 않고 3장에 적었다.

### 2-1. 1-5에서 정한 것

| # | 질문 (1-5) | 이렇게 둔다 | 근거 | 확인할 사람 |
| --- | --- | --- | --- | --- |
| 1 | 미리 풀기, 고른 원인, 오늘 복습을 담을 곳 | **새 표 셋** `early_practice`, `answer_cause`, `today_review`. 양다연 확인, D03에도 반영 | 첫 풀이는 고치지 않으므로 `answer`에 칸을 더해 나중에 채울 수 없다 (D-009). `review_answer`는 (복습, 회차) UNIQUE인데 미리 풀기는 회차를 바꾸지 않아 여러 번 담을 수 없다 (D-057). 오늘 복습은 하루에 여러 줄이다 (D-065) | 세트·풀이·복습 (양다연) |
| 2 | AI의 구성과 견줄 규칙의 구성 | 새 표 없음. 규칙의 구성은 `study_set.pick_reason`(추천 이유), AI의 구성은 `ai_report.result_json` | D03 「오늘 세트의 문제 고르기」, D04 「규칙과 견주는 방법」에 이미 적혀 있다 | 추천·계획, AI 분석 |
| 3 | 확정한 주간 실적의 주인과 저장 | 추천·계획이 `weekly_result`에 쓴다 | D03 「책임」 표, D-043 (지난주 달성률은 저장한다) | 추천·계획, 집계·현황 |
| 4 | 유형과 유형 묶음을 표로 둘지 | **표로 둔다** `question_type`, `type_group`. 유형 목록의 순서는 `sort_order` | 순서를 칸(`sort_order`)으로 두고, 문제와 개념 자료가 외래키로 가리켜 없는 유형을 DB가 막는다. 묶음은 임시 기준이라(D-058) 바꾸기 쉬워야 한다 | 콘텐츠 |
| 5 | 단어의 여러 뜻과 예문 | **`word_meaning`에 뜻마다 한 줄** (순번 1부터). M1의 파일과 화면은 순번 1 하나만 쓰고, 어휘 테스트도 순번 1의 뜻으로 낸다 | 기획안 5-6 ("여러 개 담을 수 있게 표를 준비하고, M1의 화면에는 하나만"). D02도 같이 고쳤다 | 콘텐츠 |
| 6 | 기록을 한곳에 둘지, 기록의 주인 | **나눈다**: 고친 이력, 콘텐츠 작업 기록, 권한 기록, 조회 기록, 탈퇴 처리 기록이 표 하나씩. 고친 이력과 작업 기록은 콘텐츠, 권한·조회 기록은 계정 운영, 탈퇴 처리 기록은 회원·목표가 쓴다. M1에는 개발팀이 권한과 탈퇴를 처리하므로(기획안 5-8) 처리한 계정(`*_by`)을 비우고 `processed_note`에 개발팀원의 GitHub 아이디를 남긴다. 조회 기록과, 허락 상태를 고친 콘텐츠 작업 기록도 같다. 이 칸들은 개발규칙 5장의 데이터 인벤토리에 적었다 (#140). 권한·조회 기록을 누가 보는지는 D-075 | 보관 기간과 칸이 다르다 (D-049, D02). 탈퇴는 회원·목표가 묶는다 (이벤트스토밍 9·12장). 운영 관리자 계정은 M2부터 만든다 (D01) | 콘텐츠, 계정 운영, 회원·목표 |
| 7 | 문제 오류 알리기의 주인 | **콘텐츠**. 학습은 콘텐츠의 공개 UseCase로 접수만 부탁한다 | 표와 처리 API가 D02에 있고, 의존은 학습 → 콘텐츠 한쪽뿐이다 (D-038) | 콘텐츠, 세트·풀이·복습 |
| 8 | 탈퇴할 때 권한 기록을 지울지 | **지우지 않는다** (D-082). 계정이 지워지면 대상 계정의 번호만 남기고 권한 3년, 조회 1년이 지나면 지운다. 그래서 권한 기록과 조회 기록의 대상 계정에는 **외래키를 걸지 않는다**. 기획안 8장(탈퇴하면 한 번에 지운다)의 예외로 팀이 합의했다 | 기획안 8장(지운다)과 D-049(3년)가 부딪친다 | 회원·목표, 계정 운영 |
| 9 | 지문 묶음의 고르던 답, 파일럿 주 1회 합계 | **M1:** 파일럿 지표의 주 1회 합계는 M1에 저장한다. 표는 `pilot_weekly_metric`, (주, 지표)마다 한 줄이다 (D-081). 쓰는 책임은 집계·현황이다 (D-087). 지문 묶음의 고르던 답도 M1에 저장한다 (D-102). 지금까지 걸린 시간을 함께 둔다. 표는 `group_draft`이고 (세트, 묶음)마다 한 줄이다. 채점하면 지우고, 날짜가 지난 세트의 것은 다음 날 안에 지운다 (제안. 김예린이 확인했고 양다연이 한 번 더 본다. #166) | 기획안 10장, PRD (M1에는 주 1회 합계 저장만), D-047 | 집계·현황 (최은정, 산식은 류다연. D-088), 세트·풀이·복습 (양다연) |

### 2-2. 관계 그림

모든 표는 `id`가 기본키다. `answer_cause`만 `answer_id`가 기본키다 (3장의 세션 표는 따로다). 선 이름은 외래키 칸이다. 한 사람(`*_by`) 칸은 관리자 계정의 번호만 담고 외래키가 아니라서 선이 없다 (D-109). 그림에 없는 외래키는 2-3에 모두 있다.

```mermaid
erDiagram
  account ||--o{ social_account : account_id
  account ||--o| learning_goal : account_id
  account ||--o{ ai_consent_log : account_id
  account |o..o{ role_change_log : "target_account_id (FK 없음, D-082)"
  account |o..o{ account_view_log : "target_account_id (FK 없음, D-082)"
  type_group |o--|{ question_type : type_group_id
  question_type ||--o{ question : type_id
  question_type ||--o{ lesson : type_id
  word ||--|{ word_meaning : word_id
  import_file |o--o{ question : import_file_id
  import_file |o--o{ word : import_file_id
  import_file |o--o{ lesson : import_file_id
  question_group |o--o{ question : group_id
  question_group ||--o{ passage : group_id
  question_group ||--o{ media : group_id
  question ||--|{ question_choice : question_id
  question |o--o| question : replaced_by_id
  question ||--o{ question_edit_log : question_id
  question |o--o{ content_status_log : question_id
  word |o--o{ content_status_log : word_id
  lesson |o--o{ content_status_log : lesson_id
  question ||--o{ question_report : question_id
  account |o--o{ question_report : reporter_account_id
```

```mermaid
erDiagram
  account ||--o{ learner_level : account_id
  account ||--o{ study_set : account_id
  study_set ||--o{ study_item : study_set_id
  question ||--o{ study_item : question_id
  question_type ||--o{ study_item : type_id_at
  study_set ||--o{ group_draft : study_set_id
  question_group ||--o{ group_draft : group_id
  study_item ||--o| answer : study_item_id
  account ||--o{ answer : account_id
  question ||--o{ answer : question_id
  question_type |o--o{ study_set : free_type_id
  answer ||--o| answer_cause : answer_id
  account ||--o{ review : account_id
  question ||--o{ review : question_id
  account ||--o{ today_review : account_id
  review ||--o{ today_review : review_id
  question ||--o{ today_review : question_id
  review ||--o{ review_answer : review_id
  question ||--o{ review_answer : question_id
  review ||--o{ early_practice : review_id
  question ||--o{ early_practice : question_id
  account ||--o{ word_set : account_id
  word_set ||--|{ word_item : word_set_id
  word ||--o{ word_item : word_id
  account ||--o{ word_review : account_id
  word ||--o{ word_review : word_id
  account ||--o{ study_plan : account_id
  account ||--o{ weekly_result : account_id
  account ||--o{ ai_report : account_id
```

- 화면을 열어 둔 채 복습이 새 문제로 넘어간 뒤 첫 답이 오는 경우는 D03 「고친 문제로 바뀜」의 "M1 전에 할 일"(양다연)에 있다. 응답에 `questionId`를 주고 받아 다르면 409로 막는다.
- `answer`와 `review`는 외래키로 잇지 않고 (계정, 문제)로 만난다. 고친 문제로 넘어간 복습은 새 문제의 첫 풀이가 없어 만나지 않는다 (D-065, D-067). 복습이 있는 문제와, 남은 복습이 있는 옛 문제에 이어진 새 문제는 (아직 넘어가지 않았어도) 세트에 내지 않으므로 넘어간 뒤에도 만나지 않는다 ([D03](../02-planning/domains/D03_학습.md) 「안 푼 문제」). 오늘 세트에 새 문제가 이미 담긴 뒤 옛 문제와 이어져도, 복습은 다음 오늘 세트를 만들 때 문제를 고르기 전에만 넘긴다. 그때 새 문제를 이미 풀었으면 옛 복습을 끝내므로 (계정, 문제) UNIQUE가 부딪치지 않는다 (D03 「고친 문제로 바뀜」).
- `review_answer`와 `early_practice`는 푼 때의 문제(`question_id`)를 남긴다. 복습이 새 문제로 넘어간 뒤 같은 요청이 다시 와도 이 문제로 처음 결과를 주므로, 풀지 않은 새 문제의 정답과 해설이 나가지 않는다 (API명세서 4-2, 4-3).
- `ai_report.target_id`는 종류에 따라 `study_set`이나 `study_plan`을 가리켜 외래키를 걸지 않는다 (D04).
- `today_review`는 API명세서 4-1대로 (계정, 날짜, 복습)으로 한 줄씩 저장한다. 이 UNIQUE가 "한 복습은 하루에 한 번"을 지킨다. 고른 때의 문제(`question_id`)도 남긴다. 복습이 새 문제로 넘어가 `review.question_id`가 바뀌어도, 그날 숨겨진 문제를 빼고 세는 복습 이행률을 다시 계산할 수 있어야 하기 때문이다 (D-065).
- 학습자가 탈퇴하면 그 계정의 학습 표는 함께 지운다 (기획안 8장). `question_report.reporter_account_id`만 비운다 (D02).

### 2-3. 표마다 칸과 키

FK는 가리키는 표, UK는 UNIQUE다. (제안)이 붙은 표는 이름과 칸 모두 제안이다. 칸의 뜻은 도메인 문서의 「테이블」 표에 있다. 영어 칸 이름은 여기서 처음 붙였고 (제안), 합의하면 도메인 문서도 같이 고친다.

**D01 `account`**

| 표 | 칸 | FK | UK |
| --- | --- | --- | --- |
| `account` | id, email, password_hash, name, role, consented_at, consent_version, ai_consented_at, last_active_on, deletion_notified_at, created_at (last_active_on과 deletion_notified_at은 D-086, D-087). password_hash는 비울 수 있다 (D-093) | | (email) |
| `social_account` | id, account_id, provider, provider_user_id, linked_at (모두 비울 수 없음, D-093) | account_id → account | (provider, provider_user_id), (account_id, provider) |
| `email_code` | id, email, purpose, code_hash, expires_at, fail_count | | (email, purpose) |
| `learning_goal` | id, account_id, target_score, exam_date, daily_count, updated_at | account_id → account | (account_id) |
| `ai_consent_log` | id, account_id, agreed, consent_version, changed_at | account_id → account | |
| `email_send_count` | id, count_date, kind, ip, sent_count | | (count_date, kind, ip) |
| `role_change_log` | id, target_account_id, before_role, after_role, reason, changed_by, processed_note, changed_at | target_account_id는 외래키 없음 (2-1 #8, D-082). changed_by는 번호만 (D-109, M1은 비움) | |
| `account_view_log` | id, target_account_id, viewed_by, processed_note, viewed_at | target_account_id는 외래키 없음 (2-1 #8, D-082). viewed_by는 번호만 (D-109, M1은 비움) | |
| `withdrawal_log` | id, processed_by, processed_note, processed_on | 없음. processed_by는 번호만 (D-109, M1은 비움. 본인 탈퇴와 자동 삭제는 M2에도 비움) | |

- `social_account`의 provider는 `GOOGLE`, `KAKAO`, `NAVER`다. 회사가 늘면 값만 더하고 칸은 더하지 않는다.
- provider_user_id는 `VARCHAR(255)`이고 이 칸만 `ascii_bin`으로 둔다. 구글의 `sub`가 대소문자를 구분하는 ASCII 최대 255자인데([OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect)), MySQL의 기본 설정은 대소문자를 같게 봐서 다른 사람을 같은 사람으로 볼 수 있다. 카카오의 번호도 문자로 담는다. ❓ 네이버 번호의 형식과 최대 길이는 최은정이 확인하고, 그동안 255자로 둔다.
- `ai_consent_log`에는 켤 때와 끌 때마다 한 줄을 더하고 고치지 않는다. 가입할 때 켰으면 그것도 한 줄이다. 지금 켜져 있는지는 `account.ai_consented_at`으로 본다. 둘은 같은 트랜잭션에서, 값이 바뀔 때만 바꾼다. 끌 때는 문구 버전을 받지 않아 consent_version을 비운다. 켤 때는 읽은 글의 버전을 받아 넣는다 ([API명세서](API명세서.md) 2장, 제안).
- `email_send_count`의 kind는 `SIGNUP`(가입), `RESET`(재설정과 탈퇴, D-105), `IP`다. ip는 `IP`일 때만 채우고 나머지는 빈 글자로 둔다. `NULL`은 UNIQUE가 막지 못하기 때문이다. 다음 날 안에 지운다 (개발규칙 5장). 메일을 보내기 전에 종류의 줄과 IP의 줄을 한 트랜잭션에서, 한도보다 작을 때만 1씩 올린다. 하나라도 한도에 닿았으면 둘 다 올리지 않는다.
- `learning_goal.updated_at`은 값이 실제로 바뀔 때만 고친다. 같은 목표를 다시 저장해 시각만 바뀌면 기다리던 AI 분석이 버려진다.
- `account.created_at`(제안)은 가입한 때다. 다시 동의를 받으면 consented_at이 바뀌므로 따로 둔다. "가입하기 전날은 세지 않음"(D03)과 가입일 보기(업무분석_백오피스)에 쓴다.
- 회사가 준 이메일과 토큰을 담는 칸은 두지 않는다. 토큰은 저장하지 않는다 (D-105).

**D02 `content`**

| 표 | 칸 | FK | UK |
| --- | --- | --- | --- |
| `type_group` | id, code(`TG01`~), name, sort_order | | (code) |
| `question_type` | id, part, name, type_group_id, sort_order | type_group_id → type_group (M1 Part 5만) | (part, name) |
| `import_file` | id, kind, file_name, content_hash, row_count, uploaded_by, uploaded_at | 없음. uploaded_by는 번호만 (D-109) | (kind, content_hash) |
| `question` | id, question_no, part, group_id, group_order, type_id, concept_id, body, answer, explanation, translation, difficulty, source, provider, permission_status, status, version, replaced_by_id, import_file_id, reviewed_by, reviewed_at | type_id → question_type, replaced_by_id → question, import_file_id → import_file, group_id → question_group. reviewed_by는 번호만 (D-109) | (question_no), (replaced_by_id) |
| `question_group` | id, group_no, part, script, translation | | (group_no) |
| `passage` | id, group_id, seq, body | group_id → question_group | (group_id, seq) |
| `media` | id, group_id, seq, kind, file_key | group_id → question_group | (group_id, seq) |
| `question_choice` | id, question_id, label, body, wrong_reason, choice_trap (목록의 값, 없으면 `UNKNOWN`. D-106) | question_id → question | (question_id, label) |
| `word` | id, word, difficulty, provider, permission_status, status, import_file_id | import_file_id → import_file | (word) |
| `word_meaning` | id, word_id, seq, meaning, example, example_meaning | word_id → word | (word_id, seq) |
| `lesson` | id, part, type_id, title, body, provider, permission_status, status, import_file_id | type_id → question_type, import_file_id → import_file | (part, type_id, title) |
| `question_edit_log` | id, question_id, before_explanation, after_explanation, before_translation, after_translation, reason, edited_by, edited_at | question_id → question. edited_by는 번호만 (D-109) | |
| `content_status_log` | id, question_id, word_id, lesson_id, action, reason_kind, reason, before_value, after_value, acted_by, processed_note, acted_at | question_id, word_id, lesson_id → 각 표 (**셋 중 하나만** 채운다, CHECK). acted_by는 번호만 (D-109) | |
| `question_report` | id, question_id, reporter_account_id, reason, reported_at, result, closed_by, closed_at | question_id → question, reporter_account_id → account (탈퇴하면 비움). closed_by는 번호만 (D-109) | (reporter_account_id, question_id) |

- `question.concept_id`는 비울 수 있다. 개념 목록은 김예린이 #172에서 만들고, 그 전에는 비워 둔다. 목록을 담을 표가 아직 없어 외래키를 걸지 않는다. 오개념 코드는 `question_choice.choice_trap`에 둔다 (D-106).
- 공개한 뒤에는 문장, 보기, 정답을 고치지 않고 새 번호로 올리므로 `question.id`가 문항의 버전이고, (question_id, label)이 바뀌지 않는 보기의 번호다. `question.version`은 숨기기도 세는 동시 수정 확인용이라 문항의 버전으로 쓰지 않는다.
- `media`의 kind는 `AUDIO`(음원)와 `IMAGE`(그림)다. file_key는 비공개 S3에서 파일을 찾는 이름이다. 파일을 여는 주소는 저장하지 않고 그때마다 만든다 (D-102, D02).
- `content_status_log`의 before_value, after_value는 허락 상태를 고친 기록과 M1에 개발팀이 어휘·개념 자료를 고친 기록에만 쓴다 (D02). M1에는 허락 상태와 어휘·개념 자료를 개발팀이 고치므로(D02, 업무분석_백오피스), 그 기록은 acted_by를 비우고 processed_note에 개발팀원의 GitHub 아이디를 남긴다. 어휘·개념 자료를 고친 기록은 before_value, after_value에 바꾼 칸을 남긴다.

**D03 `learning`**

| 표 | 칸 | FK | UK |
| --- | --- | --- | --- |
| `study_plan` | id, account_id, week_start, plan_no, daily_count, is_custom, focus_types, created_at | account_id → account | (account_id, week_start, plan_no) |
| `weekly_result` (제안) | id, account_id, week_start, credited_count, weekly_target, confirmed_at | account_id → account | (account_id, week_start) |
| `learner_level` | id, account_id, part, level, leveled_at | account_id → account | (account_id, part) |
| `study_set` | id, account_id, study_date, seq, free_part, free_type_id, requested_count, picked_by, pick_reason, rule_version | account_id → account, free_type_id → question_type | (account_id, study_date, seq) |
| `study_item` | id, study_set_id, question_id, item_order, pick_reason, type_id_at, difficulty_at, concept_id_at | study_set_id → study_set, question_id → question, type_id_at → question_type | (study_set_id, question_id) |
| `group_draft` | id, study_set_id, group_id, choices_json, elapsed_ms, updated_at | study_set_id → study_set, group_id → question_group | (study_set_id, group_id) |
| `answer` | id, account_id, question_id, study_item_id, choice, is_correct, elapsed_ms, cause, level_at, first_choice, change_count, first_choice_ms, choice_trap_at, taxonomy_version, answered_at | account_id → account, question_id → question, study_item_id → study_item | (account_id, question_id), (study_item_id) |
| `answer_cause` | answer_id, cause, picked_at | answer_id → answer (기본키) | |
| `review` | id, account_id, question_id, stage, round, next_review_on | account_id → account, question_id → question | (account_id, question_id) |
| `today_review` | id, account_id, study_date, review_id, question_id, pick_order | account_id → account, review_id → review, question_id → question | (account_id, study_date, review_id) |
| `review_answer` | id, review_id, question_id, stage, round, choice, is_correct, elapsed_ms, answered_at | review_id → review, question_id → question | (review_id, round) |
| `early_practice` | id, review_id, question_id, attempt_id, choice, is_correct, elapsed_ms, answered_at | review_id → review, question_id → question | (review_id, attempt_id) |
| `word_set` | id, account_id, study_date | account_id → account | (account_id, study_date) |
| `word_item` | id, word_set_id, word_id, question_kind, switched_to_meaning, choices, answer, choice, is_correct, elapsed_ms, answered_at, next_review_on | word_set_id → word_set, word_id → word | (word_set_id, word_id) |
| `word_review` | id, account_id, word_id, stage, next_review_on | account_id → account, word_id → word | (account_id, word_id) |
| `pilot_weekly_metric` | id, week_start, metric, numerator, denominator, person_count, calculated_at | | (week_start, metric) |

- `answer`의 first_choice(처음 고른 보기), change_count(바꾼 횟수), first_choice_ms(처음 고를 때까지의 시간)는 #195의 B1이다. **모르면 비우고 0으로 적지 않는다.** change_count의 0은 한 번도 바꾸지 않았다는 뜻이다. 이어 푼 지문 묶음과 다시 로그인해 되살린 문제는 앞의 과정을 모르므로 세 칸을 모두 비운다. 한 번에 푼 지문 묶음도 어느 문제를 읽기 시작한 때를 알 수 없어 first_choice_ms는 비운다 (제안). M1의 추천과 채점에는 쓰지 않는다. 답을 낼 때 같은 요청에 함께 보낸다. 모양과 값이 이상할 때의 처리는 [API명세서](API명세서.md) 3-2에 있다. "화면을 본 시간"은 따로 두지 않는다. elapsed_ms가 이미 화면을 벗어난 동안 멈춰 거의 같은 값이다 (PM, 2026-12-31, [PR #216의 댓글](https://github.com/Team-Crewdy-READY/Crewdy-docs/pull/216#issuecomment-8247907113). #195의 B1에서 바뀜).
- `study_item`의 type_id_at, difficulty_at, concept_id_at은 **낼 당시의** 유형, 난이도, 개념이다. 나중에 문제를 고쳐도 바꾸지 않는다. `answer`의 choice_trap_at은 채점할 때 고른 보기의 오개념 코드이고, taxonomy_version은 **choice_trap_at에 쓴** 오개념 분류의 버전이다. concept_id_at은 세트를 만들 때 남겨 때가 다르므로 이 버전으로 읽지 않는다. 분류가 없으면 비운다. 이 칸들과 pick_reason은 힌트가 되므로 답을 내기 전 응답에 넣지 않는다 (개발규칙 1-1). pick_reason은 그 문제를 고른 이유, `study_set.rule_version`은 문제를 고른 규칙의 버전이다. 이 규칙을 바꾸면 버전도 바꾼다.
- `group_draft`는 지문 묶음의 답을 채점하기 전에 잠시 두는 표다. choices_json에는 세트 문제마다 고른 답을, elapsed_ms에는 지금까지 걸린 시간을 둔다. 두 기기에서 열어도 시간이 두 번 더해지지 않게, 서버가 더하지 않고 화면이 보낸 합계로 덮어쓴다. 첫 풀이를 저장하는 트랜잭션에서 함께 지운다. 저장할 때는 세트 행을 잠그고, 이미 채점했거나 날짜가 지난 세트면 저장하지 않는다. 그러지 않으면 늦게 온 요청이 지운 줄을 다시 만든다 (제안). 날짜가 지난 세트의 것은 모두 다음 날 안에 지운다 (제안). ❓ 저장하고 불러오는 API(돌려줄 때 채점한 답의 `choice`와 이름이 겹치지 않게)와 오늘 안에만 이어 풀 수 있다는 안내는 #174에서 정한다.
- `word_item`의 question_kind는 `MEANING`(뜻 고르기), `BLANK`(예문 빈칸), `LISTENING`(듣고 고르기)이다. 소리가 안 나와 뜻 고르기로 바꾸면 question_kind를 `MEANING`으로 고치고 switched_to_meaning을 참으로 적은 뒤 채점한다 (D-104, D03). ❓ 화면이 바꾼 것을 알리는 방법은 #177에서 정한다. next_review_on(제안)은 답을 낸 뒤 정해진 다음 복습일이고, 같은 요청이 다시 오면 처음 결과를 주는 데 쓴다. choice가 있는데 비어 있으면 복습이 끝난 것이다.
- `word_item.answer`는 문제를 만들 때 정한 정답 기호다. 예문 빈칸의 정답은 단어의 원래 모양과 다를 수 있고, 나중에 뜻을 고쳐도 그때의 정답으로 채점해야 한다. 답을 내기 전 응답에 넣지 않는다.
- 어휘 답은 있는 줄의 빈칸을 채우므로 UNIQUE가 두 번 온 답을 막지 못한다. choice가 비어 있을 때만 바꾸고, 바뀐 줄이 하나일 때만 `word_review`를 바꾼다. 이미 차 있으면 저장된 답과 견줘, 같으면 처음 결과를 주고 다르면 409로 막는다.
- 유형별 정답률은 문제의 지금 유형으로 센다 (PR #207의 I02, 제안). type_id_at은 나중에 추천을 되짚어 볼 때만 쓴다 (제안).
- 개인별 복습일(#199)을 켜기 전에, 복습마다 정책 버전과 정해진 다음 복습일을 남길 칸을 새 마이그레이션으로 더한다. 기억 상태는 `answer`, `review_answer`, `word_item`으로 다시 계산할 수 있어 V1에 두지 않는다.
- 끝난 `review`와 `word_review`는 next_review_on을 비우고 줄은 지우지 않는다.
- ❓ 음원을 들은 횟수(기획안 5장, LC)를 둘 칸이 없다. LC를 열기 전에 양다연과 류다연이 정하고 새 마이그레이션으로 더한다. M1의 LC는 가짜 자료뿐이라 그 전에 잃는 기록이 없다.
- `pilot_weekly_metric`에는 계정을 가리키는 칸이 없다. person_count는 5명 미만인지 볼 때 쓴다 (D-051). 계산하는 때는 D03에 있다. `metric`에는 `WEEK3_LEARNING`(3주차 학습 비율), `INITIAL_DIAGNOSIS_COMPLETION`(첫 진단 완료율), `NEXT_DAY_RETURN`(다음 날 재방문율), `REVIEW_ADHERENCE`(복습 이행률)를 넣는다. 분모가 0인 주에도 numerator, denominator, person_count를 0으로 적어 네 줄을 남긴다 (D-092).

**D04 `ai`**

| 표 | 칸 | FK | UK |
| --- | --- | --- | --- |
| `ai_report` | id, account_id, kind, target_id, report_date, status, fixed_text_json, result_json, fail_reason, goal_changed_at_snapshot, consented_at_snapshot, model, input_token_count, output_token_count, latency_ms, created_at | account_id → account. target_id는 걸지 않음 | (kind, target_id) |

- goal_changed_at_snapshot(제안)은 부탁할 때의 `learning_goal.updated_at`이다. 목표 점수와 시험일은 저장하지 않는다. 결과를 저장하기 전에 목표나 동의가 바뀌었는지 볼 때만 쓴다.
- input_token_count는 AI에 넣은 토큰, output_token_count는 AI가 낸 토큰의 수다. 둘의 값이 달라 한 칸에 더하면 한 사람당 비용(D04)을 계산할 수 없다 (제안).

## 3. 테이블 정의

| 도메인 | 테이블 |
| --- | --- |
| D01 `account` | `account`, `social_account`, `email_code`, `email_send_count`, `learning_goal`, `ai_consent_log`, `role_change_log`, `account_view_log`, `withdrawal_log` |
| D02 `content` | `question`, `question_choice`, `question_group`, `passage`, `media`, `word`, `word_meaning`, `lesson`, `type_group`, `question_type`, `import_file`, `question_edit_log`, `content_status_log`, `question_report` |
| D03 `learning` | `study_plan`, `weekly_result`(제안), `learner_level`, `study_set`, `study_item`, `group_draft`, `answer`, `answer_cause`, `review`, `today_review`, `review_answer`, `early_practice`, `word_set`, `word_item`, `word_review`, `pilot_weekly_metric`, `official_score`(M2) |
| D04 `ai` | `ai_report` |
| 로그인 세션 (Spring Session) | `SPRING_SESSION`, `SPRING_SESSION_ATTRIBUTES` |

타입, 길이, 인덱스와 지우는 방법은 [3-1](#3-1-물리-erd)에 있다.

- **세션 표 (D-076, #167):** Spring Session 4.2.0이 주는 MySQL용 표를 이름과 칸 그대로 쓴다. 원본은 `spring-session-jdbc` 안의 `org/springframework/session/jdbc/schema-mysql.sql`이다. 우리 코드가 직접 쓰지 않는다. `PRINCIPAL_NAME`에는 이메일이 아니라 계정 번호를 넣고, `account`에 외래키를 걸지 않는다. 간편 로그인으로 처음 온 사람이 동의하기 전에는 회사의 고유 번호, 이메일, 이름이 `SPRING_SESSION_ATTRIBUTES`에 들어간다 (D-105). ❓ 10분 뒤에 이 값을 지우는 방법은 #202에서 정한다.
- **관리자였던 계정의 탈퇴 (D-109):** 관리자가 한 일을 남기는 칸(`uploaded_by`, `reviewed_by`, `edited_by`, `acted_by`, `closed_by`, `changed_by`, `viewed_by`, `processed_by`)은 `account`에 외래키를 걸지 않고 번호만 둔다. 탈퇴해도 콘텐츠 기록은 자료가 있는 동안 남는다(D-082). 외래키가 없으므로 코드에서 아래를 지킨다.
  1. 번호는 서버가 로그인 세션에서 얻어 넣는다. 요청에 있는 번호를 쓰지 않는다. M1에 개발팀이 처리한 것은 지금처럼 비우고 `processed_note`에 남긴다.
  2. 지운 계정의 번호를 다시 쓰지 않는다. 백업을 되살린 뒤에도 새 계정의 번호가 지운 번호보다 큰지 확인한다.
  3. 번호에 맞는 계정이 없으면 "탈퇴한 관리자"로 보인다. 기록이 목록에서 빠지거나 오류가 나지 않아야 한다.
  4. 관리자는 스스로 탈퇴하지 못한다. `DELETE /api/me`는 학습자만 쓰고 관리자 계정은 개발팀이 처리한다 (API명세서 2장).

### 3-1. 물리 ERD

> 🟡 첫 마이그레이션 `V1__create_tables.sql`의 기준이다. 근거를 적지 않은 값은 모두 (제안)이다. 머지한 뒤에는 Flyway 파일이 원본이고, 바꿀 때는 새 번호의 파일을 더한다 (개발규칙 1-8).

**타입**

| 값 | 타입 | 까닭 |
| --- | --- | --- |
| id, 다른 표를 가리키는 번호, `*_by`, concept_id, concept_id_at | `BIGINT`. id는 `AUTO_INCREMENT` | 지운 번호를 다시 쓰지 않는다 (D-109). 개념 목록의 표는 아직 없지만 다른 번호와 같은 타입으로 둔다. `study_set.picked_by`는 `RULE` 같은 정해진 값이라 번호가 아니다 |
| 시각 | `DATETIME(6)` UTC | 개발규칙 4장 |
| 날짜 | `DATE`. 한국 날짜 | D-009 |
| 수, 순번, 단계, 수준, 난이도, 파트 | `INT` | 작은 타입과 섞으면 Entity와 어긋나기 쉽다 |
| 밀리초(`*_ms`) | `BIGINT` | 내부 인터페이스의 `elapsedMs`가 `Long`이다 |
| 참/거짓 | `BOOLEAN` | |
| 정해진 값(상태, 종류, 원인, 고른 답, `study_item.pick_reason`) | `VARCHAR(30)` | DB의 `ENUM`은 값을 더할 때마다 표를 고쳐야 한다. 값은 서버가 검사한다 |
| `study_set.pick_reason`, `focus_types`, `choices`, `*_json` | `JSON` | |

세션 표는 Spring Session의 원본대로 시각이 `BIGINT`다.

**글자의 길이**

| 칸 | 길이 |
| --- | --- |
| email | 254 |
| name (`account`) | 30 (D-097) |
| password_hash, code_hash, provider_user_id | 255 |
| consent_version, rule_version, taxonomy_version | 30 |
| ip | 45 |
| reason (권한, 고친 이력, 콘텐츠 작업 기록) | 200 (API명세서 8장) |
| processed_note, 유형과 묶음의 이름, provider(제공처), model, metric, word | 100 |
| question_no, group_no, `type_group.code` | 50 |
| meaning, 보기의 글, 개념 자료의 제목, file_name, file_key | 500 |
| content_hash · attempt_id | `CHAR(64)` · `CHAR(36)` |
| 문장, 해설, 해석, 지문, 대본, 예문, 개념 자료의 본문, 왜 답이 아닌지, 바꾸기 전과 뒤 | `TEXT` |

길이를 넘은 값은 저장하기 전에 서버가 400 `INVALID_INPUT`으로 막는다 (제안). 막지 않으면 DB 오류가 500으로 나간다.

**비울 수 있는 칸.** 여기 없는 칸은 비울 수 없다.

| 표 | 칸 |
| --- | --- |
| `account` | password_hash, consented_at, consent_version, ai_consented_at, last_active_on, deletion_notified_at. 동의의 두 칸은 개발팀이 만드는 관리자 계정 때문이다 |
| `ai_consent_log` · `learning_goal` | consent_version · target_score, exam_date, daily_count |
| `role_change_log`, `account_view_log`, `withdrawal_log`, `import_file`, `question_edit_log`, `content_status_log` | `*_by`, processed_note, reason_kind, `content_status_log`의 reason(고친 문제로 바꿀 때는 받지 않는다, API명세서 8장), `question_edit_log`와 `content_status_log`의 바꾸기 전과 뒤의 값(`role_change_log`의 역할은 늘 채운다), `content_status_log`의 question_id·word_id·lesson_id |
| `question_type` · `question_group` | type_group_id · script, translation |
| `question` | group_id, group_order, concept_id, body, translation, replaced_by_id, import_file_id, reviewed_by, reviewed_at. body는 Part 1·2에 화면의 문장이 없어서다 |
| `question_choice` | wrong_reason. body는 Part 1·2에도 채운다. 푼 뒤에 보여 주기 때문이다 (기획안 5-13, 6장). Part 2는 보기가 세 줄이다 |
| `word`, `lesson` · `word_meaning` | import_file_id, `word`의 difficulty(없으면 등록한 순서로 낸다, 기획안 5-6) · example, example_meaning |
| `question_report` | reporter_account_id, result, closed_by, closed_at |
| `study_set` · `study_item` | free_part, free_type_id, pick_reason, rule_version · pick_reason, concept_id_at |
| `group_draft` | elapsed_ms. 모르면 비운다 (D03) |
| `answer` | elapsed_ms, cause, first_choice, change_count, first_choice_ms, choice_trap_at, taxonomy_version |
| `review`, `word_review` | next_review_on |
| `review_answer`, `early_practice` | elapsed_ms |
| `word_item` | choice, is_correct, elapsed_ms, answered_at, next_review_on |
| `ai_report` | result_json, fail_reason, goal_changed_at_snapshot, consented_at_snapshot, model, input_token_count, output_token_count, latency_ms |

**글자를 비교하는 방식**

| 어디 | 방식 | 뜻 |
| --- | --- | --- |
| 우리 표 전체 | `utf8mb4_0900_as_ci` | 대소문자만 같게 본다 (이메일, D-097). MySQL의 기본값은 `é`와 `e`도 같게 봐서 쓰지 않는다 |
| `word.word` | `utf8mb4_0900_as_cs` | `Polish`와 `polish`를 다른 단어로 둔다 (김예린, 2026-12-31, PR #216) |
| `social_account.provider_user_id` | `ascii_bin` | D-093 |

**인덱스.** UNIQUE와 외래키의 인덱스에 넷을 더한다: `answer`(account_id, answered_at), `review`(account_id, next_review_on), `word_review`(account_id, next_review_on), `ai_report`(account_id, kind, report_date).

**지우는 방법.** 외래키에 `ON DELETE`를 걸지 않는다. 탈퇴는 영역마다 자기 표를 지운다(이벤트스토밍 13장). `account`에 외래키가 있는 표를 빠뜨리면 DB가 막아 바로 드러난다. **`SPRING_SESSION`과 `email_code`는 외래키가 없어 빠뜨려도 오류가 나지 않는다.** 그래서 코드로 지우고 테스트로 확인한다. 세션 표만 Spring Session의 원본대로 `CASCADE`다. 한 영역 안에서는 가리키는 쪽을 먼저 지운다.

1. `answer_cause` → `answer`, `group_draft`, `today_review`, `review_answer`, `early_practice` → `review`, `study_item` → `study_set`, `learner_level`
2. `word_item` → `word_set`, `word_review`
3. `study_plan`, `weekly_result`, `ai_report`. `question_report`는 알린 계정만 비운다
4. `ai_consent_log`, `social_account`, `learning_goal`, 그 이메일의 `email_code` → `account`. 이메일을 알아야 `email_code`를 찾으므로 `account`를 마지막에 지운다
5. 위의 것을 **커밋한 직후** 그 계정 번호의 모든 `SPRING_SESSION`을 지운다 (PM, 2026-12-31, D-118). Spring Session은 따로 저장해 한 트랜잭션에 넣기 어렵다. 딸린 값은 `CASCADE`로 함께 지워진다. 지우지 못해도 탈퇴는 성공이고, 계정이 없어 그 세션의 요청은 401이다. 남은 줄은 늦어도 14일 안에 청소된다

**잠그는 순서.** 계정 → 세트 → 수준이다 (D-038, D-122, 이벤트스토밍 12장). 탈퇴는 계정부터 잠근다 (제안). **답 제출도 계정 행을 먼저 `FOR SHARE`로 잠근다** (D-122). 풀이를 넣을 때 외래키 때문에 어차피 계정 행에 공유 잠금이 걸린다. 수준을 잠근 뒤에 걸리면, 계정을 잠그고 수준을 기다리는 쪽(목표를 바꾼 뒤의 세트 열기와 주간 계획)과 서로 기다리다 한쪽이 실패한다. 공유 잠금이라 같은 사람이 두 기기에서 답을 내도 계정 행에서는 기다리지 않는다. 표를 쓰는 책임은 이벤트스토밍 9장에 있다.

## 4. 이력과 삭제

| 대상 | 방법 | 원본 |
| --- | --- | --- |
| 첫 풀이, 복습 풀이 | 고치지 않고 새 줄로 남긴다 | D-009 |
| 학습 계획 | 바꾸면 새 줄 (계획 번호) | D03 |
| 문제 | 지우지 않고 상태를 바꾼다 (숨김, 버림) | 기획안 5-8, 5-14 |
| 탈퇴한 계정과 기록 | **실제로 지운다.** 권한·조회 기록에는 계정 번호만 남는다 (D-082) | 기획안 8장 |
| AI 동의 이력 | 켜고 끌 때마다 새 줄. 탈퇴하면 지운다 | 개발규칙 5장 |
| 지문 묶음에서 고르던 답 | 채점하면 바로, 날짜가 지난 세트의 것은 다음 날 안에 지운다 (제안) | 개발규칙 5장 |
| 메일 요청 수 | 다음 날 안에 지운다 | 개발규칙 5장 |
| 1년 쓰지 않은 계정 | 30일 전에 알리고 탈퇴와 같이 지운다 | D-086 |
| 로그 | 14일 뒤 삭제 🟡 | 아키텍처 5장 |

## 수정 기록

| 날짜 | 바꾼 내용 | 이슈 |
| --- | --- | --- |
| 2027-01-02 | 답 제출이 계정 행을 먼저 잠그게 하고, 답을 고르는 과정의 모양을 API명세서로 연결함 | #174 |
| 2026-12-31 | 탈퇴할 때 세션은 계정을 지운 것을 커밋한 직후에 지우는 것으로 고침 (D-118) | #167 |
| 2026-12-31 | AI 분석 동의를 켤 때 문구 버전을 받는 방법을 API명세서로 연결함 | #171 |
| 2026-12-31 | 대소문자만 다른 단어를 다른 단어로 두는 것이 확정됨 (김예린). 역할을 바꾼 기록의 앞뒤 역할은 비울 수 없다고 적음 | #163 |
| 2026-12-31 | 탈퇴할 때 외래키가 없는 세션과 인증번호도 코드로 지운다고 적음. 밀리초를 `BIGINT`로 바꾸고, 개념 번호의 타입과 분류 버전의 뜻을 적고, 토큰 수를 넣은 것과 나온 것으로 나눔. 보기의 글은 비울 수 없게, 묶음의 걸린 시간은 비울 수 있게 바꾸고, 길이를 넘은 값을 막는 것을 적음. 화면을 본 시간을 빼는 것이 확정됨 (PM) | #166 |
| 2026-12-31 | 물리 ERD(타입, 길이, 비울 수 있는 칸, 글자 비교, 인덱스, 지우는 방법)를 3-1에 적음. 채점할 때의 개념과 오개념 코드, 단어 문제의 정답 기호, 가입한 때를 더하고, 화면을 본 시간을 빼고, 리뷰에서 나온 규칙을 적고, 동의를 끌 때 문구 버전을 비움 | #166 |
| 2026-12-31 | 첫 마이그레이션에 넣을 표와 칸을 더함: `group_draft`, `ai_consent_log`, `email_send_count`, 세션 표, `passage`와 `media`의 칸, 답을 고르는 과정, 낼 당시의 유형과 난이도, 규칙 버전, 단어 문제의 종류와 답을 낸 시각, 개념 번호. `ai_report`에는 목표 점수 대신 목표를 바꾼 시각만 둠 | #166 |
| 2026-12-31 | 관리자가 한 일의 번호를 외래키 없이 둘 때 코드에서 지킬 네 가지를 적음 (D-109) | #166 |
| 2026-12-31 | 관리자였던 계정의 탈퇴를 정함 (D-109) | #166 |
| 2026-12-31 | M1에 쓰는 묶음·지문·음원 표, 단어 문제의 종류, 보기를 고르는 이유, 토큰을 저장하지 않는 것을 적음 (D-102, D-104~D-106) | #191 |
| 2026-12-30 | 연결된 회사 계정 표 `social_account`를 더하고 `password_hash`를 비울 수 있게 함 (D-093) | #194 |
| 2026-12-30 | `pilot_weekly_metric`의 `metric` 값과 분모가 0인 주의 줄을 정함 (D-092) | #136 |
| 2026-12-30 | 파일럿 지표 합계를 확인할 사람을 D-088에 맞춤 | #161 |
| 2026-12-30 | `pilot_weekly_metric`(D-081)과 자동 삭제에 쓸 칸(D-086)을 더하고, 탈퇴한 계정의 기록(D-082)을 확정함. 관리자였던 계정의 탈퇴와 `metric`의 값을 ❓로 적음 | #156 |
| 2026-12-29 | 담당들의 답 반영: 탈퇴 처리 기록 확정(신아림), 권한·조회 기록은 탈퇴해도 남기고 대상 계정에 외래키 없음(#143, 제안), `word_item` UNIQUE 확정(양다연), 개발팀이 어휘·개념 자료를 고친 기록 | #134 |
| 2026-12-29 | `question_group`을 M1 빈 표로(D-074), 남은 ❓에 담당을 적음, 권한·조회·탈퇴 처리 기록과 D03의 칸을 도메인 문서에 넣고 담당이 확인한 것만 (제안)을 지움, 권한·조회 기록을 누가 보는지는 D-075 | #134 |
| 2026-12-29 | 논리 ERD 3차 리뷰 반영: 복습 풀이·미리 풀기에 푼 때의 문제를 더함, 넘긴 복습과 (계정, 문제) UNIQUE의 ❓를 정함(D03), 콘텐츠 작업 기록에도 `processed_note` | #134 |
| 2026-12-29 | 논리 ERD 2차 리뷰 반영: `today_review`에 고른 때의 문제를 더함, 넘어간 복습의 새 문제는 세트에 내지 않음(D03), 조회 기록에도 `processed_note`, `question_group`은 11장 ❓로, 복습 풀이·미리 풀기의 문제 칸은 ❓ | #134 |
| 2026-12-29 | 논리 ERD 리뷰 반영: 유형·단어 뜻(`word_meaning`)·기록의 주인·문제 오류의 ❓를 정함, `today_review`를 (계정, 날짜, 복습)으로, 탈퇴 처리 기록은 회원·목표, M1의 처리한 사람은 `processed_note`, 파일럿 주 1회 합계를 M1로 나눔, 그림에 빠진 선을 더함 | #134 |
| 2026-12-29 | 2장 논리 ERD를 더함: 1-5의 답, 관계 그림, 표마다 칸과 키. ❓였던 표 이름을 정함 (제안). 2·3장을 3·4장으로 바꿈 | #134 |
| 2026-12-29 | 정해진 두 가지를 논리 ERD 전에 정할 것에서 뺌: 새 문제가 0개인 날에도 오늘 세트를 저장하고, 안 푼 문제가 숨겨진 시각은 콘텐츠 작업 기록에서 읽음 (D03) | #19 |
| 2026-12-28 | AI 분석의 도메인 번호를 D05에서 D04로 바꿈 (D-053) | #19 |
| 2026-12-28 | 1-4에서 D02에 이미 있는 등록 파일, 이어진 문제, 고친 이력, 콘텐츠 작업 기록, 문제 오류의 저장할 곳을 적음 | #19 |
| 2026-12-28 | 이미 정한 것(넘긴 복습, 허락 상태, 탈퇴한 뒤의 문제 오류, 짧은 진단의 구분)을 1장에 적고 정할 것에서 뺌. `weekly_result`(제안)를 표 목록에 더하고 "회차"를 "계획 번호"로 고침 | #57 |
| 2026-12-28 | 1장을 개념 ERD로 바꿈: 엔티티의 뜻, 관계, 데이터 주인과 논리 ERD 전에 정할 것 | #31 |
| 2026-12-24 | 처음 작성 (팀 노션 양식에 맞춤), 방향 결정(D-023~D-034) 반영 | #10 |
