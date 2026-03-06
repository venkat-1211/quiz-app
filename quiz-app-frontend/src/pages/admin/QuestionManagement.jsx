import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Radio,
  RadioGroup,
  FormControlLabel,
  Checkbox,
  Switch,
  Alert,
  Avatar,
  LinearProgress,
  useTheme,
  alpha,
  Container,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  Fab,
  Zoom,
  Badge,
  Snackbar,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ContentCopy as DuplicateIcon,
  ArrowUpward as ArrowUpIcon,
  ArrowDownward as ArrowDownIcon,
  DragIndicator as DragIcon,
  Image as ImageIcon,
  VideoLibrary as VideoIcon,
  Description as TextIcon,
  Quiz as QuizIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  CloudUpload as UploadIcon,
  Clear as ClearIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Help as HelpIcon,
  FormatListBulleted as ListIcon,
  ViewModule as GridIcon,
  Sort as SortIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  ArrowBack as ArrowBackIcon,
  Preview as PreviewIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quizService } from '../../services/quiz';
import { questionService } from '../../services/question';
import LoadingSpinner from '../../components/LoadingSpinner';
import CSVReader from 'react-papaparse';
import toast from 'react-hot-toast';

// Question Card Component
const QuestionCard = ({ question, index, onEdit, onDelete, onDuplicate, onMove }) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);

  const getQuestionTypeIcon = (type) => {
    switch (type) {
      case 'multiple_choice':
        return <ListIcon />;
      case 'true_false':
        return <CheckCircleIcon />;
      case 'single_choice':
        return <Radio />;
      default:
        return <HelpIcon />;
    }
  };

  return (
    <Draggable draggableId={question.id.toString()} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          sx={{
            mb: 2,
            borderRadius: 2,
            border: snapshot.isDragging ? `2px solid ${theme.palette.primary.main}` : 'none',
            boxShadow: snapshot.isDragging ? theme.shadows[10] : theme.shadows[1],
          }}
        >
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={1} sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton {...provided.dragHandleProps}>
                  <DragIcon />
                </IconButton>
                <Typography variant="body2" sx={{ fontWeight: 'bold', ml: 1 }}>
                  Q{index + 1}
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={7}>
                <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {question.question_text}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip
                    size="small"
                    icon={getQuestionTypeIcon(question.question_type)}
                    label={question.question_type.replace('_', ' ')}
                    variant="outlined"
                  />
                  <Chip
                    size="small"
                    label={`${question.points} points`}
                    color="primary"
                    variant="outlined"
                  />
                  {question.image_url && (
                    <Tooltip title="Has image">
                      <Chip size="small" icon={<ImageIcon />} label="Image" variant="outlined" />
                    </Tooltip>
                  )}
                  {question.video_url && (
                    <Tooltip title="Has video">
                      <Chip size="small" icon={<VideoIcon />} label="Video" variant="outlined" />
                    </Tooltip>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => onEdit(question)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Duplicate">
                    <IconButton size="small" onClick={() => onDuplicate(question)}>
                      <DuplicateIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Move Up">
                    <IconButton
                      size="small"
                      onClick={() => onMove(index, 'up')}
                      disabled={index === 0}
                    >
                      <ArrowUpIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Move Down">
                    <IconButton
                      size="small"
                      onClick={() => onMove(index, 'down')}
                    >
                      <ArrowDownIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" color="error" onClick={() => onDelete(question)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Options:
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {question.options?.map((option, optIndex) => (
                      <Chip
                        key={option.id}
                        size="small"
                        label={`${String.fromCharCode(65 + optIndex)}. ${option.option_text.substring(0, 20)}...`}
                        color={option.is_correct ? 'success' : 'default'}
                        variant={option.is_correct ? 'filled' : 'outlined'}
                      />
                    ))}
                  </Box>
                </Box>
              </Grid>

              {question.explanation && (
                <Grid item xs={12}>
                  <Box
                    sx={{
                      p: 2,
                      bgcolor: alpha(theme.palette.info.main, 0.05),
                      borderRadius: 2,
                      mt: 2,
                    }}
                  >
                    <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                      Explanation:
                    </Typography>
                    <Typography variant="body2">
                      {question.explanation}
                    </Typography>
                  </Box>
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
};

// Question Form Component
const QuestionForm = ({ open, onClose, question, quizId, onSave }) => {
  const theme = useTheme();
  const [formData, setFormData] = useState({
    question_text: '',
    explanation: '',
    question_type: 'multiple_choice',
    points: 1,
    image_url: '',
    video_url: '',
    options: [
      { option_text: '', is_correct: false, order: 0 },
      { option_text: '', is_correct: false, order: 1 },
      { option_text: '', is_correct: false, order: 2 },
      { option_text: '', is_correct: false, order: 3 },
    ],
  });

  useEffect(() => {
    if (question) {
      setFormData({
        question_text: question.question_text || '',
        explanation: question.explanation || '',
        question_type: question.question_type || 'multiple_choice',
        points: question.points || 1,
        image_url: question.image_url || '',
        video_url: question.video_url || '',
        options: question.options || [
          { option_text: '', is_correct: false, order: 0 },
          { option_text: '', is_correct: false, order: 1 },
          { option_text: '', is_correct: false, order: 2 },
          { option_text: '', is_correct: false, order: 3 },
        ],
      });
    } else {
      setFormData({
        question_text: '',
        explanation: '',
        question_type: 'multiple_choice',
        points: 1,
        image_url: '',
        video_url: '',
        options: [
          { option_text: '', is_correct: false, order: 0 },
          { option_text: '', is_correct: false, order: 1 },
          { option_text: '', is_correct: false, order: 2 },
          { option_text: '', is_correct: false, order: 3 },
        ],
      });
    }
  }, [question]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleOptionChange = (index, field, value) => {
    const newOptions = [...formData.options];
    newOptions[index][field] = value;
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleCorrectChange = (index) => {
    const newOptions = [...formData.options];
    if (formData.question_type === 'single_choice') {
      newOptions.forEach((opt, i) => {
        opt.is_correct = i === index;
      });
    } else {
      newOptions[index].is_correct = !newOptions[index].is_correct;
    }
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleAddOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, { option_text: '', is_correct: false, order: prev.options.length }],
    }));
  };

  const handleRemoveOption = (index) => {
    if (formData.options.length <= 2) {
      toast.error('Minimum 2 options required');
      return;
    }
    const newOptions = formData.options.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleSubmit = () => {
    if (!formData.question_text.trim()) {
      toast.error('Question text is required');
      return;
    }

    const validOptions = formData.options.filter(opt => opt.option_text.trim());
    if (validOptions.length < 2) {
      toast.error('At least 2 options with text are required');
      return;
    }

    const hasCorrect = formData.options.some(opt => opt.is_correct);
    if (!hasCorrect) {
      toast.error('Please mark at least one correct answer');
      return;
    }

    onSave({
      ...formData,
      quiz_id: quizId,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {question ? 'Edit Question' : 'Add New Question'}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* Question Text */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Question Text"
              name="question_text"
              value={formData.question_text}
              onChange={handleChange}
              multiline
              rows={3}
              required
            />
          </Grid>

          {/* Question Type and Points */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Question Type</InputLabel>
              <Select
                name="question_type"
                value={formData.question_type}
                onChange={handleChange}
                label="Question Type"
              >
                <MenuItem value="multiple_choice">Multiple Choice</MenuItem>
                <MenuItem value="single_choice">Single Choice</MenuItem>
                <MenuItem value="true_false">True/False</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="Points"
              name="points"
              value={formData.points}
              onChange={handleChange}
              InputProps={{ inputProps: { min: 1 } }}
            />
          </Grid>

          {/* Media URLs */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Image URL"
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              placeholder="https://..."
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Video URL"
              name="video_url"
              value={formData.video_url}
              onChange={handleChange}
              placeholder="https://..."
            />
          </Grid>

          {/* Options */}
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
              Options
            </Typography>
            <Paper variant="outlined" sx={{ p: 2 }}>
              {formData.options.map((option, index) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography sx={{ minWidth: 30 }}>
                    {String.fromCharCode(65 + index)}.
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={option.option_text}
                    onChange={(e) => handleOptionChange(index, 'option_text', e.target.value)}
                    placeholder={`Option ${String.fromCharCode(65 + index)}`}
                  />
                  {formData.question_type === 'single_choice' ? (
                    <Radio
                      checked={option.is_correct}
                      onChange={() => handleCorrectChange(index)}
                    />
                  ) : (
                    <Checkbox
                      checked={option.is_correct}
                      onChange={() => handleCorrectChange(index)}
                    />
                  )}
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleRemoveOption(index)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              ))}
              <Button
                startIcon={<AddIcon />}
                onClick={handleAddOption}
                sx={{ mt: 1 }}
              >
                Add Option
              </Button>
            </Paper>
          </Grid>

          {/* Explanation */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Explanation (Optional)"
              name="explanation"
              value={formData.explanation}
              onChange={handleChange}
              multiline
              rows={3}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          startIcon={<SaveIcon />}
        >
          {question ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Bulk Upload Component
const BulkUpload = ({ open, onClose, quizId, onUpload }) => {
  const [fileData, setFileData] = useState([]);
  const [preview, setPreview] = useState([]);

  const handleOnDrop = (data) => {
    setFileData(data);
    // Parse CSV and show preview
    const parsed = data.map(row => row.data);
    setPreview(parsed.slice(0, 5)); // Show first 5 rows
  };

  const handleOnError = (err) => {
    toast.error('Error reading file');
  };

  const handleUpload = () => {
    onUpload(fileData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Bulk Upload Questions</DialogTitle>
      <DialogContent>
        <CSVReader
          onDrop={handleOnDrop}
          onError={handleOnError}
          addRemoveButton
          removeButtonColor="#ff0000"
          config={{
            header: true,
            dynamicTyping: true,
            skipEmptyLines: true,
          }}
        >
          <span>Drop CSV file here or click to upload.</span>
        </CSVReader>

        {preview.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Preview (First 5 rows)
            </Typography>
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                <TableRow>
                    <TableCell>Question</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Points</TableCell>
                    <TableCell>Options</TableCell>
                    <TableCell>Correct</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {preview.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>{row.question}</TableCell>
                      <TableCell>{row.type}</TableCell>
                      <TableCell>{row.points}</TableCell>
                      <TableCell>{row.options}</TableCell>
                      <TableCell>{row.correct}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleUpload}
          disabled={fileData.length === 0}
          startIcon={<UploadIcon />}
        >
          Upload {fileData.length} Questions
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Main Question Management Component
const QuestionManagement = () => {
  const { quizId } = useParams();
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [questions, setQuestions] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, question: null });
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [stats, setStats] = useState({
    total: 0,
    multipleChoice: 0,
    trueFalse: 0,
    totalPoints: 0,
  });

  // Fetch quiz details
  const { data: quizData, isLoading: quizLoading } = useQuery({
    queryKey: ['quiz', quizId],
    queryFn: () => quizService.getQuizById(quizId),
  });

  // Fetch questions
  const { data: questionsData, isLoading: questionsLoading, refetch } = useQuery({
    queryKey: ['questions', quizId],
    queryFn: () => questionService.getQuestions(quizId),
  });

  // Create question mutation
  const createMutation = useMutation({
    mutationFn: (data) => questionService.createQuestion(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['questions', quizId]);
      setFormOpen(false);
      setEditingQuestion(null);
      toast.success('Question created successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to create question');
    },
  });

  // Update question mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => questionService.updateQuestion(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['questions', quizId]);
      setFormOpen(false);
      setEditingQuestion(null);
      toast.success('Question updated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update question');
    },
  });

  // Delete question mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => questionService.deleteQuestion(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['questions', quizId]);
      setDeleteDialog({ open: false, question: null });
      toast.success('Question deleted successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete question');
    },
  });

  // Bulk upload mutation
  const bulkUploadMutation = useMutation({
    mutationFn: ({ quizId, file }) => questionService.bulkUpload(quizId, file),
    onSuccess: () => {
      queryClient.invalidateQueries(['questions', quizId]);
      setBulkOpen(false);
      toast.success('Questions uploaded successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to upload questions');
    },
  });

  // Reorder questions mutation
  const reorderMutation = useMutation({
    mutationFn: ({ quizId, order }) => questionService.reorderQuestions(quizId, order),
    onSuccess: () => {
      queryClient.invalidateQueries(['questions', quizId]);
    },
  });

  useEffect(() => {
    if (quizData?.data) {
      setQuiz(quizData.data);
    }
  }, [quizData]);

  useEffect(() => {
    if (questionsData?.data) {
      setQuestions(questionsData.data);
      
      // Calculate stats
      const multipleChoice = questionsData.data.filter(q => q.question_type === 'multiple_choice').length;
      const trueFalse = questionsData.data.filter(q => q.question_type === 'true_false').length;
      const totalPoints = questionsData.data.reduce((acc, q) => acc + (q.points || 1), 0);
      
      setStats({
        total: questionsData.data.length,
        multipleChoice,
        trueFalse,
        totalPoints,
      });
    }
  }, [questionsData]);

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(questions);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setQuestions(items);

    // Save new order
    const order = items.map((item, index) => ({
      id: item.id,
      order: index + 1,
    }));
    reorderMutation.mutate({ quizId, order });
  };

  const handleSaveQuestion = (data) => {
    if (editingQuestion) {
      updateMutation.mutate({ id: editingQuestion.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = (question) => {
    setDeleteDialog({ open: true, question });
  };

  const handleConfirmDelete = () => {
    if (deleteDialog.question) {
      deleteMutation.mutate(deleteDialog.question.id);
    }
  };

  const handleMove = (index, direction) => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= questions.length) return;

    const items = Array.from(questions);
    [items[index], items[newIndex]] = [items[newIndex], items[index]];

    setQuestions(items);

    const order = items.map((item, idx) => ({
      id: item.id,
      order: idx + 1,
    }));
    reorderMutation.mutate({ quizId, order });
  };

  const handleDuplicate = (question) => {
    const duplicatedData = {
      ...question,
      question_text: `${question.question_text} (Copy)`,
    };
    delete duplicatedData.id;
    createMutation.mutate(duplicatedData);
  };

  const handleBulkUpload = (fileData) => {
    // Convert CSV data to questions format
    const questions = fileData.map(row => ({
      question_text: row.data.question,
      question_type: row.data.type || 'multiple_choice',
      points: parseInt(row.data.points) || 1,
      explanation: row.data.explanation || '',
      options: row.data.options.split('|').map((opt, idx) => ({
        option_text: opt,
        is_correct: row.data.correct.split(',').includes(String(idx)),
      })),
    }));

    // Create a FormData object
    const formData = new FormData();
    formData.append('quiz_id', quizId);
    formData.append('file', new Blob([JSON.stringify(questions)], { type: 'application/json' }));

    bulkUploadMutation.mutate({ quizId, file: formData });
  };

  const filteredQuestions = questions.filter(q =>
    q.question_text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (quizLoading || questionsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <LoadingSpinner />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/admin/quizzes')}
            sx={{ mb: 2 }}
          >
            Back to Quizzes
          </Button>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            {quiz?.title} - Questions
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage questions for this quiz
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<UploadIcon />}
            onClick={() => setBulkOpen(true)}
          >
            Bulk Upload
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingQuestion(null);
              setFormOpen(true);
            }}
          >
            Add Question
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.light' }}>
                  <QuizIcon />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {stats.total}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Questions
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'success.light' }}>
                  <ListIcon />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {stats.multipleChoice}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Multiple Choice
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.light' }}>
                  <CheckCircleIcon />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {stats.trueFalse}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    True/False
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'info.light' }}>
                  <StarIcon />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {stats.totalPoints}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Points
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search and View Toggle */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Tooltip title="List View">
                <IconButton
                  color={viewMode === 'list' ? 'primary' : 'default'}
                  onClick={() => setViewMode('list')}
                >
                  <ListIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Grid View">
                <IconButton
                  color={viewMode === 'grid' ? 'primary' : 'default'}
                  onClick={() => setViewMode('grid')}
                >
                  <GridIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Refresh">
                <IconButton onClick={() => refetch()}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Questions List */}
      {viewMode === 'list' ? (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="questions">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef}>
                {filteredQuestions.map((question, index) => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    index={index}
                    onEdit={(q) => {
                      setEditingQuestion(q);
                      setFormOpen(true);
                    }}
                    onDelete={handleDelete}
                    onDuplicate={handleDuplicate}
                    onMove={handleMove}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      ) : (
        <Grid container spacing={3}>
          {filteredQuestions.map((question, index) => (
            <Grid item xs={12} md={6} key={question.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Chip label={`Q${index + 1}`} color="primary" size="small" />
                    <Box>
                      <IconButton size="small" onClick={() => {
                        setEditingQuestion(question);
                        setFormOpen(true);
                      }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(question)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  <Typography variant="body1" gutterBottom>
                    {question.question_text}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip
                      size="small"
                      label={question.question_type}
                      variant="outlined"
                    />
                    <Chip
                      size="small"
                      label={`${question.points} points`}
                      color="primary"
                      variant="outlined"
                    />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Options:
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                      {question.options?.map((opt, optIndex) => (
                        <Chip
                          key={opt.id}
                          size="small"
                          label={`${String.fromCharCode(65 + optIndex)}. ${opt.option_text.substring(0, 30)}`}
                          color={opt.is_correct ? 'success' : 'default'}
                        />
                      ))}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* No Questions State */}
      {filteredQuestions.length === 0 && (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <QuizIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Questions Yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Start adding questions to this quiz
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingQuestion(null);
              setFormOpen(true);
            }}
          >
            Add First Question
          </Button>
        </Paper>
      )}

      {/* Question Form Dialog */}
      <QuestionForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingQuestion(null);
        }}
        question={editingQuestion}
        quizId={quizId}
        onSave={handleSaveQuestion}
      />

      {/* Bulk Upload Dialog */}
      <BulkUpload
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        quizId={quizId}
        onUpload={handleBulkUpload}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, question: null })}
      >
        <DialogTitle>Delete Question</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this question? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, question: null })}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleteMutation.isLoading}
          >
            {deleteMutation.isLoading ? <LoadingSpinner size={20} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default QuestionManagement;