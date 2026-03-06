import React, { useState } from 'react';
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
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  Button,
  Grid,
  Card,
  CardContent,
  useTheme,
  alpha,
  Container,
  Tab,
  Tabs,
  TextField,
  InputAdornment,
} from '@mui/material';
import {
  EmojiEvents as TrophyIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  GetApp as DownloadIcon,
  Star as StarIcon,
  MilitaryTech as RankIcon,
  Whatshot as HotIcon,
  CalendarToday as CalendarIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { leaderboardService } from '../../services/leaderboard';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

const TabPanel = ({ children, value, index, ...other }) => (
  <div
    role="tabpanel"
    hidden={value !== index}
    id={`leaderboard-tabpanel-${index}`}
    {...other}
  >
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

const Leaderboard = () => {
  const theme = useTheme();
  const [tabValue, setTabValue] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeRange, setTimeRange] = useState('all');

  // Fetch leaderboard data
  const { data: globalData, isLoading: globalLoading } = useQuery({
    queryKey: ['leaderboard', 'global', timeRange],
    queryFn: () => leaderboardService.getGlobalLeaderboard(100),
  });

  const { data: weeklyData, isLoading: weeklyLoading } = useQuery({
    queryKey: ['leaderboard', 'weekly'],
    queryFn: () => leaderboardService.getWeeklyLeaderboard(100),
  });

  const { data: monthlyData, isLoading: monthlyLoading } = useQuery({
    queryKey: ['leaderboard', 'monthly'],
    queryFn: () => leaderboardService.getMonthlyLeaderboard(100),
  });

  const { data: userRank, isLoading: rankLoading } = useQuery({
    queryKey: ['userRank'],
    queryFn: leaderboardService.getMyRank,
  });

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getLeaderboardData = () => {
    switch (tabValue) {
      case 0:
        return globalData?.data || [];
      case 1:
        return weeklyData?.data || [];
      case 2:
        return monthlyData?.data || [];
      default:
        return [];
    }
  };

  const getLoading = () => {
    switch (tabValue) {
      case 0:
        return globalLoading;
      case 1:
        return weeklyLoading;
      case 2:
        return monthlyLoading;
      default:
        return false;
    }
  };

  const filteredData = getLeaderboardData().filter(item =>
    item.user?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedData = filteredData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getRankColor = (rank) => {
    if (rank === 1) return '#FFD700';
    if (rank === 2) return '#C0C0C0';
    if (rank === 3) return '#CD7F32';
    return 'text.secondary';
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  if (getLoading()) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <LoadingSpinner />
      </Box>
    );
  }

  const chartData = getLeaderboardData().slice(0, 10).map((item, index) => ({
    name: item.user?.name?.split(' ')[0] || 'User',
    points: item.total_points,
    rank: index + 1,
  }));

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Leaderboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          See how you rank against other learners
        </Typography>
      </Box>

      {/* User Rank Card */}
      {userRank?.data && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Paper
            sx={{
              p: 3,
              mb: 4,
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
              borderRadius: 3,
            }}
          >
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: 'primary.main',
                      fontSize: 32,
                    }}
                  >
                    {getRankIcon(userRank.data.rank)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      Your Rank
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                      #{userRank.data.rank}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Total Points
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {userRank.data.total_points}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Weekly Points
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {userRank.data.weekly_points}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Percentile
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    Top {userRank.data.percentile}%
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </motion.div>
      )}

      {/* Chart */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
          Top 10 Performers
        </Typography>
        <Box sx={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <RechartsTooltip />
              <Bar dataKey="points" fill={theme.palette.primary.main} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      {/* Tabs and Filters */}
      <Paper sx={{ borderRadius: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="fullWidth"
          >
            <Tab icon={<TrophyIcon />} label="All Time" />
            <Tab icon={<HotIcon />} label="This Week" />
            <Tab icon={<CalendarIcon />} label="This Month" />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Search and Filters */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
            <TextField
              placeholder="Search users..."
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ width: 300 }}
            />
            <Box>
              <Tooltip title="Download CSV">
                <IconButton>
                  <DownloadIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Leaderboard Table */}
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Rank</TableCell>
                  <TableCell>User</TableCell>
                  <TableCell align="right">Points</TableCell>
                  <TableCell align="right">Quizzes</TableCell>
                  <TableCell align="right">Passed</TableCell>
                  <TableCell align="right">Avg. Score</TableCell>
                  <TableCell align="right">Badges</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedData.map((item, index) => (
                  <TableRow
                    key={item.user?.id}
                    sx={{
                      bgcolor: item.user?.id === userRank?.data?.user_id
                        ? alpha(theme.palette.primary.main, 0.1)
                        : 'inherit',
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          sx={{
                            fontWeight: 'bold',
                            color: getRankColor(page * rowsPerPage + index + 1),
                          }}
                        >
                          {getRankIcon(page * rowsPerPage + index + 1)}
                        </Typography>
                        {item.user?.id === userRank?.data?.user_id && (
                          <Chip label="You" size="small" color="primary" />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar src={item.user?.avatar}>
                          {item.user?.name?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            {item.user?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Joined {new Date(item.user?.created_at).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        {item.total_points}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">{item.total_quizzes_attempted}</TableCell>
                    <TableCell align="right">{item.total_quizzes_passed}</TableCell>
                    <TableCell align="right">{item.average_score}%</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                        {item.badges?.slice(0, 3).map((badge, i) => (
                          <Tooltip key={i} title={badge}>
                            <StarIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                          </Tooltip>
                        ))}
                        {item.badges?.length > 3 && (
                          <Typography variant="caption">+{item.badges.length - 3}</Typography>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredData.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Box>
      </Paper>
    </Container>
  );
};

export default Leaderboard;