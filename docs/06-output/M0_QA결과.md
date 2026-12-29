# M0 QA 결과

> 가짜 데이터로 움직이는 M0 화면을 PC와 휴대폰에서 눌러 본 결과다 (#72). 줄마다의 결과는 팀 QA 시트에 있고, 시트와 배포 주소는 로그인 없이 열리므로 팀 채널에만 둔다.

## 1. 기준

| 항목 | 값 |
| --- | --- |
| 화면 | 2026-12-29 15:40에 배포한 `develop` `854d214`. 프론트엔드는 #122를 머지한 `d3174ff`와 같다 |
| PC | 창 너비 1280px (캡처 1280×800) |
| 휴대폰 | 너비 390px (캡처 390×844, 크롬의 휴대폰 흉내) |
| 확인 | 4명이 화면을 나눠 확인하고, 모든 줄을 한 번 더 교차 확인했다 |
| 빼는 것 | 로그인, 파일 등록, 자유 학습, 미리 풀기 (M1) |

캡처도 이 배포본의 화면이다. #152, #153이 머지되면 문제 풀이, 오답 복습, 어휘, 목표 설정, 오늘 결과의 모양이 캡처와 달라진다.

## 2. 결과

152칸(76줄 × PC·휴대폰)이 모두 통과다. 미확인과 해당 없음은 없다.

| 담당 | 맡은 화면 | 줄 | PC | 휴대폰 |
| --- | --- | --- | --- | --- |
| QA 1 | 목표 설정(G), 홈(H) | 20 | 20 통과 | 20 통과 |
| QA 2 | 문제 풀이(S), 오늘 결과(R) | 21 | 21 통과 | 21 통과 |
| QA 3 | 오답 복습(V), 어휘(W), 내 학습 현황(P) | 17 | 17 통과 | 17 통과 |
| QA 4 | 콘텐츠 관리(A), 공통(C) | 18 | 18 통과 | 18 통과 |

### 2-1. 처음에 실패로 적었다가 바꾼 줄

| 번호 | 처음 적은 것 | 바꾼 이유 |
| --- | --- | --- |
| W-03 | 진행 수가 [다음 단어]가 아니라 채점할 때 늘고, 맞혀도 다음 복습일이 보인다 | 화면은 [화면설계](../03-design/화면설계.md) 3-6과 같다. 시트 문구를 "채점하면 진행 수가 늘고, 다음 복습일은 맞혀도 보인다"로 고치고 다시 확인해 통과했다 |
| A-10 | 「안 푼 문제 수」 표의 줄을 눌러도 거른 목록으로 가지 않는다 | 다시 확인하니 줄을 누르면 「문제」 탭으로 가고 그 유형으로 걸렸다(공개한 문제가 0개인 줄도 같다). 통과로 바꿨다 |

### 2-2. 정한 것

둘 다 M0에서는 지금 화면을 그대로 둔다.

- C-01: PC에서도 학습자 메뉴를 화면 아래쪽에 둔다. 학습자 화면은 휴대폰을 먼저 만들고 넓은 화면에서는 가운데에 둔다(화면설계 6장). 화면설계 2장의 메뉴 표에도 적었다.
- C-05: 불러오는 동안에는 지금처럼 자리 표시만 보인다(화면설계 4장). 머리와 메뉴를 남길지는 실제 서버를 붙이는 M1에서 다시 본다.

### 2-3. 비고의 개선 제안과 처리

| 번호 | 제안 | 처리 |
| --- | --- | --- |
| G-03 | 저장하기 전에 칸 아래에 이유를 보여 준다 | #153 |
| H-12 | 종료 알림을 알림으로 보내고 알림 탭을 만든다 | 넣지 않는다. 푸시 알림은 M2다 (D-050) |
| S-05 | 다음 복습일(1·3·7일)을 정한 근거를 정책에 적는다 | #153 |
| S-08 | 「문제 오류 알리기」를 팝업으로 띄운다 | #153 |
| S-09 | 나갈 때 학습이 저장된다는 확인창을 띄운다 | #153. 확인창 대신 "나가도 낸 답은 남아요"를 보인다 |
| R-05 | 분석 칸에 펼쳐 보라는 화살표를 둔다 | #153 |
| R-07 | 기다리는 20초 동안 불러오는 중인 것을 알 수 있게 한다 | #153. 기다리는 동안 내 학습 현황에 갔다 와도 "분석하고 있어요"가 이어지고, 20초 뒤 문구가 바뀐다 (배포본에서 확인) |
| V-03 | 휴대폰에서 맞혔을 때 보기 글이 "내가 고른 답 · 정답" 표시 때문에 3줄로 꺾인다 | #152 |
| C-05 | 불러오는 중인 것이 움직이는 모습으로 보이게 한다 | M1에서 다시 본다 (2-2) |

## 3. 미검증

- 실제 휴대폰(아이폰 Safari, 안드로이드 Chrome)에서 누르기와 스크롤. 이번 확인은 PC 크롬의 휴대폰 흉내로 했다.
- 키보드가 올라왔을 때 목표 점수 칸이 가려지는지, 날짜 고르기 창.
- 스크롤바가 없어도 아래에 내용이 더 있는 것을 알아채는지 (D-072).
- 합친 피그마 파일과 화면 모양 비교.
- 화면 읽기 프로그램.

## 4. 캡처

`m0-qa` 폴더에 상태마다 PC(`-pc.png`)와 휴대폰(`-m.png`) 한 장씩 있다. 파일 이름의 앞은 시트 번호다. 모두 직접 만든 가짜 문제와 가짜 학습자다 (D-010).

| 번호 | 화면 | 상태 | PC | 휴대폰 |
| --- | --- | --- | --- | --- |
| G-01 | 목표 설정 | 첫 방문 이동 (`first-visit`) | [PC](m0-qa/G01-first-visit-pc.png) | [휴대폰](m0-qa/G01-first-visit-m.png) |
| G-02 | 목표 설정 | 처음 상태 (`goal`) | [PC](m0-qa/G02-goal-pc.png) | [휴대폰](m0-qa/G02-goal-m.png) |
| G-07 | 목표 설정 | 저장한 목표 수정 (`goal-change`) | [PC](m0-qa/G07-goal-change-pc.png) | [휴대폰](m0-qa/G07-goal-change-m.png) |
| G-08 | 목표 설정 | 저장 실패 (`goal-error`) | [PC](m0-qa/G08-goal-error-pc.png) | [휴대폰](m0-qa/G08-goal-error-m.png) |
| H-01 | 홈 | 인사와 목표 (`home-l2`) | [PC](m0-qa/H01-home-l2-pc.png) | [휴대폰](m0-qa/H01-home-l2-m.png) |
| H-02 | 홈 | 목표 건너뜀 (`home-skipped`) | [PC](m0-qa/H02-home-skipped-pc.png) | [휴대폰](m0-qa/H02-home-skipped-m.png) |
| H-04 | 홈 | 이어 풀기 (`home-solving`) | [PC](m0-qa/H04-home-solving-pc.png) | [휴대폰](m0-qa/H04-home-solving-m.png) |
| H-05 | 홈 | 완료 (`home-done`) | [PC](m0-qa/H05-home-done-pc.png) | [휴대폰](m0-qa/H05-home-done-m.png) |
| H-06 | 홈 | 새 문제 부족 (`home-short`) | [PC](m0-qa/H06-home-short-pc.png) | [휴대폰](m0-qa/H06-home-short-m.png) |
| H-07 | 홈 | 새 문제 없음 (`home-empty`) | [PC](m0-qa/H07-home-empty-pc.png) | [휴대폰](m0-qa/H07-home-empty-m.png) |
| H-10 | 홈 | 약한 유형 없음 (`home-noweak`) | [PC](m0-qa/H10-home-noweak-pc.png) | [휴대폰](m0-qa/H10-home-noweak-m.png) |
| H-11 | 홈 | 복습, 어휘, 개념 자료 (`home-lesson`) | [PC](m0-qa/H11-home-lesson-pc.png) | [휴대폰](m0-qa/H11-home-lesson-m.png) |
| H-12 | 홈 | 23:45 알림 (`home-closing-notice`) | [PC](m0-qa/H12-home-closing-notice-pc.png) | [휴대폰](m0-qa/H12-home-closing-notice-m.png) |
| S-01 | 문제 풀이 | 화면 구성 (`study-before`) | [PC](m0-qa/S01-study-before-pc.png) | [휴대폰](m0-qa/S01-study-before-m.png) |
| S-03 | 문제 풀이 | 보기 선택 (`study-selected`) | [PC](m0-qa/S03-study-selected-pc.png) | [휴대폰](m0-qa/S03-study-selected-m.png) |
| S-05 | 문제 풀이 | 틀림 (`study-graded`) | [PC](m0-qa/S05-study-graded-pc.png) | [휴대폰](m0-qa/S05-study-graded-m.png) |
| S-06 | 문제 풀이 | 모르겠어요 (`study-dontknow`) | [PC](m0-qa/S06-study-dontknow-pc.png) | [휴대폰](m0-qa/S06-study-dontknow-m.png) |
| S-07 | 문제 풀이 | 왜 답이 아닐까요? (`study-why-not`) | [PC](m0-qa/S07-study-why-not-pc.png) | [휴대폰](m0-qa/S07-study-why-not-m.png) |
| S-08 | 문제 풀이 | 문제 오류 알리기 (`study-report-error`) | [PC](m0-qa/S08-study-report-error-pc.png) | [휴대폰](m0-qa/S08-study-report-error-m.png) |
| S-09 | 문제 풀이 | 나가기 (`study-exit`) | [PC](m0-qa/S09-study-exit-pc.png) | [휴대폰](m0-qa/S09-study-exit-m.png) |
| S-10 | 문제 풀이 | 마지막 문제 (`study-solving`) | [PC](m0-qa/S10-study-solving-pc.png) | [휴대폰](m0-qa/S10-study-solving-m.png) |
| S-11 | 문제 풀이 | 날짜가 바뀜 (`study-closed`) | [PC](m0-qa/S11-study-closed-pc.png) | [휴대폰](m0-qa/S11-study-closed-m.png) |
| S-12 | 문제 풀이 | 새 문제 없음 (`study-empty`) | [PC](m0-qa/S12-study-empty-pc.png) | [휴대폰](m0-qa/S12-study-empty-m.png) |
| R-01 | 오늘 결과 | 맞힌 수 (`result-done`) | [PC](m0-qa/R01-result-done-pc.png) | [휴대폰](m0-qa/R01-result-done-m.png) |
| R-05 | 오늘 결과 | AI 분석 (`result-ai`) | [PC](m0-qa/R05-result-ai-pc.png) | [휴대폰](m0-qa/R05-result-ai-m.png) |
| R-06 | 오늘 결과 | 기본 분석 (`result-fallback`) | [PC](m0-qa/R06-result-fallback-pc.png) | [휴대폰](m0-qa/R06-result-fallback-m.png) |
| R-07 | 오늘 결과 | 계속 기다림 (`result-pending`) | [PC](m0-qa/R07-result-pending-pc.png) | [휴대폰](m0-qa/R07-result-pending-m.png) |
| R-08 | 오늘 결과 | 다음 할 일, 바로 열기 (`result-l2`) | [PC](m0-qa/R08-result-l2-pc.png) | [휴대폰](m0-qa/R08-result-l2-m.png) |
| V-01 | 오답 복습 | 오늘 복습 (`review-list`) | [PC](m0-qa/V01-review-list-pc.png) | [휴대폰](m0-qa/V01-review-list-m.png) |
| V-02 | 오답 복습 | 다시 풀기 (`review-before`) | [PC](m0-qa/V02-review-before-pc.png) | [휴대폰](m0-qa/V02-review-before-m.png) |
| V-03 | 오답 복습 | 채점 (`review-correct`) | [PC](m0-qa/V03-review-correct-pc.png) | [휴대폰](m0-qa/V03-review-correct-m.png) |
| V-03 | 오답 복습 | 채점 (`review-wrong`) | [PC](m0-qa/V03-review-wrong-pc.png) | [휴대폰](m0-qa/V03-review-wrong-m.png) |
| V-05 | 오답 복습 | 5문제 마침 (`review-finished`) | [PC](m0-qa/V05-review-finished-pc.png) | [휴대폰](m0-qa/V05-review-finished-m.png) |
| V-06 | 오답 복습 | 복습할 것 없음 (`review-none`) | [PC](m0-qa/V06-review-none-pc.png) | [휴대폰](m0-qa/V06-review-none-m.png) |
| V-07 | 오답 복습 | 틀린 문제 없음 (`review-nowrong`) | [PC](m0-qa/V07-review-nowrong-pc.png) | [휴대폰](m0-qa/V07-review-nowrong-m.png) |
| W-01 | 어휘 | 카드 넘기기 (`word-card`) | [PC](m0-qa/W01-word-card-pc.png) | [휴대폰](m0-qa/W01-word-card-m.png) |
| W-02 | 어휘 | 고르기 전 (`quiz-before`) | [PC](m0-qa/W02-quiz-before-pc.png) | [휴대폰](m0-qa/W02-quiz-before-m.png) |
| W-03 | 어휘 | 채점 (`quiz-correct`) | [PC](m0-qa/W03-quiz-correct-pc.png) | [휴대폰](m0-qa/W03-quiz-correct-m.png) |
| W-03 | 어휘 | 채점 (`quiz-wrong`) | [PC](m0-qa/W03-quiz-wrong-pc.png) | [휴대폰](m0-qa/W03-quiz-wrong-m.png) |
| W-04 | 어휘 | 어휘 결과 (`word-result`) | [PC](m0-qa/W04-word-result-pc.png) | [휴대폰](m0-qa/W04-word-result-m.png) |
| P-01 | 내 학습 현황 | 해결한 문제 (`progress-l2`) | [PC](m0-qa/P01-progress-l2-pc.png) | [휴대폰](m0-qa/P01-progress-l2-m.png) |
| P-03 | 내 학습 현황 | 낮은 순서 (`progress-l2-open`) | [PC](m0-qa/P03-progress-l2-open-pc.png) | [휴대폰](m0-qa/P03-progress-l2-open-m.png) |
| P-04 | 내 학습 현황 | 틀린 원인, 학습 분석 (`progress-l3`) | [PC](m0-qa/P04-progress-l3-pc.png) | [휴대폰](m0-qa/P04-progress-l3-m.png) |
| P-06 | 내 학습 현황 | 푼 문제 없음 (`progress-skipped`) | [PC](m0-qa/P06-progress-skipped-pc.png) | [휴대폰](m0-qa/P06-progress-skipped-m.png) |
| A-01 | 콘텐츠 관리 | 목록과 쪽 (`admin-list`) | [PC](m0-qa/A01-admin-list-pc.png) | [휴대폰](m0-qa/A01-admin-list-m.png) |
| A-03 | 콘텐츠 관리 | 열고 닫기 (`admin-detail`) | [PC](m0-qa/A03-admin-detail-pc.png) | [휴대폰](m0-qa/A03-admin-detail-m.png) |
| A-05 | 콘텐츠 관리 | 이유 입력 (`admin-hide`) | [PC](m0-qa/A05-admin-hide-pc.png) | [휴대폰](m0-qa/A05-admin-hide-m.png) |
| A-08 | 콘텐츠 관리 | 허락 중지 (`admin-rights`) | [PC](m0-qa/A08-admin-rights-pc.png) | [휴대폰](m0-qa/A08-admin-rights-m.png) |
| A-11 | 콘텐츠 관리 | 학습한 사람 적음 (`admin-fewlearners`) | [PC](m0-qa/A11-admin-fewlearners-pc.png) | [휴대폰](m0-qa/A11-admin-fewlearners-m.png) |
| C-05 | 공통 | 불러오는 중 (`loading`) | [PC](m0-qa/C05-loading-pc.png) | [휴대폰](m0-qa/C05-loading-m.png) |
| C-06 | 공통 | 오류 (`error-plan`) | [PC](m0-qa/C06-error-plan-pc.png) | [휴대폰](m0-qa/C06-error-plan-m.png) |
| C-06 | 공통 | 오류 (`error-progress`) | [PC](m0-qa/C06-error-progress-pc.png) | [휴대폰](m0-qa/C06-error-progress-m.png) |
| C-07 | 공통 | 없는 주소 (`not-found`) | [PC](m0-qa/C07-not-found-pc.png) | [휴대폰](m0-qa/C07-not-found-m.png) |

## 수정 기록

| 날짜 | 바꾼 내용 | 이슈 |
| --- | --- | --- |
| 2026-12-29 | 처음 작성 | #72 |
