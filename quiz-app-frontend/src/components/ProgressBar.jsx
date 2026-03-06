import { Box, LinearProgress, Typography } from '@mui/material'
import { motion } from 'framer-motion'

const ProgressBar = ({ current, total, label }) => {
  const progress = (current / total) * 100

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            mb: 0.5,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {current}/{total}
          </Typography>
        </Box>
      )}
      <Box sx={{ position: 'relative' }}>
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            height: 10,
            borderRadius: 5,
            backgroundColor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              borderRadius: 5,
              transition: 'transform 0.3s ease',
            },
          }}
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            height: '100%',
            borderRadius: 5,
            backgroundColor: 'transparent',
          }}
        />
      </Box>
    </Box>
  )
}

export default ProgressBar