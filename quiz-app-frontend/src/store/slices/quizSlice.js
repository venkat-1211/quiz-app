import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { quizService } from '../../services/quiz'

export const fetchQuizzes = createAsyncThunk(
  'quiz/fetchQuizzes',
  async (params, { rejectWithValue }) => {
    try {
      const response = await quizService.getPublishedQuizzes(params)
      return response
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch quizzes')
    }
  }
)

export const fetchQuizBySlug = createAsyncThunk(
  'quiz/fetchQuizBySlug',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await quizService.getQuizBySlug(slug)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch quiz')
    }
  }
)

const initialState = {
  quizzes: [],
  currentQuiz: null,
  pagination: {
    currentPage: 1,
    lastPage: 1,
    perPage: 15,
    total: 0,
  },
  filters: {
    category: null,
    difficulty: null,
    search: '',
  },
  isLoading: false,
  error: null,
}

const quizSlice = createSlice({
  name: 'quiz',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: (state) => {
      state.filters = {
        category: null,
        difficulty: null,
        search: '',
      }
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Quizzes
      .addCase(fetchQuizzes.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchQuizzes.fulfilled, (state, action) => {
        state.isLoading = false
        state.quizzes = action.payload.data
        state.pagination = {
          currentPage: action.payload.meta.current_page,
          lastPage: action.payload.meta.last_page,
          perPage: action.payload.meta.per_page,
          total: action.payload.meta.total,
        }
      })
      .addCase(fetchQuizzes.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Fetch Quiz By Slug
      .addCase(fetchQuizBySlug.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchQuizBySlug.fulfilled, (state, action) => {
        state.isLoading = false
        state.currentQuiz = action.payload
      })
      .addCase(fetchQuizBySlug.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
  },
})

export const { setFilters, clearFilters, clearError } = quizSlice.actions
export default quizSlice.reducer