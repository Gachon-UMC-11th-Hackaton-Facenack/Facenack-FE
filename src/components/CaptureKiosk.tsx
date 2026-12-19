import type { ReactNode } from "react";
import liveKiosk from "../assets/Kiosk-live.svg";
import photoKiosk from "../assets/Kiosk-photo.svg";

export type CaptureKioskVariant = "live" | "review";

const BASES = { live: liveKiosk, review: photoKiosk } as const;

interface CaptureKioskProps {
  /** live: 04 촬영 (State: Live) / review: 04-1 촬영 확인 (State: Review) */
  variant: CaptureKioskVariant;
  /** 모니터 안쪽(572×456)에 들어갈 내용. 04는 <video>와 가이드, 04-1은 찍은 사진. */
  screen: ReactNode;
  /** 모니터 아래 버튼 줄(600×48). 04는 400px 버튼 1개, 04-1은 294px 버튼 2개. */
  actions: ReactNode;
}

/**
 * 04 / 04-1 공용 키오스크. 640×748, Figma 기준 top 72 / left 430 (03의 Kiosk와 같은 자리).
 * SVG는 바탕 그림일 뿐이다. 모니터의 회색 칸(점선·'카메라 켜짐'·안내 문구 포함)은 불투명한 DOM으로 덮고,
 * SVG에 그려진 버튼 위에는 실제 <Button>을 같은 크기로 얹어 hover·disabled를 처리한다.
 */
export default function CaptureKiosk({
  variant,
  screen,
  actions,
}: CaptureKioskProps) {
  return (
    <div
      className="absolute"
      style={{ top: 72, left: 430, width: 640, height: 748 }}
    >
      {/* 두 SVG를 모두 올려 두고 투명도만 바꾼다. src를 바꾸면 1MB 안팎의 이미지를 다시 받는 동안 이전 그림이 남아 깜빡인다. */}
      {(Object.keys(BASES) as CaptureKioskVariant[]).map((key) => (
        <img
          key={key}
          src={BASES[key]}
          alt=""
          aria-hidden="true"
          width={640}
          height={748}
          className={`pointer-events-none absolute inset-0 block h-full w-full object-contain ${
            key === variant ? "" : "opacity-0"
          }`}
        />
      ))}

      {/* SVG의 모니터 회색 칸(34, 80, 572×456, radius 6)과 겹친다. */}
      <div
        className="absolute overflow-hidden rounded-md bg-neutral-400"
        style={{ left: 34, top: 80, width: 572, height: 456 }}
      >
        {screen}
      </div>

      {/* SVG의 버튼 줄(y 566, 높이 48). 04-1의 두 버튼은 294px + 간격 12px로 20~620을 채운다. */}
      <div
        className="absolute flex justify-center gap-3"
        style={{ left: 20, top: 566, width: 600 }}
      >
        {actions}
      </div>
    </div>
  );
}
