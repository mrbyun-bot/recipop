import XCTest

/* 시뮬레이터에 설치된 Recipop 을 실제로 켜고 누르고 끌어 보는 점검. 값은 TEST_RUNNER_* 환경 변수로 받는다 */
final class SimCheck: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.mrbyun.recipop")
  let sb = XCUIApplication(bundleIdentifier: "com.apple.springboard")
  var env: [String: String] { ProcessInfo.processInfo.environment }
  var scn: String { env["SCN"] ?? "x" }

  func shot(_ n: String) {
    let p = "/tmp/shots/\(scn)_\(n).png"
    do { try XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: p)) } catch { print("SHOTFAIL \(error)") }
    let st = app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'e2e:'")).firstMatch
    print("E2E \(scn) \(n) | \(st.exists ? st.label : "상태 글자 없음")")
  }
  func wait(_ s: Double) { Thread.sleep(forTimeInterval: s) }
  func alerts() {
    for _ in 0..<12 {
      let a = sb.alerts.firstMatch
      if a.exists { print("E2E \(scn) 알림창: \(a.label.prefix(60))"); shot("alert"); a.buttons.element(boundBy: 0).tap() }
      wait(1)
    }
  }
  /* 앱이 결제·광고 준비를 끝낼 때까지(최대 40초) */
  func ready() { let t = Date(); while Date().timeIntervalSince(t) < 40 { if app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'e2e:' AND NOT label CONTAINS '아직'")).firstMatch.exists { return }; alertOnce(); wait(1) } }
  func alertOnce() { let a = sb.alerts.firstMatch; if a.exists { a.buttons.element(boundBy: 0).tap() } }
  @discardableResult func tap(_ text: String) -> Bool {
    let q = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", text))
    guard q.firstMatch.waitForExistence(timeout: 6) else { print("E2E \(scn) 못 찾음: \(text)"); return false }
    let e = q.allElementsBoundByIndex.first { $0.isHittable } ?? q.firstMatch   // 뒤에 숨은 같은 이름 버튼은 건너뜀
    if e.isHittable { e.tap() } else { e.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap() }
    return true
  }
  func at(_ x: Double, _ y: Double) -> XCUICoordinate { app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)) }

  func testScenario() {
    app.launchArguments = ["-AppleLanguages", "(\(env["LG"] ?? "ko"))", "-AppleLocale", env["LC"] ?? "ko_KR"]
    app.launch(); alerts(); ready(); wait(4); shot("1home")
    if env["MODE"] == "seed" { wait(2); app.terminate(); return }
    if env["MODE"] == "fresh" { tap(env["PLAY"]!); wait(3); shot("2tut"); return }
    if env["MODE"] == "full" {
      tap("shop"); wait(8); shot("2shop"); tap("close"); wait(1.5)
      tap("settings"); wait(1.5); app.swipeUp(); wait(1); shot("3menu")
      tap("태국식"); wait(12); shot("4thai")
      tap("settings"); wait(1.5); app.swipeUp(); wait(1); tap("한식"); wait(12); shot("5back")
    }
    tap(env["PLAY"]!); wait(3); shot("6level")
    tap(env["GO"]!); wait(4); shot("7play")
    // 아래 조각을 판 여러 곳에 끌어 놓기
    for (i, t) in [(0.17, 0.40, 0.55), (0.5, 0.45, 0.40), (0.83, 0.55, 0.60), (0.17, 0.30, 0.35), (0.5, 0.60, 0.45), (0.83, 0.35, 0.50)].enumerated() {
      at(t.0, Double(env["TY"] ?? "0.80")!).press(forDuration: 0.12, thenDragTo: at(t.1, t.2)); wait(0.8); if i == 5 { shot("8drag") }
    }
    app.terminate(); wait(1); app.launch(); wait(10); shot("9relaunch")
  }
}
