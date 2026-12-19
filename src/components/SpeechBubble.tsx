interface SpeechBubbleProps {
  /** 줄바꿈(\n)은 그대로 보여 준다. */
  title: string;
  /** 줄바꿈(\n)은 그대로 보여 준다. */
  description: string;
  /** 주면 스테이지 안에서 절대 위치로 놓는다. */
  top?: number;
  left?: number;
  /** 꼬리의 왼쪽 위치(말풍선 안쪽 기준). 마스코트 머리 위에 오도록 맞춘다. */
  tailLeft?: number;
}

/** 03 / 03-1 공용 말풍선. 너비 320px 고정, 높이는 내용만큼. */
export default function SpeechBubble({
  title,
  description,
  top,
  left,
  tailLeft = 140,
}: SpeechBubbleProps) {
  const isPositioned = top !== undefined || left !== undefined;

  return (
    <div
      className="relative flex w-80 flex-col gap-2 rounded-[24px] border-2 border-primary-500 bg-white px-[22px] py-5"
      style={isPositioned ? { position: "absolute", top, left } : undefined}
    >
      <h1 className="text-title-m font-normal whitespace-pre-line text-neutral-900">
        {title}
      </h1>
      <p className="text-caption whitespace-pre-line text-neutral-600">
        {description}
      </p>

      {/* 말풍선 꼬리: 테두리색 삼각형(Vector Stroke) 위에 흰색 삼각형(Vector)을 겹쳐 하단 테두리를 끊는다. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{ left: tailLeft, top: "100%" }}
      >
        <svg
          width="31.63"
          height="22.58"
          viewBox="0 0 31.63 22.58"
          className="absolute"
          style={{ left: 1.19, top: 0.42 }}
        >
          <path d="M0 0H31.63L8 22.58Z" fill="#4C9E55" />
        </svg>
        <svg
          width="30"
          height="22"
          viewBox="0 0 30 22"
          className="absolute"
          style={{ left: 2, top: 0 }}
        >
          <path d="M1.3 0H28.4L8.04 19.42Z" fill="#FFFFFF" />
        </svg>
      </span>
    </div>
  );
}
