// 직무 목록과 역량 기반 추천을 요청한다
(function () {
  window.JobApi = {
    // 직무 기준 목록을 가져온다
    catalog: async function () {
      return (
        (await window.APIClient.request("/jobs/catalog", { public: true }))
          .data || []
      );
    },
    // 선택한 역량 ID에 맞는 직무를 추천받는다
    recommendations: async function (competencyIds) {
      var query = encodeURIComponent(competencyIds.join(","));
      return (
        (
          await window.APIClient.request(
            "/jobs/recommendations?competencyIds=" + query,
            { public: true },
          )
        ).data || []
      );
    },
  };
})();
