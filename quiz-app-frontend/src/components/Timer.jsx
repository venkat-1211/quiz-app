import { useState, useEffect, useRef } from 'react'
import { Box, Typography, CircularProgress } from '@mui/material'
import { AccessTime as TimerIcon } from '@mui/icons-material'
import { motion, AnimatePresence } from 'framer-motion'

const Timer = ({ initialMinutes, onTimeUp, isRunning = true }) => {
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60)
  const [isWarning, setIsWarning] = useState(false)
  const timerRef = useRef()

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current)
            onTimeUp?.()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [isRunning, onTimeUp])

  useEffect(() => {
    setIsWarning(timeLeft <= 60) // Warning when less than 1 minute left
  }, [timeLeft])

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  const progress = (timeLeft / (initialMinutes * 60)) * 100

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        position: 'relative',
      }}
    >
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          variant="determinate"
          value={progress}
          size={60}
          thickness={4}
          sx={{
            color: isWarning ? 'error.main' : 'primary.main',
            transition: 'color 0.3s ease',
          }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <TimerIcon
            sx={{
              fontSize: 30,
              color: isWarning ? 'error.main' : 'primary.main',
            }}
          />
        </Box>
      </Box>

      <Box>
        <AnimatePresence mode="wait">
          <motion.div
            key={timeLeft}
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Typography
              variant="h5"
              component="div"
              sx={{
                fontWeight: 'bold',
                color: isWarning ? 'error.main' : 'text.primary',
                fontFamily: 'monospace',
              }}
            >
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </Typography>
          </motion.div>
        </AnimatePresence>
        <Typography variant="caption" color="text.secondary">
          Time Left
        </Typography>
      </Box>
    </Box>
  )
}

export default Timer