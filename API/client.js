// API 요청, 로그인 토큰, 공통 오류 처리를 맡는다
(function () {
  // 기본 백엔드 주소와 세션에 저장할 키 이름
  var API_BASE_URL = window.ABCLOG_API_BASE_URL || "http://localhost:3000/api";
  var ACCESS_KEY = "abclog_access_token";
  var REFRESH_KEY = "abclog_refresh_token";
  var USER_KEY = "abclog_user";
  var refreshRequest = null;

  // 세션 저장소에서 값을 안전하게 읽는다
  function read(key) {
    try {
      return sessionStorage.getItem(key);
    } catch (error) {
      // 저장소를 쓸 수 없는 환경에서는 값이 없는 것으로 처리한다
      return null;
    }
  }

  // 로그인 또는 토큰 갱신 결과를 세션에 저장한다
  function saveSession(tokens, user) {
    sessionStorage.setItem(ACCESS_KEY, tokens.accessToken);
    sessionStorage.setItem(REFRESH_KEY, tokens.refreshToken);
    if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  // 로그아웃하거나 인증이 만료되면 토큰과 사용자 정보를 지운다
  function clearSession() {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  // 현재 로그인한 사용자 정보를 가져온다
  function getUser() {
    try {
      return JSON.parse(read(USER_KEY) || "null");
    } catch (error) {
      // 사용자 정보가 잘못 저장돼 있어도 화면 처리는 계속한다
      return null;
    }
  }

  // access token이 만료되면 refresh token으로 새 토큰 쌍을 받는다
  async function refreshAccessToken() {
    // 갱신 중인 요청이 있으면 새로 보내지 않고 결과를 함께 기다린다
    if (refreshRequest) return refreshRequest;

    var refreshToken = read(REFRESH_KEY);
    if (!refreshToken) throw new Error("로그인이 필요합니다.");

    refreshRequest = fetch(API_BASE_URL + "/users/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refreshToken }),
    })
      .then(async function (response) {
        var result = await response.json();
        if (!response.ok || !result.success) {
          clearSession();
          throw new Error(result.message || "로그인이 만료되었습니다.");
        }
        // 서버가 refresh token도 교체하므로 새 토큰 쌍을 모두 저장한다
        saveSession(result.data, getUser());
        return result.data.accessToken;
      })
      .finally(function () {
        refreshRequest = null;
      });

    return refreshRequest;
  }

  // 백엔드에 요청하고, 인증·JSON·오류 응답을 공통 처리한다
  async function request(path, options) {
    var settings = Object.assign({}, options || {});
    var headers = Object.assign({}, settings.headers || {});
    var isPublic = settings.public === true;
    var alreadyRetried = settings._retried === true;
    delete settings.public;
    delete settings._retried;

    if (settings.body !== undefined && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    // 공개 API가 아니면 access token을 요청 헤더에 넣는다
    if (!isPublic && read(ACCESS_KEY)) {
      headers.Authorization = "Bearer " + read(ACCESS_KEY);
    }

    var response = await fetch(
      API_BASE_URL + path,
      Object.assign({}, settings, { headers: headers }),
    );
    // 인증이 만료된 요청은 토큰을 갱신한 뒤 한 번 다시 보낸다
    if (
      response.status === 401 &&
      !isPublic &&
      read(REFRESH_KEY) &&
      !alreadyRetried
    ) {
      await refreshAccessToken();
      // 갱신된 access token으로 원래 요청을 한 번만 다시 보낸다
      return request(path, Object.assign({}, settings, { _retried: true }));
    }

    var result;
    try {
      result = await response.json();
    } catch (error) {
      // JSON이 아닌 응답도 공통 오류 처리로 이어지게 기본 메시지를 둔다
      result = { message: "서버 응답을 읽지 못했습니다." };
    }
    // 서버 오류를 화면에서 읽을 수 있는 예외로 바꾼다
    if (!response.ok || result.success === false) {
      var apiError = new Error(result.message || "요청을 처리하지 못했습니다.");
      apiError.status = response.status;
      apiError.code = result.code;
      apiError.details = result.errors;
      throw apiError;
    }
    return result;
  }

  // 각 API 모듈이 함께 사용하는 기능
  window.APIClient = {
    request: request,
    getUser: getUser,
    clearSession: clearSession,
    saveLogin: function (data) {
      saveSession(data, {
        userId: data.userId,
        email: data.email,
        name: data.name,
      });
    },
    getApiBaseUrl: function () {
      return API_BASE_URL;
    },
  };
})();
