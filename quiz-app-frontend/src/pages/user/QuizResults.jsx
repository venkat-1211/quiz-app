import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Card,
  CardContent,
  Avatar,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress,
  Container,
  useTheme,
  alpha,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Timer as TimerIcon,
  EmojiEvents as TrophyIcon,
  TrendingUp as TrendingUpIcon,
  Refresh as RefreshIcon,
  Share as ShareIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Assessment as AssessmentIcon,
  Speed as SpeedIcon,
  Flag as FlagIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { attemptService } from '../../services/attempt';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const QuizResults = () => {
  const { slug, attemptId } = useParams();
  const theme = useTheme();
  const navigate = useNavigate();

  // Fetch attempt details
  const { data: attempt, isLoading } = useQuery({
    queryKey: ['attempt', attemptId],
    queryFn: () => attemptService.getAttemptDetails(attemptId),
  });

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <LoadingSpinner />
      </Box>
    );
  }

  const result = attempt?.data;
  const scorePercentage = (result?.score / result?.total_points) * 100;
  const passed = scorePercentage >= (result?.quiz?.passing_score || 70);

  // Chart data
  const pieData = [
    { name: 'Correct', value: result?.correct_answers || 0 },
    { name: 'Incorrect', value: result?.incorrect_answers || 0 },
    { name: 'Unanswered', value: result?.unanswered || 0 },
  ];

  const COLORS = ['#4caf50', '#f44336', '#ff9800'];

  const performanceData = [
    { name: 'Your Score', value: scorePercentage },
    { name: 'Average', value: result?.quiz?.average_score || 65 },
    { name: 'Passing', value: result?.quiz?.passing_score || 70 },
  ];

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `My Quiz Result: ${result?.quiz?.title}`,
        text: `I scored ${result?.score}/${result?.total_points} (${scorePercentage.toFixed(1)}%) on ${result?.quiz?.title}!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('results-content');
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: [canvas.width, canvas.height],
    });
    
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    pdf.save(`quiz-results-${slug}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/quizzes')}
          variant="outlined"
        >
          Back to Quizzes
        </Button>
        <Box>
          <Tooltip title="Share">
            <IconButton onClick={handleShare}>
              <ShareIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Download PDF">
            <IconButton onClick={handleDownloadPDF}>
              <DownloadIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Print">
            <IconButton onClick={handlePrint}>
              <PrintIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Results Content */}
      <div id="results-content">
        {/* Hero Section */}
        <Paper
          sx={{
            p: 4,
            mb: 4,
            background: passed
              ? `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)} 0%, ${alpha(theme.palette.success.main, 0.2)} 100%)`
              : `linear-gradient(135deg, ${alpha(theme.palette.error.main, 0.1)} 0%, ${alpha(theme.palette.error.main, 0.2)} 100%)`,
            borderRadius: 4,
            textAlign: 'center',
          }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
          >
            <Avatar
              sx={{
                width: 100,
                height: 100,
                mx: 'auto',
                mb: 2,
                bgcolor: passed ? 'success.main' : 'error.main',
              }}
            >
              {passed ? <TrophyIcon sx={{ fontSize: 60 }} /> : <CancelIcon sx={{ fontSize: 60 }} />}
            </Avatar>
          </motion.div>

          <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
            {passed ? 'Congratulations!' : 'Better Luck Next Time!'}
          </Typography>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            You scored {result?.score} out of {result?.total_points} points
          </Typography>
          <Typography variant="h6" color="text.secondary">
            {scorePercentage.toFixed(1)}% • {passed ? 'Passed' : 'Failed'}
          </Typography>
        </Paper>

        {/* Stats Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'success.light', mx: 'auto', mb: 2 }}>
                    <CheckCircleIcon />
                  </Avatar>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {result?.correct_answers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Correct Answers
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'error.light', mx: 'auto', mb: 2 }}>
                    <CancelIcon />
                  </Avatar>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {result?.incorrect_answers}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Incorrect Answers
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'warning.light', mx: 'auto', mb: 2 }}>
                    <TimerIcon />
                  </Avatar>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {Math.floor(result?.time_taken / 60)}:{String(result?.time_taken % 60).padStart(2, '0')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Time Taken
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Avatar sx={{ bgcolor: 'info.light', mx: 'auto', mb: 2 }}>
                    <SpeedIcon />
                  </Avatar>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {((result?.score / result?.total_points) * 100).toFixed(1)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Accuracy
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        </Grid>

        {/* Charts */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Answer Distribution
                </Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              </Paper>
            </motion.div>
          </Grid>

          <Grid item xs={12} md={6}>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Performance Comparison
                </Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 100]} />
                      <RechartsTooltip />
                      <Bar dataKey="value" fill={theme.palette.primary.main}>
                        {performanceData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              entry.name === 'Your Score' 
                                ? theme.palette.primary.main 
                                : entry.name === 'Average'
                                ? theme.palette.info.main
                                : theme.palette.warning.main
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </Paper>
            </motion.div>
          </Grid>
        </Grid>

        {/* Question Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
              Question Breakdown
            </Typography>
            <List>
              {result?.answers?.map((answer, index) => (
                <ListItem
                  key={answer.id}
                  sx={{
                    mb: 1,
                    borderRadius: 2,
                    bgcolor: answer.is_correct 
                      ? alpha(theme.palette.success.main, 0.05)
                      : answer.option_id 
                        ? alpha(theme.palette.error.main, 0.05)
                        : alpha(theme.palette.warning.main, 0.05),
                    border: '1px solid',
                    borderColor: answer.is_correct
                      ? alpha(theme.palette.success.main, 0.2)
                      : answer.option_id
                        ? alpha(theme.palette.error.main, 0.2)
                        : alpha(theme.palette.warning.main, 0.2),
                  }}
                >
                  <ListItemIcon>
                    <Avatar
                      sx={{
                        bgcolor: answer.is_correct
                          ? 'success.main'
                          : answer.option_id
                            ? 'error.main'
                            : 'warning.main',
                        width: 32,
                        height: 32,
                      }}
                    >
                      {index + 1}
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={answer.question?.question_text}
                    secondary={
                      <Box sx={{ mt: 0.5 }}>
                        <Chip
                          size="small"
                          label={answer.is_correct ? 'Correct' : answer.option_id ? 'Incorrect' : 'Unanswered'}
                          color={answer.is_correct ? 'success' : answer.option_id ? 'error' : 'warning'}
                          sx={{ mr: 1 }}
                        />
                        <Chip
                          size="small"
                          label={`${answer.points_earned} / ${answer.question?.points} points`}
                          variant="outlined"
                        />
                      </Box>
                    }
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => navigate(`/quiz/${slug}/review/${attemptId}?question=${index}`)}
                    sx={{ ml: 2 }}
                  >
                    Review
                  </Button>
                </ListItem>
              ))}
            </List>
          </Paper>
        </motion.div>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 4 }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Button
              variant="contained"
              size="large"
              startIcon={<RefreshIcon />}
              onClick={() => navigate(`/quiz/${slug}/attempt`)}
              sx={{ px: 4 }}
            >
              Try Again
            </Button>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <Button
              variant="outlined"
              size="large"
              startIcon={<AssessmentIcon />}
              onClick={() => navigate(`/quiz/${slug}/review/${attemptId}`)}
              sx={{ px: 4 }}
            >
              Review Answers
            </Button>
          </motion.div>
        </Box>

        {/* Performance Tips */}
        {!passed && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
          >
            <Paper
              sx={{
                mt: 4,
                p: 3,
                borderRadius: 3,
                bgcolor: alpha(theme.palette.info.main, 0.05),
                border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: 'info.main' }}>
                Tips to Improve
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ bgcolor: 'info.light', width: 24, height: 24 }}>
                      1
                    </Avatar>
                    <Typography variant="body2">
                      Review the questions you got wrong
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ bgcolor: 'info.light', width: 24, height: 24 }}>
                      2
                    </Avatar>
                    <Typography variant="body2">
                      Practice more in this category
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ bgcolor: 'info.light', width: 24, height: 24 }}>
                      3
                    </Avatar>
                    <Typography variant="body2">
                      Take your time and read questions carefully
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </motion.div>
        )}
      </div>
    </Container>
  );
};

export default QuizResults;