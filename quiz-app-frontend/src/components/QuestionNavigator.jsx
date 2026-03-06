import {
    Box,
    Paper,
    Typography,
    IconButton,
    Grid,
    Badge,
  } from '@mui/material'
  import {
    CheckCircle as AnsweredIcon,
    Flag as FlagIcon,
    HelpOutline as UnansweredIcon,
  } from '@mui/icons-material'
  import { motion } from 'framer-motion'
  
  const QuestionNavigator = ({
    questions,
    currentIndex,
    answers,
    flaggedQuestions,
    onQuestionSelect,
  }) => {
    const getQuestionStatus = (questionId) => {
      const answer = answers.find((a) => a.questionId === questionId)
      const isFlagged = flaggedQuestions.includes(questionId)
  
      if (answer) {
        return {
          icon: <AnsweredIcon sx={{ fontSize: 20 }} />,
          color: 'success.main',
          tooltip: 'Answered',
        }
      } else if (isFlagged) {
        return {
          icon: <FlagIcon sx={{ fontSize: 20 }} />,
          color: 'warning.main',
          tooltip: 'Flagged for review',
        }
      } else {
        return {
          icon: <UnansweredIcon sx={{ fontSize: 20 }} />,
          color: 'text.disabled',
          tooltip: 'Not answered',
        }
      }
    }
  
    return (
      <Paper
        elevation={3}
        sx={{
          p: 2,
          borderRadius: 2,
          bgcolor: 'background.paper',
        }}
      >
        <Typography variant="h6" gutterBottom>
          Question Navigator
        </Typography>
  
        <Grid container spacing={1}>
          {questions.map((question, index) => {
            const status = getQuestionStatus(question.id)
            const isCurrent = index === currentIndex
  
            return (
              <Grid item xs={4} key={question.id}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Badge
                    color="warning"
                    variant="dot"
                    invisible={!flaggedQuestions.includes(question.id)}
                    sx={{ width: '100%' }}
                  >
                    <IconButton
                      onClick={() => onQuestionSelect(index)}
                      sx={{
                        width: '100%',
                        height: 50,
                        borderRadius: 2,
                        border: isCurrent ? 2 : 1,
                        borderColor: isCurrent ? 'primary.main' : 'divider',
                        bgcolor: isCurrent ? 'primary.light' : 'transparent',
                        color: status.color,
                        '&:hover': {
                          bgcolor: isCurrent ? 'primary.light' : 'action.hover',
                        },
                      }}
                    >
                      {status.icon}
                    </IconButton>
                  </Badge>
                </motion.div>
              </Grid>
            )
          })}
        </Grid>
  
        <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <AnsweredIcon sx={{ fontSize: 16, color: 'success.main' }} />
            <Typography variant="caption">Answered</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <FlagIcon sx={{ fontSize: 16, color: 'warning.main' }} />
            <Typography variant="caption">Flagged</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <UnansweredIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
            <Typography variant="caption">Not Answered</Typography>
          </Box>
        </Box>
      </Paper>
    )
  }
  
  export default QuestionNavigator