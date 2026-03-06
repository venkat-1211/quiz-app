import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Avatar,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  AvatarGroup,
  Badge,
  Tab,
  Tabs,
  useTheme,
  alpha,
  Container,
  Fade,
  Zoom,
  Grow,
  Slide,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  EmojiEvents as TrophyIcon,
  Quiz as QuizIcon,
  Timer as TimerIcon,
  Star as StarIcon,
  ArrowForward as ArrowForwardIcon,
  School as SchoolIcon,
  Whatshot as WhatshotIcon,
  WorkspacePremium as PremiumIcon,
  BarChart as ChartIcon,
  Psychology as PsychologyIcon,
  Speed as SpeedIcon,
  AutoGraph as GraphIcon,
  MilitaryTech as RankIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
  MoreVert as MoreVertIcon,
  Bookmark as BookmarkIcon,
  Share as ShareIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboard';
import { quizService } from '../../services/quiz';
import { leaderboardService } from '../../services/leaderboard';
import { attemptService } from '../../services/attempt';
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
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ComposedChart,
} from 'recharts';
import { format, subDays } from 'date-fns';
import { useInView } from 'react-intersection-observer';
import CountUp from 'react-countup';

// Styled Components
const GlassCard = ({ children, sx = {} }) => (
  <Paper
    elevation={0}
    sx={{
      background: 'rgba(255, 255, 255, 0.7)',
      backdropFilter: 'blur(20px)',
      borderRadius: 4,
      border: '1px solid rgba(255, 255, 255, 0.3)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
      ...sx,
    }}
  >
    {children}
  </Paper>
);

const StatCard = ({ icon: Icon, label, value, color, trend, trendValue, delay = 0 }) => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
    >
      <GlassCard
        sx={{
          height: '100%',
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
        <CardContent sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette[color].main, 0.1),
                color: theme.palette[color].main,
                width: 60,
                height: 60,
                boxShadow: `0 4px 12px ${alpha(theme.palette[color].main, 0.2)}`,
              }}
            >
              <Icon sx={{ fontSize: 32 }} />
            </Avatar>
            {trend && (
              <Chip
                icon={trend === 'up' ? <TrendingUpIcon /> : <TrendingDownIcon />}
                label={`${trendValue}%`}
                size="small"
                color={trend === 'up' ? 'success' : 'error'}
                variant="filled"
                sx={{ fontWeight: 'bold' }}
              />
            )}
          </Box>
          <Typography variant="h3" component="div" sx={{ fontWeight: 'bold', mb: 1 }}>
            {inView ? <CountUp end={value} duration={2} separator="," /> : value}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            {label}
          </Typography>
        </CardContent>
      </GlassCard>
    </motion.div>
  );
};

const ActivityItem = ({ activity, index }) => {
  const navigate = useNavigate();
  
  const getActivityIcon = (type) => {
    switch (type) {
      case 'quiz_completed':
        return <CheckCircleIcon sx={{ color: 'success.main' }} />;
      case 'quiz_started':
        return <QuizIcon sx={{ color: 'info.main' }} />;
      case 'achievement_earned':
        return <TrophyIcon sx={{ color: 'warning.main' }} />;
      default:
        return <StarIcon sx={{ color: 'primary.main' }} />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <ListItem
        secondaryAction={
          <IconButton edge="end" onClick={() => navigate(`/quiz/${activity.quiz_slug}/results/${activity.id}`)}>
            <ArrowForwardIcon />
          </IconButton>
        }
        sx={{
          borderRadius: 2,
          mb: 1,
          '&:hover': {
            bgcolor: 'action.hover',
          },
        }}
      >
        <ListItemAvatar>
          <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
            {getActivityIcon(activity.type)}
          </Avatar>
        </ListItemAvatar>
        <ListItemText
          primary={
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {activity.title}
            </Typography>
          }
          secondary={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Chip
                size="small"
                label={activity.quiz_title}
                variant="outlined"
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
              <Typography variant="caption" color="text.secondary">
                {format(new Date(activity.created_at), 'MMM dd, yyyy')}
              </Typography>
            </Box>
          }
        />
      </ListItem>
    </motion.div>
  );
};

const AchievementBadge = ({ achievement, earned }) => (
  <Tooltip title={achievement.description} arrow placement="top">
    <Badge
      color="success"
      variant="dot"
      invisible={!earned}
      overlap="circular"
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      <motion.div
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.95 }}
      >
        <Paper
          sx={{
            p: 2,
            textAlign: 'center',
            cursor: 'pointer',
            opacity: earned ? 1 : 0.4,
            transition: 'all 0.3s ease',
            background: earned 
              ? `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.1)} 0%, ${alpha(theme.palette.warning.main, 0.2)} 100%)`
              : 'none',
            border: earned ? `1px solid ${alpha(theme.palette.warning.main, 0.3)}` : '1px solid transparent',
          }}
        >
          <Typography variant="h2" sx={{ mb: 1, fontSize: '2.5rem' }}>
            {achievement.icon}
          </Typography>
          <Typography variant="caption" display="block" sx={{ fontWeight: 'bold' }}>
            {achievement.name}
          </Typography>
          {earned && (
            <Chip
              size="small"
              label="Earned"
              color="success"
              sx={{ mt: 1, height: 20, fontSize: '0.6rem' }}
            />
          )}
        </Paper>
      </motion.div>
    </Badge>
  </Tooltip>
);

const ProgressChart = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={data}>
        <defs>
          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" />
        <YAxis />
        <RechartsTooltip
          contentStyle={{
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: 'none',
            borderRadius: 8,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}
        />
        <Legend />
        <Area type="monotone" dataKey="score" stroke="#8884d8" fill="url(#colorScore)" />
        <Bar dataKey="average" fill="#82ca9d" />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

const CategoryPieChart = ({ data }) => {
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#FF6B6B'];

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <RechartsTooltip />
      </PieChart>
    </ResponsiveContainer>
  );
};

const RadarPerformance = ({ data }) => (
  <ResponsiveContainer width="100%" height={300}>
    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
      <PolarGrid />
      <PolarAngleAxis dataKey="subject" />
      <PolarRadiusAxis angle={30} domain={[0, 100]} />
      <Radar name="You" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
      <Radar name="Average" dataKey="B" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
      <Legend />
      <RechartsTooltip />
    </RadarChart>
  </ResponsiveContainer>
);

const UserDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [timeRange, setTimeRange] = useState('week');
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [radarData, setRadarData] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [recommendedQuizzes, setRecommendedQuizzes] = useState([]);
  const queryClient = useQueryClient();

  // Fetch dashboard data
  const { data: dashboardData, isLoading: dashboardLoading, refetch: refetchDashboard } = useQuery({
    queryKey: ['userDashboard', timeRange],
    queryFn: () => dashboardService.getUserDashboard({ timeRange }),
  });

  // Fetch user rank
  const { data: rankData } = useQuery({
    queryKey: ['userRank'],
    queryFn: leaderboardService.getMyRank,
  });

  // Fetch achievements
  const { data: achievementsData } = useQuery({
    queryKey: ['userAchievements'],
    queryFn: leaderboardService.getMyAchievements,
  });

  // Fetch recommended quizzes
  const { data: recommendedData } = useQuery({
    queryKey: ['recommendedQuizzes'],
    queryFn: () => quizService.getRecommendedQuizzes(),
  });

  // Refresh dashboard mutation
  const refreshMutation = useMutation({
    mutationFn: () => dashboardService.refreshDashboard(),
    onSuccess: () => {
      queryClient.invalidateQueries(['userDashboard']);
      queryClient.invalidateQueries(['userRank']);
      queryClient.invalidateQueries(['userAchievements']);
    },
  });

  useEffect(() => {
    if (dashboardData?.data) {
      setStats(dashboardData.data.statistics);
      setRecentActivity(dashboardData.data.recent_activity || []);
      
      // Transform performance data for charts
      const perfData = dashboardData.data.performance_history?.map(item => ({
        date: format(new Date(item.date), 'MMM dd'),
        score: item.score,
        average: item.average,
        time: item.time_taken,
      })) || [];
      setPerformanceData(perfData);

      // Category distribution
      const catData = dashboardData.data.category_distribution?.map(item => ({
        name: item.category_name,
        value: item.count,
      })) || [];
      setCategoryData(catData);

      // Radar data for skills
      const radar = dashboardData.data.skills_assessment?.map(item => ({
        subject: item.skill_name,
        A: item.user_score,
        B: item.average_score,
        fullMark: 100,
      })) || [];
      setRadarData(radar);
    }
  }, [dashboardData]);

  useEffect(() => {
    if (achievementsData?.data) {
      setAchievements(achievementsData.data);
    }
  }, [achievementsData]);

  useEffect(() => {
    if (recommendedData?.data) {
      setRecommendedQuizzes(recommendedData.data);
    }
  }, [recommendedData]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleRefresh = () => {
    refreshMutation.mutate();
  };

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
  };

  if (dashboardLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <LoadingSpinner />
      </Box>
    );
  }

  const user = dashboardData?.data?.user;

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header with Refresh */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Welcome back! Here's your learning progress
          </Typography>
        </motion.div>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant={timeRange === 'week' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => handleTimeRangeChange('week')}
          >
            Week
          </Button>
          <Button
            variant={timeRange === 'month' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => handleTimeRangeChange('month')}
          >
            Month
          </Button>
          <Button
            variant={timeRange === 'year' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => handleTimeRangeChange('year')}
          >
            Year
          </Button>
          <Tooltip title="Refresh">
            <IconButton onClick={handleRefresh} disabled={refreshMutation.isLoading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Welcome Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <GlassCard
          sx={{
            p: 4,
            mb: 4,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Zoom in={true}>
                  <Avatar
                    src={user?.avatar}
                    sx={{
                      width: 80,
                      height: 80,
                      border: `4px solid ${theme.palette.primary.main}`,
                      boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
                    }}
                  >
                    {user?.name?.charAt(0)}
                  </Avatar>
                </Zoom>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {user?.name}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {user?.email}
                  </Typography>
                </Box>
              </Box>
              
              <Typography variant="h6" sx={{ mb: 2 }}>
                {dashboardData?.data?.daily_quote}
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip
                  icon={<CalendarIcon />}
                  label={`Member since ${format(new Date(user?.created_at), 'MMMM yyyy')}`}
                  variant="outlined"
                />
                <Chip
                  icon={<RankIcon />}
                  label={`Rank #${rankData?.data?.rank || 'N/A'}`}
                  color="primary"
                />
                <Chip
                  icon={<StarIcon />}
                  label={`Level ${stats?.level || 1}`}
                  color="secondary"
                />
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                  {stats?.level || 1}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Current Level
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={stats?.next_level_progress || 0}
                  sx={{ height: 10, borderRadius: 5, mb: 1 }}
                />
                <Typography variant="caption" color="text.secondary">
                  {stats?.points_to_next_level || 0} points to next level
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </GlassCard>
      </motion.div>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={QuizIcon}
            label="Quizzes Taken"
            value={stats?.total_quizzes_attempted || 0}
            color="primary"
            trend="up"
            trendValue={stats?.quiz_trend || 0}
            delay={0.1}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={TrophyIcon}
            label="Quizzes Passed"
            value={stats?.total_quizzes_passed || 0}
            color="success"
            trend="up"
            trendValue={stats?.pass_trend || 0}
            delay={0.2}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={SpeedIcon}
            label="Average Score"
            value={`${Math.round(stats?.average_score || 0)}%`}
            color="warning"
            trend={stats?.score_trend > 0 ? 'up' : 'down'}
            trendValue={Math.abs(stats?.score_trend || 0)}
            delay={0.3}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={StarIcon}
            label="Total Points"
            value={stats?.total_points || 0}
            color="info"
            trend="up"
            trendValue={stats?.points_trend || 0}
            delay={0.4}
          />
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 4, borderRadius: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '1rem',
            },
          }}
        >
          <Tab icon={<ChartIcon />} label="Overview" iconPosition="start" />
          <Tab icon={<GraphIcon />} label="Performance" iconPosition="start" />
          <Tab icon={<TrophyIcon />} label="Achievements" iconPosition="start" />
          <Tab icon={<SchoolIcon />} label="Recommended" iconPosition="start" />
        </Tabs>
      </Paper>

      {/* Overview Tab */}
      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <GlassCard sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Performance Trend
              </Typography>
              <ProgressChart data={performanceData} />
            </GlassCard>
          </Grid>
          <Grid item xs={12} md={4}>
            <GlassCard sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Category Distribution
              </Typography>
              <CategoryPieChart data={categoryData} />
            </GlassCard>
          </Grid>
          <Grid item xs={12}>
            <GlassCard sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Recent Activity
              </Typography>
              <List>
                {recentActivity.map((activity, index) => (
                  <ActivityItem key={activity.id} activity={activity} index={index} />
                ))}
              </List>
              {recentActivity.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                  No recent activity
                </Typography>
              )}
            </GlassCard>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Performance Tab */}
      <TabPanel value={tabValue} index={1}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <GlassCard sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Skills Assessment
              </Typography>
              <RadarPerformance data={radarData} />
            </GlassCard>
          </Grid>
          <Grid item xs={12} md={6}>
            <GlassCard sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Performance by Difficulty
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboardData?.data?.difficulty_performance || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="difficulty" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="score" fill="#8884d8" />
                    <Bar dataKey="average" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </GlassCard>
          </Grid>
          <Grid item xs={12}>
            <GlassCard sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Time Analysis
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <RechartsTooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="time" stroke="#8884d8" name="Time Taken (min)" />
                    <Line yAxisId="right" type="monotone" dataKey="score" stroke="#82ca9d" name="Score %" />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </GlassCard>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Achievements Tab */}
      <TabPanel value={tabValue} index={2}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <GlassCard sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Your Achievements
                </Typography>
                <Chip
                  icon={<TrophyIcon />}
                  label={`${achievements?.filter(a => a.earned).length || 0}/${achievements?.length || 0} Earned`}
                  color="primary"
                />
              </Box>
              <Grid container spacing={2}>
                {achievements?.map((achievement, index) => (
                  <Grid item xs={6} sm={4} md={3} lg={2} key={achievement.id}>
                    <AchievementBadge achievement={achievement} earned={achievement.earned} />
                  </Grid>
                ))}
              </Grid>
            </GlassCard>
          </Grid>
          <Grid item xs={12} md={6}>
            <GlassCard sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Next Achievements
              </Typography>
              <List>
                {achievements?.filter(a => !a.earned).slice(0, 5).map((achievement) => (
                  <ListItem key={achievement.id}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: alpha(theme.palette.grey[500], 0.1) }}>
                        <Typography variant="h6">{achievement.icon}</Typography>
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={achievement.name}
                      secondary={achievement.description}
                    />
                    <LinearProgress
                      variant="determinate"
                      value={achievement.progress || 0}
                      sx={{ width: 100, height: 6, borderRadius: 3 }}
                    />
                  </ListItem>
                ))}
              </List>
            </GlassCard>
          </Grid>
          <Grid item xs={12} md={6}>
            <GlassCard sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Achievement Stats
              </Typography>
              <Box sx={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Earned', value: achievements?.filter(a => a.earned).length || 0 },
                        { name: 'In Progress', value: achievements?.filter(a => !a.earned && a.progress > 0).length || 0 },
                        { name: 'Not Started', value: achievements?.filter(a => !a.earned && !a.progress).length || 0 },
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label
                    >
                      <Cell fill="#4caf50" />
                      <Cell fill="#ff9800" />
                      <Cell fill="#f44336" />
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </GlassCard>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Recommended Tab */}
      <TabPanel value={tabValue} index={3}>
        <Grid container spacing={3}>
          {recommendedQuizzes.map((quiz, index) => (
            <Grid item xs={12} sm={6} md={4} key={quiz.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
              >
                <Card
                  sx={{
                    borderRadius: 3,
                    overflow: 'hidden',
                    position: 'relative',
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
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Chip
                        label={quiz.difficulty}
                        size="small"
                        color={
                          quiz.difficulty === 'beginner' ? 'success' :
                          quiz.difficulty === 'intermediate' ? 'warning' : 'error'
                        }
                      />
                      <Tooltip title="Recommended for you">
                        <WhatshotIcon color="primary" />
                      </Tooltip>
                    </Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                      {quiz.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, height: 40, overflow: 'hidden' }}>
                      {quiz.description}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <QuizIcon fontSize="small" color="action" />
                        <Typography variant="caption">{quiz.questions_count} questions</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <TimerIcon fontSize="small" color="action" />
                        <Typography variant="caption">{quiz.time_limit} min</Typography>
                      </Box>
                    </Box>
                    <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                      Match: {quiz.match_percentage}% with your skills
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={quiz.match_percentage}
                      sx={{ height: 6, borderRadius: 3, mb: 2 }}
                    />
                  </CardContent>
                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={() => navigate(`/quiz/${quiz.slug}/attempt`)}
                    >
                      Start Quiz
                    </Button>
                  </CardActions>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </TabPanel>
    </Container>
  );
};

export default UserDashboard;