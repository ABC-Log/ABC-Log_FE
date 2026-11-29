// 회원가입과 로그인 폼을 백엔드 인증 API에 연결한다
document.addEventListener("DOMContentLoaded", function () {
  var signupForm = document.getElementById("signup-form");
  var loginForm = document.getElementById("login-form");
  var status = document.getElementById("auth-status");

  // 비밀번호 확인 후 회원가입 정보를 전송한다
  if (signupForm) {
    signupForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      var password = document.getElementById("signup-password").value;
      var confirmPassword = document.getElementById(
        "signup-password-confirm",
      ).value;
      // 비밀번호가 다르면 서버에 요청하지 않는다
      if (password !== confirmPassword) {
        status.textContent = "비밀번호가 서로 다릅니다. 다시 확인해 주세요.";
        document.getElementById("signup-password-confirm").focus();
        return;
      }

      var button = signupForm.querySelector('button[type="submit"]');
      button.disabled = true;
      status.textContent = "가입 정보를 보내고 있습니다...";
      try {
        // 회원가입이 끝나면 로그인 화면으로 이동한다
        await window.AuthApi.signup({
          name: document.getElementById("signup-name").value.trim(),
          email: document.getElementById("signup-email").value.trim(),
          password: password,
        });
        location.href = "login.html?registered=1";
      } catch (error) {
        // 서버에서 받은 오류를 화면에 표시한다
        status.textContent = error.message;
      } finally {
        // 성공 여부와 관계없이 다시 제출할 수 있게 버튼을 켠다
        button.disabled = false;
      }
    });
  }

  // 로그인 성공 시 토큰을 저장하고 경험 화면으로 이동한다
  if (loginForm) {
    if (new URLSearchParams(location.search).has("registered")) {
      status.textContent = "회원가입이 완료됐어요. 로그인해 주세요.";
    }
    loginForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      var button = loginForm.querySelector('button[type="submit"]');
      button.disabled = true;
      status.textContent = "로그인 중입니다...";
      try {
        await window.AuthApi.login({
          email: document.getElementById("login-email").value.trim(),
          password: document.getElementById("login-password").value,
        });
        location.href = "experience.html";
      } catch (error) {
        status.textContent = error.message;
      } finally {
        // 로그인 요청이 끝나면 버튼을 다시 사용할 수 있게 한다
        button.disabled = false;
      }
    });
  }
});
