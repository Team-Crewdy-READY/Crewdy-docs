# 코드 컨벤션 (BE)

> 🟡 팀 합의 전. 정답 노출, 권한, 시간, 저장, 보안처럼 함께 지키는 규칙은 [개발규칙](개발규칙.md)에 있다.

## 1. 패키지와 의존 방향

도메인 안을 **계층으로 나누고, 핵심 경계(도메인 사이, AI, 메일)에만 Port와 Adapter**를 둔다 (D-038). 필요한 폴더만 만든다. 클래스 이름은 예시다.

| 계층 | 하는 일 |
| --- | --- |
| `presentation` | 요청·응답만. Controller와 `dto/`. 업무 규칙을 두지 않는다 |
| `application` | 일의 순서와 트랜잭션. `service/`, 밖에 공개하는 `usecase/`, 바깥에 바라는 `port/` |
| `domain` | 업무 규칙. 순수 함수, 모델, 이벤트 |
| `infrastructure` | DB(`persistence/`), Port의 구현(`adapter/`), 외부 호출(`gateway/`), 이벤트 받기(`event/`) |

```
com.ready.toeic
├─ global                보안, 오류 응답, Clock
├─ account               계층마다 폴더. 공개: 목표와 AI 동의
├─ content               계층마다 폴더. 공개: 풀이용 값과 채점용 값을 따로
├─ learning              책임마다 폴더를 두고 그 안을 계층으로 나눈다 (D-037)
│  ├─ shared/            정답률과 약한 유형 계산 (순수 함수, 한 곳) 🟡
│  ├─ practice/          세트, 풀이, 복습, 어휘, 수준
│  ├─ progress/          집계와 현황. 쓰는 표가 없다
│  └─ planning/          추천과 계획
└─ ai                    AI 제공사는 Port 뒤에 둔다
```

- **다른 도메인은 Port → Adapter → 그 도메인의 공개 UseCase로만 부른다.** 남의 Repository와 Entity를 직접 쓰지 않는다. Entity 대신 필요한 값(record)을 주고받는다.
- `learning` 안의 세 책임끼리는 상대의 공개 UseCase를 바로 부른다. 남의 표를 읽지 않는다.
- 인터페이스는 **밖에 공개하는 UseCase와 Port에만** 만든다. 자기 Controller는 Service를 바로 부른다.
- 이벤트는 세트 완료와 AI 호출에만 쓴다. AI 분석 요청은 답을 커밋한 직후 새 트랜잭션에서 한다.

| 영역 | 부를 수 있는 곳 |
| --- | --- |
| `account` | — |
| `content` | `ai` (M2 유사 문제 초안) |
| `learning/practice` | `content` |
| `learning/progress` | `practice`, `content` |
| `learning/planning` | `progress`, `practice`, `account`, `content`, `ai` |
| `ai` | — (AI 제공사만) |
| `global` | — |

**인터페이스를 구현하는 쪽은 예외다.** 탈퇴는 `account`가 삭제 인터페이스를 정하고 도메인마다 구현한다. AI 결과를 저장하기 전의 "아직 유효한가"는 `ai`가 정하고 `planning`이 구현한다.

**ArchUnit으로 검사하는 다섯 가지** (`./gradlew build`에 들어간다): 남의 안쪽 접근, 순환, `domain`의 Spring·JPA 사용(모델을 나눈 곳만), `application`의 `infrastructure` 사용, `now()` 직접 호출. 검사할 클래스가 없는 규칙은 첫 클래스와 함께 넣는다.

## 2. 이름 🟡

| 대상 | 규칙 | 예 |
| --- | --- | --- |
| 클래스 | `PascalCase`, 역할을 뒤에 | `StudyController`, `StudyService` |
| 공개 기능·Port·Adapter | `…UseCase`, `…Port`, `…Adapter` | `QuestionUseCase`, `QuestionPort`, `QuestionAdapter` |
| 메서드·변수 | `camelCase`, 메서드는 동사로 시작 | `submitAnswer` |
| 테이블·칸 | `snake_case`, 단수 | `study_item` |
| 마이그레이션 | `V번호__소문자_설명.sql` | `V2__add_word_review.sql` |
| 테스트 | DB를 쓰면 `*DbTest` 등 (개발규칙 7장) | `AnswerRaceTest` |

## 3. DTO와 Entity

- DTO는 `record`로 만들고 `presentation/dto/`에 둔다. Entity를 응답으로 내보내지 않는다.
- **풀이 전과 채점 뒤의 응답 DTO를 따로 만든다** (개발규칙 1-1).
- 입력값은 요청 DTO에서 Bean Validation으로 검사한다.
- 도메인 모델과 JPA Entity는 `review`, `word_review`, `learner_level`만 나눈다. 나머지는 Entity 하나로 쓴다 (D-038).
- Entity에 공개 setter를 두지 않고 뜻이 있는 메서드로 바꾼다 🟡.

## 수정 기록

| 날짜 | 바꾼 내용 | 이슈 |
| --- | --- | --- |
| 2026-12-28 | 계층과 Port·Adapter, D03 안의 의존 방향, 모델을 나누는 곳, ArchUnit 검사를 D-037·D-038에 맞추고 단계 표기를 M2로 바꿈 | #19 |
| 2026-12-24 | 처음 작성 (팀 노션 양식에 맞춤), 방향 결정(D-023~D-034) 반영 | #10 |
