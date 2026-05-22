import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  RotateCcw, 
  ArrowRight, 
  Trophy, 
  Code, 
  AlertCircle, 
  Info, 
  HelpCircle,
  Check,
  BrainCircuit,
  Terminal,
  FileCode2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DEFAULT_QUESTIONS } from "./questions";
import { MCQQuestion } from "./types";

/**
 * Utility function to perform a Fisher-Yates array shuffle.
 * This ensures questions are shown in random order.
 */
function shuffleQuestions(questions: MCQQuestion[]): MCQQuestion[] {
  const shuffled = [...questions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function App() {
  // Array of questions currently loaded (can be default or AI generated)
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  
  // Track whether we are in AI questions mode or default mode
  const [isAiMode, setIsAiMode] = useState<boolean>(false);
  
  // Current question index (0 to length - 1)
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  
  // The option letter the user selected for the current question ('A', 'B', 'C', 'D' or null)
  const [selectedAnswer, setSelectedAnswer] = useState<"A" | "B" | "C" | "D" | null>(null);
  
  // Track whether the current question has been answered
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  
  // Track numerical score
  const [score, setScore] = useState<number>(0);
  
  // Track whether quiz is finished
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  
  // Track Gemini API loading state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  
  // Error message state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Store user history for review at the end of the quiz
  // Key: question ID, Value: selected answer letter
  const [quizHistory, setQuizHistory] = useState<Record<string, "A" | "B" | "C" | "D">>({});

  // Initialize quiz with shuffled default questions on first mount
  useEffect(() => {
    startNewQuiz(false);
  }, []);

  /**
   * Restarts the quiz. Can trigger default set or keep the current AI set.
   * @param useAiSet If true, resets using already generated AI questions. If false, shuffles standard set.
   */
  const startNewQuiz = (useAiSet: boolean = false) => {
    setErrorMsg(null);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setCurrentIndex(0);
    setScore(0);
    setQuizCompleted(false);
    setQuizHistory({});
    
    if (useAiSet && isAiMode && questions.length > 0) {
      // Re-shuffle the current AI questions
      setQuestions(shuffleQuestions(questions));
    } else {
      // Re-shuffle and set the default questions
      setQuestions(shuffleQuestions(DEFAULT_QUESTIONS));
      setIsAiMode(false);
    }
  };

  /**
   * Generates new beginner Python MCQs using the Gemini API.
   * Calls the secure server-side Express endpoint.
   */
  const handleGenerateAiMCQs = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    
    try {
      const response = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      
      const data = await response.json();
      
      if (data.success && Array.isArray(data.questions) && data.questions.length > 0) {
        // Appends the newly generated questions, turns on AI mode, and boots the quiz
        setQuestions(shuffleQuestions(data.questions));
        setIsAiMode(true);
        setCurrentIndex(0);
        setSelectedAnswer(null);
        setIsAnswered(false);
        setScore(0);
        setQuizCompleted(false);
        setQuizHistory({});
      } else {
        throw new Error(data.error || "Failed to parse questions returned by Gemini.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred while calling the Gemini API. Please make sure the API Key is configured.");
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * Handles user selecting an answer option.
   * @param option 'A' | 'B' | 'C' | 'D'
   */
  const handleAnswerSelect = (option: "A" | "B" | "C" | "D") => {
    if (isAnswered) return; // Prevent clicking after already answered
    
    setSelectedAnswer(option);
    setIsAnswered(true);
    
    const currentQuestion = questions[currentIndex];
    const isCorrect = option === currentQuestion.correctAnswer;
    
    // Save to history
    setQuizHistory(prev => ({
      ...prev,
      [currentQuestion.id]: option
    }));

    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };

  /**
   * Advances to the next question or finishes the quiz.
   */
  const handleNextQuestion = () => {
    if (!isAnswered) return;
    
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setQuizCompleted(true);
    }
  };

  // Helper mapping from option letters to indexes
  const getIndexFromOption = (opt: "A" | "B" | "C" | "D"): number => {
    const map = { A: 0, B: 1, C: 2, D: 3 };
    return map[opt];
  };

  const currentQuestion = questions[currentIndex];

  // Feedback Messages based on scores
  const getFeedbackDetails = () => {
    const percentage = questions.length > 0 ? (score / questions.length) * 100 : 0;
    if (percentage === 100) {
      return {
        title: "🏆 Perfect Python Score!",
        msg: "Sensational! You have a flawless understanding of basic Python programming structures.",
        color: "text-emerald-400"
      };
    } else if (percentage >= 80) {
      return {
        title: "⭐️ Excellent Work!",
        msg: "Outstanding! You have a solid grasp of beginner Python basics.",
        color: "text-teal-400"
      };
    } else if (percentage >= 50) {
      return {
        title: "👍 Good Progress!",
        msg: "Nicely done! Keep practicing, you are well on your way to mastering Python variables and collections.",
        color: "text-sky-400"
      };
    } else {
      return {
        title: "📖 Keep Studying!",
        msg: "A great effort! Reviewing the explanation cards below will help clarify fundamental Python syntax.",
        color: "text-rose-400"
      };
    }
  };

  return (
    <div id="quiz-root" className="min-h-screen bg-[#0A0A0B] text-white flex flex-col relative overflow-hidden font-sans selection:bg-indigo-500/30 selection:text-white">
      {/* Subtle Glow overlay */}
      <div id="glow-ambient" className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-indigo-500/5 via-purple-500/5 to-transparent blur-3xl rounded-full pointer-events-none" />

      {/* Main Container */}
      <div id="main-content-layout" className="flex-1 w-full max-w-3xl mx-auto px-6 py-10 sm:py-16 flex flex-col justify-start relative z-10">
        
        {/* Elegant "Elegant Dark" Header Section */}
        <header id="quiz-header" className="pb-8 mb-8 border-b border-white/5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 id="app-title" className="text-3xl sm:text-4xl font-extrabold tracking-tight text-indigo-400">
              Python MCQs Quiz App
            </h1>
            <p id="app-subtitle" className="mt-2 text-slate-400 text-base sm:text-lg italic font-medium">
              Test your Python basics
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <div className="text-xs uppercase tracking-widest text-slate-500 mb-1 font-semibold">Running Score</div>
            <div className="text-3xl font-mono font-bold text-emerald-400">
              {score < 10 && score >= 0 ? `0${score}` : score} <span className="text-slate-600 font-sans text-xl">/ {questions.length}</span>
            </div>
          </div>
        </header>

        {/* Global Error Banner */}
        {errorMsg && (
          <motion.div 
            id="error-banner"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
            <div>
              <p className="font-semibold">AI Generation Notice</p>
              <p className="mt-0.5 text-red-300/90">{errorMsg}</p>
              <p className="mt-2 text-xs text-red-400/80">Make sure your GEMINI_API_KEY is configured in the Secrets panel inside Google AI Studio settings.</p>
            </div>
          </motion.div>
        )}

        {/* Action Controls Panel */}
        <div id="quiz-controls-bar" className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-8 p-4 rounded-2xl bg-[#16161A] border border-white/5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
              isAiMode 
                ? "bg-purple-500/10 text-purple-300 border border-purple-500/20" 
                : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
            }`}>
              {isAiMode ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                  <span>AI Generated Set</span>
                </>
              ) : (
                <>
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Standard Beginner Set</span>
                </>
              )}
            </span>
          </div>

          <button
            id="btn-ai-generate"
            disabled={isGenerating}
            onClick={handleGenerateAiMCQs}
            className="w-full sm:w-auto relative group flex items-center justify-center space-x-3 px-5 py-2.5 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/30 rounded-xl transition-all cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
          >
            {isGenerating ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="text-indigo-200 text-xs uppercase tracking-wider font-semibold">Generating...</span>
              </>
            ) : (
              <>
                <div className="flex -space-x-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                </div>
                <span className="text-indigo-200 group-hover:text-white font-semibold text-xs uppercase tracking-wider">
                  Generate New MCQs with AI
                </span>
              </>
            )}
          </button>
        </div>

        {/* Quiz Game View or Score Board */}
        <AnimatePresence mode="wait">
          {!quizCompleted && !isGenerating && questions.length > 0 && currentQuestion ? (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              id="active-question-card"
              className="flex-1 flex flex-col"
            >
              {/* Main Quiz Card - Elegant Dark format */}
              <div id="quiz-card" className="flex-1 bg-[#16161A] border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl flex flex-col justify-between space-y-8 relative">
                
                {/* Visual Progress Header */}
                <div id="progress-indicator" className="flex items-center justify-between">
                  <span className="px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold border border-indigo-500/20 uppercase tracking-tight">
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                  <div className="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-300" 
                      style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* The Python Programming Question text */}
                <div id="question-text-wrapper" className="space-y-4">
                  <h2 id="question-title" className="text-xl sm:text-2xl font-medium leading-relaxed">
                    {currentQuestion.question}
                  </h2>
                </div>

                {/* Multiple Choice Option Buttons - Redesigned Grid to match Elegant theme */}
                <div id="options-stack" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {currentQuestion.options.map((option, index) => {
                    const letter = String.fromCharCode(65 + index) as "A" | "B" | "C" | "D";
                    const isSelected = selectedAnswer === letter;
                    const isCorrect = letter === currentQuestion.correctAnswer;
                    
                    // Style determination based on state matching "Elegant Dark" aesthetics
                    let buttonClass = "group p-5 rounded-xl flex items-center justify-start space-x-4 transition-all relative font-mono text-left ";
                    let badgeClass = "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 transition-colors duration-200 ";
                    let labelClass = "font-mono leading-snug ";

                    if (!isAnswered) {
                      // Idle active state
                      buttonClass += "bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer active:scale-[0.98]";
                      badgeClass += "bg-slate-800 text-slate-350 border border-white/10 group-hover:border-indigo-400/50";
                      labelClass += "text-slate-300 group-hover:text-white";
                    } else {
                      // After answering is completed
                      buttonClass += "cursor-not-allowed ";
                      if (isCorrect) {
                        // Correct answer (green highlight)
                        buttonClass += "bg-emerald-500/10 border-emerald-500/50";
                        badgeClass += "bg-emerald-500 text-black";
                        labelClass += "text-emerald-300 font-bold";
                      } else if (isSelected) {
                        // Wrong selected answer (red/rose highlight)
                        buttonClass += "bg-red-500/10 border-red-500/50";
                        badgeClass += "bg-red-500 text-black";
                        labelClass += "text-red-300";
                      } else {
                        // Standard unselected answers once disabled
                        buttonClass += "bg-white/5 border-white/10 opacity-40";
                        badgeClass += "bg-slate-800 text-slate-500 border border-white/10";
                        labelClass += "text-slate-500";
                      }
                    }

                    return (
                      <button
                        key={letter}
                        id={`option-btn-${letter}`}
                        disabled={isAnswered}
                        onClick={() => handleAnswerSelect(letter)}
                        className={buttonClass}
                      >
                        <span className={badgeClass}>{letter}</span>
                        <span className={labelClass}>{option}</span>
                        
                        {/* Elegant Correct Answer Badge Overlay */}
                        {isAnswered && isCorrect && (
                          <span className="absolute -top-2 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-500 text-black shadow-lg right-2 select-none z-10">
                            Correct Answer
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback Area */}
                <div id="feedback-space" className="min-h-12 flex items-center justify-center p-2 rounded-xl">
                  {isAnswered && (
                    <div className="w-full text-center">
                      {selectedAnswer === currentQuestion.correctAnswer ? (
                        <div className="text-emerald-400 font-semibold text-sm flex items-center justify-center gap-2 animate-pulse">
                          <span>✅ Correct Answer!</span>
                        </div>
                      ) : (
                        <div className="text-red-400 font-semibold text-sm flex flex-col sm:flex-row items-center justify-center gap-1.5 animate-pulse">
                          <span>❌ Wrong Answer. Correct Answer:</span>
                          <span className="font-mono font-bold bg-white/5 px-2 py-0.5 rounded text-white">
                            {currentQuestion.options[getIndexFromOption(currentQuestion.correctAnswer)]}
                          </span>
                        </div>
                      )}

                      {/* Gentle explanation underneath feed */}
                      {currentQuestion.explanation && (
                        <p className="mt-2.5 text-xs text-slate-400 max-w-lg mx-auto leading-relaxed italic">
                          💡 {currentQuestion.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Controls / Quiz Card Footer */}
                <div id="action-buttons-box" className="border-t border-white/5 pt-6 flex items-center justify-between gap-4 bg-transparent">
                  <button
                    id="btn-restart-midways"
                    onClick={() => startNewQuiz(true)}
                    className="px-5 py-2.5 bg-slate-800 text-slate-450 text-slate-400 border border-white/5 font-bold rounded-xl hover:bg-slate-700 hover:text-white transition-colors uppercase text-xs tracking-widest cursor-pointer active:scale-95 duration-200"
                  >
                    Restart Quiz
                  </button>

                  <button
                    id="btn-next-step"
                    disabled={!isAnswered}
                    onClick={handleNextQuestion}
                    className={`px-6 py-3 font-extrabold rounded-xl uppercase text-xs tracking-widest transition-all duration-200 active:scale-[0.98] ${
                      isAnswered
                        ? "bg-white text-black hover:bg-slate-200 cursor-pointer shadow-lg shadow-white/5"
                        : "bg-slate-900 border border-white/5 text-slate-600 cursor-not-allowed opacity-50"
                    }`}
                  >
                    <span>
                      {currentIndex === questions.length - 1 ? "Show Score" : "Next Question"}
                    </span>
                  </button>
                </div>

              </div>
            </motion.div>
          ) : quizCompleted ? (
            /* Quiz Completed Results summary screen layout */
            <motion.div
              id="quiz-summary-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-[#16161A] border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-8"
            >
              <div className="text-center">
                <div className="inline-flex items-center justify-center p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-full text-yellow-500 mb-4 animate-bounce">
                  <Trophy className="w-12 h-12" />
                </div>
                
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Quiz Completed!
                </h2>
                
                {/* Result score display numbers */}
                <div className="mt-4 flex justify-center items-baseline gap-1">
                  <span className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400">
                    {score < 10 && score >= 0 ? `0${score}` : score}
                  </span>
                  <span className="text-slate-600 font-medium text-lg">/ {questions.length}</span>
                </div>

                <div className="max-w-md mx-auto mt-4">
                  <h3 className={`text-base font-bold uppercase tracking-wide mb-1 ${getFeedbackDetails().color}`}>
                    {getFeedbackDetails().title}
                  </h3>
                  <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                    {getFeedbackDetails().msg}
                  </p>
                </div>
              </div>

              {/* Learning Review board for beginner python code errors */}
              <div id="learning-review-board" className="border-t border-white/5 pt-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-1.5">
                  <FileCode2 className="w-4 h-4 text-indigo-450 text-indigo-450 text-indigo-400" />
                  <span>Review Question Cards & Explanations</span>
                </h3>

                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
                  {questions.map((q, idx) => {
                    const selected = quizHistory[q.id];
                    const isCorrect = selected === q.correctAnswer;
                    const correctText = q.options[getIndexFromOption(q.correctAnswer)];
                    const selectedText = selected ? q.options[getIndexFromOption(selected)] : "Unanswered";

                    return (
                      <div 
                        key={q.id} 
                        className={`p-5 rounded-2xl border text-xs leading-relaxed transition-all duration-200 ${
                          isCorrect 
                            ? "bg-emerald-500/5 border-emerald-500/10" 
                            : "bg-red-500/5 border-red-500/10"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <span className="font-mono text-indigo-400 font-bold shrink-0">Q{idx + 1}.</span>
                          <span className="font-semibold text-slate-200 flex-1">{q.question}</span>
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold shrink-0 uppercase tracking-wider ${
                            isCorrect 
                              ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20" 
                              : "bg-red-500/10 text-red-300 border border-red-500/20"
                          }`}>
                            {isCorrect ? "Correct" : "Incorrect"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 p-3 bg-black/40 rounded-xl border border-white/5 font-mono text-[11px]">
                          <div>
                            <span className="text-slate-500">Your Choice:</span>{" "}
                            <span className={isCorrect ? "text-emerald-400" : "text-red-400"}>
                              ({selected || "None"}) {selectedText}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500">Correct:</span>{" "}
                            <span className="text-emerald-400 font-bold">
                              ({q.correctAnswer}) {correctText}
                            </span>
                          </div>
                        </div>

                        {q.explanation && (
                          <div className="mt-3 text-slate-400 text-[11px] leading-relaxed border-t border-white/5 pt-2 italic">
                            💡 {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action resets widgets */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-white/5">
                <button
                  id="btn-reset-default"
                  onClick={() => startNewQuiz(false)}
                  className="flex-1 px-5 py-3.5 bg-slate-800 text-slate-350 text-slate-300 border border-white/5 font-bold rounded-xl hover:bg-slate-700 hover:text-white transition-colors uppercase text-xs tracking-widest cursor-pointer active:scale-95 duration-200"
                >
                  Restart Standard Quiz
                </button>

                {isAiMode && (
                  <button
                    id="btn-reset-ai-again"
                    onClick={() => startNewQuiz(true)}
                    className="flex-1 px-5 py-3.5 bg-indigo-950/20 hover:bg-indigo-900/30 border border-indigo-500/30 text-indigo-300 font-bold rounded-xl transition-colors uppercase text-xs tracking-widest cursor-pointer active:scale-95 duration-200"
                  >
                    Re-play Current AI Set
                  </button>
                )}
                
                <button
                  id="btn-generate-ai-new"
                  disabled={isGenerating}
                  onClick={handleGenerateAiMCQs}
                  className="flex-1 group flex items-center justify-center space-x-3 px-5 py-3.5 bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/30 rounded-xl transition-all font-bold uppercase text-xs tracking-wider cursor-pointer active:scale-95 duration-200"
                >
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  <span>Generate New AI MCQs</span>
                </button>
              </div>

            </motion.div>
          ) : isGenerating ? (
            /* AI Loading and generation animation states */
            <motion.div
              id="ai-loading-state"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-[#16161A] border border-white/10 rounded-3xl p-8 backdrop-blur-xl text-center shadow-2xl flex flex-col items-center justify-center min-h-[400px]"
            >
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full scale-110 animate-pulse" />
                <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-400 rounded-full animate-spin relative z-10" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-300">
                  <BrainCircuit className="w-6 h-6 animate-pulse" />
                </div>
              </div>

              <div className="max-w-md mx-auto space-y-4">
                <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent animate-pulse uppercase tracking-wider">
                  Gemini AI Generation Active
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-mono bg-black/40 p-4 rounded-xl border border-white/5 flex items-start gap-2.5 text-left">
                  <span className="text-indigo-400 font-bold shrink-0">&gt;_</span>
                  <span>Generating beginner Python MCQ structures, validating unique options, mapping correct keys, and indexing educational explanations...</span>
                </p>
                <div className="flex gap-2.5 justify-center items-center">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce delay-75" />
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce delay-150" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce delay-300" />
                </div>
              </div>
            </motion.div>
          ) : (
            /* Fallback loader if list is somehow empty */
            <div id="fallback-loader" className="text-center py-12 bg-[#16161A] border border-white/10 rounded-3xl">
              <div className="animate-spin w-8 h-8 border-4 border-indigo-400 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-slate-400 text-sm">Formatting Python quiz database...</p>
            </div>
          )}
        </AnimatePresence>
        
        {/* Humble, beautiful instructions footer */}
        <footer id="quiz-footer" className="mt-12 pt-8 text-center text-xs text-slate-500 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 bg-transparent">
          <p>© 2026 Python MCQs Quiz App — Powered by Google Gemini-3.5-Flash</p>
          <div className="flex gap-4 items-center">
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); startNewQuiz(false); }}
              className="hover:text-slate-300 cursor-pointer transition-colors"
            >
              Default Set
            </a>
            <span>•</span>
            <a 
              href="#" 
              onClick={(e) => { e.preventDefault(); handleGenerateAiMCQs(); }}
              className="hover:text-slate-300 text-indigo-400 cursor-pointer transition-colors inline-flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 text-yellow-400" />
              <span>AI Gen</span>
            </a>
          </div>
        </footer>

      </div>
    </div>
  );
}
