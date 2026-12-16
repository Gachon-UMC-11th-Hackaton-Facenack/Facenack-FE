import camera from '../assets/mascot/camera.svg'
import celebrate from '../assets/mascot/celebrate.svg'
import confused from '../assets/mascot/confused.svg'
import defaultPose from '../assets/mascot/default.webp'
import expect from '../assets/mascot/expect.svg'
import peek from '../assets/mascot/peek.svg'
import proud from '../assets/mascot/proud.svg'
import sad from '../assets/mascot/sad.svg'
import surprised from '../assets/mascot/surprised.svg'
import wave from '../assets/mascot/wave.svg'

const POSES = {
  default: defaultPose,
  wave,
  camera,
  peek,
  expect,
  surprised,
  sad,
  confused,
  celebrate,
  proud,
}

export interface MascotProps {
  pose?: keyof typeof POSES
  size?: number
  className?: string
}

/** 장식용 이미지라 스크린 리더는 읽지 않는다. */
export default function Mascot({ pose = 'default', size = 240, className }: MascotProps) {
  return <img src={POSES[pose]} alt="" width={size} height={size} className={className} />
}
