// TODO: Kiosk.png / EKiosk.png는 공유받은 zip에 없다. 로컬 src/assets/에 있는 파일명 그대로 import한다.
import errorKiosk from "../assets/EKiosk.png";
import offKiosk from "../assets/Kiosk.png";

export type KioskState = "off" | "error";

const IMAGES = {
  off: { src: offKiosk, alt: "카메라가 꺼진 키오스크 화면" },
  // 오류 문구는 이미지 대신 페이지의 role="alert" 텍스트로 읽어 주므로 이미지는 스크린 리더에서 숨긴다.
  error: { src: errorKiosk, alt: "" },
} as const;

interface KioskProps {
  state: KioskState;
  ctaLabel: string;
  onCtaClick: () => void;
  isLoading?: boolean;
  loadingLabel?: string;
  /** 이미지에 없는 안내(예: 원인 불명 오류)를 화면 위에 따로 보여 준다. */
  notice?: string;
  /** CTA 위치·모양 조정용. */
  ctaClassName?: string;
}

/** 640×748, Figma 기준 top 72 / left 430. CTA는 PNG의 pill 버튼 위에 덮은 실제 <button>이다. */
export default function Kiosk({
  state,
  ctaLabel,
  onCtaClick,
  isLoading = false,
  loadingLabel = "카메라 켜는 중…",
  notice,
  ctaClassName = "",
}: KioskProps) {
  const { src, alt } = IMAGES[state];

  return (
    <div
      className="absolute"
      style={{ top: 72, left: 430, width: 640, height: 748 }}
    >
      <img
        src={src}
        alt={alt}
        aria-hidden={alt === "" ? true : undefined}
        width={640}
        height={748}
        className="block h-full w-full object-contain"
      />

      {/* TODO: 실제 PNG를 보고 notice 위치(bottom 값)를 맞춘다. */}
      {notice && (
        <p className="absolute inset-x-12 bottom-32 text-center text-caption text-neutral-600">
          {notice}
        </p>
      )}

      {/* PNG에 그려진 pill 버튼 위에 덮는 클릭 영역. 평소엔 투명, 로딩 중에만 초록 pill로 문구를 바꿔 보여 준다. */}
      <button
        type="button"
        onClick={onCtaClick}
        disabled={isLoading}
        aria-busy={isLoading}
        style={{ top: 566 }}
        className={`absolute left-1/2 flex h-12 w-[400px] -translate-x-1/2 items-center justify-center rounded-full text-body select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 ${
          isLoading
            ? "bg-primary-500 text-white"
            : "bg-transparent text-transparent"
        } ${ctaClassName}`}
      >
        {isLoading ? loadingLabel : ctaLabel}
      </button>
    </div>
  );
}
