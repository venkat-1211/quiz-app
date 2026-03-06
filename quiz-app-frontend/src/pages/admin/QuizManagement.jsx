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
  TablePagination,
  TableSortLabel,
  Chip,
  IconButton,
  Button,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Tooltip,
  Avatar,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Grid,
  Switch,
  FormControlLabel,
  Alert,
  Snackbar,
  useTheme,
  alpha,
  Container,
  Card,
  CardContent,
  Tabs,
  Tab,
  Badge,
  Rating,
  Fade,
  Zoom,
  Grow,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  FileCopy as DuplicateIcon,
  Publish as PublishIcon,
  Unpublished as UnpublishIcon,
  FilterList as FilterIcon,
  GetApp as DownloadIcon,
  Upload as UploadIcon,
  MoreVert as MoreVertIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
  Refresh as RefreshIcon,
  Category as CategoryIcon,
  AccessTime as TimeIcon,
  QuestionAnswer as QuestionIcon,
  BarChart as ChartIcon,
  Settings as SettingsIcon,
  Link as LinkIcon,
  Share as ShareIcon,
  Print as PrintIcon,
  GridView as GridIcon,
  ViewList as ListIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quizService } from '../../services/quiz';
import { categoryService } from '../../services/category';
import LoadingSpinner from '../../components/LoadingSpinner';
import { format } from 'date-fns';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';

// Quiz Card Component for Grid View
const QuizCard = ({ quiz, onEdit, onDelete, onDuplicate, onTogglePublish }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'success';
      case 'intermediate': return 'info';
      case 'advanced': return 'warning';
      case 'expert': return 'error';
      default: return 'default';
    }
  };

  const getDifficultyIcon = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return '🌱';
      case 'intermediate': return '🌿';
      case 'advanced': return '🌳';
      case 'expert': return '🌲';
      default: return '📚';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          },
        }}
      >
        {/* Status Badge */}
        <Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 1 }}>
          {quiz.is_published ? (
            <Chip
              icon={<CheckCircleIcon />}
              label="Published"
              size="small"
              color="success"
              sx={{ fontWeight: 'bold' }}
            />
          ) : (
            <Chip
              icon={<ScheduleIcon />}
              label="Draft"
              size="small"
              variant="outlined"
              sx={{ fontWeight: 'bold' }}
            />
          )}
        </Box>

        <CardContent sx={{ flexGrow: 1 }}>
          {/* Title and Category */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Avatar
              src={quiz.featured_image}
              variant="rounded"
              sx={{ width: 48, height: 48 }}
            >
              <QuizIcon />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
                {quiz.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                ID: {quiz.id}
              </Typography>
            </Box>
          </Box>

          {/* Description */}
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

          {/* Category and Difficulty */}
          <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            <Chip
              size="small"
              label={quiz.category?.name}
              avatar={<Avatar src={quiz.category?.icon} sx={{ width: 20, height: 20 }} />}
              variant="outlined"
            />
            <Chip
              size="small"
              label={quiz.difficulty}
              color={getDifficultyColor(quiz.difficulty)}
              icon={<span>{getDifficultyIcon(quiz.difficulty)}</span>}
              sx={{ textTransform: 'capitalize' }}
            />
          </Box>

          {/* Stats */}
          <Grid container spacing={1} sx={{ mb: 2 }}>
            <Grid item xs={4}>
              <Box sx={{ textAlign: 'center' }}>
                <QuestionIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                <Typography variant="caption" display="block">
                  {quiz.questions_count || 0} Q
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={4}>
              <Box sx={{ textAlign: 'center' }}>
                <TimeIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                <Typography variant="caption" display="block">
                  {quiz.time_limit} min
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={4}>
              <Box sx={{ textAlign: 'center' }}>
                <AssessmentIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                <Typography variant="caption" display="block">
                  {quiz.attempts_count || 0} attempts
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Progress or Rating */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption">Completion Rate</Typography>
              <Typography variant="caption">{quiz.completion_rate || 0}%</Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={quiz.completion_rate || 0}
              sx={{
                height: 4,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.1),
              }}
            />
          </Box>

          {/* Footer */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Created {format(new Date(quiz.created_at), 'MMM dd, yyyy')}
            </Typography>
            <Box>
              <Tooltip title="Edit">
                <IconButton size="small" onClick={() => onEdit(quiz)}>
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="More">
                <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)}>
                  <MoreVertIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </CardContent>

        {/* Actions Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
        >
          <MenuItem onClick={() => {
            navigate(`/admin/quizzes/${quiz.id}/questions`);
            setAnchorEl(null);
          }}>
            <ListItemIcon>
              <QuestionIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Manage Questions</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => {
            onDuplicate(quiz);
            setAnchorEl(null);
          }}>
            <ListItemIcon>
              <FileCopyIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Duplicate</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => {
            onTogglePublish(quiz);
            setAnchorEl(null);
          }}>
            <ListItemIcon>
              {quiz.is_published ? <UnpublishIcon fontSize="small" /> : <PublishIcon fontSize="small" />}
            </ListItemIcon>
            <ListItemText>
              {quiz.is_published ? 'Unpublish' : 'Publish'}
            </ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => {
            navigator.clipboard.writeText(`${window.location.origin}/quiz/${quiz.slug}`);
            toast.success('Link copied to clipboard');
            setAnchorEl(null);
          }}>
            <ListItemIcon>
              <LinkIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Copy Link</ListItemText>
          </MenuItem>
          <MenuItem onClick={() => {
            onDelete(quiz);
            setAnchorEl(null);
          }} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        </Menu>
      </Card>
    </motion.div>
  );
};

// Main Quiz Management Component
const QuizManagement = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    status: '',
  });
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [anchorEl, setAnchorEl] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, quiz: null });
  const [publishDialog, setPublishDialog] = useState({ open: false, quiz: null });
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tabValue, setTabValue] = useState(0);

  // Fetch quizzes
  const { data: quizzesData, isLoading, refetch } = useQuery({
    queryKey: ['adminQuizzes', page, rowsPerPage, searchTerm, filters, sortBy, sortOrder],
    queryFn: () => quizService.getAllQuizzes({
      page: page + 1,
      per_page: rowsPerPage,
      search: searchTerm,
      ...filters,
      sort_by: sortBy,
      sort_order: sortOrder,
    }),
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getCategories,
  });

  // Delete quiz mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => quizService.deleteQuiz(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminQuizzes']);
      setDeleteDialog({ open: false, quiz: null });
      toast.success('Quiz deleted successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete quiz');
    },
  });

  // Toggle publish mutation
  const togglePublishMutation = useMutation({
    mutationFn: ({ id, publish }) => 
      publish ? quizService.publishQuiz(id) : quizService.unpublishQuiz(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminQuizzes']);
      setPublishDialog({ open: false, quiz: null });
      toast.success('Quiz status updated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update quiz status');
    },
  });

  // Duplicate quiz mutation
  const duplicateMutation = useMutation({
    mutationFn: (id) => quizService.duplicateQuiz(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminQuizzes']);
      toast.success('Quiz duplicated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to duplicate quiz');
    },
  });

  useEffect(() => {
    if (categoriesData?.data) {
      setCategories(categoriesData.data);
    }
  }, [categoriesData]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleSort = (column) => {
    const isAsc = sortBy === column && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(column);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(0);
    setFilterAnchorEl(null);
  };

  const handleClearFilters = () => {
    setFilters({
      category: '',
      difficulty: '',
      status: '',
    });
    setSearchTerm('');
    setPage(0);
  };

  const handleEdit = (quiz) => {
    navigate(`/admin/quizzes/edit/${quiz.id}`);
  };

  const handleDelete = (quiz) => {
    setDeleteDialog({ open: true, quiz });
  };

  const handleConfirmDelete = () => {
    if (deleteDialog.quiz) {
      deleteMutation.mutate(deleteDialog.quiz.id);
    }
  };

  const handleTogglePublish = (quiz) => {
    setPublishDialog({ open: true, quiz });
  };

  const handleConfirmPublish = () => {
    if (publishDialog.quiz) {
      togglePublishMutation.mutate({
        id: publishDialog.quiz.id,
        publish: !publishDialog.quiz.is_published,
      });
    }
  };

  const handleDuplicate = (quiz) => {
    duplicateMutation.mutate(quiz.id);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    doc.text('Quiz List', 14, 15);
    
    const tableColumn = ['ID', 'Title', 'Category', 'Difficulty', 'Questions', 'Status', 'Created'];
    const tableRows = [];
    
    quizzesData?.data?.forEach(quiz => {
      const quizData = [
        quiz.id,
        quiz.title,
        quiz.category?.name || '-',
        quiz.difficulty,
        quiz.questions_count || 0,
        quiz.is_published ? 'Published' : 'Draft',
        format(new Date(quiz.created_at), 'MMM dd, yyyy'),
      ];
      tableRows.push(quizData);
    });
    
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });
    
    doc.save('quizzes.pdf');
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    if (newValue === 0) {
      setFilters(prev => ({ ...prev, status: '' }));
    } else if (newValue === 1) {
      setFilters(prev => ({ ...prev, status: 'published' }));
    } else if (newValue === 2) {
      setFilters(prev => ({ ...prev, status: 'draft' }));
    }
  };

  if (isLoading) {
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
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Quiz Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create, edit, and manage all quizzes
          </Typography>
        </motion.div>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            Export
          </Button>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <MenuItem onClick={() => {
              handleExportPDF();
              setAnchorEl(null);
            }}>
              <ListItemIcon>
                <PictureAsPdfIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Export as PDF</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => {
              // CSV Export
              setAnchorEl(null);
            }}>
              <ListItemIcon>
                <TableChartIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Export as CSV</ListItemText>
            </MenuItem>
          </Menu>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/admin/quizzes/create')}
          >
            New Quiz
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
                    {quizzesData?.meta?.total || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Quizzes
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
                  <CheckCircleIcon />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {quizzesData?.data?.filter(q => q.is_published).length || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Published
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
                  <ScheduleIcon />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {quizzesData?.data?.filter(q => !q.is_published).length || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Drafts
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
                  <QuestionIcon />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {quizzesData?.data?.reduce((acc, q) => acc + (q.questions_count || 0), 0) || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Questions
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 4 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
            },
          }}
        >
          <Tab label="All Quizzes" />
          <Tab label="Published" />
          <Tab label="Drafts" />
        </Tabs>
      </Paper>

      {/* Search and Filters */}
      <Paper sx={{ p: 2, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search quizzes..."
              value={searchTerm}
              onChange={handleSearch}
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
          <Grid item xs={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Category</InputLabel>
              <Select
                value={filters.category}
                label="Category"
                onChange={(e) => handleFilterChange('category', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {categories.map(cat => (
                  <MenuItem key={cat.id} value={cat.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <span>{cat.icon}</span>
                      {cat.name}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={filters.difficulty}
                label="Difficulty"
                onChange={(e) => handleFilterChange('difficulty', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="beginner">🌱 Beginner</MenuItem>
                <MenuItem value="intermediate">🌿 Intermediate</MenuItem>
                <MenuItem value="advanced">🌳 Advanced</MenuItem>
                <MenuItem value="expert">🌲 Expert</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={2}>
            <Button
              fullWidth
              variant="outlined"
              onClick={handleClearFilters}
              startIcon={<FilterIcon />}
            >
              Clear Filters
            </Button>
          </Grid>
          <Grid item xs={6} md={2}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Tooltip title="Grid View">
                <IconButton
                  color={viewMode === 'grid' ? 'primary' : 'default'}
                  onClick={() => setViewMode('grid')}
                >
                  <GridIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="List View">
                <IconButton
                  color={viewMode === 'list' ? 'primary' : 'default'}
                  onClick={() => setViewMode('list')}
                >
                  <ListIcon />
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

      {/* Quiz Grid/List */}
      {viewMode === 'grid' ? (
        <Grid container spacing={3}>
          <AnimatePresence>
            {quizzesData?.data?.map((quiz) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={quiz.id}>
                <QuizCard
                  quiz={quiz}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onDuplicate={handleDuplicate}
                  onTogglePublish={handleTogglePublish}
                />
              </Grid>
            ))}
          </AnimatePresence>
        </Grid>
      ) : (
        <Paper>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'id'}
                      direction={sortBy === 'id' ? sortOrder : 'asc'}
                      onClick={() => handleSort('id')}
                    >
                      ID
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'title'}
                      direction={sortBy === 'title' ? sortOrder : 'asc'}
                      onClick={() => handleSort('title')}
                    >
                      Quiz
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Difficulty</TableCell>
                  <TableCell align="center">Questions</TableCell>
                  <TableCell align="center">Attempts</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'created_at'}
                      direction={sortBy === 'created_at' ? sortOrder : 'asc'}
                      onClick={() => handleSort('created_at')}
                    >
                      Created
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {quizzesData?.data?.map((quiz) => (
                  <TableRow key={quiz.id} hover>
                    <TableCell>#{quiz.id}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar src={quiz.featured_image} variant="rounded">
                          <QuizIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            {quiz.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {quiz.slug}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={quiz.category?.name}
                        avatar={<Avatar src={quiz.category?.icon} />}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={quiz.difficulty}
                        color={
                          quiz.difficulty === 'beginner' ? 'success' :
                          quiz.difficulty === 'intermediate' ? 'info' :
                          quiz.difficulty === 'advanced' ? 'warning' : 'error'
                        }
                      />
                    </TableCell>
                    <TableCell align="center">{quiz.questions_count || 0}</TableCell>
                    <TableCell align="center">{quiz.attempts_count || 0}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={quiz.is_published ? 'Published' : 'Draft'}
                        color={quiz.is_published ? 'success' : 'default'}
                        icon={quiz.is_published ? <CheckCircleIcon /> : <ScheduleIcon />}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption">
                        {format(new Date(quiz.created_at), 'MMM dd, yyyy')}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => handleEdit(quiz)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Questions">
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/admin/quizzes/${quiz.id}/questions`)}
                        >
                          <QuestionIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="More">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            // Handle more actions
                          }}
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          
          <TablePagination
            rowsPerPageOptions={[10, 25, 50]}
            component="div"
            count={quizzesData?.meta?.total || 0}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Paper>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, quiz: null })}
      >
        <DialogTitle>Delete Quiz</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{deleteDialog.quiz?.title}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, quiz: null })}>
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

      {/* Publish Confirmation Dialog */}
      <Dialog
        open={publishDialog.open}
        onClose={() => setPublishDialog({ open: false, quiz: null })}
      >
        <DialogTitle>
          {publishDialog.quiz?.is_published ? 'Unpublish Quiz' : 'Publish Quiz'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to {publishDialog.quiz?.is_published ? 'unpublish' : 'publish'} "{publishDialog.quiz?.title}"?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPublishDialog({ open: false, quiz: null })}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmPublish}
            color={publishDialog.quiz?.is_published ? 'warning' : 'success'}
            variant="contained"
            disabled={togglePublishMutation.isLoading}
          >
            {togglePublishMutation.isLoading ? <LoadingSpinner size={20} /> : 
              (publishDialog.quiz?.is_published ? 'Unpublish' : 'Publish')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default QuizManagement;