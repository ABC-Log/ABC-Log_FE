// 저장된 변환 결과를 모아 역량별 사용 횟수와 문장을 보여준다
document.addEventListener("DOMContentLoaded", async function () {
  if (!requireLogin()) return;

  var summary = document.getElementById("skill-summary");
  var list = document.getElementById("skill-experiences");
  summary.innerHTML =
    '<div class="empty">저장한 역량 변환 결과를 불러오는 중입니다...</div>';

  try {
    // 역량 설명, 내 경험, 경험별 변환 결과를 함께 불러온다
    var catalog = await window.CompetencyApi.list();
    var experiences = await window.ExperienceApi.listAll();
    // 경험별 결과 조회를 병렬로 처리해 전체 화면 대기 시간을 줄인다
    var records = await Promise.all(
      experiences.map(async function (experience) {
        return {
          experience: experience,
          conversions: await window.ExperienceApi.listConversions(
            experience.experienceId,
          ),
        };
      }),
    );

    // 변환 결과에 나온 역량의 횟수를 센다
    var counts = {};
    records.forEach(function (record) {
      record.conversions.forEach(function (conversion) {
        (conversion.competencies || []).forEach(function (competency) {
          var name = competency.name || competency.competencyId;
          counts[name] = (counts[name] || 0) + 1;
        });
      });
    });

    // 역량 요약과 문장 수정 카드를 화면에 그린다
    var names = Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a];
    });
    summary.innerHTML = names.length
      ? names
          .map(function (name) {
            var item = catalog.find(function (entry) {
              return entry.name === name;
            });
            return (
              '<div class="panel skill-card" title="' +
              escapeHtml(item ? item.description : "") +
              '"><span>✦</span><h3>' +
              escapeHtml(name) +
              "</h3><p>" +
              counts[name] +
              "개 변환 결과에서 발견</p></div>"
            );
          })
          .join("")
      : '<div class="empty"><strong>저장된 역량이 없어요</strong><p>경험 기록에서 AI 역량 변환을 실행해 보세요.</p><a class="button primary" href="experience.html">경험 기록하기</a></div>';

    var cards = [];
    records.forEach(function (record) {
      record.conversions.forEach(function (conversion) {
        cards.push(
          '<article class="panel"><h3>' +
            escapeHtml(record.experience.industry) +
            " · " +
            escapeHtml(record.experience.jobTitle) +
            "</h3>" +
            "<div>" +
            (conversion.competencies || [])
              .map(function (item) {
                return (
                  '<span class="badge" title="' +
                  escapeHtml(item.evidence || "") +
                  '">' +
                  escapeHtml(item.name || item.competencyId) +
                  "</span>"
                );
              })
              .join("") +
            "</div><p>" +
            escapeHtml(conversion.draftSentence || "") +
            "</p>" +
            '<label for="sentence-' +
            escapeHtml(conversion.conversionId) +
            '">최종 문장</label>' +
            '<textarea id="sentence-' +
            escapeHtml(conversion.conversionId) +
            '" maxlength="1000" data-sentence>' +
            escapeHtml(conversion.finalSentence || "") +
            "</textarea>" +
            '<button class="button small secondary" type="button" data-save-conversion="' +
            escapeHtml(conversion.conversionId) +
            '">문장 저장</button>' +
            '<p class="status" role="status" data-save-status></p></article>',
        );
      });
    });
    list.innerHTML = cards.length
      ? cards.join("")
      : '<div class="empty"><p>경험 기록에서 AI 역량 변환을 실행하면 결과가 여기에 저장됩니다.</p></div>';
  } catch (error) {
    // 목록 조회가 실패하면 오류와 다시 로그인할 링크를 보여준다
    summary.innerHTML =
      '<div class="empty">' +
      escapeHtml(error.message) +
      ' <a href="login.html">다시 로그인</a></div>';
    list.innerHTML = "";
  }

  // 수정한 최종 문장을 백엔드에 저장한다
  list.addEventListener("click", async function (event) {
    var button = event.target.closest("[data-save-conversion]");
    if (!button) return;
    var card = button.closest("article");
    var sentence = card.querySelector("[data-sentence]").value.trim();
    var status = card.querySelector("[data-save-status]");
    button.disabled = true;
    status.textContent = "저장 중입니다...";
    try {
      await window.ExperienceApi.updateConversion(
        button.dataset.saveConversion,
        sentence,
      );
      status.textContent = "최종 문장을 저장했어요.";
    } catch (error) {
      // 저장 실패는 해당 결과 카드에 알려준다
      status.textContent = error.message;
    } finally {
      // 저장 성공·실패 모두 버튼을 다시 활성화한다
      button.disabled = false;
    }
  });
});
