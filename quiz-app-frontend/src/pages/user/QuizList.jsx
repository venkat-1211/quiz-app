import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Button,
  Chip,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Pagination,
  Skeleton,
  Avatar,
  AvatarGroup,
  Tooltip,
  IconButton,
  Collapse,
  Paper,
  useTheme,
  alpha,
  Container,
  Badge,
  Rating,
  Stack,
  Divider,
  Fade,
  Zoom,
  Grow,
  Slide,
  LinearProgress, // This should be here, not from icons
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  Sort as SortIcon,
  AccessTime as TimeIcon,
  QuestionAnswer as QuestionIcon,
  TrendingUp as TrendingIcon,
  Star as StarIcon,
  Whatshot as HotIcon,
  NewReleases as NewIcon,
  EmojiEvents as TrophyIcon,
  Bookmark as BookmarkIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Share as ShareIcon,
  ExpandMore as ExpandMoreIcon,
  Refresh as RefreshIcon,
  GridView as GridViewIcon,
  ViewList as ViewListIcon,
  Apps as AppsIcon,
  People as PeopleIcon,  // This stays here from icons
  Quiz as QuizIcon,       // This stays here from icons
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quizService } from '../../services/quiz';
import { categoryService } from '../../services/category';
import { attemptService } from '../../services/attempt';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useDebounce } from 'use-debounce';
import { useInView } from 'react-intersection-observer';
import { formatDistanceToNow } from 'date-fns';

// Quiz Card Component
const QuizCard = ({ quiz, index, viewMode = 'grid' }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const queryClient = useQueryClient();

  const difficultyColors = {
    beginner: 'success',
    intermediate: 'info',
    advanced: 'warning',
    expert: 'error',
  };

  const difficultyIcons = {
    beginner: '🌱',
    intermediate: '🌿',
    advanced: '🌳',
    expert: '🌲',
  };

  const handleBookmark = (e) => {
    e.stopPropagation();
    setIsBookmarked(!isBookmarked);
    // API call to bookmark quiz
  };

  const handleStartQuiz = () => {
    navigate(`/quiz/${quiz.slug}/attempt`);
  };

  const handleShare = (e) => {
    e.stopPropagation();
    // Share functionality
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        whileHover={{ scale: 1.02 }}
      >
        <Card
          sx={{
            display: 'flex',
            mb: 2,
            borderRadius: 3,
            position: 'relative',
            overflow: 'visible',
            '&:hover': {
              boxShadow: theme.shadows[10],
            },
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {quiz.featured_image && (
            <CardMedia
              component="img"
              sx={{ width: 200, objectFit: 'cover' }}
              image={quiz.featured_image}
              alt={quiz.title}
            />
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="h6" component="h2" sx={{ fontWeight: 'bold' }}>
                    {quiz.title}
                  </Typography>
                  <Chip
                    label={quiz.difficulty}
                    size="small"
                    color={difficultyColors[quiz.difficulty]}
                    icon={<span>{difficultyIcons[quiz.difficulty]}</span>}
                    sx={{ textTransform: 'capitalize' }}
                  />
                </Box>
                <Box>
                  <IconButton size="small" onClick={handleBookmark}>
                    {isBookmarked ? <BookmarkIcon color="primary" /> : <BookmarkBorderIcon />}
                  </IconButton>
                  <IconButton size="small" onClick={handleShare}>
                    <ShareIcon />
                  </IconButton>
                </Box>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {quiz.description}
              </Typography>

              <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <QuestionIcon fontSize="small" color="action" />
                  <Typography variant="body2">{quiz.total_questions} Questions</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <TimeIcon fontSize="small" color="action" />
                  <Typography variant="body2">{quiz.time_limit} min</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <TrendingIcon fontSize="small" color="action" />
                  <Typography variant="body2">{quiz.attempts_count} attempts</Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Rating value={quiz.rating || 4.5} precision={0.5} size="small" readOnly />
                  <Typography variant="caption" sx={{ ml: 1 }}>
                    ({quiz.reviews_count || 128})
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={quiz.category.name}
                  avatar={<Avatar src={quiz.category.icon} />}
                  variant="outlined"
                />
              </Box>
            </CardContent>
            <CardActions sx={{ p: 2, pt: 0 }}>
              <Button variant="contained" onClick={handleStartQuiz} sx={{ mr: 1 }}>
                Start Quiz
              </Button>
              <Button variant="outlined" onClick={() => navigate(`/quiz/${quiz.slug}`)}>
                Details
              </Button>
            </CardActions>
          </Box>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -8 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          borderRadius: 4,
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: `0 12px 24px -8px ${alpha(theme.palette.primary.main, 0.3)}`,
          },
        }}
      >
        {/* Featured Badge */}
        {quiz.is_featured && (
          <Zoom in={true}>
            <Badge
              badgeContent="Featured"
              color="primary"
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                zIndex: 1,
                '& .MuiBadge-badge': {
                  fontSize: '0.7rem',
                  height: 22,
                  minWidth: 70,
                  borderRadius: 2,
                },
              }}
            />
          </Zoom>
        )}

        {/* Image Section */}
        <Box sx={{ position: 'relative', pt: '56.25%', overflow: 'hidden' }}>
          {quiz.featured_image ? (
            <CardMedia
              component="img"
              image={quiz.featured_image}
              alt={quiz.title}
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.5s ease',
                transform: isHovered ? 'scale(1.1)' : 'scale(1)',
              }}
            />
          ) : (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppsIcon sx={{ fontSize: 60, color: alpha(theme.palette.primary.main, 0.3) }} />
            </Box>
          )}
          
          {/* Overlay */}
          <Fade in={isHovered}>
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `linear-gradient(180deg, transparent 0%, ${alpha(theme.palette.common.black, 0.7)} 100%)`,
                display: 'flex',
                alignItems: 'flex-end',
                p: 2,
              }}
            >
              <Button
                fullWidth
                variant="contained"
                onClick={handleStartQuiz}
                sx={{ mb: 1 }}
              >
                Start Now
              </Button>
            </Box>
          </Fade>

          {/* Difficulty Badge */}
          <Chip
            label={quiz.difficulty}
            size="small"
            color={difficultyColors[quiz.difficulty]}
            icon={<span>{difficultyIcons[quiz.difficulty]}</span>}
            sx={{
              position: 'absolute',
              top: 16,
              left: 16,
              zIndex: 1,
              textTransform: 'capitalize',
              fontWeight: 'bold',
            }}
          />
        </Box>

        <CardContent sx={{ flexGrow: 1 }}>
          <Typography gutterBottom variant="h6" component="h2" sx={{ fontWeight: 'bold' }}>
            {quiz.title}
          </Typography>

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

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {quiz.time_limit} min
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <QuestionIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {quiz.total_questions} Q
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TrendingIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {quiz.attempts_count}
              </Typography>
            </Box>
          </Box>

          {/* Category and Rating */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Chip
              size="small"
              label={quiz.category.name}
              avatar={<Avatar src={quiz.category.icon} sx={{ width: 20, height: 20 }} />}
              variant="outlined"
              sx={{ height: 24 }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Rating value={quiz.rating || 4.5} size="small" readOnly />
              <Typography variant="caption" sx={{ ml: 0.5 }}>
                ({quiz.reviews_count || 128})
              </Typography>
            </Box>
          </Box>

          {/* Progress Bar for attempted quizzes */}
          {quiz.user_progress > 0 && (
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="caption">Your Progress</Typography>
                <Typography variant="caption">{quiz.user_progress}%</Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={quiz.user_progress}
                sx={{
                  height: 4,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  '& .MuiLinearProgress-bar': {
                    bgcolor: 'primary.main',
                  },
                }}
              />
            </Box>
          )}
        </CardContent>

        <CardActions sx={{ p: 2, pt: 0 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => navigate(`/quiz/${quiz.slug}`)}
            sx={{ borderRadius: 2 }}
          >
            View Details
          </Button>
        </CardActions>
      </Card>
    </motion.div>
  );
};

// Filter Section Component
const FilterSection = ({ filters, setFilters, categories, onClear }) => {
  const [expanded, setExpanded] = useState(false);
  const theme = useTheme();

  return (
    <Paper
      sx={{
        p: 3,
        mb: 4,
        borderRadius: 3,
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: expanded ? 3 : 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterIcon color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Filters
          </Typography>
        </Box>
        <Box>
          <IconButton onClick={() => setExpanded(!expanded)}>
            <ExpandMoreIcon sx={{ transform: expanded ? 'rotate(180deg)' : 'none' }} />
          </IconButton>
          <Tooltip title="Clear filters">
            <IconButton onClick={onClear}>
              <ClearIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Collapse in={expanded}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search quizzes..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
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
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Category</InputLabel>
              <Select
                value={filters.category || ''}
                label="Category"
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              >
                <MenuItem value="">All Categories</MenuItem>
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
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Difficulty</InputLabel>
              <Select
                value={filters.difficulty || ''}
                label="Difficulty"
                onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
              >
                <MenuItem value="">All Difficulties</MenuItem>
                <MenuItem value="beginner">🌱 Beginner</MenuItem>
                <MenuItem value="intermediate">🌿 Intermediate</MenuItem>
                <MenuItem value="advanced">🌳 Advanced</MenuItem>
                <MenuItem value="expert">🌲 Expert</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort By</InputLabel>
              <Select
                value={filters.sort || 'popular'}
                label="Sort By"
                onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
              >
                <MenuItem value="popular">Most Popular</MenuItem>
                <MenuItem value="newest">Newest</MenuItem>
                <MenuItem value="rating">Highest Rated</MenuItem>
                <MenuItem value="difficulty">Difficulty</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Duration Filter */}
          <Grid item xs={12}>
            <Typography gutterBottom>Time Limit (minutes)</Typography>
            <Slider
              value={filters.timeRange || [0, 120]}
              onChange={(e, newValue) => setFilters({ ...filters, timeRange: newValue })}
              valueLabelDisplay="auto"
              min={0}
              max={120}
              marks={[
                { value: 0, label: '0' },
                { value: 30, label: '30' },
                { value: 60, label: '60' },
                { value: 90, label: '90' },
                { value: 120, label: '120' },
              ]}
            />
          </Grid>
        </Grid>
      </Collapse>

      {/* Active Filters */}
      {!expanded && Object.values(filters).some(v => v && v !== '' && v.length > 0) && (
        <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {filters.search && (
            <Chip
              label={`Search: ${filters.search}`}
              onDelete={() => setFilters({ ...filters, search: '' })}
              size="small"
            />
          )}
          {filters.category && (
            <Chip
              label={`Category: ${categories.find(c => c.id === filters.category)?.name}`}
              onDelete={() => setFilters({ ...filters, category: '' })}
              size="small"
            />
          )}
          {filters.difficulty && (
            <Chip
              label={`Difficulty: ${filters.difficulty}`}
              onDelete={() => setFilters({ ...filters, difficulty: '' })}
              size="small"
            />
          )}
        </Box>
      )}
    </Paper>
  );
};

const QuizList = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    difficulty: '',
    sort: 'popular',
    timeRange: [0, 120],
    page: 1,
  });
  const [debouncedFilters] = useDebounce(filters, 500);
  const [categories, setCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState(null);
  
  const { ref, inView } = useInView({
    threshold: 0,
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getCategories,
  });

  // Fetch quizzes
  const { data: quizzesData, isLoading, refetch } = useQuery({
    queryKey: ['quizzes', debouncedFilters],
    queryFn: () => quizService.getPublishedQuizzes(debouncedFilters),
  });

  // Fetch quiz stats
  const { data: statsData } = useQuery({
    queryKey: ['quizStats'],
    queryFn: quizService.getQuizStats,
  });

  useEffect(() => {
    if (categoriesData?.data) {
      setCategories(categoriesData.data);
    }
  }, [categoriesData]);

  useEffect(() => {
    if (quizzesData?.meta) {
      setTotalPages(quizzesData.meta.last_page);
    }
  }, [quizzesData]);

  useEffect(() => {
    if (statsData?.data) {
      setStats(statsData.data);
    }
  }, [statsData]);

  useEffect(() => {
    if (inView && filters.page < totalPages) {
      setFilters(prev => ({ ...prev, page: prev.page + 1 }));
    }
  }, [inView, filters.page, totalPages]);

  const handlePageChange = (event, value) => {
    setFilters(prev => ({ ...prev, page: value }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      category: '',
      difficulty: '',
      sort: 'popular',
      timeRange: [0, 120],
      page: 1,
    });
  };

  const handleRefresh = () => {
    refetch();
  };

  if (isLoading && !quizzesData) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Grid item xs={12} sm={6} md={4} key={n}>
              <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 3 }} />
              <Skeleton variant="text" sx={{ mt: 1 }} />
              <Skeleton variant="text" width="60%" />
            </Grid>
          ))}
        </Grid>
      </Container>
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
            Explore Quizzes
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Discover and challenge yourself with our curated quizzes
          </Typography>
        </motion.div>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton onClick={() => setViewMode('grid')} color={viewMode === 'grid' ? 'primary' : 'default'}>
            <GridViewIcon />
          </IconButton>
          <IconButton onClick={() => setViewMode('list')} color={viewMode === 'list' ? 'primary' : 'default'}>
            <ViewListIcon />
          </IconButton>
          <Tooltip title="Refresh">
            <IconButton onClick={handleRefresh}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Stats Cards */}
      {stats && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                borderRadius: 3,
              }}
            >
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                <QuizIcon />
              </Avatar>
              <Box>
                <Typography variant="h6">{stats.total_quizzes}</Typography>
                <Typography variant="caption">Total Quizzes</Typography>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                bgcolor: alpha(theme.palette.success.main, 0.1),
                borderRadius: 3,
              }}
            >
              <Avatar sx={{ bgcolor: 'success.main' }}>
                <TrendingIcon />
              </Avatar>
              <Box>
                <Typography variant="h6">{stats.total_attempts}</Typography>
                <Typography variant="caption">Total Attempts</Typography>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                bgcolor: alpha(theme.palette.warning.main, 0.1),
                borderRadius: 3,
              }}
            >
              <Avatar sx={{ bgcolor: 'warning.main' }}>
                <PeopleIcon />
              </Avatar>
              <Box>
                <Typography variant="h6">{stats.active_users}</Typography>
                <Typography variant="caption">Active Users</Typography>
              </Box>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                bgcolor: alpha(theme.palette.info.main, 0.1),
                borderRadius: 3,
              }}
            >
              <Avatar sx={{ bgcolor: 'info.main' }}>
                <StarIcon />
                </Avatar>
              <Box>
                <Typography variant="h6">{stats.average_rating}</Typography>
                <Typography variant="caption">Average Rating</Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Filter Section */}
      <FilterSection
        filters={filters}
        setFilters={setFilters}
        categories={categories}
        onClear={handleClearFilters}
      />

      {/* Quiz Grid/List */}
      {viewMode === 'grid' ? (
        <Grid container spacing={3}>
          <AnimatePresence>
            {quizzesData?.data?.map((quiz, index) => (
              <Grid item xs={12} sm={6} md={4} key={quiz.id}>
                <QuizCard quiz={quiz} index={index} viewMode={viewMode} />
              </Grid>
            ))}
          </AnimatePresence>
        </Grid>
      ) : (
        <Box>
          <AnimatePresence>
            {quizzesData?.data?.map((quiz, index) => (
              <QuizCard key={quiz.id} quiz={quiz} index={index} viewMode={viewMode} />
            ))}
          </AnimatePresence>
        </Box>
      )}

      {/* Loading More Indicator */}
      {isLoading && filters.page > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <LoadingSpinner />
        </Box>
      )}

      {/* No Results */}
      {quizzesData?.data?.length === 0 && (
        <Fade in={true}>
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <QuizIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            </motion.div>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No quizzes found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Try adjusting your filters or search criteria
            </Typography>
            <Button
              variant="contained"
              onClick={handleClearFilters}
              startIcon={<ClearIcon />}
            >
              Clear Filters
            </Button>
          </Box>
        </Fade>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={filters.page}
            onChange={handlePageChange}
            color="primary"
            size="large"
            showFirstButton
            showLastButton
            sx={{
              '& .MuiPaginationItem-root': {
                borderRadius: 2,
              },
            }}
          />
        </Box>
      )}

      {/* Infinite Scroll Trigger */}
      <div ref={ref} style={{ height: 10 }} />
    </Container>
  );
};

// Add missing imports at the top of the file
// Make sure to add these imports if not already present:
// Also ensure LinearProgress is imported from '@mui/material'

export default QuizList;