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
  Alert,
  Divider,
  useTheme,
  alpha,
  Container,
  InputAdornment,
  Tooltip,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  Delete as DeleteIcon,
  Quiz as QuizIcon,
  Category as CategoryIcon,
  AccessTime as TimeIcon,
  AddPhotoAlternate as ImageIcon,
  Clear as ClearIcon,
  QuestionAnswer as QuestionIcon,
  Settings as SettingsIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quizService } from '../../services/quiz';
import { categoryService } from '../../services/category';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useForm, Controller } from 'react-hook-form';
import toast from 'react-hot-toast';

const TabPanel = ({ children, value, index, ...other }) => (
  <div
    role="tabpanel"
    hidden={value !== index}
    id={`edit-quiz-tabpanel-${index}`}
    {...other}
  >
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

const EditQuiz = () => {
  const { id } = useParams();
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [categories, setCategories] = useState([]);
  const [featuredImage, setFeaturedImage] = useState(null);
  const [existingImage, setExistingImage] = useState(null);

  const { control, handleSubmit, reset, formState: { errors } } = useForm();

  // Fetch quiz details
  const { data: quizData, isLoading: quizLoading } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => quizService.getQuizById(id),
  });

  // Fetch categories
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getCategories,
  });

  // Update quiz mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => quizService.updateQuiz(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['quiz', id]);
      toast.success('Quiz updated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update quiz');
    },
  });

  // Delete quiz mutation
  const deleteMutation = useMutation({
    mutationFn: () => quizService.deleteQuiz(id),
    onSuccess: () => {
      toast.success('Quiz deleted successfully');
      navigate('/admin/quizzes');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete quiz');
    },
  });

  useEffect(() => {
    if (quizData?.data) {
      reset(quizData.data);
      setExistingImage(quizData.data.featured_image);
    }
  }, [quizData, reset]);

  useEffect(() => {
    if (categoriesData?.data) {
      setCategories(categoriesData.data);
    }
  }, [categoriesData]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const onSubmit = (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    if (featuredImage) {
      formData.append('featured_image', featuredImage);
    }
    updateMutation.mutate({ id, data: formData });
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setFeaturedImage(file);
      setExistingImage(null);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
      deleteMutation.mutate();
    }
  };

  if (quizLoading || categoriesLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <LoadingSpinner />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/admin/quizzes')}
        >
          Back to Quizzes
        </Button>
        <Box>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDelete}
            sx={{ mr: 2 }}
          >
            Delete Quiz
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSubmit(onSubmit)}
            disabled={updateMutation.isLoading}
          >
            Save Changes
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Edit Quiz
        </Typography>

        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab icon={<InfoIcon />} label="Basic Information" />
          <Tab icon={<SettingsIcon />} label="Settings" />
          <Tab icon={<QuestionIcon />} label="Questions" />
        </Tabs>

        <form>
          <TabPanel value={tabValue} index={0}>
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
                {(existingImage || featuredImage) && (
                  <Box sx={{ mb: 2, position: 'relative', display: 'inline-block' }}>
                    <img
                      src={featuredImage ? URL.createObjectURL(featuredImage) : existingImage}
                      alt="Featured"
                      style={{
                        maxWidth: '100%',
                        maxHeight: 200,
                        borderRadius: theme.shape.borderRadius,
                      }}
                    />
                    <IconButton
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        bgcolor: 'background.paper',
                        '&:hover': { bgcolor: 'background.paper' },
                      }}
                      onClick={() => {
                        setFeaturedImage(null);
                        setExistingImage(null);
                      }}
                    >
                      <ClearIcon />
                    </IconButton>
                  </Box>
                )}
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<ImageIcon />}
                >
                  {existingImage || featuredImage ? 'Change Image' : 'Upload Image'}
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </Button>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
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
                      label="Published"
                    />
                  )}
                />
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <QuestionIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Manage Questions
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Add, edit, or remove questions for this quiz
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate(`/admin/quizzes/${id}/questions`)}
              >
                Go to Question Management
              </Button>
            </Box>
          </TabPanel>
        </form>
      </Paper>
    </Container>
  );
};

export default EditQuiz;