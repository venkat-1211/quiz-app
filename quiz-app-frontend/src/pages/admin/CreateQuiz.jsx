import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Chip,
  Avatar,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Divider,
  useTheme,
  alpha,
  Container,
  InputAdornment,
  Tooltip,
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  Check as CheckIcon,
  Quiz as QuizIcon,
  Category as CategoryIcon,
  AccessTime as TimeIcon,
  TrendingUp as DifficultyIcon,
  AddPhotoAlternate as ImageIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { quizService } from '../../services/quiz';
import { categoryService } from '../../services/category';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useForm, Controller } from 'react-hook-form';
import toast from 'react-hot-toast';

const steps = ['Basic Information', 'Quiz Settings', 'Review & Create'];

const CreateQuiz = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [categories, setCategories] = useState([]);
  const [featuredImage, setFeaturedImage] = useState(null);

  const { control, handleSubmit, watch, formState: { errors }, setValue } = useForm({
    defaultValues: {
      title: '',
      slug: '',
      description: '',
      category_id: '',
      difficulty: 'beginner',
      time_limit: 30,
      passing_score: 70,
      max_attempts: 0,
      shuffle_questions: true,
      shuffle_options: true,
      points_per_question: 1,
      negative_marking: 0,
      is_published: false,
    }
  });

  // Fetch categories
  const { data: categoriesData, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getCategories,
  });

  // Create quiz mutation
  const createMutation = useMutation({
    mutationFn: (data) => quizService.createQuiz(data),
    onSuccess: (data) => {
      toast.success('Quiz created successfully');
      navigate(`/admin/quizzes/${data.data.id}/questions`);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create quiz');
    },
  });

  useEffect(() => {
    if (categoriesData?.data) {
      setCategories(categoriesData.data);
    }
  }, [categoriesData]);

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const onSubmit = (data) => {
    if (activeStep === steps.length - 1) {
      // Submit quiz
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        formData.append(key, data[key]);
      });
      if (featuredImage) {
        formData.append('featured_image', featuredImage);
      }
      createMutation.mutate(formData);
    } else {
      handleNext();
    }
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setFeaturedImage(file);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <LoadingSpinner />
      </Box>
    );
  }

  const title = watch('title');

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/admin/quizzes')}
        sx={{ mb: 3 }}
      >
        Back to Quizzes
      </Button>

      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Create New Quiz
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Fill in the details below to create a new quiz
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <form onSubmit={handleSubmit(onSubmit)}>
          {activeStep === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Controller
                  name="title"
                  control={control}
                  rules={{ required: 'Quiz title is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Quiz Title"
                      error={!!errors.title}
                      helperText={errors.title?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="slug"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Slug (URL)"
                      helperText="Auto-generated from title if left empty"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            /quiz/
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="description"
                  control={control}
                  rules={{ required: 'Description is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Description"
                      multiline
                      rows={4}
                      error={!!errors.description}
                      helperText={errors.description?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="category_id"
                  control={control}
                  rules={{ required: 'Category is required' }}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.category_id}>
                      <InputLabel>Category</InputLabel>
                      <Select {...field} label="Category">
                        {categories.map((cat) => (
                          <MenuItem key={cat.id} value={cat.id}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <span>{cat.icon}</span>
                              {cat.name}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="difficulty"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth>
                      <InputLabel>Difficulty</InputLabel>
                      <Select {...field} label="Difficulty">
                        <MenuItem value="beginner">🌱 Beginner</MenuItem>
                        <MenuItem value="intermediate">🌿 Intermediate</MenuItem>
                        <MenuItem value="advanced">🌳 Advanced</MenuItem>
                        <MenuItem value="expert">🌲 Expert</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  Featured Image
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<ImageIcon />}
                  sx={{ mr: 2 }}
                >
                  Upload Image
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </Button>
                {featuredImage && (
                  <Chip
                    label={featuredImage.name}
                    onDelete={() => setFeaturedImage(null)}
                    deleteIcon={<ClearIcon />}
                  />
                )}
              </Grid>
            </Grid>
          )}

          {activeStep === 1 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Controller
                  name="time_limit"
                  control={control}
                  rules={{ required: 'Time limit is required', min: 1 }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="number"
                      label="Time Limit (minutes)"
                      InputProps={{ inputProps: { min: 1 } }}
                      error={!!errors.time_limit}
                      helperText={errors.time_limit?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="passing_score"
                  control={control}
                  rules={{ required: 'Passing score is required', min: 1, max: 100 }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="number"
                      label="Passing Score (%)"
                      InputProps={{ inputProps: { min: 1, max: 100 } }}
                      error={!!errors.passing_score}
                      helperText={errors.passing_score?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="max_attempts"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="number"
                      label="Max Attempts (0 for unlimited)"
                      InputProps={{ inputProps: { min: 0 } }}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="points_per_question"
                  control={control}
                  rules={{ required: 'Points per question is required', min: 1 }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="number"
                      label="Points per Question"
                      InputProps={{ inputProps: { min: 1 } }}
                      error={!!errors.points_per_question}
                      helperText={errors.points_per_question?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="negative_marking"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="number"
                      label="Negative Marking (points deducted)"
                      InputProps={{ inputProps: { min: 0 } }}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Quiz Settings
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="shuffle_questions"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label="Shuffle Questions"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Controller
                  name="shuffle_options"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label="Shuffle Options"
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="is_published"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label="Publish immediately"
                    />
                  )}
                />
              </Grid>
            </Grid>
          )}

          {activeStep === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Review Quiz Details
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Quiz Title
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 2 }}>
                      {title}
                    </Typography>

                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Description
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {watch('description')}
                    </Typography>

                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Category
                    </Typography>
                    <Chip
                      size="small"
                      label={categories.find(c => c.id === watch('category_id'))?.name}
                      avatar={<Avatar src={categories.find(c => c.id === watch('category_id'))?.icon} />}
                      sx={{ mb: 2 }}
                    />

                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Difficulty
                    </Typography>
                    <Chip
                      size="small"
                      label={watch('difficulty')}
                      color={
                        watch('difficulty') === 'beginner' ? 'success' :
                        watch('difficulty') === 'intermediate' ? 'info' :
                        watch('difficulty') === 'advanced' ? 'warning' : 'error'
                      }
                      sx={{ mb: 2, textTransform: 'capitalize' }}
                    />
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3, bgcolor: alpha(theme.palette.info.main, 0.05) }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Time Limit
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 2 }}>
                      {watch('time_limit')} minutes
                    </Typography>

                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Passing Score
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 2 }}>
                      {watch('passing_score')}%
                    </Typography>

                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Points per Question
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 2 }}>
                      {watch('points_per_question')} points
                    </Typography>

                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Settings
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {watch('shuffle_questions') && (
                        <Chip size="small" label="Shuffle Questions" color="primary" variant="outlined" />
                      )}
                      {watch('shuffle_options') && (
                        <Chip size="small" label="Shuffle Options" color="primary" variant="outlined" />
                      )}
                      {watch('max_attempts') > 0 && (
                        <Chip size="small" label={`Max ${watch('max_attempts')} attempts`} color="warning" variant="outlined" />
                      )}
                      {watch('negative_marking') > 0 && (
                        <Chip size="small" label={`-${watch('negative_marking')} for wrong`} color="error" variant="outlined" />
                      )}
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              onClick={handleBack}
              disabled={activeStep === 0}
              startIcon={<ArrowBackIcon />}
            >
              Back
            </Button>
            <Button
              type="submit"
              variant="contained"
              endIcon={activeStep === steps.length - 1 ? <CheckIcon /> : <ArrowForwardIcon />}
              disabled={createMutation.isLoading}
            >
              {activeStep === steps.length - 1 ? 'Create Quiz' : 'Next'}
            </Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default CreateQuiz;