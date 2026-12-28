import { useMemo, useState } from 'react'
import { RichText } from '../components/RichText'
import { QUIZ, gradeQuiz } from '../lib/quiz'

export function QuizPage() {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const grade = useMemo(() => gradeQuiz(QUIZ, answers), [answers])
  const answeredPercent = grade.answered === 0 ? null : Math.round((grade.score / grade.answered) * 100)
  const finalPercent = grade.total === 0 ? 0 : Math.round((grade.score / grade.total) * 100)

  return (
    <div className="site-frame">
      <header className="page-head">
        <p className="kicker">互动工具 3</p>
        <h1>随堂小测验</h1>
        <p className="subtitle">6 道单选题，紧扣找零、矿工排序、RBF、冷钱包红线、地址现状和签名算法。选完立刻看到对错和解析。</p>
      </header>

      <section className="score-card" aria-live="polite">
        <div>
          <span>得分</span>
          <strong>
            {grade.score} / {grade.total}
          </strong>
        </div>
        <div>
          <span>已作答</span>
          <strong>
            {grade.answered} / {grade.total}
          </strong>
        </div>
        <div>
          <span>已答正确率</span>
          <strong>{answeredPercent === null ? '—' : `${answeredPercent}%`}</strong>
        </div>
        <button type="button" className="btn ghost" onClick={() => setAnswers({})}>
          重做
        </button>
      </section>

      <ol className="quiz-list">
        {QUIZ.map((question, index) => {
          const selected = answers[question.id]
          const result = grade.results[index]
          return (
            <li key={question.id} className="panel quiz-card">
              <p className="kicker">第 {index + 1} 题</p>
              <h2>
                <RichText text={question.prompt} />
              </h2>
              <div className="quiz-options">
                {question.options.map((option) => {
                  const chosen = selected === option.id
                  const showCorrect = Boolean(selected) && option.id === question.answerId
                  const showWrong = chosen && option.id !== question.answerId
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={`quiz-option ${chosen ? 'chosen' : ''} ${showCorrect ? 'correct' : ''} ${showWrong ? 'wrong' : ''}`}
                      aria-pressed={chosen}
                      onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
                    >
                      <RichText text={option.text} />
                    </button>
                  )
                })}
              </div>
              {result?.answered ? (
                <div className={`banner ${result.correct ? 'info' : 'danger'}`}>
                  <strong>{result.correct ? '回答正确' : '回答不正确'}</strong>
                  <p>
                    <RichText text={question.explanation} />
                  </p>
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>

      {grade.answered === grade.total ? (
        <div className="banner info">
          <strong>本轮结果</strong>
          <p>
            6 题全部作答，答对 {grade.score} 题，正确率 {finalPercent}%。可以重做，或回到对应模块再看一遍解析里提到的概念。
          </p>
        </div>
      ) : null}
    </div>
  )
}
