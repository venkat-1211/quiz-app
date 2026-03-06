import {
    Card,
    CardContent,
    CardMedia,
    Typography,
    Chip,
    Box,
    Button,
    LinearProgress,
  } from '@mui/material'
  import {
    AccessTime as TimeIcon,
    QuestionAnswer as QuestionIcon,
    TrendingUp as DifficultyIcon,
  } from '@mui/icons-material'
  import { useNavigate } from 'react-router-dom'
  import { motion } from 'framer-motion'
  
  const difficultyColors = {
    beginner: 'success',
    intermediate: 'info',
    advanced: 'warning',
    expert: 'error',
  }
  
  const QuizCard = ({ quiz }) => {
    const navigate = useNavigate()
  
    const handleStartQuiz = () => {
      navigate(`/quiz/${quiz.slug}/attempt`)
    }
  
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={{ y: -5 }}
      >
        <Card
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            overflow: 'visible',
          }}
        >
          {quiz.featured_image && (
            <CardMedia
              component="img"
              height="140"
              image={quiz.featured_image}
              alt={quiz.title}
            />
          )}
          <CardContent sx={{ flexGrow: 1 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                mb: 2,
              }}
            >
              <Typography gutterBottom variant="h6" component="h2" noWrap>
                {quiz.title}
              </Typography>
              <Chip
                label={quiz.difficulty}
                size="small"
                color={difficultyColors[quiz.difficulty]}
                sx={{ textTransform: 'capitalize' }}
              />
            </Box>
  
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 2,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                height: 40,
              }}
            >
              {quiz.description}
            </Typography>
  
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                mb: 2,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <QuestionIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  {quiz.total_questions} Questions
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <TimeIcon fontSize="small" color="action" />
                <Typography variant="body2" color="text.secondary">
                  {quiz.time_limit} min
                </Typography>
              </Box>
            </Box>
  
            <Box sx={{ mb: 2 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  mb: 0.5,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Passing Score
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {quiz.passing_score}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={quiz.passing_score}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 3,
                  },
                }}
              />
            </Box>
  
            <Button
              variant="contained"
              fullWidth
              onClick={handleStartQuiz}
              sx={{ mt: 'auto' }}
            >
              Start Quiz
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    )
  }
  
  export default QuizCard