// 경험과 경험에 연결된 역량 변환 결과를 관리한다
(function () {
  var api = window.APIClient;
  window.ExperienceApi = {
    // 페이지 제한에 맞춰 내 경험 전체를 가져온다
    listAll: async function () {
      var items = [];
      var page = 1;
      var total = 0;
      do {
        var result = await api.request(
          "/experiences?page=" + page + "&limit=50",
        );
        items = items.concat(result.data || []);
        total = result.pagination ? result.pagination.total : items.length;
        page += 1;
      } while (items.length < total);
      return items;
    },
    // 경험 한 건의 상세 내용을 가져온다
    get: async function (id) {
      return (await api.request("/experiences/" + encodeURIComponent(id))).data;
    },
    // 새 경험을 계정에 저장한다
    create: async function (data) {
      return api.request("/experiences", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    // 기존 경험 내용을 수정한다
    update: async function (id, data) {
      return api.request("/experiences/" + encodeURIComponent(id), {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    },
    // 경험과 연결된 저장 결과를 함께 삭제한다
    remove: async function (id) {
      return api.request("/experiences/" + encodeURIComponent(id), {
        method: "DELETE",
      });
    },
    // 경험 내용을 역량과 문장 초안으로 변환한다
    convert: async function (id) {
      return api.request(
        "/experiences/" + encodeURIComponent(id) + "/conversions",
        {
          method: "POST",
        },
      );
    },
    // 해당 경험에 저장된 변환 결과를 가져온다
    listConversions: async function (id) {
      return (
        (
          await api.request(
            "/experiences/" + encodeURIComponent(id) + "/conversions",
          )
        ).data || []
      );
    },
    // 변환 결과를 백엔드에 새 기록으로 저장한다
    saveConversion: async function (experienceId, result) {
      return api.request("/conversions", {
        method: "POST",
        body: JSON.stringify({
          experienceId: experienceId,
          competencies: result.competencies,
          draftSentence: result.draftSentence,
          finalSentence: result.draftSentence,
        }),
      });
    },
    // 저장된 변환 결과의 최종 문장을 수정한다
    updateConversion: async function (id, finalSentence) {
      return api.request("/conversions/" + encodeURIComponent(id), {
        method: "PATCH",
        body: JSON.stringify({ finalSentence: finalSentence }),
      });
    },
  };
})();
