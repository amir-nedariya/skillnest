import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { RadioGroup, RadioGroupItem } from '../../components/ui/radio-group';
import { Label } from '../../components/ui/label';
import { Progress } from '../../components/ui/progress';
import { ArrowLeft, CheckCircle2, XCircle, Award } from 'lucide-react';
import { toast } from 'sonner';

export const QuizPage: React.FC = () => {
  const { courseId, quizId } = useParams<{ courseId: string; quizId: string }>();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState<any>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: number }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (courseId && quizId) {
      fetchQuiz();
    }
  }, [courseId, quizId]);

  const fetchQuiz = async () => {
    try {
      const response = await api.getQuizzes(courseId!);
      const selectedQuiz = response.data.find((q: any) => q.id === quizId);
      setQuiz(selectedQuiz);
    } catch (error) {
      console.error('Error fetching quiz:', error);
    }
  };

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setAnswers({ ...answers, [questionId]: answerIndex });
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < quiz.questions.length) {
      toast.error('Please answer all questions before submitting');
      return;
    }

    try {
      const response = await api.submitQuiz(quizId!, answers);
      setResult(response.data);
      setIsSubmitted(true);
      
      if (response.data.passed) {
        toast.success(`Congratulations! You scored ${response.data.score}%`);
      } else {
        toast.error(`You scored ${response.data.score}%. Try again!`);
      }
    } catch (error) {
      toast.error('Failed to submit quiz');
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentQuestion(0);
    setIsSubmitted(false);
    setResult(null);
  };

  if (!quiz) {
    return <div>Loading quiz...</div>;
  }

  if (isSubmitted && result) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => navigate(`/student/courses/${courseId}`)}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Course
        </Button>

        <Card className="text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              {result.passed ? (
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center">
                  <Award className="w-12 h-12 text-green-600" />
                </div>
              ) : (
                <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center">
                  <XCircle className="w-12 h-12 text-red-600" />
                </div>
              )}
            </div>
            <CardTitle className="text-2xl">
              {result.passed ? 'Quiz Passed!' : 'Quiz Not Passed'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-5xl mb-2">{result.score}%</p>
              <p className="text-gray-600">Your Score</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Passing Score: 70%</span>
                <span>Your Score: {result.score}%</span>
              </div>
              <Progress value={result.score} className="h-3" />
            </div>

            {result.passed ? (
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-green-700">
                  Great job! You've successfully completed this quiz. Continue with the next lesson.
                </p>
              </div>
            ) : (
              <div className="p-4 bg-red-50 rounded-lg">
                <p className="text-red-700">
                  Don't worry! Review the course materials and try again.
                </p>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              <Button onClick={handleRetake} variant="outline">
                Retake Quiz
              </Button>
              <Button onClick={() => navigate(`/student/courses/${courseId}`)}>
                Back to Course
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Answer Review */}
        <Card>
          <CardHeader>
            <CardTitle>Answer Review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {quiz.questions.map((question: any, index: number) => {
              const userAnswer = answers[question.id];
              const isCorrect = userAnswer === question.correctAnswer;
              
              return (
                <div key={question.id} className={`p-4 rounded-lg border-2 ${isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                  <div className="flex items-start gap-3 mb-3">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-1" />
                    )}
                    <div className="flex-1">
                      <p className="mb-2">
                        <strong>Question {index + 1}:</strong> {question.question}
                      </p>
                      <p className="text-sm">
                        <strong className={isCorrect ? 'text-green-700' : 'text-red-700'}>
                          Your answer:
                        </strong>{' '}
                        {question.options[userAnswer]}
                      </p>
                      {!isCorrect && (
                        <p className="text-sm text-green-700 mt-1">
                          <strong>Correct answer:</strong> {question.options[question.correctAnswer]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate(`/student/courses/${courseId}`)}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Course
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <CardTitle>{quiz.title}</CardTitle>
            <span className="text-sm text-gray-600">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg mb-4">{question.question}</h3>
            
            <RadioGroup
              value={answers[question.id]?.toString()}
              onValueChange={(value) => handleAnswerSelect(question.id, parseInt(value))}
            >
              <div className="space-y-3">
                {question.options.map((option: string, index: number) => (
                  <div
                    key={index}
                    className={`
                      flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-colors
                      ${answers[question.id] === index 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }
                    `}
                  >
                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
            >
              Previous
            </Button>

            {currentQuestion === quiz.questions.length - 1 ? (
              <Button
                onClick={handleSubmit}
                disabled={!answers[question.id] !== undefined}
              >
                Submit Quiz
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={answers[question.id] === undefined}
              >
                Next Question
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Question Navigation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Question Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {quiz.questions.map((q: any, index: number) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestion(index)}
                className={`
                  w-10 h-10 rounded-lg text-sm font-medium transition-colors
                  ${currentQuestion === index 
                    ? 'bg-blue-600 text-white' 
                    : answers[q.id] !== undefined 
                      ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }
                `}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};