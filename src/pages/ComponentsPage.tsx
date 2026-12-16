import type { ReactNode } from 'react'
import samplePhoto from '../assets/mascot/default.webp'
import Badge from '../components/Badge'
import Button from '../components/Button'
import Checkbox from '../components/Checkbox'
import CompositePhoto from '../components/CompositePhoto'
import EmptyState from '../components/EmptyState'
import Header from '../components/Header'
import Icon from '../components/Icon'
import Input from '../components/Input'
import Logo from '../components/Logo'
import Mascot from '../components/Mascot'
import PostCard from '../components/PostCard'
import StoreBackground from '../components/StoreBackground'
import Toast from '../components/Toast'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="px-20 py-6" data-section={title}>
      <h2 className="mb-4 text-title-m">{title}</h2>
      <div className="flex flex-wrap items-start gap-4">{children}</div>
    </section>
  )
}

const noop = () => {}

/** 공통 컴포넌트를 한눈에 확인하는 개발용 페이지 */
export default function ComponentsPage() {
  const post = {
    to: '/community/1',
    imageUrl: samplePhoto,
    title: '초코버섯상',
    nickname: '바삭한하루',
    likeCount: 128,
    commentCount: 12,
  }

  return (
    <>
      <Header nickname="바삭한하루" onLogout={noop} />

      <Section title="Button">
        <Button>버튼</Button>
        <Button disabled>버튼</Button>
        <Button variant="secondary">버튼</Button>
        <Button variant="secondary" disabled>
          버튼
        </Button>
        <Button variant="danger">버튼</Button>
        <Button variant="danger" disabled>
          버튼
        </Button>
      </Section>

      <Section title="Input">
        <Input
          className="w-[420px]"
          label="아이디"
          placeholder="아이디를 입력하세요"
          helperText="도움말"
        />
        <Input
          className="w-[420px]"
          label="아이디"
          defaultValue="아이디를 입력하세요"
          error="도움말"
        />
      </Section>

      <Section title="Checkbox">
        <Checkbox className="w-[420px]" label="(필수) 이용약관 동의" onView={noop} />
        <Checkbox className="w-[420px]" label="(필수) 이용약관 동의" onView={noop} defaultChecked />
      </Section>

      <Section title="Badge">
        <Badge variant="rank">지금 1위</Badge>
        <Badge variant="rare">레어</Badge>
      </Section>

      <Section title="Toast">
        <Toast>삭제했어요.</Toast>
        <Toast variant="error">삭제했어요.</Toast>
      </Section>

      <Section title="Icon">
        <Icon name="check" />
        <Icon name="heart" />
        <Icon name="comment" />
        <Icon name="crown" />
        <Icon name="alert" />
      </Section>

      <Section title="Logo">
        <Logo variant="symbol" />
        <Logo />
      </Section>

      <Section title="CompositePhoto">
        <CompositePhoto src={samplePhoto} alt="합성 사진 예시" className="h-[260px] w-[300px]" />
      </Section>

      <Section title="PostCard">
        <div className="w-[302px]">
          <PostCard {...post} />
        </div>
        <div className="w-[302px]">
          <PostCard {...post} onDelete={noop} />
        </div>
      </Section>

      <Section title="Mascot">
        <Mascot />
        <Mascot pose="wave" />
        <Mascot pose="camera" />
        <Mascot pose="peek" />
        <Mascot pose="expect" />
        <Mascot pose="surprised" />
        <Mascot pose="sad" />
        <Mascot pose="confused" />
        <Mascot pose="celebrate" />
        <Mascot pose="proud" />
      </Section>

      <Section title="EmptyState">
        <EmptyState
          pose="sad"
          title="잠시 문제가 생겼어요."
          description="다시 시도해 주세요."
          action={<Button>다시 시도</Button>}
        />
      </Section>

      <div data-section="StoreBackground">
        <StoreBackground />
        <StoreBackground variant="long">
          <div className="h-[2100px]" />
        </StoreBackground>
        <StoreBackground variant="plain">
          <div className="h-[1100px]" />
        </StoreBackground>
      </div>
    </>
  )
}
