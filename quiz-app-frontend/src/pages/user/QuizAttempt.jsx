import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  LinearProgress,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
  Avatar,
  Zoom,
  Fade,
  Grow,
  Slide,
  useTheme,
  alpha,
  Container,
  Grid,
  Card,
  CardContent,
  Badge,
  Divider,
  Stack,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  Flag as FlagIcon,
  FlagOutlined as FlagOutlinedIcon,
  Timer as TimerIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  HelpOutline as HelpIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
  Warning as WarningIcon,
  Pause as PauseIcon,
  PlayArrow as PlayArrowIcon,
  NavigateNext as NavigateNextIcon,
  NavigateBefore as NavigateBeforeIcon,
  QuestionAnswer as QuestionIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quizService } from '../../services/quiz';
import { attemptService } from '../../services/attempt';
import LoadingSpinner from '../../components/LoadingSpinner';
import Timer from '../../components/Timer';
import QuestionNavigator from '../../components/QuestionNavigator';
import useConfirm from '../../hooks/useConfirm';
import useFullscreen from '../../hooks/useFullscreen';
import toast from 'react-hot-toast';

const QuizAttempt = () => {
  const { slug } = useParams();
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [flaggedQuestions, setFlaggedQuestions] = useState([]);
  const [timeSpent, setTimeSpent] = useState(0);
  const [showNavigator, setShowNavigator] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [showTimeWarning, setShowTimeWarning] = useState(false);
  const [attemptId, setAttemptId] = useState(null);
  const [quizData, setQuizData] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const { confirm } = useConfirm();
  const timerRef = useRef(null);

  // Fetch quiz data
  const { data: quiz, isLoading: quizLoading } = useQuery({
    queryKey: ['quiz', slug],
    queryFn: () => quizService.getQuizBySlug(slug),
  });

  // Start attempt mutation
  const startAttemptMutation = useMutation({
    mutationFn: () => attemptService.startAttempt(quiz?.data?.id),
    onSuccess: (data) => {
      setAttemptId(data.data.id);
      // Initialize answers array
      const initialAnswers = data.data.questions?.map(q => ({
        questionId: q.id,
        selectedOption: null,
        timeSpent: 0,
      })) || [];
      setAnswers(initialAnswers);
      toast.success('Quiz started! Good luck!');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to start quiz');
      navigate('/quizzes');
    },
  });

  // Submit answer mutation
  const submitAnswerMutation = useMutation({
    mutationFn: ({ questionId, optionId, timeSpent }) =>
      attemptService.submitAnswer(attemptId, questionId, optionId, timeSpent),
    onSuccess: () => {
      queryClient.invalidateQueries(['attempt', attemptId]);
    },
  });

  // Complete attempt mutation
  const completeAttemptMutation = useMutation({
    mutationFn: () => attemptService.completeAttempt(attemptId),
    onSuccess: (data) => {
      toast.success('Quiz completed!');
      navigate(`/quiz/${slug}/results/${data.data.id}`);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to complete quiz');
    },
  });

  // Flag question mutation
  const flagQuestionMutation = useMutation({
    mutationFn: ({ questionId, flagged }) =>
      attemptService.flagQuestion(attemptId, questionId, flagged),
  });

  useEffect(() => {
    if (quiz?.data && !attemptId) {
      startAttemptMutation.mutate();
    }
  }, [quiz, attemptId]);

  useEffect(() => {
    if (attemptId) {
      // Load saved progress from localStorage
      const savedProgress = localStorage.getItem(`quiz_attempt_${attemptId}`);
      if (savedProgress) {
        const { answers: savedAnswers, flagged: savedFlagged, timeSpent: savedTime } = JSON.parse(savedProgress);
        setAnswers(savedAnswers);
        setFlaggedQuestions(savedFlagged);
        setTimeSpent(savedTime);
      }
    }
  }, [attemptId]);

  useEffect(() => {
    // Auto-save progress
    if (attemptId && answers.length > 0) {
      const timer = setTimeout(() => {
        localStorage.setItem(`quiz_attempt_${attemptId}`, JSON.stringify({
          answers,
          flagged: flaggedQuestions,
          timeSpent,
        }));
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [answers, flaggedQuestions, timeSpent, attemptId]);

  const handleAnswer = (optionId) => {
    const newAnswers = [...answers];
    const currentAnswer = newAnswers[currentQuestionIndex];
    
    // Calculate time spent on this question
    const timeOnQuestion = timeSpent - (currentAnswer?.timeSpent || 0);
    
    newAnswers[currentQuestionIndex] = {
      questionId: quiz?.data?.questions[currentQuestionIndex]?.id,
      selectedOption: optionId,
      timeSpent: timeOnQuestion,
    };
    
    setAnswers(newAnswers);
    
    // Submit to server
    submitAnswerMutation.mutate({
      questionId: quiz?.data?.questions[currentQuestionIndex]?.id,
      optionId,
      timeSpent: timeOnQuestion,
    });
  };

  const handleFlagQuestion = () => {
    const questionId = quiz?.data?.questions[currentQuestionIndex]?.id;
    const isFlagged = flaggedQuestions.includes(questionId);
    
    const newFlagged = isFlagged
      ? flaggedQuestions.filter(id => id !== questionId)
      : [...flaggedQuestions, questionId];
    
    setFlaggedQuestions(newFlagged);
    
    flagQuestionMutation.mutate({
      questionId,
      flagged: !isFlagged,
    });
  };

  const handleNavigate = (index) => {
    setCurrentQuestionIndex(index);
    setShowNavigator(false);
  };

  const handleNext = () => {
    if (currentQuestionIndex < (quiz?.data?.questions?.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleTimeUpdate = (time) => {
    setTimeSpent(time);
  };

  const handleTimeWarning = () => {
    setShowTimeWarning(true);
    toast('⏰ 5 minutes remaining!', {
      icon: '⚠️',
      duration: 5000,
    });
  };

  const handleTimeUp = () => {
    toast.error('Time\'s up! Submitting quiz...');
    handleSubmitQuiz();
  };

  const handleSubmitQuiz = async () => {
    const confirmed = await confirm({
      title: 'Submit Quiz',
      message: 'Are you sure you want to submit? You cannot change your answers after submission.',
      confirmText: 'Submit',
      cancelText: 'Review',
    });

    if (confirmed) {
      completeAttemptMutation.mutate();
      localStorage.removeItem(`quiz_attempt_${attemptId}`);
    }
  };

  const handlePauseToggle = () => {
    setIsPaused(!isPaused);
  };

  const calculateProgress = () => {
    const answered = answers.filter(a => a.selectedOption).length;
    return (answered / (quiz?.data?.questions?.length || 1)) * 100;
  };

  if (quizLoading || startAttemptMutation.isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <LoadingSpinner />
      </Box>
    );
  }

  const currentQuestion = quiz?.data?.questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex];

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      {/* Header */}
      <Paper
        elevation={3}
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 3,
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          color: 'white',
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton color="inherit" onClick={() => navigate('/quizzes')}>
                <ArrowBackIcon />
              </IconButton>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {quiz?.data?.title}
                </Typography>
                <Typography variant="caption">
                  Question {currentQuestionIndex + 1} of {quiz?.data?.questions?.length}
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TimerIcon />
              <Box sx={{ flex: 1 }}>
                <Timer
                  initialMinutes={quiz?.data?.time_limit}
                  onTimeUpdate={handleTimeUpdate}
                  onTimeWarning={handleTimeWarning}
                  onTimeUp={handleTimeUp}
                  isRunning={!isPaused && !completeAttemptMutation.isLoading}
                />
              </Box>
              <Tooltip title={isPaused ? 'Resume' : 'Pause'}>
                <IconButton color="inherit" onClick={handlePauseToggle}>
                  {isPaused ? <PlayArrowIcon /> : <PauseIcon />}
                </IconButton>
              </Tooltip>
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'flex-end' }}>
              <Tooltip title="Question Navigator">
                <IconButton color="inherit" onClick={() => setShowNavigator(true)}>
                  <MenuIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
                <IconButton color="inherit" onClick={toggleFullscreen}>
                  {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                </IconButton>
              </Tooltip>
              <Button
                variant="contained"
                color="warning"
                onClick={handleSubmitQuiz}
                disabled={completeAttemptMutation.isLoading}
                sx={{ ml: 2 }}
              >
                Submit Quiz
              </Button>
            </Box>
          </Grid>
        </Grid>

        {/* Progress Bar */}
        <Box sx={{ mt: 2 }}>
          <LinearProgress
            variant="determinate"
            value={calculateProgress()}
            sx={{
              height: 8,
              borderRadius: 4,
              bgcolor: 'rgba(255,255,255,0.2)',
              '& .MuiLinearProgress-bar': {
                bgcolor: 'white',
                borderRadius: 4,
              },
            }}
          />
        </Box>
      </Paper>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Question Section */}
        <Grid item xs={12} md={showNavigator ? 8 : 12}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <Paper sx={{ p: 4, borderRadius: 3 }}>
                {/* Question Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Chip
                    icon={<QuestionIcon />}
                    label={`Question ${currentQuestionIndex + 1}`}
                    color="primary"
                    variant="outlined"
                  />
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title={flaggedQuestions.includes(currentQuestion?.id) ? 'Remove Flag' : 'Flag for Review'}>
                      <IconButton
                        onClick={handleFlagQuestion}
                        color={flaggedQuestions.includes(currentQuestion?.id) ? 'warning' : 'default'}
                      >
                        {flaggedQuestions.includes(currentQuestion?.id) ? <FlagIcon /> : <FlagOutlinedIcon />}
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>

                {/* Question Text */}
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
                  {currentQuestion?.question_text}
                </Typography>

                {/* Question Image */}
                {currentQuestion?.image_url && (
                  <Box
                    component="img"
                    src={currentQuestion.image_url}
                    alt="Question"
                    sx={{
                      width: '100%',
                      maxHeight: 300,
                      objectFit: 'contain',
                      mb: 3,
                      borderRadius: 2,
                    }}
                  />
                )}

                {/* Options */}
                <FormControl component="fieldset" sx={{ width: '100%' }}>
                  <RadioGroup
                    value={currentAnswer?.selectedOption || ''}
                    onChange={(e) => handleAnswer(parseInt(e.target.value))}
                  >
                    <Grid container spacing={2}>
                      {currentQuestion?.options?.map((option, idx) => {
                        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
                        return (
                          <Grid item xs={12} md={6} key={option.id}>
                            <motion.div
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <Paper
                                sx={{
                                  p: 2,
                                  cursor: 'pointer',
                                  border: '2px solid',
                                  borderColor: currentAnswer?.selectedOption === option.id
                                    ? theme.palette.primary.main
                                    : 'transparent',
                                  bgcolor: currentAnswer?.selectedOption === option.id
                                    ? alpha(theme.palette.primary.main, 0.05)
                                    : 'background.paper',
                                  '&:hover': {
                                    bgcolor: alpha(theme.palette.primary.main, 0.02),
                                  },
                                }}
                                onClick={() => handleAnswer(option.id)}
                              >
                                <FormControlLabel
                                  value={option.id}
                                  control={<Radio />}
                                  label={
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <Avatar
                                        sx={{
                                          width: 30,
                                          height: 30,
                                          bgcolor: currentAnswer?.selectedOption === option.id
                                            ? 'primary.main'
                                            : alpha(theme.palette.primary.main, 0.1),
                                          color: currentAnswer?.selectedOption === option.id
                                            ? 'white'
                                            : 'primary.main',
                                        }}
                                      >
                                        {letters[idx]}
                                      </Avatar>
                                      <Typography>{option.option_text}</Typography>
                                    </Box>
                                  }
                                  sx={{ width: '100%', m: 0 }}
                                />
                              </Paper>
                            </motion.div>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </RadioGroup>
                </FormControl>

                {/* Navigation Buttons */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                  <Button
                    startIcon={<NavigateBeforeIcon />}
                    onClick={handlePrevious}
                    disabled={currentQuestionIndex === 0}
                    variant="outlined"
                    size="large"
                  >
                    Previous
                  </Button>
                  <Button
                    endIcon={<NavigateNextIcon />}
                    onClick={handleNext}
                    disabled={currentQuestionIndex === (quiz?.data?.questions?.length || 0) - 1}
                    variant="contained"
                    size="large"
                  >
                    Next
                  </Button>
                </Box>
              </Paper>
            </motion.div>
          </AnimatePresence>
        </Grid>

        {/* Question Navigator (Sidebar) */}
        {showNavigator && (
          <Grid item xs={12} md={4}>
            <Slide direction="left" in={showNavigator}>
              <Box>
                <QuestionNavigator
                  questions={quiz?.data?.questions || []}
                  currentIndex={currentQuestionIndex}
                  answers={answers}
                  flaggedQuestions={flaggedQuestions}
                  onQuestionSelect={handleNavigate}
                  onClose={() => setShowNavigator(false)}
                />
              </Box>
            </Slide>
          </Grid>
        )}
      </Grid>

      {/* Time Warning Dialog */}
      <Dialog
        open={showTimeWarning}
        onClose={() => setShowTimeWarning(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ textAlign: 'center' }}>
          <WarningIcon sx={{ fontSize: 60, color: 'warning.main', mb: 2 }} />
          <Typography variant="h5">Time is Running Out!</Typography>
        </DialogTitle>
        <DialogContent>
          <Typography align="center">
            You have less than 5 minutes remaining. Make sure to submit your answers before time runs out.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
          <Button
            variant="contained"
            onClick={() => setShowTimeWarning(false)}
            size="large"
          >
            Continue Quiz
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default QuizAttempt;