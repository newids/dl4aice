# dl4aice

## 하네스: AICE Associate 딥러닝 교재 제작

**목표:** AICE Associate 수험 수준의 딥러닝 교재를 한국어·도해 위주로 집필하고, 기출 유형 문제·해설을 포함한 HTML e-book으로 산출한다.

**트리거:** 교재 제작/수정/재빌드 등 콘텐츠 작업 요청 시 `aice-textbook` 스킬을 사용하라. 시험 범위에 대한 단순 질문은 직접 응답 가능.

## 문구 금지 규칙 (사용자 지시, 2026-11-13 — 예외 없음)

- **광고 카피식 문구를 쓰지 않는다.** "도해로 익히고 코드로 끝낸다", "순서가 곧 점수다", "위치가 전부입니다"처럼 대구를 맞춘 구호, 단정적인 캐치프레이즈, 과장된 수식은 한국어 화자가 평소 쓰지 않는 옛 광고 말투다. 제목·부제·소제목·UI 문구·해설 어디에도 쓰지 않는다. 무엇을 다루는지 그대로 적는 평범한 설명문으로 쓴다(예: "분리한 뒤에 스케일링한다", "어디에 놓는가").
- 글을 쓰거나 서브에이전트에게 집필·출제·UI 문구 작업을 맡길 때 이 규칙을 지시문에 반드시 포함한다.

## 디자인 금지 규칙 (사용자 지시, 2026-11-13 — 예외 없음)

- 카드·블록·콜아웃·버튼 등 모든 UI 요소에서 **한쪽 가장자리(왼쪽 끝 또는 위쪽 끝)에만 다른 색으로 포인트를 주는 띠 장식을 절대 쓰지 않는다.** `border-left`/`border-top`을 굵게 색칠하는 방식, `box-shadow: inset`이나 `::before`/`::after`로 만든 색 띠, 한쪽만 각진 `border-radius: 0 r r 0` 모두 해당한다. 구분이 필요하면 전체 테두리 색(1px), 옅은 배경 틴트, 배지·아이콘·제목 색으로 표현한다.
- 새 CSS·SVG·HTML을 만들거나 서브에이전트에게 UI 작업을 맡길 때 이 규칙을 지시문에 반드시 포함한다.
- 검사: `python3 scripts/v2/check_no_edge_stripes.py` (빌드 검증 게이트에 포함).

**변경 이력:**
| 날짜 | 변경 내용 | 대상 | 사유 |
|------|----------|------|------|
| 2026-07-28 | 초기 구성 (에이전트 6, 스킬 6) | 전체 | - |
| 2026-07-28 | 코드 검증 증적 규칙·Keras 버전 표준·플레이스홀더 필드 정의·SVG 유니코드 규칙 추가 | skills/chapter-writing, aice-domain, diagram-style | 스모크 테스트 피드백 |
| 2026-07-31 | 시각화 범위에 boxplot 추가 | skills/aice-domain | 모의고사 QA H-2 (커리큘럼 허용 항목과 정합) |
| 2026-11-13 | v2.0 인터랙티브 계층 추가 — 정본은 `assets/`(JS·CSS 조각·JSON), 빌드가 `book/`·`docs/`로 배포. 명세 `_workspace/v2/SPEC.md`, 검증 `python3 scripts/v2/verify_all.py` | assets/, scripts/ebook/v2.py, scripts/v2/, skills/ebook-assembly | 14문항 CBT 체제 반영 (WORK_ORDER v2.0) |
| 2026-11-13 | 한쪽 가장자리 색 띠 장식 전면 금지 규칙 추가, 기존 스타일 53곳 제거 | CLAUDE.md, style.css, assets/css/_parts, skills/ebook-assembly, diagram-style | 사용자 지시 |
| 2026-11-13 | 광고 카피식 문구 금지 규칙 추가. 교재 제목의 구호 삭제, 부제·콘셉트 문장과 소제목 3곳(2.7, 4.6, 7.4) 평서문으로 수정 | CLAUDE.md, 01_curriculum.md, chapters/ch02·04·07, skills/chapter-writing, exam-authoring | 사용자 지시 |
| 2026-11-13 | 부록 `appendix.html`(외워야 하는 코드 3단 분해: 흐름·줄·값) 추가. 원고 정본은 `scripts/v2/appendix_memorize.py`, `--verify`로 실린 코드 실제 실행 | scripts/v2, _workspace/pages, assets/css/_parts/55-appendix.css | 사용자 요청 |
| 2026-11-13 | 부록에 기억 연습 추가(순서의 이유, 값·줄 가리기, 보지 않고 써 보기 + 정적 채점, 1·3·7·14·30일 간격 복습). 전체 목차에 "부록" 묶음(A 외워야 하는 코드, B 치트시트) 추가, 이전/다음 내비게이션 연결 | scripts/v2/appendix_memorize.py, assets/js/appendix.js, assets/data/appendix_units.json, scripts/ebook | 사용자 요청 |
| 2026-11-22 | 그룹 스터디 발표 자료 `study/`(회차별 11개, 발표 30~40분 + 질의응답 20분) 추가, 형식 검사 `scripts/v2/check_study.py`. 교재 본문의 과장 문장 3곳(Ch05, Ch08) 평서문으로 수정 | study/, scripts/v2, chapters/ch05·08 | 사용자 요청 |
| 2026-11-22 | 스터디 발표 자료의 HTML 슬라이드판 추가(`study/html/`, 한 장씩 넘김·타이머·목록). 생성 `scripts/v2/build_study_slides.py`, 빌드가 `book/study/`·`docs/study/`로 배포 | study/html, scripts/v2, scripts/ebook/v2.py | 사용자 요청 |
| 2026-11-24 | 한국어 교정 스킬 `korean-proofreading` 추가, 프로젝트 전체 교정(풀이 없는 비유·의인화, 구호식 문구, 번역투, 뜻이 통하지 않는 낱말). 제목 6곳 변경(ch02 2.5, ch05 2절, ch06 6.1, ch08 8.5, 모의고사 1·2회 정리 절), 교정 기록 `_workspace/qa/korean_review/` | skills/korean-proofreading, chapters, exams, pages, study, assets/data, scripts/ebook, scripts/v2 | 사용자 요청 |
| 2026-11-24 | Ch03에 3.7절 "값을 바꿔 가며 확인하기" 추가(뉴런 계산, 활성화 함수, 층, 예측과 학습을 직접 움직여 보는 그림 다섯 개). 자리표시 `<!-- WIDGET: neuron -->`, 본문 조각 `_workspace/widgets/neuron.html`, 스크립트 `assets/js/neuron.js`, 스타일 `assets/css/_parts/58-neuron.css` | chapters/ch03, _workspace/widgets, assets/js, assets/css/_parts, scripts/ebook | 사용자 요청 |
| 2026-11-25 | 외부 스킬 `humanize-korean`(epoko77-ai/im-not-ai v2.4.8)의 점수 스크립트로 한국어 재검증. 34개 문서 모두 위험도 low, 스크립트가 짚은 36곳(짚다·매끄럽게·갈리다, 분열문, "~이유입니다" 결말) 수정. 기록 `_workspace/qa/korean_review/humanize-korean.md` | chapters, exams, study, assets/data, _workspace/widgets | 사용자 요청 |
| 2026-11-27 | "문제 유형 × API 코드 비교" 위젯을 한 화면에 들어오게 다시 짬(선택 줄을 화면 위에 고정, 달라지는 줄만 보기 기본·"전체 코드" 버튼, 핵심 값은 접이식, 코드 높이를 화면에 맞춤). 페이지를 열거나 새로 고치면 맨 위에서 시작(브라우저 자동 위치 복원 끔, #앵커 이동은 유지) | assets/js/arch-switcher.js, assets/css/_parts/10-arch.css, assets/js/dl4aice-core.js | 사용자 요청 |
| 2026-11-27 | 공식 샘플 문항 형식의 모의고사 4~6회 추가(4회 회귀·배달 소요 시간, 5회 이진분류·호텔 예약 취소, 6회 다중분류·사과 품질 등급). 세 영역 배점(분석 20·전처리 30·모델링 50), 문항 style(write·fix·blank), `답안N` 변수, `given_code`·`check_code`, 회차별 `parts`. 명세 `_workspace/v2/SPEC_official_format.md`. 문항과 데이터는 새로 만든 것이며 공식 샘플 원문·데이터는 저장소에 넣지 않음 | assets/data/mock_exams_14q.json, assets/js/cbt-engine.js, scripts/v2, scripts/ebook/v2.py, 01_curriculum.md, README.md | 사용자 요청 |
| 2026-11-27 | 스터디 발표 자료에 12~14회차(모의고사 4·5·6회 리뷰) 추가, 형식 검사와 슬라이드 목록을 14회차로 확장. 표지 "내 학습 현황"에서 모의고사 칸을 챕터 칸과 같은 한 줄 행으로 바꾸고 두 칸 폭·높이를 맞춤(형식별 소제목: 유형별 전 과정, 공식 샘플 형식) | study/, scripts/v2/check_study.py, assets/js/dashboard.js, assets/css/_parts/60-pages.css, scripts/ebook/v2.py | 사용자 요청 |
| 2026-11-27 | 모의고사 6회분의 빈칸 표기를 `___` 에서 공식 샘플 문항의 `< blankN-M >` 로 변경(51문항). 채점기·편집기("다음 빈칸")·코드 색 입히기·검사 도구가 이 표기를 빈칸으로 인식. 챕터 실습 셀은 `___` 유지. 모의고사 리뷰 발표 자료(9~13회차)의 코드도 같은 표기로 맞춤 | assets/data/mock_exams_14q.json, assets/js/grader-core.js, code-grader.js, dl4aice-core.js, cbt-engine.js, scripts/v2/test_grader.js, study/, _workspace/v2/SPEC*.md | 사용자 요청 |
| 2026-11-30 | Ch04 4.2절에 "리스트로 한 번에 쓰는 표기" 소절 추가(`Sequential([Input(...), Dense(...), ...])`, 한 줄로 쓴 코드를 읽는 법, `model` 이 아닌 변수 이름, 대괄호·쉼표를 빠뜨렸을 때의 오류). 핵심 요약과 부록 E에도 반영 | chapters/ch04, scripts/v2/appendix_memorize.py | 사용자 요청 |
| 2026-12-01 | 실제 출제 방식 조사(공식 응시 가이드북, 공식 소개·샘플 문항, 응시 후기)에 따라 모의고사 1~3회를 공식 샘플 형식으로 다시 씀(빈 셀 작성 중심, 3영역 20·30·50, 딥러닝은 13~14번. 3회 14번은 성능 평가와 새 입력 예측). Ch01의 시험 구조 설명과 Ch02 2.10, Ch01 확인 문제, 치트시트 문항별 표, 부록 문항 번호, 스터디 1·2·4·6·7회차를 공식 자료 기준으로 수정하고 "유형 13/14" 표현 삭제. 스터디 9~11회차 재작성, `aice-domain` 스킬의 시험 구조 갱신. 옛 4분할 구조(SPEC.md §4)는 폐기 | assets/data/mock_exams_14q.json, chapters/ch01·02·08, exams/ch01_quiz, pages/cheatsheet, study/, scripts/v2, scripts/ebook/v2.py, skills/aice-domain, _workspace/v2/SPEC*.md | 사용자 요청 |
| 2026-12-01 | Ch06 6.3절에 "이렇게 하면 왜 과적합이 줄어드는가"를 풀어 쓰고(노드 하나에 의존하는 경우, 그 노드가 꺼진 step의 손실, 경계선이 완만해지는 이유, 예측할 때 모든 노드 사용과 `1/(1-비율)` 보정), Dropout 비율을 바꿔 같은 데이터로 학습을 비교하는 그림 추가. 자리표시 `<!-- WIDGET: dropout -->`, 본문 조각 `_workspace/widgets/dropout.html`, 스크립트 `assets/js/dropout-demo.js`, 스타일 `assets/css/_parts/59-dropout.css`. 표지 학습 현황에서 챕터 제목은 챕터 맨 위로, 진도 숫자는 실습 셀로 연결 | chapters/ch06, _workspace/widgets, assets/js, assets/css/_parts, scripts/ebook | 사용자 요청 |
| 2026-12-01 | 선행 과정 교재 ml4aice(『AICE Associate 머신러닝 이론 교본』)로 가는 안내와 링크 추가. README "선행 과정" 절, 표지의 학습 로드맵 안내 문장과 전체 목차 "선행 과정" 묶음(교재, 대응표), Ch02·03(3.4절)·05(2절)·06·07에 "더 알아보기" 한 줄 | README.md, scripts/ebook/indexpage.py, chapters/ch02·03·05·06·07 | 사용자 요청 |
| 2026-12-01 | Ch06 6.3절 "이렇게 하면 왜 과적합이 줄어드는가"를 숫자 예시로 다시 씀(고객 100명 중 이상한 점 1명, 은닉 노드 A·B·C, 노드 C가 켜진 step과 꺼진 step의 점수 비교표, Dropout 유무 정리표) | chapters/ch06 | 사용자 요청 |
| 2026-12-02 | Ch06 6.3절 설명의 앞부분을 다시 씀: 결론 문장을 앞에서 빼고, "모델은 이상한 점을 구별하지 못한다 → 노드 하나는 특정 범위의 입력에서만 값을 낸다 → 그래서 1명에게만 값을 내는 노드가 생긴다" 순서로 풀어 씀. "전용 노드" 표현 삭제 | chapters/ch06 | 사용자 요청 |
| 2026-12-04 | 그림 7-2(확률 예측값을 클래스로 바꾸는 방법)를 다시 그림: 이진분류는 샘플 2개(0.83 → 1, 0.12 → 0), 다중분류는 샘플 3개(가장 큰 값이 0번·1번·2번 자리인 경우 → 0, 1, 2)로 라벨마다 한 줄씩 표시. 예시 값은 7.2절 확인 코드와 같은 값. 도해 기준 해시 갱신 | _workspace/diagrams/ch07_prob-to-class.svg, chapters/ch07, 01_curriculum.md, qa/v2_baseline.json | 사용자 요청 |
| 2026-12-04 | "문제 유형 × API 코드 비교" 위젯에서 `pred = model.predict(X_test_scaled)` 줄을 예측 후처리 줄로 분류해, 달라지는 줄만 보는 기본 화면에서도 보이게 함(이전에는 `pred` 를 만드는 줄 없이 변환 줄만 보였음). 주석을 유형별 모양으로 바꿈((N, 1) 확률, (N, 클래스 수) 확률, (N, 1) 예측값) | assets/data/arch_patterns.json | 사용자 요청 |
| 2026-12-04 | Ch07에 7.8절 "새 입력 한 건 예측하기" 추가(다섯 단계 표, 실행 확인한 예제와 출력, `reindex` 를 빼거나 `fit_transform` 을 쓴 경우의 결과, 유형별 결과 읽는 법). 발표 자료에만 있던 내용을 본문에 실어 스터디 7회차 슬라이드 제목과 진행 순서를 7.8로 맞춤. 학습 목표 4개로, 핵심 요약에 한 줄 추가 | chapters/ch07, 01_curriculum.md, study/07-ch07.md | 사용자 요청 |
