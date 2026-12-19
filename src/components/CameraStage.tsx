import type { ReactNode } from "react";
import StoreBackground from "./StoreBackground";

interface CameraStageProps {
  /** 03-1처럼 배경 그림을 옅게 쓸 때 0~1로 넘긴다. */
  backgroundOpacity?: number;
  children: ReactNode;
}

/** 03 / 03-1 공용 스테이지: 편의점 배경 위에 1440×820 좌표계를 만든다. 좁은 화면에서는 가로로 스크롤된다. */
export default function CameraStage({
  backgroundOpacity,
  children,
}: CameraStageProps) {
  return (
    <main className="overflow-x-auto">
      <StoreBackground imageOpacity={backgroundOpacity} fillScreen>
        <div className="relative mx-auto h-[820px] w-[1440px]">{children}</div>
      </StoreBackground>
    </main>
  );
}
