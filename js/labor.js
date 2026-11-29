// 근로 안내는 API에서 가져오고 점검과 임금 계산은 화면에서 처리
document.addEventListener("DOMContentLoaded", function () {
  var checkList = document.getElementById("labor-check-list");
  var checkResult = document.getElementById("check-result");

  // 체크한 항목 수를 세어 현재 점검 상태를 표시
  function updateChecks() {
    var checks = checkList.querySelectorAll(".labor-check");
    var count = Array.from(checks).filter(function (box) {
      return box.checked;
    }).length;
    checkResult.textContent =
      count === checks.length
        ? "모든 항목을 확인했어요. 근무기록은 계속 보관해 두세요."
        : count +
          "/" +
          checks.length +
          "개 확인 · 확인하지 못한 항목이 있다면 계약서와 급여·근무기록을 살펴보세요.";
  }

  // 시급과 시간을 곱해 단순 예상 기본급을 계산
  document
    .getElementById("wage-form")
    .addEventListener("submit", function (event) {
      event.preventDefault();
      var wage = Number(document.getElementById("hourly-wage").value);
      var hours = Number(document.getElementById("hours-worked").value);
      var result = document.getElementById("wage-result");
      if (wage <= 0 || hours <= 0) {
        result.textContent = "시급과 근무시간을 확인해 주세요.";
        return;
      }
      result.textContent =
        "예상 기본급: " +
        Math.round(wage * hours).toLocaleString("ko-KR") +
        "원" +
        (wage < 10320
          ? " · 입력한 시급이 표시된 2026년 최저임금보다 낮습니다."
          : "");
    });

  var rights = document.querySelector(".rights-list");
  var sourceLine = document.querySelector(".source-line");
  // 서버 안내로 체크 항목과 공식 정보 카드를 만든다
  window.LaborApi.getGuides()
    .then(function (guides) {
      var checklistItems = [];
      guides.forEach(function (guide) {
        (guide.checkItems || []).forEach(function (item) {
          checklistItems.push({ guideTitle: guide.title, text: item });
        });
      });

      checkList.innerHTML = checklistItems
        .map(function (item, index) {
          return (
            '<label><input type="checkbox" class="labor-check" id="labor-check-' +
            index +
            '"> ' +
            "<strong>" +
            escapeHtml(item.guideTitle) +
            ":</strong> " +
            escapeHtml(item.text) +
            "</label>"
          );
        })
        .join("");
      checkList.querySelectorAll(".labor-check").forEach(function (box) {
        box.addEventListener("change", updateChecks);
      });
      updateChecks();

      rights.innerHTML = guides.length
        ? guides
            .map(function (guide) {
              var checksHtml = (guide.checkItems || [])
                .map(function (item) {
                  return "<li>" + escapeHtml(item) + "</li>";
                })
                .join("");
              var source = /^https?:\/\//i.test(guide.officialSourceUrl || "")
                ? '<a href="' +
                  escapeHtml(guide.officialSourceUrl) +
                  '" target="_blank" rel="noopener noreferrer">공식 출처 ↗</a>'
                : "";
              return (
                '<article class="panel"><h3>' +
                escapeHtml(guide.title) +
                "</h3><p>" +
                escapeHtml(guide.description) +
                "</p>" +
                (checksHtml ? "<ul>" + checksHtml + "</ul>" : "") +
                "<small>확인일: " +
                escapeHtml(guide.lastCheckedAt || "미확인") +
                "</small><p>" +
                source +
                "</p></article>"
              );
            })
            .join("")
        : '<article class="panel">표시할 근로 안내가 없습니다.</article>';
      if (sourceLine) sourceLine.hidden = true;
    })
    .catch(function (error) {
      checkList.textContent =
        "근로 안내를 불러오지 못했습니다: " + error.message;
      rights.innerHTML =
        '<article class="panel">' + escapeHtml(error.message) + "</article>";
    });
});
