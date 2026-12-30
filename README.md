# 토익 학습 앱 (가칭, 팀 READY)

누구나 쓰는 AI 토익 학습 앱. 자기 학습률과 약한 곳을 확인하고, 그에 맞는 문제와 자료를 매일 받는다. 콘텐츠는 협력 학원의 LC·RC·VOCA 자료로 시작하고, 학원 관리 기능은 없다.

> **지금 단계:** M0. 기획 문서와 협업 규칙, 가짜 데이터로 눌러 볼 수 있는 화면 프로토타입([프론트엔드 레포](https://github.com/team-study-READY/Crewdy-toeic-frontend))이 있고, 확인 결과는 [M0 QA 결과](docs/06-output/M0_QA결과.md)에 있다. 서버는 [백엔드 레포](https://github.com/team-study-READY/Crewdy-toeic-backend)에 뼈대만 있다. 첫 시연 날짜는 협의한 뒤 정한다 (🟡 팀 합의 전).

| 폴더 · 레포 | 내용 |
| --- | --- |
| [docs](docs/README.md) | 문서 목차 |
| [프론트엔드 레포](https://github.com/team-study-READY/Crewdy-toeic-frontend) | React · TypeScript · Vite |
| [백엔드 레포](https://github.com/team-study-READY/Crewdy-toeic-backend) | Java 21 · Spring Boot 4 · MySQL |
| [모니터링 레포](https://github.com/team-study-READY/Crewdy-toeic-monitoring) | Prometheus · Loki · Grafana |

| 알고 싶은 것 | 문서 |
| --- | --- |
| 무엇을 왜 만드나, 요구 기능과 만드는 순서, 일정 | [기획안](docs/02-planning/토익_학습앱_기획안.md) |
| 도구와 서버 구조 | [기술스택](docs/01-overview/기술스택.md), [아키텍처](docs/01-overview/아키텍처.md) |
| 백엔드·프론트엔드가 만들 것 | [도메인 문서](docs/02-planning/domains/README.md) |
| 코드 규칙, 결정 | [개발규칙](docs/05-convention/개발규칙.md), [결정기록](docs/04-schedule/결정기록.md) |
| 브랜치·PR·승인 | [CONTRIBUTING](CONTRIBUTING.md) |
| AI로 작업하기 | [CLAUDE.md](CLAUDE.md), [AI_시작하기](docs/05-convention/AI_시작하기.md) |

**이 레포는 공개다.** 협력 학원의 실제 문제·해설·음원과 계약 내용을 올리지 않는다 (CONTRIBUTING 4장).

팀: [팀 소개](docs/01-overview/팀소개.md)
