import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from '../../components/ui/dialog';
import { BookOpen, Plus, Trash2, Edit, HelpCircle } from 'lucide-react';
import { toast } from 'sonner';

export const ManageQuizzes: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    courseId: '',
    questions: [
      {
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0
      }
    ]
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      fetchQuizzes(selectedCourseId);
    }
  }, [selectedCourseId]);

  const fetchCourses = async () => {
    try {
      const response = await api.getCourses();
      setCourses(response.data);
      if (response.data.length > 0) {
        setSelectedCourseId(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuizzes = async (courseId: string) => {
    try {
      const response = await api.getQuizzes(courseId);
      setQuizzes(response.data || []);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      setQuizzes([]);
    }
  };

  const handleAddQuestion = () => {
    setFormData({
      ...formData,
      questions: [
        ...formData.questions,
        {
          question: '',
          options: ['', '', '', ''],
          correctAnswer: 0
        }
      ]
    });
  };

  const handleRemoveQuestion = (index: number) => {
    const newQuestions = formData.questions.filter((_, i) => i !== index);
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleQuestionChange = (index: number, field: string, value: any) => {
    const newQuestions = [...formData.questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleOptionChange = (questionIndex: number, optionIndex: number, value: string) => {
    const newQuestions = [...formData.questions];
    newQuestions[questionIndex].options[optionIndex] = value;
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleCreateQuiz = () => {
    if (!formData.title || !selectedCourseId) {
      toast.error('Please fill all required fields');
      return;
    }

    const validQuestions = formData.questions.filter(q => 
      q.question && q.options.every(opt => opt.trim() !== '')
    );

    if (validQuestions.length === 0) {
      toast.error('Please add at least one complete question');
      return;
    }

    if (editingQuiz) {
      // Update existing quiz
      const updatedQuizzes = quizzes.map(q =>
        q.id === editingQuiz.id
          ? {
              ...q,
              title: formData.title,
              questions: validQuestions.map((question, idx) => ({
                id: `q${editingQuiz.id}_${idx}`,
                question: question.question,
                options: question.options,
                correctAnswer: question.correctAnswer
              }))
            }
          : q
      );
      setQuizzes(updatedQuizzes);
      toast.success('Quiz updated successfully');
    } else {
      // Create new quiz
      const newQuiz = {
        id: `q${Date.now()}`,
        title: formData.title,
        questions: validQuestions.map((q, idx) => ({
          id: `q${Date.now()}_${idx}`,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer
        }))
      };
      setQuizzes([...quizzes, newQuiz]);
      toast.success('Quiz created successfully');
    }

    setIsDialogOpen(false);
    setEditingQuiz(null);
    setFormData({
      title: '',
      courseId: '',
      questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }]
    });
  };

  const handleEditQuiz = (quiz: any) => {
    setEditingQuiz(quiz);
    setFormData({
      title: quiz.title,
      courseId: selectedCourseId,
      questions: quiz.questions.map((q: any) => ({
        question: q.question,
        options: [...q.options],
        correctAnswer: q.correctAnswer
      }))
    });
    setIsDialogOpen(true);
  };

  const openCreateDialog = () => {
    setEditingQuiz(null);
    setFormData({
      title: '',
      courseId: '',
      questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }]
    });
    setIsDialogOpen(true);
  };

  const handleDeleteQuiz = (quizId: string) => {
    if (confirm('Are you sure you want to delete this quiz?')) {
      setQuizzes(quizzes.filter(q => q.id !== quizId));
      toast.success('Quiz deleted successfully');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl mb-1">Manage Quizzes</h2>
          <p className="text-gray-600">Create and manage quizzes for your courses</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="w-4 h-4 mr-2" />
              Create Quiz
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingQuiz ? 'Edit Quiz' : 'Create New Quiz'}</DialogTitle>
              <DialogDescription>
                {editingQuiz ? 'Update quiz questions and answers' : 'Add questions and answers for your quiz'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Quiz Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., HTML Basics Quiz"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Questions</Label>
                  <Button size="sm" variant="outline" onClick={handleAddQuestion}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Question
                  </Button>
                </div>

                {formData.questions.map((question, qIndex) => (
                  <Card key={qIndex}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm">Question {qIndex + 1}</CardTitle>
                        {formData.questions.length > 1 && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRemoveQuestion(qIndex)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label>Question Text *</Label>
                        <Textarea
                          placeholder="Enter your question"
                          value={question.question}
                          onChange={(e) => handleQuestionChange(qIndex, 'question', e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Answer Options *</Label>
                        {question.options.map((option, oIndex) => (
                          <div key={oIndex} className="flex items-center gap-2">
                            <Input
                              placeholder={`Option ${oIndex + 1}`}
                              value={option}
                              onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                            />
                            <input
                              type="radio"
                              name={`correct-${qIndex}`}
                              checked={question.correctAnswer === oIndex}
                              onChange={() => handleQuestionChange(qIndex, 'correctAnswer', oIndex)}
                              className="w-5 h-5 cursor-pointer"
                            />
                          </div>
                        ))}
                        <p className="text-xs text-gray-500">Select the radio button for the correct answer</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateQuiz}>
                {editingQuiz ? 'Update Quiz' : 'Create Quiz'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Course Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Course</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Quizzes List */}
      <Card>
        <CardHeader>
          <CardTitle>Quizzes for Selected Course</CardTitle>
        </CardHeader>
        <CardContent>
          {quizzes.length === 0 ? (
            <div className="text-center py-12">
              <HelpCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600">No quizzes created yet</p>
              <p className="text-sm text-gray-500 mt-2">Click "Create Quiz" to add your first quiz</p>
            </div>
          ) : (
            <div className="space-y-4">
              {quizzes.map((quiz) => (
                <Card key={quiz.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{quiz.title}</CardTitle>
                        <p className="text-sm text-gray-600">
                          {quiz.questions.length} questions
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditQuiz(quiz)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteQuiz(quiz.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {quiz.questions.map((question: any, index: number) => (
                        <div key={question.id} className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium mb-2">
                            {index + 1}. {question.question}
                          </p>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            {question.options.map((option: string, optIndex: number) => (
                              <div
                                key={optIndex}
                                className={`p-2 rounded ${
                                  optIndex === question.correctAnswer
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-white'
                                }`}
                              >
                                {String.fromCharCode(65 + optIndex)}. {option}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};