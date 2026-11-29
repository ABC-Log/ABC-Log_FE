// 회원가입, 로그인, 로그아웃 API를 제공한다
(function () {
  window.AuthApi = {
    // 새 사용자 계정을 만든다
    signup: async function (data) {
      return window.APIClient.request("/users/signup", {
        method: "POST",
        public: true,
        body: JSON.stringify(data),
      });
    },
    // 로그인하고 받은 토큰을 브라우저 세션에 저장한다
    login: async function (data) {
      var result = await window.APIClient.request("/users/login", {
        method: "POST",
        public: true,
        body: JSON.stringify(data),
      });
      window.APIClient.saveLogin(result.data);
      return result;
    },
    // 서버 세션을 종료하고 브라우저의 토큰도 지운다
    logout: async function () {
      try {
        if (sessionStorage.getItem("abclog_access_token")) {
          await window.APIClient.request("/users/logout", { method: "POST" });
        }
      } finally {
        // 서버 로그아웃이 실패해도 브라우저에 남은 토큰은 지운다
        window.APIClient.clearSession();
      }
    },
  };
})();
