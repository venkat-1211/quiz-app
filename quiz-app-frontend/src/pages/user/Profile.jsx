import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Avatar,
  Button,
  TextField,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Switch,
  FormControlLabel,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tab,
  Tabs,
  useTheme,
  alpha,
  Container,
  Badge,
  Tooltip,
  Card,
  CardContent,
  LinearProgress,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  PhotoCamera as PhotoCameraIcon,
  VpnKey as PasswordIcon,
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  Language as LanguageIcon,
  Delete as DeleteIcon,
  GitHub as GitHubIcon,
  Google as GoogleIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  LinkedIn as LinkedInIcon,
  School as SchoolIcon,
  EmojiEvents as TrophyIcon,
  Timer as TimerIcon,
  TrendingUp as TrendingUpIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../../services/user';
import { leaderboardService } from '../../services/leaderboard';
import { authService } from '../../services/auth';
import { updateProfile } from '../../store/slices/authSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const TabPanel = ({ children, value, index, ...other }) => (
  <div
    role="tabpanel"
    hidden={value !== index}
    id={`profile-tabpanel-${index}`}
    {...other}
  >
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

const Profile = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { user } = useSelector((state) => state.auth);
  
  const [tabValue, setTabValue] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({});
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [notifications, setNotifications] = useState({
    email_notifications: true,
    quiz_reminders: true,
    achievement_alerts: true,
    newsletter: false,
  });

  // Fetch user statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats', user?.id],
    queryFn: () => leaderboardService.getMyStatistics(),
  });

  // Fetch user achievements
  const { data: achievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ['userAchievements', user?.id],
    queryFn: () => leaderboardService.getMyAchievements(),
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data) => userService.updateProfile(data),
    onSuccess: (data) => {
      dispatch(updateProfile(data.data));
      setIsEditing(false);
      toast.success('Profile updated successfully');
      queryClient.invalidateQueries(['userStats']);
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update profile');
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: (data) => authService.changePassword(data),
    onSuccess: () => {
      setShowPasswordDialog(false);
      setPasswordData({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
      });
      toast.success('Password changed successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to change password');
    },
  });

  // Delete account mutation
  const deleteAccountMutation = useMutation({
    mutationFn: () => userService.deleteAccount(),
    onSuccess: () => {
      localStorage.removeItem('token');
      navigate('/login');
      toast.success('Account deleted successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete account');
    },
  });

  useEffect(() => {
    if (user) {
      setEditedUser({
        name: user.name,
        email: user.email,
        bio: user.bio || '',
        location: user.location || '',
        website: user.website || '',
        social_links: user.social_links || {},
      });
    }
  }, [user]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setEditedUser({
        name: user.name,
        email: user.email,
        bio: user.bio || '',
        location: user.location || '',
        website: user.website || '',
        social_links: user.social_links || {},
      });
    }
    setIsEditing(!isEditing);
  };

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(editedUser);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedUser(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleChangePassword = () => {
    if (passwordData.new_password !== passwordData.new_password_confirmation) {
      toast.error('Passwords do not match');
      return;
    }
    changePasswordMutation.mutate(passwordData);
  };

  const handleDeleteAccount = () => {
    deleteAccountMutation.mutate();
  };

  const handleNotificationChange = (event) => {
    setNotifications({
      ...notifications,
      [event.target.name]: event.target.checked,
    });
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('avatar', file);
      updateProfileMutation.mutate(formData);
    }
  };

  if (statsLoading || achievementsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <LoadingSpinner />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Profile Header */}
      <Paper
        sx={{
          p: 4,
          mb: 4,
          borderRadius: 4,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
        }}
      >
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={
                <Tooltip title="Change Avatar">
                  <IconButton
                    component="label"
                    sx={{
                      bgcolor: 'primary.main',
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                  >
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={handleAvatarChange}
                    />
                    <PhotoCameraIcon sx={{ color: 'white', fontSize: 20 }} />
                  </IconButton>
                </Tooltip>
              }
            >
              <Avatar
                src={user?.avatar}
                sx={{
                  width: 150,
                  height: 150,
                  border: `4px solid ${theme.palette.primary.main}`,
                  boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
                }}
              >
                {user?.name?.charAt(0)}
              </Avatar>
            </Badge>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              {isEditing ? (
                <TextField
                  name="name"
                  value={editedUser.name}
                  onChange={handleInputChange}
                  variant="outlined"
                  size="small"
                  sx={{ width: 300 }}
                />
              ) : (
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {user?.name}
                </Typography>
              )}
              <Chip
                icon={<TrophyIcon />}
                label={`Level ${stats?.data?.level || 1}`}
                color="primary"
                size="small"
              />
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <EmailIcon fontSize="small" color="action" />
              {isEditing ? (
                <TextField
                  name="email"
                  value={editedUser.email}
                  onChange={handleInputChange}
                  variant="outlined"
                  size="small"
                  type="email"
                />
              ) : (
                <Typography variant="body1">{user?.email}</Typography>
              )}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CalendarIcon fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                Joined {format(new Date(user?.created_at), 'MMMM yyyy')}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={3} sx={{ textAlign: 'right' }}>
            {isEditing ? (
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveProfile}
                  disabled={updateProfileMutation.isLoading}
                >
                  Save
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={handleEditToggle}
                >
                  Cancel
                </Button>
              </Box>
            ) : (
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                onClick={handleEditToggle}
              >
                Edit Profile
              </Button>
            )}
          </Grid>
        </Grid>
      </Paper>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.light' }}>
                    <SchoolIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {stats?.data?.total_quizzes_attempted || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Quizzes Taken
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'success.light' }}>
                    <TrophyIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {stats?.data?.total_quizzes_passed || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Quizzes Passed
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'warning.light' }}>
                    <StarIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {stats?.data?.total_points || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Points
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'info.light' }}>
                    <TrendingUpIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                      {stats?.data?.average_score?.toFixed(1)}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Average Score
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ borderRadius: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '1rem',
            },
          }}
        >
          <Tab icon={<PersonIcon />} label="Profile Info" />
          <Tab icon={<TrophyIcon />} label="Achievements" />
          <Tab icon={<NotificationsIcon />} label="Notifications" />
          <Tab icon={<SecurityIcon />} label="Security" />
        </Tabs>

        {/* Profile Info Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Personal Information
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <PersonIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Full Name"
                    secondary={isEditing ? (
                      <TextField
                        name="name"
                        value={editedUser.name}
                        onChange={handleInputChange}
                        fullWidth
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    ) : (
                      user?.name
                    )}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <EmailIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Email"
                    secondary={isEditing ? (
                      <TextField
                        name="email"
                        value={editedUser.email}
                        onChange={handleInputChange}
                        fullWidth
                        size="small"
                        type="email"
                        sx={{ mt: 1 }}
                      />
                    ) : (
                      user?.email
                    )}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <SchoolIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Bio"
                    secondary={isEditing ? (
                      <TextField
                        name="bio"
                        value={editedUser.bio}
                        onChange={handleInputChange}
                        fullWidth
                        multiline
                        rows={3}
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    ) : (
                      user?.bio || 'No bio provided'
                    )}
                  />
                </ListItem>
              </List>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Additional Information
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <LanguageIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Location"
                    secondary={isEditing ? (
                      <TextField
                        name="location"
                        value={editedUser.location}
                        onChange={handleInputChange}
                        fullWidth
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    ) : (
                      user?.location || 'Not specified'
                    )}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <LanguageIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Website"
                    secondary={isEditing ? (
                      <TextField
                        name="website"
                        value={editedUser.website}
                        onChange={handleInputChange}
                        fullWidth
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    ) : (
                      user?.website || 'Not specified'
                    )}
                  />
                </ListItem>
              </List>

              <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
                Social Links
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <GitHubIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="GitHub"
                    secondary={isEditing ? (
                      <TextField
                        name="social_links.github"
                        value={editedUser.social_links?.github || ''}
                        onChange={(e) => setEditedUser({
                          ...editedUser,
                          social_links: { ...editedUser.social_links, github: e.target.value }
                        })}
                        fullWidth
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    ) : (
                      user?.social_links?.github || 'Not connected'
                    )}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <TwitterIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Twitter"
                    secondary={isEditing ? (
                      <TextField
                        name="social_links.twitter"
                        value={editedUser.social_links?.twitter || ''}
                        onChange={(e) => setEditedUser({
                          ...editedUser,
                          social_links: { ...editedUser.social_links, twitter: e.target.value }
                        })}
                        fullWidth
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    ) : (
                      user?.social_links?.twitter || 'Not connected'
                    )}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <LinkedInIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="LinkedIn"
                    secondary={isEditing ? (
                      <TextField
                        name="social_links.linkedin"
                        value={editedUser.social_links?.linkedin || ''}
                        onChange={(e) => setEditedUser({
                          ...editedUser,
                          social_links: { ...editedUser.social_links, linkedin: e.target.value }
                        })}
                        fullWidth
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    ) : (
                      user?.social_links?.linkedin || 'Not connected'
                    )}
                  />
                </ListItem>
              </List>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Achievements Tab */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            {achievements?.data?.map((achievement, index) => (
              <Grid item xs={12} sm={6} md={4} key={achievement.id}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Paper
                    sx={{
                      p: 3,
                      textAlign: 'center',
                      opacity: achievement.earned ? 1 : 0.5,
                      background: achievement.earned
                        ? `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.1)} 0%, ${alpha(theme.palette.warning.main, 0.2)} 100%)`
                        : 'none',
                      border: achievement.earned ? `1px solid ${alpha(theme.palette.warning.main, 0.3)}` : '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Typography variant="h2" sx={{ mb: 2 }}>
                      {achievement.icon}
                    </Typography>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                      {achievement.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {achievement.description}
                    </Typography>
                    {!achievement.earned && achievement.progress > 0 && (
                      <Box>
                        <LinearProgress
                          variant="determinate"
                          value={achievement.progress}
                          sx={{ height: 6, borderRadius: 3, mb: 1 }}
                        />
                        <Typography variant="caption">
                          {achievement.progress}% Complete
                        </Typography>
                      </Box>
                    )}
                    {achievement.earned && (
                      <Chip
                        label="Earned"
                        color="success"
                        size="small"
                        icon={<TrophyIcon />}
                      />
                    )}
                  </Paper>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        {/* Notifications Tab */}
        <TabPanel value={tabValue} index={2}>
          <List>
            <ListItem>
              <ListItemIcon>
                <NotificationsIcon />
              </ListItemIcon>
              <ListItemText
                primary="Email Notifications"
                secondary="Receive email notifications about your activity"
              />
              <ListItemSecondaryAction>
                <Switch
                  name="email_notifications"
                  checked={notifications.email_notifications}
                  onChange={handleNotificationChange}
                />
              </ListItemSecondaryAction>
            </ListItem>
            <Divider />
            <ListItem>
              <ListItemIcon>
                <TimerIcon />
              </ListItemIcon>
              <ListItemText
                primary="Quiz Reminders"
                secondary="Get reminders about incomplete quizzes"
              />
              <ListItemSecondaryAction>
                <Switch
                  name="quiz_reminders"
                  checked={notifications.quiz_reminders}
                  onChange={handleNotificationChange}
                />
              </ListItemSecondaryAction>
            </ListItem>
            <Divider />
            <ListItem>
              <ListItemIcon>
                <TrophyIcon />
              </ListItemIcon>
              <ListItemText
                primary="Achievement Alerts"
                secondary="Get notified when you earn new achievements"
              />
              <ListItemSecondaryAction>
                <Switch
                  name="achievement_alerts"
                  checked={notifications.achievement_alerts}
                  onChange={handleNotificationChange}
                />
              </ListItemSecondaryAction>
            </ListItem>
            <Divider />
            <ListItem>
              <ListItemIcon>
                <EmailIcon />
              </ListItemIcon>
              <ListItemText
                primary="Newsletter"
                secondary="Receive our monthly newsletter with tips and updates"
              />
              <ListItemSecondaryAction>
                <Switch
                  name="newsletter"
                  checked={notifications.newsletter}
                  onChange={handleNotificationChange}
                />
              </ListItemSecondaryAction>
            </ListItem>
          </List>
        </TabPanel>

        {/* Security Tab */}
        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Password
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<PasswordIcon />}
                  onClick={() => setShowPasswordDialog(true)}
                >
                  Change Password
                </Button>
              </Paper>
            </Grid>
            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: 'error.main' }}>
                  Danger Zone
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Once you delete your account, there is no going back. Please be certain.
                </Typography>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={() => setShowDeleteDialog(true)}
                >
                  Delete Account
                </Button>
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>

      {/* Change Password Dialog */}
      <Dialog
        open={showPasswordDialog}
        onClose={() => setShowPasswordDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            type="password"
            label="Current Password"
            name="current_password"
            value={passwordData.current_password}
            onChange={handlePasswordChange}
            margin="normal"
          />
          <TextField
            fullWidth
            type="password"
            label="New Password"
            name="new_password"
            value={passwordData.new_password}
            onChange={handlePasswordChange}
            margin="normal"
          />
          <TextField
            fullWidth
            type="password"
            label="Confirm New Password"
            name="new_password_confirmation"
            value={passwordData.new_password_confirmation}
            onChange={handlePasswordChange}
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowPasswordDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleChangePassword}
            disabled={changePasswordMutation.isLoading}
          >
            Change Password
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ color: 'error.main' }}>Delete Account</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete your account? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteAccount}
            disabled={deleteAccountMutation.isLoading}
          >
            Delete Account
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Profile;