// 백엔드에 등록된 역량 목록을 가져온다
(function () {
  window.CompetencyApi = {
    // 역량 ID, 이름, 설명을 조회한다
    list: async function () {
      return (
        (await window.APIClient.request("/competencies", { public: true }))
          .data || []
      );
    },
  };
})();
