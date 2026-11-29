// 백엔드의 근로 안내 API를 직접 호출한다
(function () {
  var API_BASE_URL = window.APIClient.getApiBaseUrl();

  window.LaborApi = {
    // GET /api/labor-guides: 전체 또는 topic별 안내를 가져온다
    getGuides: async function (topic) {
      var url = API_BASE_URL + "/labor-guides";
      if (topic) url += "?topic=" + encodeURIComponent(topic);

      var response = await fetch(url, { method: "GET" });
      var result;
      try {
        result = await response.json();
      } catch (error) {
        // JSON이 아닌 응답은 안내 문구가 있는 오류로 바꾼다
        throw new Error("근로 안내 응답을 읽지 못했습니다.");
      }
      if (!response.ok || result.success === false) {
        throw new Error(result.message || "근로 안내를 불러오지 못했습니다.");
      }
      return result.data || [];
    },
  };
})();
