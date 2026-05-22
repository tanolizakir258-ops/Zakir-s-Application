export interface MCQQuestion {
  id: string;
  question: string;
  options: [string, string, string, string]; // Exactly 4 options A, B, C, D
  correctAnswer: "A" | "B" | "C" | "D"; // Custom option mapping
  explanation?: string;
}

export interface QuizState {
  questions: MCQQuestion[];
  currentIndex: number;
  userAnswer: "A" | "B" | "C" | "D" | null;
  score: number;
  quizCompleted: boolean;
  history: {
    questionId: string;
    selectedAnswer: "A" | "B" | "C" | "D";
    isCorrect: boolean;
  }[];
}
