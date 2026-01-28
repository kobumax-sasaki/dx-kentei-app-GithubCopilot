import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Quiz from './pages/Quiz'
import Result from './pages/Result'
import Syllabus from './pages/Syllabus'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-900">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/quiz/:mode" element={<Quiz />} />
          <Route path="/result" element={<Result />} />
          <Route path="/syllabus" element={<Syllabus />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
