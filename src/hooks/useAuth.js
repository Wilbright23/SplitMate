import { useSelector, useDispatch } from 'react-redux';
import {
  selectCurrentUser,
  selectCurrentUserId,
  selectUsersById,
  selectAllUsers,
  selectCurrency,
} from '../app/selectors';
import {
  loginUser,
  logoutUser,
  registerUser,
  updateProfile,
  updatePassword,
} from '../features/auth/authSlice';

export function useAuth() {
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);
  const currentUserId = useSelector(selectCurrentUserId);
  const usersById = useSelector(selectUsersById);
  const allUsers = useSelector(selectAllUsers);
  const currency = useSelector(selectCurrency);

  return {
    currentUser,
    currentUserId,
    usersById,
    allUsers,
    currency,
    isAuthenticated: Boolean(currentUser),
    login: (userId) => dispatch(loginUser({ userId })),
    logout: () => dispatch(logoutUser()),
    register: (payload) => dispatch(registerUser(payload)),
    updateProfile: (payload) => dispatch(updateProfile(payload)),
    updatePassword: (newPassword) => dispatch(updatePassword({ newPassword })),
  };
}
