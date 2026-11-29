// 계정별 경험을 저장하고 수정·삭제·AI 변환을 처리한다
document.addEventListener("DOMContentLoaded", function () {
  if (!requireLogin()) return;

  var form = document.getElementById("experience-form");
  var list = document.getElementById("experience-list");
  var status = document.getElementById("form-status");
  var experiences = [];

  // API의 날짜 정보를 카드에 표시할 기간으로 만든다
  function formatPeriod(item) {
    if (item.isCurrent) return item.startedAt + " ~ 재직 중";
    return item.startedAt + " ~ " + item.endedAt;
  }

  // 백엔드에서 받은 경험 목록을 카드로 표시한다
  function render() {
    document.getElementById("experience-count").textContent =
      experiences.length;
    if (!experiences.length) {
      list.innerHTML =
        '<div class="empty"><strong>아직 기록이 없어요</strong><p>첫 아르바이트 경험을 왼쪽에 적어 보세요.</p></div>';
      return;
    }

    list.innerHTML = experiences
      .map(function (item) {
        return (
          '<article class="panel experience-card" data-experience-id="' +
          escapeHtml(item.experienceId) +
          '">' +
          '<div class="card-top"><div><small>' +
          escapeHtml(formatPeriod(item)) +
          "</small><h3>" +
          escapeHtml(item.industry) +
          "</h3><strong>" +
          escapeHtml(item.jobTitle) +
          "</strong></div></div>" +
          '<div class="card-actions"><button class="button small secondary" type="button" data-action="edit">수정</button>' +
          '<button class="button small secondary" type="button" data-action="convert">AI 역량 변환</button>' +
          '<button class="button small danger" type="button" data-action="delete">삭제</button></div>' +
          '<p class="status" role="status" data-conversion-status></p></article>'
        );
      })
      .join("");
  }

  // 페이지 번호를 따라 내 경험을 가져온다
  async function load() {
    list.innerHTML = '<div class="empty">경험을 불러오는 중입니다...</div>';
    try {
      experiences = await window.ExperienceApi.listAll();
      render();
    } catch (error) {
      // 목록을 불러오지 못하면 오류를 목록 자리에 표시한다
      list.innerHTML =
        '<div class="empty">' +
        escapeHtml(error.message) +
        ' <a href="login.html">다시 로그인</a></div>';
    }
  }

  // 입력 폼을 새 경험 등록 상태로 되돌린다
  function resetForm() {
    form.reset();
    document.getElementById("edit-id").value = "";
    document.getElementById("save-button").textContent = "경험 저장하기";
    document.getElementById("cancel-button").hidden = true;
    document.getElementById("ended-at").disabled = false;
  }

  // 현재 근무 중이면 종료일 입력을 비운다
  document.getElementById("is-current").addEventListener("change", function () {
    var endedAt = document.getElementById("ended-at");
    endedAt.disabled = this.checked;
    if (this.checked) endedAt.value = "";
  });

  // 새 경험을 등록하거나 선택한 경험을 수정한다
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var isCurrent = document.getElementById("is-current").checked;
    var payload = {
      industry: document.getElementById("workplace").value.trim(),
      jobTitle: document.getElementById("role").value.trim(),
      startedAt: document.getElementById("started-at").value,
      endedAt: isCurrent ? null : document.getElementById("ended-at").value,
      isCurrent: isCurrent,
      description: document.getElementById("detail").value.trim(),
    };
    var editId = document.getElementById("edit-id").value;
    var button = document.getElementById("save-button");
    button.disabled = true;
    status.textContent = "저장 중입니다...";

    try {
      var result = editId
        ? await window.ExperienceApi.update(editId, payload)
        : await window.ExperienceApi.create(payload);
      resetForm();
      status.textContent = result.message || "경험을 저장했어요.";
      await load();
    } catch (error) {
      // 저장 실패 내용을 보여주고 finally에서 버튼을 복구한다
      status.textContent = error.message;
    } finally {
      // 요청이 끝났으니 버튼을 다시 누를 수 있게 한다
      button.disabled = false;
    }
  });

  // 카드 버튼에 따라 수정, 삭제, AI 변환을 실행한다
  list.addEventListener("click", async function (event) {
    var button = event.target.closest("button[data-action]");
    if (!button) return;
    var card = button.closest("[data-experience-id]");
    var id = card.dataset.experienceId;
    var action = button.dataset.action;
    var cardStatus = card.querySelector("[data-conversion-status]");
    button.disabled = true;

    try {
      if (action === "delete") {
        if (!confirm("이 경험과 저장된 변환 결과를 삭제할까요?")) return;
        await window.ExperienceApi.remove(id);
        status.textContent = "경험을 삭제했어요.";
        await load();
      } else if (action === "edit") {
        var item = await window.ExperienceApi.get(id);
        document.getElementById("workplace").value = item.industry;
        document.getElementById("role").value = item.jobTitle;
        document.getElementById("started-at").value = item.startedAt;
        document.getElementById("ended-at").value = item.endedAt || "";
        document.getElementById("is-current").checked = item.isCurrent;
        document.getElementById("ended-at").disabled = item.isCurrent;
        document.getElementById("detail").value = item.description;
        document.getElementById("edit-id").value = id;
        document.getElementById("save-button").textContent = "수정 저장하기";
        document.getElementById("cancel-button").hidden = false;
        form.scrollIntoView({ behavior: "smooth" });
      } else if (action === "convert") {
        // 변환 초안을 받은 뒤 역량이 있으면 저장 API를 별도로 호출한다
        cardStatus.textContent = "Gemini가 경험을 분석하고 있습니다...";
        var response = await window.ExperienceApi.convert(id);
        var conversion = response.data;
        if (!conversion.competencies || conversion.competencies.length === 0) {
          cardStatus.textContent =
            response.message ||
            "변환할 역량을 찾지 못했습니다. 업무 설명을 더 구체적으로 적어 주세요.";
        } else {
          await window.ExperienceApi.saveConversion(id, conversion);
          cardStatus.textContent =
            "역량 변환 결과를 저장했어요. 역량 정리 화면에서 확인할 수 있습니다.";
        }
      }
    } catch (error) {
      // 삭제·수정·변환 중 발생한 오류를 경험 카드에 표시한다
      cardStatus.textContent = error.message;
    } finally {
      // 어떤 동작이든 끝나면 카드 버튼을 다시 활성화한다
      button.disabled = false;
    }
  });

  document.getElementById("cancel-button").addEventListener("click", resetForm);
  load();
});
