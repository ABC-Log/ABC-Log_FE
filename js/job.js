// 저장된 역량으로 직무 추천을 받아 검색 결과를 보여준다
document.addEventListener("DOMContentLoaded", async function () {
  if (!requireLogin()) return;

  var note = document.getElementById("match-note");
  var list = document.getElementById("job-list");
  var search = document.getElementById("job-search");
  var recommendations = [];
  note.textContent = "저장된 역량을 바탕으로 직무를 불러오는 중입니다...";

  // 검색어와 일치하는 추천 직무만 화면에 표시한다
  function render() {
    var query = search.value.trim().toLowerCase();
    var results = recommendations.filter(function (job) {
      return [
        job.name,
        (job.mainTasks || []).join(" "),
        (job.competencies || []).join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
    list.innerHTML = results.length
      ? results
          .map(function (job) {
            return (
              '<article class="panel job-card"><h3>' +
              escapeHtml(job.name) +
              "</h3>" +
              "<p>" +
              escapeHtml((job.mainTasks || []).join(" · ")) +
              "</p><div>" +
              (job.competencies || [])
                .map(function (name) {
                  return '<span class="badge">' + escapeHtml(name) + "</span>";
                })
                .join("") +
              '</div><strong class="match">연결된 내 역량: ' +
              escapeHtml((job.matchedCompetencies || []).join(", ")) +
              "</strong><p>" +
              escapeHtml(job.reason || "") +
              "</p>" +
              (job.experienceExample
                ? '<p class="muted">' +
                  escapeHtml(job.experienceExample) +
                  "</p>"
                : "") +
              "</article>"
            );
          })
          .join("")
      : '<div class="empty"><strong>검색 결과가 없어요</strong><p>다른 검색어를 입력해 보세요.</p></div>';
  }

  search.addEventListener("input", render);

  try {
    // 경험별 변환 결과에서 추천에 쓸 역량 ID를 모은다
    // 경험마다 따로 저장된 변환 결과를 한 번에 가져온다
    var experiences = await window.ExperienceApi.listAll();
    var conversions = await Promise.all(
      experiences.map(function (item) {
        return window.ExperienceApi.listConversions(item.experienceId);
      }),
    );
    var ids = [];
    conversions.forEach(function (items) {
      items.forEach(function (conversion) {
        (conversion.competencies || []).forEach(function (competency) {
          // 여러 경험에서 반복된 역량은 추천 요청에 한 번만 포함한다
          if (ids.indexOf(competency.competencyId) === -1)
            ids.push(competency.competencyId);
        });
      });
    });

    if (!ids.length) {
      note.textContent =
        "직무 추천을 보려면 먼저 경험을 등록하고 AI 역량 변환 결과를 저장해 주세요.";
      list.innerHTML =
        '<div class="empty"><a class="button primary" href="experience.html">경험 기록하기</a></div>';
      return;
    }

    // 모은 역량 ID를 보내 직무 추천을 요청한다
    recommendations = await window.JobApi.recommendations(ids);
    note.textContent =
      "저장된 역량 " +
      ids.length +
      "개와 연결되는 직무를 보여줍니다. 직무 예시는 탐색을 돕기 위한 안내입니다.";
    render();
  } catch (error) {
    // 추천 요청이 실패하면 원인을 안내하고 다시 로그인할 수 있게 한다
    note.textContent = error.message;
    list.innerHTML =
      '<div class="empty"><a href="login.html">다시 로그인</a></div>';
  }
});
