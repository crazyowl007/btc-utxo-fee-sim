import { useEffect } from 'react'
import { SiteShell } from './components/SiteShell'
import { useProgress } from './hooks/useProgress'
import { useRoute } from './hooks/useRoute'
import { ComparePage } from './pages/ComparePage'
import { HomePage } from './pages/HomePage'
import { LessonPage } from './pages/LessonPage'
import { QuizPage } from './pages/QuizPage'
import { SimulatorPage } from './pages/SimulatorPage'
import type { TrackedModuleId } from './lib/progress'

export default function App() {
  const route = useRoute()
  const progress = useProgress()

  useEffect(() => {
    document.title = route ? `${route.title} · BTC 小白学习站` : '页面不存在 · BTC 小白学习站'
  }, [route])

  let page = (
    <div className="site-frame not-found">
      <p className="kicker">没有这一页</p>
      <h1>回到学习总览</h1>
      <p className="subtitle">这个地址不在站点导航里。</p>
      <p>
        <a className="cta" href="#/">
          打开学习总览
        </a>
      </p>
    </div>
  )

  if (route?.kind === 'home') page = <HomePage done={progress.done} />
  else if (route?.kind === 'lesson') {
    page = (
      <LessonPage
        moduleId={route.id}
        done={progress.isDone(route.id as TrackedModuleId)}
        onToggleDone={progress.toggle}
      />
    )
  } else if (route?.id === 'simulator') page = <SimulatorPage />
  else if (route?.id === 'compare') page = <ComparePage />
  else if (route?.id === 'quiz') page = <QuizPage />

  return (
    <SiteShell route={route} doneCount={progress.done.length}>
      {page}
    </SiteShell>
  )
}
