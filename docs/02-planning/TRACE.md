# TRACE — 요구사항 추적표

> 🟡 초안. 요구(R) → 기능(FR) → 화면 → API → 테이블 → 인수 조건 → 테스트를 한 줄로 잇는다. 2026-12-29의 `develop`(8f57764)을 기준으로 했다.
> **여기에서 새로 정하는 것은 없다.** 원본은 [요구사항명세서](요구사항명세서.md), [화면설계](../03-design/화면설계.md), [API명세서](../03-design/API명세서.md), [도메인 문서](domains/README.md)이고, 다르면 원본이 맞다.

## 1. 읽는 법

- **단계**는 요구사항명세서 1장의 값이다.
- **인수 조건**은 요구사항명세서 3장의 절이다. `3-1 #10`은 3-1의 10번이다. 3-3부터는 번호가 없어 절만 적는다.
- **테이블**은 도메인 문서의 이름이다. 원본에는 기능과 테이블을 잇는 표가 없어, 이 칸은 API와 도메인 문서를 읽고 이은 것이다 **(제안)**. 책임별 담당이 확인한다.
- **M0 테스트**는 [프론트엔드 레포](https://github.com/Team-Crewdy-READY/Crewdy-frontend)의 `src`에 있는 테스트 파일 이름이다. 가짜 데이터의 화면을 검사한 것이고, 서버의 동작을 검사한 것은 아니다. `-`는 M0에 만들지 않는 것이다.
- **❓**는 원본에 없거나 정해지지 않은 것이다. 5장에 모았다.

## 2. 요구에서 기능으로

| 요구 | 기능 | M0에 보이는 것 |
| --- | --- | --- |
| R1 취약점 분석 | FR-LRN-003, FR-LRN-018, FR-AI-001 | FR-LRN-018 빼고 |
| R2 맞춤 추천 | FR-LRN-001, FR-LRN-004, FR-LRN-017, FR-LRN-018, FR-AI-004, FR-AI-005 | FR-LRN-001만 |
| R3 오답과 반복 | FR-LRN-005, FR-LRN-006, FR-LRN-015, FR-ETC-002, FR-AI-001 | FR-LRN-015 빼고 |
| R4 예상 점수 | FR-LRN-012, FR-LRN-016 | FR-LRN-012의 안내만 |
| R5 맞춤 어휘 | FR-LRN-007, FR-LRN-008 | O |
| R6 시간과 통계 | FR-LRN-009 | O |
| R7 학습 계획 | FR-ACC-003, FR-LRN-010, FR-AI-002 | FR-AI-002 빼고 |
| R8 매일 자동 제공 | FR-LRN-001, FR-LRN-011, FR-CNT-003 | FR-CNT-003 빼고. FR-LRN-011은 칸만 |
| R9 LC | FR-LRN-013, FR-CNT-005 | 없음 (M1에 가짜 자료로 준비) |
| R10 RC | FR-CNT-001, FR-CNT-005, FR-LRN-002, FR-LRN-014 | FR-LRN-002만 (Part 5) |
| R11 VOCA | FR-CNT-002, FR-LRN-007, FR-LRN-008 | FR-CNT-002 빼고 |
| R12 관리자 페이지 | FR-CNT-001 ~ FR-CNT-009, FR-ACC-009 | FR-CNT-004, FR-CNT-009 |
| R13 앱과 웹 | FR-APP-001 | 휴대폰 크기의 화면만 |
| R14 자료 추가 | FR-CNT-001, FR-CNT-002, FR-CNT-006, FR-AI-003 | 문제 목록만 |
| R15 일반 학습자 | FR-ACC-001, FR-ACC-002, FR-ACC-004, FR-ACC-006, FR-ACC-007, FR-ACC-008, FR-ACC-010 | 없음 (M1) |

**R1~R15 모두 기능이 하나 이상 있다.** FR-ETC-003(문제 오류 알리기)은 요구에는 없지만 하기로 한 것이다 (기획안 4장).

## 3. 기능 추적표

### 3-1. 계정 (D01)

| 기능 | 단계 | 화면 | API | 테이블 | 인수 조건 | M0 테스트 |
| --- | --- | --- | --- | --- | --- | --- |
| FR-ACC-001 가입 | M1 | `/signup` | `GET /api/auth/consent`, `POST /api/auth/signup` | `account`, `social_account` (D-093), `ai_consent_log` | 3-3 | - |
| FR-ACC-002 로그인·로그아웃 | M1 | `/login`, `/me`(로그아웃) | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me` | `account`, `social_account` (D-093) | 3-3 | - |
| FR-ACC-003 목표 설정 | M0 M1 | `/goal` | `PUT /api/me/goal`, `GET /api/me` | `learning_goal` | 3-1 #1~9 | `GoalPage`, `goal` |
| FR-ACC-004 비밀번호 변경·재설정 | M1 | `/password`, `/password/reset` | `PUT /api/me/password` (D-087), `POST /api/auth/password-resets`, `PUT /api/auth/password-resets` | `account`, `email_code`, `email_send_count` | 3-3 | - |
| FR-ACC-006 이메일 확인 | M1 | `/signup` | `POST /api/auth/email-codes` | `email_code`, `email_send_count` | 3-3 | - |
| FR-ACC-007 AI 분석 동의 | M1 | `/signup`, `/goal`, `/me` | `GET /api/auth/consent`, `PUT /api/me/ai-consent` | `account`, `ai_consent_log` | 3-3 | - |
| FR-ACC-008 탈퇴 | M1 | `/me` | `DELETE /api/me` (D-087) | 계정의 모든 표, `withdrawal_log` | 3-3 | - |
| FR-ACC-009 계정 운영 | M2 | `/admin/accounts` (D-087) | M2에 정함 | `role_change_log`, `account_view_log` | 3-3 | - |
| FR-ACC-010 내 정보와 문의 | M1 | `/me`, `/login` (문의할 곳) | `GET /api/me`. 나머지는 FR-ACC-003, FR-ACC-004, FR-ACC-007, FR-ACC-008의 API | `account`, `learning_goal` (읽기만) | 3-3 | - |

### 3-2. 콘텐츠 (D02)

| 기능 | 단계 | 화면 | API | 테이블 | 인수 조건 | M0 테스트 |
| --- | --- | --- | --- | --- | --- | --- |
| FR-CNT-001 문제 등록 | M1 | `/admin/import` | `POST /api/admin/questions/import` | `question`, `question_choice`, `import_file`, `question_type` (읽기만) | 3-3 | - |
| FR-CNT-002 어휘 등록과 숨기기 | M1 | `/admin/import`, `/admin/words` | `POST /api/admin/words/import`, `GET /api/admin/words`, `PATCH /api/admin/words/{wordId}` | `word`, `word_meaning`, `import_file`, `content_status_log` | 3-3 | - |
| FR-CNT-003 개념 자료 등록과 숨기기 | M1 | `/admin/import`, `/admin/lessons` | `POST /api/admin/lessons/import`, `GET /api/admin/lessons`, `PATCH /api/admin/lessons/{lessonId}` | `lesson`, `import_file`, `content_status_log`, `question_type` (읽기만) | 3-3 | - |
| FR-CNT-004 숨기기, 다시 공개 | M0 M1 | `/admin/questions` | `GET /api/admin/questions`, `GET /api/admin/questions/{questionId}`, `PATCH /api/admin/questions/{questionId}` | `question`, `content_status_log` | 3-3 | `QuestionListPage`, `content` |
| FR-CNT-005 음원·그림·지문 등록 | M1 (D-102) | `/admin/import` | `POST /api/admin/groups` | `question_group`, `passage`, `media` | 3-3 | - |
| FR-CNT-006 AI 유사 문제 검수 | M2 | `/admin/questions/{questionId}/review` | `PUT /api/admin/question-drafts/{questionId}`, `POST /api/admin/question-drafts/{questionId}/approve` · `reject` | `question` | 3-3 | - |
| FR-CNT-007 해설 고치기 | M1 | `/admin/questions` | `PUT /api/admin/questions/{questionId}/explanation` | `question`, `question_edit_log` | 3-3 | - |
| FR-CNT-008 고친 문제로 바꾸기 | M1 | `/admin/questions` | `PUT /api/admin/questions/{questionId}/replacement` | `question`, `review` | 3-3 | - |
| FR-CNT-009 안 푼 문제 수 | M0 M1 | `/admin/questions` | `GET /api/admin/question-stock` | `question`, `answer` (읽기만) | 3-3 | `QuestionListPage`, `content` |
| FR-ETC-003 문제 오류 알리기 | M0 화면만, M1 | `/study`, `/reviews`, `/admin/questions` | `POST /api/answers/{answerId}/report`, `GET /api/admin/question-reports`, `POST /api/admin/question-reports/{questionId}/close` | `question_report` | 3-2 #12, 3-3 | `StudyPage`, `ReviewsPage` |

### 3-3. 학습 (D03)

| 기능 | 단계 | 화면 | API | 테이블 | 인수 조건 | M0 테스트 |
| --- | --- | --- | --- | --- | --- | --- |
| FR-LRN-001 오늘의 학습 | M0 M1 | `/`, `/study` | `POST /api/study/today` | `study_set`, `study_item` | 3-1 #10~17, 3-4 | `HomePage`, `homeState`, `ClosingNotice`, `scenarios` |
| FR-LRN-002 풀이와 채점 | M0 M1 | `/study`, `/study/result` | `POST /api/study/items/{itemId}/answer` | `answer` | 3-1 #20, #25, 3-2 #1~10 | `StudyPage`, `StudyResultPage`, `study` |
| FR-LRN-003 취약점 계산 | M0 M1 | `/study/result`, `/progress` | `GET /api/me/progress` | `answer`, `question_type`, `type_group` (모두 읽기만) | 3-1 #21~23, 3-4 | `StudyResultPage`, `homeState`, `progress` |
| FR-LRN-004 수준과 난이도 | M1 | 화면에 보이지 않음 (D-085) | `GET /api/me/progress` | `learner_level` | 3-2 #13~15 | - |
| FR-LRN-005 틀린 원인 | M0 M1 | `/study`, `/study/result` | `POST /api/study/items/{itemId}/answer`, `PUT /api/answers/{answerId}/cause` (M1) | `answer`, `answer_cause` | 3-1 #24, 3-2 #16~18 | `study`, `scenarios`, `StudyResultPage` |
| FR-LRN-006 오답 복습 | M0 M1 | `/reviews` | `GET /api/reviews/today`, `POST /api/reviews/{reviewId}/answer`, `GET /api/reviews` (M1), `POST /api/reviews/{reviewId}/early-practice` (M1) | `review`, `review_answer`, `today_review`, `early_practice` | 3-2 #19~25 | `ReviewsPage`, `reviewWord` |
| FR-LRN-007 단어 카드 | M0 M1 | `/words` | `GET /api/words` | `word`, `word_meaning` (모두 읽기만) | 3-2 #27 | `WordsPage`, `reviewWord` |
| FR-LRN-008 어휘 테스트와 복습 | M0 M1 | `/words` | `POST /api/words/today`, `POST /api/words/items/{itemId}/answer` | `word_set`, `word_item`, `word_review` | 3-2 #28~30 | `WordsPage`, `reviewWord` |
| FR-LRN-009 학습 시간과 통계 | M0 M1 | `/progress` | `GET /api/me/progress`, `GET /api/me/plan` | `answer`, `review_answer`, `early_practice`, `word_item` (모두 읽기만) | 3-1 #28~36 | `ProgressPage`, `progress`, `consistency` |
| FR-LRN-010 주간 학습 계획 | M0 M1 | `/`, `/goal` | `GET /api/me/plan` | `study_plan`, `weekly_result` | 3-4 | `GoalPage`, `HomePage`, `plan`, `progress` |
| FR-LRN-011 개념 자료 보기 | M0 칸만, M1 | `/`, `/lessons` (M1) | `GET /api/lessons/today`, `GET /api/lessons/{lessonId}` (M1) | `lesson` (읽기만) | 3-1 #18~19 | `HomePage`, `analysis` |
| FR-LRN-012 예상 점수 | M0 M1 안내, M2 | `/progress` | `GET /api/me/progress` | 없음 (M2에 정함) | 3-1 #37 | `ProgressPage`, `progress` |
| FR-LRN-013 LC 풀이 | M1 준비 (D-102), M2 | `/study/free` | `GET /api/media/{mediaId}`, 나머지는 #174에서 정함 | `question_group`, `media` | 3-3 | - |
| FR-LRN-014 Part 6·7 풀이 | M1 (D-102) | `/study/free` | #174에서 정함 | `question_group`, `passage`, `group_draft` | 3-3 | - |
| FR-LRN-015 푼 문제 다시 보기 | M1 | `/progress`에서 `/answers`로 | `GET /api/answers`, `GET /api/answers/{answerId}` | `answer`, `question` (읽기만) | 3-2 #26 | - |
| FR-LRN-016 실제 성적 입력 | M2 | `/me` (D-087) | `PUT /api/me/official-scores/{examDate}` (값은 M2에 정함) | `official_score` | 없음 (M2) | - |
| FR-LRN-017 자유 학습 | M1 | `/study/free` | `POST /api/study/free` | `study_set`, `study_item` | 3-4 | - |
| FR-LRN-018 짧은 진단 | M1 | 홈에서 시작. `/study/diagnosis` | `POST /api/study/short-diagnosis` | `study_set`, `study_item` | 3-4 | - |
| FR-ETC-002 "모르겠어요" | M0 화면만, M1 | `/study` | `POST /api/study/items/{itemId}/answer` | `answer`, `review` | 3-2 #11 | `StudyPage` |

### 3-4. AI 분석 (D04)과 공통

| 기능 | 단계 | 화면 | API | 테이블 | 인수 조건 | M0 테스트 |
| --- | --- | --- | --- | --- | --- | --- |
| FR-AI-001 취약점·오답 원인 분석 | M0 예시, M1 | `/study/result`, `/progress` | `GET /api/me/analysis` | `ai_report` | 3-1 #26~27, 3-4 | `analysis`, `StudyResultPage`, `ProgressPage` |
| FR-AI-002 학습 계획 조정 | M2 | `/` | `GET /api/me/plan` | `ai_report` | 3-4 | - |
| FR-AI-003 유사 문제 초안 | M2 | M2에 정함 | `POST /api/admin/question-drafts` | `question` | 3-4 | - |
| FR-AI-004 다음 세트의 유형 구성 | M1 저장만 | 없음 | 없음 (분석과 함께 받음) | `ai_report` | 3-4 | - |
| FR-AI-005 예측 모델 | M2 이후 | 만들 때 정함 | 만들 때 정함 | 만들 때 정함 | 없음 (M2) | - |
| FR-APP-001 설치할 수 있는 웹앱 | M1 · M2 | 모든 학습자 화면 | 없음 | 없음 | 3-5 | - |

## 4. 비기능 추적표

| 요구 | 언제부터 | 어디에 걸리나 | 인수 조건 | 지금 확인된 것 |
| --- | --- | --- | --- | --- |
| NFR-SEC-001 정답 숨기기 | M1 | 풀이, 복습, 어휘의 풀기 전 응답 | 3-3 | 가짜 응답만: `study`, `reviewWord` |
| NFR-SEC-002 본인 것만 | M1 | API명세서 1-8의 모든 API | 3-3 | - |
| NFR-SEC-003 로그인 보호 | M1 | `/api/auth`와 쓰기 API 전부 | 3-3 | - |
| NFR-SEC-004 공개 레포 | M0 | 레포 전체 | 3-3 | CI의 비밀값 검사 |
| NFR-PRV-001 AI에 보내는 값 | M1 | FR-AI-001, FR-AI-004 | 3-4 | - |
| NFR-PRV-002 관리자 열람 제한 | M1 | `/api/admin`의 모든 응답 | 3-3 | 5명 기준의 화면만: `QuestionListPage`, `content` |
| NFR-REL-001 중복 요청 | M1 | 답 제출, 세트 열기, 파일 등록 | 3-3 | 가짜 응답만: `study`, `ReviewsPage`, `reviewWord` |
| NFR-REL-002 AI·관측 장애 | M1 | FR-LRN-001, FR-AI-001 | 3-4, 3-5 | - |
| NFR-REL-003 AI 판단 검사 | M1 | FR-AI-001, FR-AI-004 | 3-4 | - |
| NFR-PER-001 응답 시간 | M1 | 파일 등록을 뺀 모든 API | 3-5 (p95 0.5초 🟡) | - |
| NFR-PER-002 동시 사용자 | M1 | 모든 API | 3-5 (200명 🟡) | - |
| NFR-USE-001 휴대폰 먼저 | M0 | 모든 학습자 화면 | 3-5 | **아직 없음.** 사람이 눌러 보는 확인이다 (#72) |
| NFR-OPS-001 추적 | M1 | 모든 API와 AI 분석 | 3-5 | - |
| NFR-OPS-002 파일럿 지표 | M1 | 이용 기록의 주 1회 합계. `pilot_weekly_metric` (D-081) | 3-5 | - |

## 5. 끊긴 곳

TRACE를 이으며 찾은 것이다. 여기서 정하지 않고 담당에게 묻는다. 풀린 것은 지우고 번호는 다시 쓰지 않는다. 1, 3, 5번(문의를 볼 사람, 파일럿 지표의 표, 탈퇴와 비밀번호 변경 API)은 #156에서 풀렸다. 5번의 값은 D-087이고 아직 합의 전이다 🟡. 2, 6, 11번(짧은 진단의 화면, 비어 있던 경로, 맡는 도메인)은 #155에서, 4번(NFR-REL-002의 인수 조건)은 #146에서, 10번(논리 ERD의 새 테이블)은 #134에서 풀렸다.

| # | 끊긴 곳 | 무엇이 막히나 | 언제까지 (제안) |
| --- | --- | --- | --- |
| 7 | M1 화면의 와이어프레임이 없다. 화면설계 3장은 M0 화면만 있다 | 가입, 로그인, 파일 등록, 자유 학습, 개념 자료의 화면 이슈 | 해당 이슈 전 |
| 8 | **인수 조건의 번호가 겹친다.** 3-1과 3-2가 모두 1번부터이고 3-3부터는 번호가 없다. 테스트의 `[인수 조건 16]`은 3-1의 16번을 뜻한다 | 3-2의 테스트를 더하면 어느 조건인지 가릴 수 없다 | M1 테스트를 쓰기 전 |
| 9 | 3-1의 M0 조건 23개 가운데 **#22만 테스트 이름에 번호가 없다** (묶음에서 4문제 / 5문제) | 자동으로 확인했는지 알 수 없다. #72에서 눈으로 볼 수 있다 | M0 확인 때 |

M2 기능(FR-LRN-016, FR-AI-005)에 인수 조건이 없는 것은 요구사항명세서에 뒤로 미룬다고 적혀 있어 끊긴 곳으로 세지 않았다.

## 6. 고치는 때

- 요구사항, 화면 경로, API, 테이블이 바뀌는 PR에서 해당 줄도 고친다.
- M1에서 서버 테스트가 생기면 「M0 테스트」 옆에 「M1 테스트」 칸을 더한다. M0 테스트가 있다고 M1을 통과로 보지 않는다.
- 물리 ERD(M1의 첫 작업)가 끝나면 테이블 칸의 (제안)을 지운다.

## 수정 기록

| 날짜 | 바꾼 내용 | 이슈 |
| --- | --- | --- |
| 2026-12-31 | FR-ACC-007에 동의의 글을 주는 API를 더함 | #171 |
| 2026-12-31 | 메일 요청 수, AI 동의 이력, 고르던 답의 표를 더함 | #166 |
| 2026-12-31 | 조직과 레포의 새 이름에 맞춰 주소와 이름을 고침 (D-113) | #213 |
| 2026-12-31 | 가입에 동의의 글을 주는 API를, 로그아웃에 `/me`를 더함 | #171 |
| 2026-12-31 | Part 6·7과 LC 준비를 M1로 옮김 (D-102) | #191 |
| 2026-12-30 | 가입과 로그인의 테이블에 `social_account`를 더함 (D-093) | #194 |
| 2026-12-30 | M0 테스트의 위치를 프론트엔드 레포로 고침 | #123 |
| 2026-12-30 | 파일럿 지표의 표, 비밀번호 변경과 탈퇴 API, 문의를 볼 사람을 잇고 5장에서 풀린 줄을 지움 | #156 |
| 2026-12-30 | 정한 경로와 목표값을 잇고, 풀린 끊긴 곳(2, 6, 11번)을 지움 | #155 |
| 2026-12-30 | NFR-PER-002의 사용자 수(200명)를 적음 | #115 |
| 2026-12-29 | 논리 ERD(#134)가 들어와 "아직 없는 테이블" 표시와 끊긴 곳 10번을 지우고, `word_meaning`, `question_type`, `type_group`과 `question_group`의 빈 표(D-074)를 이음 | #144 |
| 2026-12-29 | 새 번호(FR-ACC-010, FR-LRN-018, NFR-OPS-002)와 NFR-REL-002의 인수 조건을 잇고, 끊긴 곳에서 풀린 것을 지움 | #148 |
| 2026-12-29 | 처음 작성. 기능과 비기능 요구를 화면, API, 테이블, 인수 조건, M0 테스트에 잇고 끊긴 곳을 모음 | #144 |
