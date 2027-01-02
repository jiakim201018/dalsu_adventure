# 하롱이의 모험 Android 개발과 검증

## 원본과 앱의 경계

웹과 앱이 루트의 HTML, CSS, JavaScript를 공유한다. 웹은 그대로 정적 호스팅하며 로컬 파일로도 열 수 있다. 앱 명령은 `tools/runtime.cjs`의 허용 목록에서 `www/`를 만들고 Capacitor로 동기화한다. 생성된 파일을 직접 편집하지 않는다. `android/`에는 플랫폼 코드와 Gradle 설정을 둔다. 향후 다른 플랫폼에도 같은 웹 패키지와 저장 형식을 사용한다.

- 웹 v5.0, 저장 스키마 2. 앱의 임시 ID는 `local.harong.preview`, versionName은 `0.1-local`, versionCode는 1이다. 정식 ID는 미정이다.
- 앱은 기기에 포함된 파일만 읽는다. 네트워크 권한과 외부 서버 URL이 없다. 웹용 서비스 워커, 테스트 지급, LAN 동기화, 테스트 실행기와 원화 파일은 네이티브 자산에서 제외한다.
- 앱과 웹의 저장소는 별개다. 보호자 메뉴에서 파일을 내보내고 다른 환경에서 가져온다. 파일에 별명과 진행 기록이 포함된다. 저장 위치를 직접 선택하고 필요 없어진 백업은 별도로 삭제한다. 기기 자동 백업은 꺼져 있다.
- 앱 업데이트에는 같은 ID와 같은 서명이 필요하다. WebView의 기본 로컬 출처를 바꾸지 않는다. 데이터 초기화나 앱 제거 없이 `adb install -r`로 검증한다. ID 변경 전에는 백업을 보관한다.

## 환경 설정

Mac의 Node 22 이상, npm, JDK 21에서 루트 디렉터리로 이동한다. Android Studio는 선택 사항이다. IDE를 사용할 때는 `android/`를 열고 같은 JDK와 SDK를 선택한다. 별도 Gradle 설치 없이 저장소의 Wrapper 8.14.3과 Android Gradle Plugin 8.13.0을 사용한다. Capacitor 8의 버전은 잠금 파일로 고정한다.

```sh
npm ci
npm run android:setup
npm run android:doctor
npm run android:sync
```

기본 SDK 위치는 `$HOME/Library/Android/sdk`다. 다른 위치라면 `ANDROID_HOME`을 지정한다. 설치 명령은 Mac용 공식 명령줄 도구의 체크섬을 확인하고 SDK Manager를 실행한다. 표시되는 약관을 읽고 필요한 항목에 직접 동의한다. 설치된 SDK를 사용할 때는 다음 구성요소만 확인한다.

- Platform 36, Build Tools 35.0.0 및 36.0.0, Platform Tools, Emulator
- API 36 기본 시스템 이미지와 폴더블용 Google APIs 이미지. Apple Silicon은 arm64-v8a, Intel은 x86_64다. 기본 이미지에 폴더블 기능이 없으므로 두 번째 이미지와 해당 약관이 별도로 필요하다. 앱에 추가하는 SDK가 아니다.
- AVD와 빌드 캐시가 들어갈 여유 공간 및 하드웨어 가상화

```sh
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"
adb devices
emulator -accel-check
```

## 명령

| 명령 | 동작 |
| --- | --- |
| `npm run android:build` | 디버그 APK 빌드 후 압축 파일의 항목과 병합 매니페스트 검사 |
| `npm run android:run` | 일반 스마트폰 전용 AVD에 설치하고 앱 실행 |
| `npm run android:test` | 일반 스마트폰의 오프라인 실행, 입력, 앱 전환, 재설치, 성능과 17개 장면 검사 |
| `npm run android:regression` | 소형, 일반, 태블릿, 폴더블을 한 대씩 실행해 같은 검사 수행 |
| `npm run android:bundle` | 서명하지 않은 릴리스 AAB 생성과 자산 및 권한 검사 |
| `npm run web:test` | 로컬 브라우저에서 오프라인 웹 패키지를 여섯 크기로 실행하고 102개 화면 비교, 그림 23개 로딩 및 모험책 5·7·12장 순서와 기록 보존 검사 |

웹 캡처 검사에는 `tools/web-test.cjs`에서 지정한 채널의 로컬 브라우저가 필요하다. 이 개발 도구를 앱에 묶지 않는다.

디버그 빌드는 Android 개발 도구의 표준 디버그 서명을 사용한다. 결과는 각각 `android/app/build/outputs/apk/debug/app-debug.apk`와 `android/app/build/outputs/bundle/release/app-release.aab`다. 번들은 제출용으로 서명하지 않는다. `android:sync`만으로도 웹 파일과 복사본을 비교할 수 있다.

## 자동 검사와 판독

첫 실행에 필요한 AVD만 자동으로 만든다. 기본 스마트폰과 태블릿은 화면 크기와 밀도를 시험 시작 시 설정한다. 폴더블은 시스템 이미지의 안팎 화면 구성을 사용한다.

| 프로필 | AVD | 초기 설정 |
| --- | --- | --- |
| small | HarongQA_small | 720 × 1280, 320 dpi |
| phone | HarongQA_phone | 1080 × 2340, 440 dpi |
| tablet | HarongQA_tablet | 2560 × 1600, 320 dpi |
| fold | HarongQA_fold36 | 기본 안팎 화면, 420 dpi |

테스트에는 합성 슬롯만 사용한다. 개인 저장이 있는 장치나 다른 용도의 AVD를 지정하지 않는다. 포트 5586을 사용하며, 수동 실행 후 자동 검사 전에는 전용 에뮬레이터 창을 닫는다. `--reuse-build`는 웹 패키지와 APK가 일치하는지 검사하고 빌드만 생략한다. 네이티브나 웹 소스 변경 후에는 기본 빌드를 사용한다.

아래 예는 검사 범위를 좁히거나 방금 실행한 전용 AVD를 점검할 때 쓴다. `--keep-avd`는 종료를 보류한다. `--reuse-avd`는 같은 이름으로 실행 중인 전용 AVD를 명시적으로 재사용한다. 테스트는 전용 AVD의 통신을 끄고 방향, 밀도, 화면 꺼짐 시간과 합성 저장 기록을 변경한다. 수동 플레이를 보관하는 용도로 쓰지 않는다. 호스트 그래픽 드라이버에서 오류가 나면 `HARONG_GPU=auto`로 재시도하고 결과 경로를 분리한다.

```sh
npm run android:regression -- --profiles=small,fold --reuse-build
npm run android:test -- --keep-avd
npm run android:test -- --reuse-avd --reuse-build
adb -s emulator-5586 emu avd name
# 본인이 실행한 전용 AVD인 경우에만 종료
adb -s emulator-5586 emu kill
```

결과 기본 경로는 `$HOME/Library/Caches/harong-dev/qa`다. `HARONG_QA_DIR`로 바꿀 수 있다. 첫 캡처는 `new`로 표시한다. Android에서는 새로운 장면이 있으면 한 번 더 캡처하여 반복 결과를 비교한다. 초기 기준은 직접 검토해야 한다. 웹 검사는 같은 환경에서 한 번 더 실행한다. OS, WebView, 해상도와 화면 방향이 달라지면 별도의 기준 폴더를 사용한다. WebView에서는 게임과 CSS 애니메이션의 시간 및 목록의 선택 스크롤을 고정한다. 이전 장면과 완전히 같은 캡처가 나오면 새 프레임을 기다리고, 계속 같으면 실패한다. 화면별 차이가 0.9%를 초과하면 차이 그림을 저장하고 실패한다. 글자 넘침, 실행 예외, 앱 비정상 종료, ANR도 별도로 검사한다. 승인되지 않은 변경을 숨기기 위해 기준 이미지를 자동 갱신하지 않는다.

- `scenes.json`에 화면 크기, 오버플로와 비교 결과를 기록한다. `reference/`와 장면 이름의 PNG를 대조한다.
- `rotation.json`에 회전 전후 뷰포트를 저장한다. 폴더블은 `states.txt`에서 지원 상태를 확인하고 접기와 펼치기에서 마을과 사진 고정이 유지되는지 비교한다. `CLOSED.png`와 `OPENED.png`가 가상 기기의 두 디스플레이 캡처다. 논리 화면 0에 연결된 실제 패널 ID를 매번 조회한다.
- `frames.json`은 120개 화면 갱신 간격의 FPS, 중앙값, 95백분위, 50ms 이상 횟수와 프로세스 메모리를 담는다. GPU 표시 시간과 실제 기기의 성능은 따로 측정한다.
- `runtime.log`와 각 장면 메모리 기록은 로컬에 보관한다. `incidents.json`은 실행한 앱의 프로세스와 외부 시스템 서비스의 오류를 구분한다. `offline.txt`는 네트워크가 차단된 상태를 확인한다. WebView의 온라인 플래그만으로 판단하지 않는다.
- 자동화는 디버그 WebView에만 연결한다. 테스트용 네이티브 통신 인터페이스나 스크린샷 명령을 게임에 넣지 않는다. 시스템 뒤로가기, 홈과 설정 탭은 ADB로, 동시 접촉과 해제는 디버그 WebView로 입력한다. 첫 소리 재생 이후에도 두 입력이 유지되는지 600 ms 뒤 다시 확인한다. Android에서는 별도의 무음 미디어를 재생하지 않는다. 일시적인 음량 감소 요청에는 손가락 입력을 유지하고 실제 오디오 포커스 상실에는 모험을 일시정지한다. 권한과 앱 자산은 아래처럼 현재 전용 기기의 앱을 제거하지 않고 별도로 검사할 수 있다. 먼저 `android:run`으로 기기를 실행하고 전용 AVD 이름을 확인한다.

```sh
(cd android && ./gradlew :app:assembleDebugAndroidTest)
adb -s emulator-5586 install -r android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb -s emulator-5586 shell am instrument -w local.harong.preview.test/androidx.test.runner.AndroidJUnitRunner
```

## 출시 전

실제 보급형 기기에서 저전력, 발열, 전화, 오디오 포커스, 구멍형 화면, 화면 회전, 접기, 두 손가락 조작과 물리 게임패드를 확인한다. 보호자가 파일 선택을 취소해도 데이터가 그대로인지, 이전 버전의 저장과 백업이 유지되는지 확인한다. 최종 패키지명, 서명, 출시 계정, 대상 연령, 콘텐츠 등급, 개인정보처리방침 및 문의처는 발행자가 결정한다. 현재 설정에는 광고, 결제, 외부 분석 SDK가 없다.

[SDK Manager](https://developer.android.com/tools/sdkmanager)와 [에뮬레이터 명령줄](https://developer.android.com/studio/run/emulator-commandline)은 설치 및 기기 옵션의 기준이다. 제출 전 [대상 API 요건](https://support.google.com/googleplay/android-developer/answer/11926878?hl=ko)과 [개인 계정 프로덕션 테스트 요건](https://support.google.com/googleplay/android-developer/answer/14151465?hl=ko)을 다시 확인한다.
