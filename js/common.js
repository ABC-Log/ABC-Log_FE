// 화면에 넣을 값을 HTML로 안전하게 표시
function escapeHtml(value) {
  var div = document.createElement("div");
  div.textContent = value == null ? "" : String(value);
  return div.innerHTML;
}

// 로그인하지 않은 사용자는 로그인 화면으로 보낸다
function requireLogin() {
  if (!window.APIClient || !window.APIClient.getUser()) {
    location.href = "login.html";
    return false;
  }
  return true;
}

document.addEventListener("DOMContentLoaded", function () {
  // 공통 상단 메뉴와 하단 안내를 화면에 만든다
  var headerSlot = document.getElementById("site-header");
  if (headerSlot) {
    headerSlot.innerHTML =
      '<a class="skip-link" href="#main">본문 바로가기</a><header class="site-header"><div class="header-inner"><a class="brand" href="index.html">ABC<span>Log</span></a><nav aria-label="주 메뉴"><a href="index.html">홈</a><a href="experience.html">경험 기록</a><a href="competency.html">역량 정리</a><a href="job.html">직무 탐색</a><a href="labor.html">노동권 확인</a></nav><div class="auth-links"></div><button class="menu-button" type="button" aria-label="메뉴 열기" aria-expanded="false">☰</button></div></header>';
  }

  var footerSlot = document.getElementById("site-footer");
  if (footerSlot) {
    footerSlot.innerHTML =
      '<footer class="site-footer"><div class="wrap footer-inner"><strong>ABCLog</strong><p>오늘의 경험을 내일의 경력으로</p><span>노동 정보는 일반 안내입니다. 개별 사안은 고용노동부에 문의하세요.</span></div></footer>';
  }

  // 현재 페이지 메뉴를 표시하고 모바일 메뉴 버튼을 연결
  var current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site-header nav a").forEach(function (link) {
    if (link.getAttribute("href") === current)
      link.setAttribute("aria-current", "page");
  });

  var menu = document.querySelector(".menu-button");
  var nav = document.querySelector(".site-header nav");
  if (menu && nav) {
    menu.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
  }

  // 로그인 상태에 따라 사용자 이름 또는 로그인 링크를 보여줌
  var authLinks = document.querySelector(".auth-links");
  var user = window.APIClient && window.APIClient.getUser();
  if (authLinks && user) {
    authLinks.innerHTML =
      '<span class="muted">' +
      escapeHtml(user.name) +
      "님</span> " +
      '<button class="button small secondary" type="button" data-logout>로그아웃</button>';
    authLinks
      .querySelector("[data-logout]")
      .addEventListener("click", async function () {
        try {
          await window.AuthApi.logout();
        } catch (error) {
          // 로그아웃 요청이 실패해도 화면에서는 현재 세션을 정리한다
          window.APIClient.clearSession();
        }
        location.href = "index.html";
      });
  } else if (authLinks) {
    authLinks.innerHTML =
      '<a href="login.html">로그인</a><a class="header-action" href="signup.html">회원가입</a>';
  }
});
