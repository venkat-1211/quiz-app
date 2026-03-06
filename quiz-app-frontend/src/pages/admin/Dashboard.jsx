import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  useTheme,
  alpha,
  Container,
  Menu,
  MenuItem,
  List,
  ListItem,
  ListItemAvatar,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Fade,
  Zoom,
  Badge,
  Divider,
} from '@mui/material';
import {
  People as PeopleIcon,
  Quiz as QuizIcon,
  Assignment as AttemptIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  MoreVert as MoreVertIcon,
  Refresh as RefreshIcon,
  GetApp as DownloadIcon,
  Print as PrintIcon,
  DateRange as DateRangeIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Assessment as AssessmentIcon,
  Star as StarIcon,
  School as SchoolIcon,
  Timeline as TimelineIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboard';
import { reportService } from '../../services/report';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { format, subDays, subWeeks, subMonths } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import CountUp from 'react-countup';

// Stat Card Component
const StatCard = ({ icon: Icon, title, value, change, color, delay = 0 }) => {
  const theme = useTheme();
  const isPositive = change >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <Card
        sx={{
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            width: '150px',
            height: '150px',
            background: `radial-gradient(circle, ${alpha(theme.palette[color].main, 0.1)} 0%, transparent 70%)`,
            borderRadius: '50%',
            transform: 'translate(50%, -50%)',
          },
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette[color].main, 0.1),
                color: theme.palette[color].main,
                width: 56,
                height: 56,
              }}
            >
              <Icon />
            </Avatar>
            <Chip
              icon={isPositive ? <TrendingUpIcon /> : <TrendingDownIcon />}
              label={`${Math.abs(change)}%`}
              size="small"
              color={isPositive ? 'success' : 'error'}
              sx={{ fontWeight: 'bold' }}
            />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
            <CountUp end={value} duration={2} separator="," />
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Activity Item Component
const ActivityItem = ({ activity }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'user_joined':
        return <PeopleIcon sx={{ color: 'success.main' }} />;
      case 'quiz_created':
        return <QuizIcon sx={{ color: 'primary.main' }} />;
      case 'quiz_attempted':
        return <AttemptIcon sx={{ color: 'warning.main' }} />;
      default:
        return <ScheduleIcon />;
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
      <Avatar sx={{ bgcolor: 'background.neutral' }}>{getIcon(activity.type)}</Avatar>
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
          {activity.title}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {activity.description}
        </Typography>
      </Box>
      <Typography variant="caption" color="text.secondary">
        {format(new Date(activity.time), 'HH:mm')}
      </Typography>
    </Box>
  );
};

// Recent Quiz Table Component
const RecentQuizzesTable = ({ quizzes }) => {
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Quiz</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Difficulty</TableCell>
            <TableCell>Questions</TableCell>
            <TableCell>Attempts</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {quizzes.map((quiz) => (
            <TableRow key={quiz.id} hover>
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
                      Created {format(new Date(quiz.created_at), 'MMM dd, yyyy')}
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
              <TableCell align="center">{quiz.questions_count}</TableCell>
              <TableCell align="center">{quiz.attempts_count}</TableCell>
              <TableCell>
                <Chip
                  size="small"
                  label={quiz.is_published ? 'Published' : 'Draft'}
                  color={quiz.is_published ? 'success' : 'default'}
                />
              </TableCell>
              <TableCell align="right">
                <Tooltip title="View">
                  <IconButton size="small" onClick={() => navigate(`/admin/quizzes/${quiz.id}`)}>
                    <VisibilityIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Edit">
                  <IconButton size="small" onClick={() => navigate(`/admin/quizzes/${quiz.id}/edit`)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

// Main Dashboard Component
const AdminDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [timeRange, setTimeRange] = useState('week');
  const [anchorEl, setAnchorEl] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [recentQuizzes, setRecentQuizzes] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [userGrowthData, setUserGrowthData] = useState([]);
  const [difficultyData, setDifficultyData] = useState([]);

  // Fetch dashboard data
  const { data: dashboardData, isLoading, refetch } = useQuery({
    queryKey: ['adminDashboard', timeRange],
    queryFn: () => dashboardService.getAdminDashboard({ timeRange }),
  });

  // Fetch reports data
  const { data: reportsData } = useQuery({
    queryKey: ['adminReports'],
    queryFn: () => reportService.getQuizPerformance(),
  });

  useEffect(() => {
    if (dashboardData?.data) {
      setStats(dashboardData.data.statistics);
      setRecentActivity(dashboardData.data.recent_activity || []);
      setRecentQuizzes(dashboardData.data.recent_quizzes || []);
      
      // Transform performance data
      const perfData = dashboardData.data.performance_overview?.map(item => ({
        date: format(new Date(item.date), 'MMM dd'),
        users: item.active_users,
        quizzes: item.quizzes_taken,
        completion: item.completion_rate,
      })) || [];
      setPerformanceData(perfData);

      // Category distribution
      const catData = dashboardData.data.category_distribution?.map(item => ({
        name: item.category_name,
        value: item.quiz_count,
      })) || [];
      setCategoryData(catData);

      // User growth data
      const growthData = dashboardData.data.user_growth?.map(item => ({
        date: format(new Date(item.date), 'MMM dd'),
        newUsers: item.new_users,
        totalUsers: item.total_users,
      })) || [];
      setUserGrowthData(growthData);

      // Difficulty distribution
      const diffData = dashboardData.data.difficulty_distribution?.map(item => ({
        name: item.difficulty,
        value: item.count,
      })) || [];
      setDifficultyData(diffData);
    }
  }, [dashboardData]);

  const handleRefresh = () => {
    refetch();
    queryClient.invalidateQueries(['adminReports']);
  };

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    setAnchorEl(null);
  };

  const handleExport = (format) => {
    // Implement export functionality
    console.log(`Exporting as ${format}`);
    setAnchorEl(null);
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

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
            Admin Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Welcome back! Here's what's happening with your platform.
          </Typography>
        </motion.div>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<DateRangeIcon />}
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            {timeRange === 'day' && 'Today'}
            {timeRange === 'week' && 'This Week'}
            {timeRange === 'month' && 'This Month'}
            {timeRange === 'year' && 'This Year'}
          </Button>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <MenuItem onClick={() => handleTimeRangeChange('day')}>Today</MenuItem>
            <MenuItem onClick={() => handleTimeRangeChange('week')}>This Week</MenuItem>
            <MenuItem onClick={() => handleTimeRangeChange('month')}>This Month</MenuItem>
            <MenuItem onClick={() => handleTimeRangeChange('year')}>This Year</MenuItem>
            <Divider />
            <MenuItem onClick={() => handleExport('csv')}>
              <ListItemIcon>
                <DownloadIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Export as CSV</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => handleExport('pdf')}>
              <ListItemIcon>
                <PrintIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Export as PDF</ListItemText>
            </MenuItem>
          </Menu>
          <Tooltip title="Refresh">
            <IconButton onClick={handleRefresh}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={PeopleIcon}
            title="Total Users"
            value={stats?.total_users || 0}
            change={stats?.user_growth || 12.5}
            color="primary"
            delay={0.1}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={QuizIcon}
            title="Total Quizzes"
            value={stats?.total_quizzes || 0}
            change={stats?.quiz_growth || 8.3}
            color="success"
            delay={0.2}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={AttemptIcon}
            title="Total Attempts"
            value={stats?.total_attempts || 0}
            change={stats?.attempt_growth || 15.7}
            color="warning"
            delay={0.3}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={AssessmentIcon}
            title="Avg. Score"
            value={`${stats?.average_score || 0}%`}
            change={stats?.score_change || 5.2}
            color="info"
            delay={0.4}
          />
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Performance Chart */}
        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Platform Performance
                </Typography>
                <Chip
                  icon={<TimelineIcon />}
                  label="Last 30 days"
                  size="small"
                  variant="outlined"
                />
              </Box>
              <Box sx={{ height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={performanceData}>
                    <defs>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        backdropFilter: 'blur(10px)',
                        border: 'none',
                        borderRadius: 8,
                        boxShadow: theme.shadows[10],
                      }}
                    />
                    <Legend />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="users"
                      stroke={theme.palette.primary.main}
                      fill="url(#colorUsers)"
                      name="Active Users"
                    />
                    <Bar
                      yAxisId="right"
                      dataKey="quizzes"
                      fill={theme.palette.success.main}
                      name="Quizzes Taken"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="completion"
                      stroke={theme.palette.warning.main}
                      name="Completion Rate %"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </motion.div>
        </Grid>

        {/* Category Distribution */}
        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Quiz Categories
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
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

        {/* User Growth */}
        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                User Growth
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={userGrowthData}>
                    <defs>
                      <linearGradient id="colorNewUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.palette.success.main} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={theme.palette.success.main} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <RechartsTooltip />
                    <Area
                      type="monotone"
                      dataKey="newUsers"
                      stroke={theme.palette.success.main}
                      fill="url(#colorNewUsers)"
                      name="New Users"
                    />
                    <Line
                      type="monotone"
                      dataKey="totalUsers"
                      stroke={theme.palette.primary.main}
                      name="Total Users"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </motion.div>
        </Grid>

        {/* Difficulty Distribution */}
        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Quiz Difficulty Distribution
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={difficultyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="value" fill={theme.palette.warning.main}>
                      {difficultyData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.name === 'beginner' ? theme.palette.success.main :
                            entry.name === 'intermediate' ? theme.palette.info.main :
                            entry.name === 'advanced' ? theme.palette.warning.main :
                            theme.palette.error.main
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

      {/* Recent Activity and Quizzes */}
      <Grid container spacing={3}>
        {/* Recent Activity */}
        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Recent Activity
              </Typography>
              <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                {recentActivity.map((activity, index) => (
                  <ActivityItem key={index} activity={activity} />
                ))}
              </Box>
            </Paper>
          </motion.div>
        </Grid>

        {/* Recent Quizzes */}
        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
          >
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Recent Quizzes
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => navigate('/admin/quizzes')}
                >
                  View All
                </Button>
              </Box>
              <RecentQuizzesTable quizzes={recentQuizzes} />
            </Paper>
          </motion.div>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<QuizIcon />}
              onClick={() => navigate('/admin/quizzes/create')}
              sx={{ py: 2 }}
            >
              Create New Quiz
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="contained"
              color="success"
              startIcon={<PeopleIcon />}
              onClick={() => navigate('/admin/users')}
              sx={{ py: 2 }}
              >
                Manage Users
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                fullWidth
                variant="contained"
                color="warning"
                startIcon={<CategoryIcon />}
                onClick={() => navigate('/admin/categories')}
                sx={{ py: 2 }}
              >
                Manage Categories
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                fullWidth
                variant="contained"
                color="info"
                startIcon={<AssessmentIcon />}
                onClick={() => navigate('/admin/reports')}
                sx={{ py: 2 }}
              >
                View Reports
              </Button>
            </Grid>
          </Grid>
        </Box>
  
        {/* Performance Insights */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
            Performance Insights
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <SchoolIcon sx={{ color: 'primary.main', mr: 1 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      Top Performing Categories
                    </Typography>
                  </Box>
                  <List dense>
                    {dashboardData?.data?.top_categories?.map((cat, index) => (
                      <ListItem key={index}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.light', width: 24, height: 24 }}>
                            {cat.icon}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText 
                          primary={cat.name}
                          secondary={`${cat.quizzes_count} quizzes`}
                        />
                        <Chip 
                          size="small" 
                          label={`${cat.success_rate}%`}
                          color={cat.success_rate >= 70 ? 'success' : 'warning'}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
  
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: alpha(theme.palette.success.main, 0.05) }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <TrendingUpIcon sx={{ color: 'success.main', mr: 1 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      User Engagement
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                      {dashboardData?.data?.engagement_rate || 0}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Active users / Total users
                    </Typography>
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Daily Active
                      </Typography>
                      <Typography variant="h6">{dashboardData?.data?.daily_active || 0}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Weekly Active
                      </Typography>
                      <Typography variant="h6">{dashboardData?.data?.weekly_active || 0}</Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
  
            <Grid item xs={12} md={4}>
              <Card sx={{ bgcolor: alpha(theme.palette.warning.main, 0.05) }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <WarningIcon sx={{ color: 'warning.main', mr: 1 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      Needs Attention
                    </Typography>
                  </Box>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <QuizIcon sx={{ color: 'warning.main' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Unpublished Quizzes"
                        secondary={`${dashboardData?.data?.unpublished_quizzes || 0} quizzes pending review`}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <PeopleIcon sx={{ color: 'warning.main' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Inactive Users"
                        secondary={`${dashboardData?.data?.inactive_users || 0} users not active in 30 days`}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <AssessmentIcon sx={{ color: 'warning.main' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Low Performance"
                        secondary={`${dashboardData?.data?.low_performance_quizzes || 0} quizzes below 50% average`}
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </Container>
    );
  };
  
  export default AdminDashboard;