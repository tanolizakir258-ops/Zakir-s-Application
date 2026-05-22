import { MCQQuestion } from "./types";

export const DEFAULT_QUESTIONS: MCQQuestion[] = [
  {
    id: "q1",
    question: "What is the correct file extension for Python files?",
    options: [
      ".py",
      ".pyt",
      ".pyw",
      ".python"
    ],
    correctAnswer: "A",
    explanation: "Python files are saved with the .py extension by default."
  },
  {
    id: "q2",
    question: "Which function is used to output text or values to the console in Python?",
    options: [
      "output()",
      "print()",
      "echo()",
      "console.log()"
    ],
    correctAnswer: "B",
    explanation: "The print() function is a built-in Python function used to print output to the screen."
  },
  {
    id: "q3",
    question: "How do you create a single-line comment in Python?",
    options: [
      "// This is a comment",
      "/* This is a comment */",
      "# This is a comment",
      "-- This is a comment"
    ],
    correctAnswer: "C",
    explanation: "In Python, any line starting with a hash symbol (#) is treated as a single-line comment."
  },
  {
    id: "q4",
    question: "Which of the following is a valid variable name in Python?",
    options: [
      "2my_var",
      "my-var",
      "my_var",
      "my var"
    ],
    correctAnswer: "C",
    explanation: "Variable names in Python must start with a letter or an underscore, and can only contain alphanumeric characters and underscores. They cannot contain spaces, hyphens, or start with a number."
  },
  {
    id: "q5",
    question: "Which data type is used to represent True or False values in Python?",
    options: [
      "int",
      "str",
      "bool",
      "float"
    ],
    correctAnswer: "C",
    explanation: "The bool (Boolean) data type represents truth values: True and False."
  },
  {
    id: "q6",
    question: "What is the output of the expression: len('Python')?",
    options: [
      "5",
      "6",
      "7",
      "Error"
    ],
    correctAnswer: "B",
    explanation: "The len() function returns the number of items or characters. 'Python' has exactly 6 characters."
  },
  {
    id: "q7",
    question: "How do you start a standard 'for' loop in Python?",
    options: [
      "for x in y:",
      "for x to y:",
      "for (x=0; x<y; x++)",
      "each x in y:"
    ],
    correctAnswer: "A",
    explanation: "Python uses 'for element in iterable:' syntax followed by a colon and indent."
  },
  {
    id: "q8",
    question: "Which operator is used for exponentiation (raising a number to a power) in Python?",
    options: [
      "^",
      "**",
      "*",
      "//"
    ],
    correctAnswer: "B",
    explanation: "The double asterisk (**) operator is used for power calculations (e.g., 2 ** 3 = 8). Note that ^ is the bitwise XOR operator."
  },
  {
    id: "q9",
    question: "How do you create a List in Python?",
    options: [
      "my_list = (1, 2, 3)",
      "my_list = [1, 2, 3]",
      "my_list = {1, 2, 3}",
      "my_list = <1, 2, 3>"
    ],
    correctAnswer: "B",
    explanation: "Lists are created using square brackets []. Parentheses () create tuples, and curly braces {} create dictionaries or sets."
  },
  {
    id: "q10",
    question: "What does the list.append() method do in Python?",
    options: [
      "Removes the last item in the list",
      "Inserts an item at index 0",
      "Reverses the items in the list",
      "Adds an item to the end of the list"
    ],
    correctAnswer: "D",
    explanation: "The append() method appends an element directly to the end of the list."
  }
];
