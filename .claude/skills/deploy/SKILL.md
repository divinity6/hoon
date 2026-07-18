---
description: 앱을 빌드 검증 후 release 브랜치로 배포한다. 배포, 릴리즈 요청 시 사용.
argument-hint: <앱명> <버전>
---

배포를 진행한다. 체크포인트를 순서대로 반드시 실행할 것. 단계를 건너뛰지 말 것.

## 입력 파싱
`$ARGUMENTS` 에서 아래 형식으로 파싱:
```
/deploy <앱명> <버전>
예) /deploy mum-mu-frontend v0.0.1
```
- 첫 번째 인자 = 앱명
- 두 번째 인자 = 버전

인자가 없거나 부족하면 사용자에게 확인 후 진행:
1. **배포할 앱** — `apps/` 디렉토리 목록 확인 후 선택지 제시
2. **배포할 버전** — 현재 최신 태그 확인 후 다음 버전 제안

## 체크포인트

### 1. 사전 규칙 검증 (규칙 기반)
- `apps/<앱명>/Dockerfile` 존재 여부
- `.github/workflows/deploy-<앱명>.yml` 존재 여부
- 버전 형식: `v숫자.숫자.숫자` 패턴
- 동일 브랜치 중복 여부 확인

### 2. Docker 빌드 (규칙 기반)
```bash
docker build -f apps/<앱명>/Dockerfile -t <앱명>:test .
```
실패 시 에러 유형 분류 (LLM 판단):
- 패키지 누락 → `pnpm install` 후 재시도
- 타입 에러 → 코드 수정 필요, 사용자에게 보고
- 경로 오류 → Dockerfile COPY 라인 확인

### 3. 컨테이너 실행 확인 (규칙 기반)
```bash
docker run --rm -p 3000:3000 <앱명>:test
```
localhost:3000 응답 확인.

### 4. release 브랜치 생성 (규칙 기반)
```bash
git checkout -b release/<앱명>/<버전>
```
**push는 절대 직접 실행하지 말 것.** push 권한은 사용자에게 있음:
1. `tmp_cmd.sh`에 push 명령어 작성:
   ```bash
   git push origin release/<앱명>/<버전>
   ```
2. 사용자에게 tmp_cmd.sh 실행을 안내하고 **대기**
3. 사용자가 push 완료를 알리면 (또는 `git log origin/release/<앱명>/<버전>` 확인 후) 다음 단계 진행

### 5. GitHub Actions 확인 (규칙 기반)
```bash
gh run list --branch release/<앱명>/<버전> --limit 1   # run ID 확인
gh run watch <run-id> --exit-status                    # 완료까지 대기
```
- `gh` 미설치/미인증 시 폴백: 사용자에게 Actions 탭 확인 요청
- 실패 시 `gh run view <run-id> --log-failed`로 에러 로그 확인 후 원인 분류하여 보고 (LLM 판단)

### 6. 배포 완료 확인 (규칙 기반)
WebFetch로 서비스 URL 접속 확인.
실패 시 5분 대기 후 재확인 (CloudFront 캐시 반영 시간).

## 종료 기준
- [ ] Docker 빌드 성공
- [ ] 컨테이너 실행 정상
- [ ] release 브랜치 push 완료 (push는 사용자가 직접 실행)
- [ ] GitHub Actions 성공
- [ ] WebFetch 접속 확인 완료

## 출력
```
배포 완료: <앱명> <버전>
URL: <서비스 URL>
Actions: <성공/실패>
소요 시간: <시간>
```
