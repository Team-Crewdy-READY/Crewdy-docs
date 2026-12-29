# 코드 컨벤션 (BE)

> 🟡 팀 합의 전. 정답 노출, 권한, 시간, 저장, 보안처럼 함께 지키는 규칙은 [개발규칙](개발규칙.md)에 있다.

## 1. 패키지와 의존 방향

도메인 안을 **계층으로 나누고, 핵심 경계(도메인 사이, AI, 메일)에만 Port와 Adapter**를 둔다 (D-038). 필요한 폴더만 만든다. 클래스 이름은 예시다.

| 계층 | 하는 일 |
| --- | --- |
| `presentation` | 요청·응답만. Controller와 `dto/`. 업무 규칙을 두지 않는다 |
| `application` | 일의 순서와 트랜잭션. `service/`, 밖에 공개하는 `usecase/`, 바깥에 바라는 `port/`, 상대가 구현할 인터페이스 `spi/` |
| `domain` | 업무 규칙. 순수 함수, 나눈 모델(`model/`)과 그 저장소 인터페이스(`repository/`), 나누지 않은 Entity와 Spring Data Repository(`entity/`), 이벤트(`event/`) |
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
- **다른 영역에 보이는 것은 `usecase/`, `spi/`, `domain/event/` 세 폴더뿐이다.** 값(record)도 여기에 둔다. 이벤트를 받는 쪽은 `infrastructure/event/`에 둔다.
- 인터페이스는 **밖에 공개하는 UseCase, Port, `spi/`, 나눈 모델의 저장소에만** 만든다. 자기 Controller는 Service를 바로 부른다.
- **저장은 두 가지다.** 모델을 나누지 않은 표는 Entity와 Spring Data Repository를 `domain/entity/`에 두고 Service가 바로 쓴다. 모델을 나눈 표(3장)는 `domain/repository/`의 인터페이스를 `infrastructure/persistence/`가 구현한다.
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

**인터페이스를 구현하는 쪽은 예외다.** 정한 쪽의 `spi/`에 두고 구현하는 쪽의 `infrastructure/adapter/`가 구현한다. 탈퇴는 `account`가 삭제 인터페이스를 정하고 도메인마다 구현한다. AI 결과를 저장하기 전의 "아직 유효한가"는 `ai`가 정하고 `planning`이 구현한다.

**ArchUnit으로 검사하는 다섯 가지** (`./gradlew build`에 들어간다)

| # | 막는 것 |
| --- | --- |
| 1. 남의 안쪽 접근 | 위의 표에 없는 영역을 씀, 표에 있어도 공개하는 세 폴더 밖을 씀, 다른 도메인을 `infrastructure` 밖에서 부름 |
| 2. 순환 | 도메인 사이의 순환 |
| 3. `domain` | 다른 계층을 씀. `domain/entity/` 밖에서 Spring·JPA를 씀 |
| 4. 계층 | `application`이 `infrastructure`·`presentation`을 씀. Controller가 모델·Entity·Repository·`infrastructure`를 씀 |
| 5. 시각 | `Clock` 없이 `now()`나 `System.currentTimeMillis()`를 부름 |

순환과 `domain`·`application`·Controller 규칙은 검사할 클래스가 하나도 없으면 실패한다. 그 계층의 첫 클래스와 함께 넣는다.

<details>
<summary>스캐폴딩 때 넣을 <code>ArchitectureTest.java</code></summary>

Java 21, Spring Boot 4.2, ArchUnit 1.3.0에서 가짜 클래스로 시험했다. 넣은 뒤에는 코드가 원본이므로 이 접은 칸을 지운다.

```java
package com.ready.toeic;

import com.tngtech.archunit.base.DescribedPredicate;
import com.tngtech.archunit.core.domain.JavaCall;
import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import static com.tngtech.archunit.base.DescribedPredicate.not;
import static com.tngtech.archunit.core.domain.JavaClass.Predicates.resideInAnyPackage;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;

@AnalyzeClasses(packages = "com.ready.toeic", importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

    static final String ROOT = "com.ready.toeic.";

    /** 영역 → 부를 수 있는 곳. 위의 표와 같다 */
    static final Map<String, List<String>> ALLOWED = Map.of(
            "account", List.of(),
            "content", List.of("ai"),
            "ai", List.of(),
            "learning.shared", List.of(),
            "learning.practice", List.of("content", "learning.shared"),
            "learning.progress", List.of("learning.practice", "content", "learning.shared"),
            "learning.planning", List.of("learning.progress", "learning.practice", "account", "content", "ai", "learning.shared"));

    @ArchTest
    static void 영역은_표에_있는_곳의_공개_폴더만_쓴다(JavaClasses classes) {
        ALLOWED.forEach((area, allowed) -> {
            String[] others = ALLOWED.keySet().stream().filter(a -> !a.equals(area)).map(a -> ROOT + a + "..").toArray(String[]::new);
            String[] open = Stream.concat(
                    Stream.of(ROOT + "account.application.spi.."),   // 탈퇴의 삭제 인터페이스는 모두가 구현한다
                    allowed.stream().flatMap(a -> a.equals("learning.shared") ? Stream.of(ROOT + a + "..")
                            : Stream.of("application.usecase", "application.spi", "domain.event").map(p -> ROOT + a + "." + p + "..")))
                    .toArray(String[]::new);
            noClasses().that().resideInAPackage(ROOT + area + "..")
                    .should().dependOnClassesThat(resideInAnyPackage(others).and(not(resideInAnyPackage(open))))
                    .allowEmptyShould(true).check(classes);
        });
    }

    @ArchTest
    static void 다른_도메인은_Adapter로만_부른다(JavaClasses classes) {
        List<String> domains = List.of("account", "content", "learning", "ai");
        domains.forEach(domain -> noClasses()
                .that().resideInAPackage(ROOT + domain + "..").and().resideOutsideOfPackage("..infrastructure..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        domains.stream().filter(d -> !d.equals(domain)).map(d -> ROOT + d + "..").toArray(String[]::new))
                .allowEmptyShould(true).check(classes));
    }

    @ArchTest
    static final ArchRule 도메인_사이에_순환이_없다 = slices().matching(ROOT + "(*)..").should().beFreeOfCycles();

    @ArchTest
    static final ArchRule domain은_바깥_계층을_모른다 = noClasses().that().resideInAPackage("..domain..")
            .should().dependOnClassesThat().resideInAnyPackage("..application..", "..infrastructure..", "..presentation..");

    @ArchTest
    static final ArchRule 나눈_모델은_Spring과_JPA를_모른다 = noClasses()
            .that().resideInAPackage("..domain..").and().resideOutsideOfPackage("..domain.entity..")
            .should().dependOnClassesThat().resideInAnyPackage("org.springframework..", "jakarta.persistence..");

    @ArchTest
    static final ArchRule application은_infrastructure와_presentation을_모른다 = noClasses().that().resideInAPackage("..application..")
            .should().dependOnClassesThat().resideInAnyPackage("..infrastructure..", "..presentation..");

    @ArchTest
    static final ArchRule Controller는_모델과_저장소를_모른다 = noClasses().that().resideInAPackage("..presentation..")
            .should().dependOnClassesThat().resideInAnyPackage("..domain.model..", "..domain.entity..", "..domain.repository..", "..infrastructure..");

    @ArchTest
    static final ArchRule 지금은_Clock에서만_얻는다 = noClasses().should().callMethodWhere(DescribedPredicate.describe(
            "Clock 없이 지금 시각을 얻음", (JavaCall<?> call) ->
                    call.getTargetOwner().getPackageName().equals("java.time") && call.getName().equals("now")
                            && call.getTarget().getRawParameterTypes().stream().noneMatch(p -> p.isEquivalentTo(Clock.class))
                    || call.getTargetOwner().isEquivalentTo(System.class) && call.getName().equals("currentTimeMillis")));
}
```

</details>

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
- 도메인 모델과 JPA Entity는 `review`, `word_review`, `learner_level`만 나눈다. 나머지는 Entity 하나로 쓴다 (D-038). 두는 폴더는 1장에 있다.
- Entity에 공개 setter를 두지 않고 뜻이 있는 메서드로 바꾼다 🟡.

## 수정 기록

| 날짜 | 바꾼 내용 | 이슈 |
| --- | --- | --- |
| 2026-12-29 | 나누지 않은 Entity와 Repository를 둘 폴더, 다른 영역에 보이는 세 폴더, 이벤트를 받는 자리를 정하고 ArchUnit 다섯 규칙이 막는 것과 테스트 코드를 적음 | #17 |
| 2026-12-28 | 계층과 Port·Adapter, D03 안의 의존 방향, 모델을 나누는 곳, ArchUnit 검사를 D-037·D-038에 맞추고 단계 표기를 M2로 바꿈 | #19 |
| 2026-12-24 | 처음 작성 (팀 노션 양식에 맞춤), 방향 결정(D-023~D-034) 반영 | #10 |
