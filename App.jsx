
import { useEffect, useState } from 'react'
import './App.css'
import brainMascot from './assets/brain-mascot.png'

const quizQuestions = {
  Easy: [
    { text: 'What is the largest planet in our Solar System?', options: ['Earth', 'Mars', 'Jupiter', 'Venus'], answer: 'Jupiter' },
    { text: 'How many days are there in a week?', options: ['5', '6', '7', '8'], answer: '7' },
    { text: 'What color is the sun usually drawn?', options: ['Blue', 'Yellow', 'Green', 'Purple'], answer: 'Yellow' },
    { text: 'Which animal says "Meow"?', options: ['Dog', 'Cow', 'Cat', 'Horse'], answer: 'Cat' },
    { text: 'How many legs does a spider have?', options: ['4', '6', '8', '10'], answer: '8' },
  ],
  Medium: [
    { text: 'What is the capital of France?', options: ['London', 'Paris', 'Rome', 'Madrid'], answer: 'Paris' },
    { text: 'Which planet is known as the Red Planet?', options: ['Earth', 'Mars', 'Saturn', 'Neptune'], answer: 'Mars' },
    { text: 'How many continents are there?', options: ['5', '6', '7', '8'], answer: '7' },
    { text: 'Which ocean is the largest?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], answer: 'Pacific' },
    { text: 'What do bees produce?', options: ['Milk', 'Honey', 'Juice', 'Butter'], answer: 'Honey' },
  ],
  Hard: [
    { text: 'What is the chemical symbol for gold?', options: ['Ag', 'Au', 'Fe', 'Go'], answer: 'Au' },
    { text: 'Which is the smallest prime number?', options: ['0', '1', '2', '3'], answer: '2' },
    { text: 'Who painted the Mona Lisa?', options: ['Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Claude Monet'], answer: 'Leonardo da Vinci' },
    { text: 'What is the hardest natural substance?', options: ['Iron', 'Diamond', 'Gold', 'Quartz'], answer: 'Diamond' },
    { text: 'Which gas do plants absorb?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], answer: 'Carbon dioxide' },
  ],
}

function playCuteSound(type) {
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext) return

  const audio = new AudioContext()
  const sounds = {
    click: [520, 680],
    correct: [523, 659, 784],
    wrong: [300, 220],
    timeout: [440, 330, 220],
  }

  const notes = sounds[type] || sounds.click
  const startTime = audio.currentTime

  audio.resume().then(() => {
    notes.forEach((frequency, index) => {
      const oscillator = audio.createOscillator()
      const volume = audio.createGain()
      const start = startTime + index * 0.12

      oscillator.type = 'sine'
      oscillator.frequency.value = frequency

      volume.gain.setValueAtTime(0.001, start)
      volume.gain.exponentialRampToValueAtTime(0.12, start + 0.02)
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.2)

      oscillator.connect(volume)
      volume.connect(audio.destination)

      oscillator.start(start)
      oscillator.stop(start + 0.21)
    })

    setTimeout(() => audio.close(), 1000)
  }).catch(() => {
    audio.close()
  })
}

function App() {
  const [page, setPage] = useState('home')
  const [difficulty, setDifficulty] = useState('Easy')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [score, setScore] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [timeLeft, setTimeLeft] = useState(15)
  const [reviewAnswers, setReviewAnswers] = useState([])
  const [soundOn, setSoundOn] = useState(true)

  const [bestScores, setBestScores] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('quizBestScores')) || {}
    } catch {
      return {}
    }
  })

  const questions = quizQuestions[difficulty]
  const currentQuestion = questions[questionIndex]
  const bestScore = bestScores[difficulty] || 0

  function playSound(type) {
    if (soundOn) playCuteSound(type)
  }

  useEffect(() => {
    if (page !== 'quiz' || showResult) return

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => {
        if (previousTime <= 1) {
          playSound('timeout')

          setReviewAnswers((previous) => [
            ...previous,
            {
              question: currentQuestion.text,
              selected: '',
              correct: currentQuestion.answer,
            },
          ])

          setShowResult(true)
          return 0
        }

        return previousTime - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [page, showResult, questionIndex])

  function startQuiz() {
    playSound('click')
    setQuestionIndex(0)
    setSelectedAnswer('')
    setScore(0)
    setShowResult(false)
    setTimeLeft(15)
    setReviewAnswers([])
    setPage('quiz')
  }

  function checkAnswer() {
    if (!selectedAnswer || showResult) return

    playSound(
      selectedAnswer === currentQuestion.answer ? 'correct' : 'wrong'
    )

    if (selectedAnswer === currentQuestion.answer) {
      setScore((previous) => previous + 1)
    }

    setReviewAnswers((previous) => [
      ...previous,
      {
        question: currentQuestion.text,
        selected: selectedAnswer,
        correct: currentQuestion.answer,
      },
    ])

    setShowResult(true)
  }

  function finishQuiz() {
    const finalScore = score

    if (finalScore > bestScore) {
      const updatedScores = {
        ...bestScores,
        [difficulty]: finalScore,
      }

      setBestScores(updatedScores)
      localStorage.setItem('quizBestScores', JSON.stringify(updatedScores))
    }

    setPage('result')
  }

  function nextQuestion() {
    playSound('click')

    if (questionIndex < questions.length - 1) {
      setQuestionIndex((previous) => previous + 1)
      setSelectedAnswer('')
      setShowResult(false)
      setTimeLeft(15)
    } else {
      finishQuiz()
    }
  }

  const stars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0

  return (
    <main className="app">
      <div className="floating-stars" aria-hidden="true">
        <span>✦</span><span>☆</span><span>✧</span><span>✦</span>
        <span>♡</span><span>✧</span><span>☆</span><span>✦</span>
      </div>

      <button
        className="sound-button"
        onClick={() => setSoundOn((previous) => !previous)}
        aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
      >
        {soundOn ? '🔊 Sound ON' : '🔇 Sound OFF'}
      </button>

      {page === 'home' && (
        <section className="home-card">
          <div className="decorative-stars">✦ ✧ ♡ ✧ ✦</div>
          <img src={brainMascot} alt="Cute pink brain mascot" className="mascot" />
          <h1>Quiz Challenge</h1>
          <p className="subtitle">A little quiz, a lot of fun!</p>

          <h2 className="choose-title">Choose Your Level</h2>

          <div className="difficulty-options">
            {['Easy', 'Medium', 'Hard'].map((level) => (
              <button
                key={level}
                className={`difficulty-button ${difficulty === level ? 'active' : ''}`}
                onClick={() => {
                  setDifficulty(level)
                  playSound('click')
                }}
              >
                {level === 'Easy' ? '🌸 ' : level === 'Medium' ? '🎀 ' : '⭐ '}
                {level}
              </button>
            ))}
          </div>

          <p className="best-score-home">
            🏆 Your best score: {bestScore} / 5
          </p>

          <button className="main-button" onClick={startQuiz}>
            START QUIZ ✨
          </button>
          <p className="small-note">5 questions • 15 seconds each</p>
        </section>
      )}

      {page === 'quiz' && (
        <section className="quiz-card">
          <div className="decorative-stars">✦ ☆ ✧</div>
          <p className="question-number">{difficulty.toUpperCase()} LEVEL</p>
          <p className="question-number">
            QUESTION {questionIndex + 1} OF {questions.length}
          </p>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }}
            />
          </div>

          <p className={`timer ${timeLeft <= 5 ? 'timer-warning' : ''}`}>
            ⏱️ {timeLeft} seconds left
          </p>

          <h2 className="question-text">{currentQuestion.text}</h2>

          <div className="answers">
            {currentQuestion.options.map((option) => (
              <button
                key={option}
                className={`answer-button ${selectedAnswer === option ? 'selected' : ''}`}
                disabled={showResult}
                onClick={() => {
                  setSelectedAnswer(option)
                  playSound('click')
                }}
              >
                {option}
              </button>
            ))}
          </div>

          {!showResult ? (
            <button
              className="main-button"
              onClick={checkAnswer}
              disabled={!selectedAnswer}
            >
              CHECK ANSWER
            </button>
          ) : (
            <>
              <p className="answer-feedback">
                {timeLeft === 0 && !selectedAnswer
                  ? `Time is up! The answer is ${currentQuestion.answer}.`
                  : selectedAnswer === currentQuestion.answer
                    ? 'Correct! Amazing job! 🎉'
                    : `Not quite! The correct answer is ${currentQuestion.answer}.`}
              </p>

              <button className="main-button" onClick={nextQuestion}>
                {questionIndex === questions.length - 1 ? 'SEE RESULTS ⭐' : 'NEXT QUESTION →'}
              </button>
            </>
          )}
        </section>
      )}

      {page === 'result' && (
        <section className="result-card">
          <div className="decorative-stars">✦ ☆ ✧ ♡ ✦</div>
          <img src={brainMascot} alt="Happy brain mascot" className="mascot" />
          <h1>Quiz Completed!</h1>

          <div className="earned-stars">
            {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
          </div>

          <p className="final-score">{score} / 5</p>

          <p className="result-message">
            {score === 5
              ? 'Perfect score! You are a genius! 🌟'
              : score >= 3
                ? 'Amazing work! Keep shining! 💗'
                : 'Good try! Practice makes perfect! 🌸'}
          </p>

          <p className="best-score-result">
            🏆 Best score: {Math.max(bestScore, score)} / 5
          </p>

          <button className="main-button" onClick={() => {
            playSound('click')
            setPage('review')
          }}>
            REVIEW ANSWERS 📖
          </button>

          <button className="main-button secondary-button" onClick={startQuiz}>
            PLAY AGAIN
          </button>

          <button className="home-button" onClick={() => {
            playSound('click')
            setPage('home')
          }}>
            HOME
          </button>
        </section>
      )}

      {page === 'review' && (
        <section className="review-card">
          <div className="decorative-stars">✦ ☆ ✧</div>
          <h1>Answer Review</h1>
          <p className="subtitle">Let's see how you did!</p>

          {reviewAnswers.map((item, index) => (
            <div className="review-item" key={index}>
              <p className="review-question">
                {index + 1}. {item.question}
              </p>

              <p className={item.selected === item.correct ? 'review-correct' : 'review-wrong'}>
                Your answer: {item.selected || 'No answer'}
              </p>

              <p className="review-correct">
                Correct answer: {item.correct}
              </p>
            </div>
          ))}

          <button className="main-button" onClick={startQuiz}>
            PLAY AGAIN
          </button>

          <button className="home-button" onClick={() => {
            playSound('click')
            setPage('home')
          }}>
            HOME
          </button>
        </section>
      )}
    </main>
  )
}

export default App
