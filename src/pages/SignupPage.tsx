import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError, request } from "../api/client";
import Button from "../components/Button";
import Checkbox from "../components/Checkbox";
import Input from "../components/Input";
import Logo from "../components/Logo";
import TermsModal from "../components/TermsModal";
import type { TermsType } from "../data/terms";
import illustration from "../assets/auth-illustration.svg";

interface SignupForm {
  loginId: string;
  password: string;
  passwordConfirm: string;
  nickname: string;
}
type SignupField = keyof SignupForm;
type AgreementKey = "age" | "service" | "privacy" | "face";
type SignupErrors = Partial<Record<SignupField, string>>;

const INITIAL_FORM: SignupForm = {
  loginId: "",
  password: "",
  passwordConfirm: "",
  nickname: "",
};
const AGREEMENT_ITEMS: {
  key: AgreementKey;
  label: string;
  modal?: TermsType;
}[] = [
  { key: "age", label: "(필수) 만 14세 이상이에요" },
  { key: "service", label: "(필수) 서비스 이용약관 동의", modal: "service" },
  {
    key: "privacy",
    label: "(필수) 개인정보 처리방침 및 수집·이용 동의",
    modal: "privacy",
  },
  { key: "face", label: "(필수) 얼굴 사진 촬영·이용 동의", modal: "face" },
];
const INITIAL_AGREEMENTS: Record<AgreementKey, boolean> = {
  age: false,
  service: false,
  privacy: false,
  face: false,
};

function validateField(field: SignupField, form: SignupForm): string {
  switch (field) {
    case "loginId":
      if (!form.loginId) return "아이디를 입력해 주세요.";
      return /^[A-Za-z0-9]{4,12}$/.test(form.loginId)
        ? ""
        : "아이디는 영문·숫자 4~12자로 입력해 주세요.";
    case "password":
      if (!form.password) return "비밀번호를 입력해 주세요.";
      return form.password.length >= 8
        ? ""
        : "비밀번호는 8자 이상으로 입력해 주세요.";
    case "passwordConfirm":
      if (!form.passwordConfirm) return "비밀번호를 한 번 더 입력하세요.";
      return form.password === form.passwordConfirm
        ? ""
        : "비밀번호가 일치하지 않아요.";
    case "nickname":
      if (!form.nickname) return "닉네임을 입력해 주세요.";
      return form.nickname.length >= 2 && form.nickname.length <= 10
        ? ""
        : "닉네임은 2~10자로 입력해 주세요.";
  }
}

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<SignupForm>(INITIAL_FORM);
  const [agreements, setAgreements] = useState(INITIAL_AGREEMENTS);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [touched, setTouched] = useState<Partial<Record<SignupField, boolean>>>(
    {},
  );
  const [activeModal, setActiveModal] = useState<TermsType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const allAgreed = Object.values(agreements).every(Boolean);
  const allFieldsValid = (Object.keys(INITIAL_FORM) as SignupField[]).every(
    (field) => !validateField(field, form),
  );
  const canSubmit = allAgreed && allFieldsValid && !isSubmitting;

  // allAgreed는 4개 값에서 파생되므로, 개별 해제 시 전체 동의가 자동으로 풀리고 4개가 모두 켜지면 자동으로 켜진다.
  const setAllAgreements = (checked: boolean) =>
    setAgreements({
      age: checked,
      service: checked,
      privacy: checked,
      face: checked,
    });

  const updateField = (field: SignupField, value: string) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (touched[field])
      setErrors((current) => ({
        ...current,
        [field]: validateField(field, nextForm),
      }));
    if (field === "password" && touched.passwordConfirm) {
      setErrors((current) => ({
        ...current,
        passwordConfirm: validateField("passwordConfirm", nextForm),
      }));
    }
    setSubmitError("");
  };

  const validateAndTouch = (field: SignupField) => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({
      ...current,
      [field]: validateField(field, form),
    }));
    // TODO: 아이디 중복 확인 API(GET /api/members/check-login-id?loginId=...) 응답 형식 확정 후 연결.
    // TODO: 닉네임 중복 확인 API가 제공되면 이 위치에 연결.
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: SignupErrors = {};
    (Object.keys(INITIAL_FORM) as SignupField[]).forEach((field) => {
      nextErrors[field] = validateField(field, form);
    });
    setErrors(nextErrors);
    setTouched({
      loginId: true,
      password: true,
      passwordConfirm: true,
      nickname: true,
    });
    if (Object.values(nextErrors).some(Boolean) || !allAgreed || isSubmitting)
      return;

    setIsSubmitting(true);
    setSubmitError("");
    try {
      await request<unknown>("/api/members/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loginId: form.loginId,
          password: form.password,
          passwordConfirm: form.passwordConfirm,
          nickname: form.nickname,
          ageOver14: agreements.age,
          termsAgreed: agreements.service,
          privacyAgreed: agreements.privacy,
          facePhotoAgreed: agreements.face,
        }),
      });
      // 회원가입 응답에는 토큰이 없어서 로그인 화면으로 보낸다.
      // TODO: 응답에 accessToken이 포함되면 tokenStorage에 저장하고 /face로 보낸다.
      navigate("/login", { replace: true });
    } catch (cause) {
      setSubmitError(
        cause instanceof ApiError
          ? cause.message
          : "회원가입에 실패했어요. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const agreeToActiveModal = () => {
    if (!activeModal) return;
    const keyByType: Record<TermsType, AgreementKey> = {
      service: "service",
      privacy: "privacy",
      face: "face",
    };
    setAgreements((current) => ({
      ...current,
      [keyByType[activeModal]]: true,
    }));
  };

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
        <section className="flex items-center justify-center px-5 py-8">
          <div className="w-full max-w-[460px]">
            <header className="mb-7 text-center">
              <Logo />
              <h1 className="mt-3 text-title-l text-neutral-900">회원가입</h1>
            </header>
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-5"
            >
              <div className="flex flex-col gap-3">
                <Input
                  label="아이디"
                  name="loginId"
                  placeholder="로그인할 때 쓸 아이디"
                  value={form.loginId}
                  onChange={(event) =>
                    updateField("loginId", event.target.value)
                  }
                  onBlur={() => validateAndTouch("loginId")}
                  autoComplete="username"
                  maxLength={12}
                  error={errors.loginId}
                />
                <Input
                  label="비밀번호"
                  name="password"
                  type="password"
                  placeholder="비밀번호를 입력하세요"
                  value={form.password}
                  onChange={(event) =>
                    updateField("password", event.target.value)
                  }
                  onBlur={() => validateAndTouch("password")}
                  autoComplete="new-password"
                  error={errors.password}
                />
                <Input
                  label="비밀번호 확인"
                  name="passwordConfirm"
                  type="password"
                  placeholder="비밀번호를 한 번 더 입력하세요"
                  value={form.passwordConfirm}
                  onChange={(event) =>
                    updateField("passwordConfirm", event.target.value)
                  }
                  onBlur={() => validateAndTouch("passwordConfirm")}
                  autoComplete="new-password"
                  error={errors.passwordConfirm}
                />
                <Input
                  label="닉네임"
                  name="nickname"
                  placeholder="커뮤니티에 보일 이름"
                  value={form.nickname}
                  onChange={(event) =>
                    updateField("nickname", event.target.value)
                  }
                  onBlur={() => validateAndTouch("nickname")}
                  maxLength={10}
                  error={errors.nickname}
                />
              </div>
              <div className="flex w-full flex-col gap-3 py-1.5">
                <Checkbox
                  label="전체 동의"
                  name="agreeAll"
                  checked={allAgreed}
                  onChange={(event) => setAllAgreements(event.target.checked)}
                />
                <hr className="h-px w-full border-0 bg-neutral-200" />
                {AGREEMENT_ITEMS.map((item) => (
                  <div key={item.key}>
                    <Checkbox
                      label={item.label}
                      name={item.key}
                      checked={agreements[item.key]}
                      onChange={(event) =>
                        setAgreements((current) => ({
                          ...current,
                          [item.key]: event.target.checked,
                        }))
                      }
                      onView={
                        item.modal
                          ? () => setActiveModal(item.modal ?? null)
                          : undefined
                      }
                    />
                    {item.key === "face" && (
                      <p className="ml-8 mt-1 text-caption text-neutral-600">
                        얼굴 사진을 외부 AI로 보내 과자 매칭과 합성에 써요.
                      </p>
                    )}
                  </div>
                ))}
              </div>
              {submitError && (
                <p role="alert" className="text-caption text-red-500">
                  {submitError}
                </p>
              )}
              <Button
                type="submit"
                disabled={!canSubmit}
                className="w-full !rounded-2xl"
              >
                {isSubmitting ? "가입 중..." : "가입하기"}
              </Button>
            </form>
            <p className="mt-5 text-center text-caption text-neutral-600">
              이미 계정이 있나요?{" "}
              <Link
                to="/login"
                className="ml-1 font-bold text-primary-600 underline underline-offset-2"
              >
                로그인
              </Link>
            </p>
          </div>
        </section>
      </div>
      {activeModal && (
        <TermsModal
          type={activeModal}
          onClose={() => setActiveModal(null)}
          onAgree={agreeToActiveModal}
        />
      )}
    </main>
  );
}
