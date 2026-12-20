import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { ApiError, request, tokenStorage } from "../api/client";
import Button from "../components/Button";
import Input from "../components/Input";
import Logo from "../components/Logo";
import illustration from "../assets/auth-illustration.svg";

interface LoginResponse {
  memberId: number;
  nickname: string;
  accessToken: string;
}

interface LoginLocationState {
  from?: { pathname?: string } | string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit =
    loginId.trim().length > 0 && password.length > 0 && !isSubmitting;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    setError("");
    setIsSubmitting(true);

    try {
      const data = await request<LoginResponse>("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loginId: loginId.trim(),
          password,
        }),
      });

      tokenStorage.set(data.accessToken);

      const state = location.state as LoginLocationState | null;
      const requestedPath =
        typeof state?.from === "string" ? state.from : state?.from?.pathname;

      navigate(requestedPath || "/face", { replace: true });
    } catch (cause) {
      if (cause instanceof ApiError && [400, 401].includes(cause.status)) {
        setError("아이디 또는 비밀번호가 맞지 않아요.");
      } else {
        setError("로그인에 실패했어요. 잠시 후 다시 시도해 주세요.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // 이미 로그인했다면 로그인 폼 대신 촬영 화면으로 보낸다.
  if (tokenStorage.get()) return <Navigate to="/face" replace />;

  return (
    <main className="min-h-svh bg-white p-3 sm:p-5">
      <div className="mx-auto grid min-h-[calc(100svh-24px)] max-w-[1440px] grid-cols-1 gap-8 sm:min-h-[calc(100svh-40px)] lg:grid-cols-[minmax(0,600fr)_minmax(420px,760fr)] lg:gap-10">
        <section
          aria-label="페이스낵 일러스트"
          className="hidden min-h-[600px] overflow-hidden rounded-2xl lg:block"
        >
          <img
            src={illustration}
            alt="페이스낵 과자 캐릭터와 다양한 과자 일러스트"
            className="h-full w-full object-cover"
          />
        </section>

        <section className="flex items-center justify-center px-5 py-12">
          <div className="w-full max-w-[460px]">
            <header className="mb-12 text-center">
              <Logo />
              <h1 className="mt-5 text-title-l text-neutral-900">
                내 얼굴은 무슨 과자상일까?
              </h1>
              <p className="mt-1 text-caption text-neutral-600">
                로그인하고 나와 닮은 과자를 찾아보세요.
              </p>
            </header>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-4">
                <Input
                  label="아이디"
                  name="loginId"
                  placeholder="아이디를 입력하세요"
                  value={loginId}
                  onChange={(event) => {
                    setLoginId(event.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="username"
                  error={
                    error ? "아이디 또는 비밀번호가 맞지 않아요." : undefined
                  }
                />

                <Input
                  label="비밀번호"
                  name="password"
                  type="password"
                  placeholder="비밀번호를 입력하세요"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="current-password"
                  error={error || undefined}
                />
              </div>

              <Button
                type="submit"
                disabled={!canSubmit}
                className="w-full !rounded-full"
              >
                {isSubmitting ? "로그인 중..." : "로그인"}
              </Button>
            </form>

            <p className="mt-6 text-center text-caption text-neutral-600">
              아직 계정이 없나요?{" "}
              <Link
                to="/signup"
                className="ml-1 font-bold text-primary-600 underline underline-offset-2"
              >
                회원가입
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
