// Token management
export const getToken = () => {
  return localStorage.getItem('token');
};

export const setToken = (token) => {
  localStorage.setItem('token', token);
};

export const removeToken = () => {
  localStorage.removeItem('token');
};

export const setUser = (user) => {
  localStorage.setItem('user', JSON.stringify(user));
};

export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const removeUser = () => {
  localStorage.removeItem('user'); // Fixed: was 'removeUser' instead of 'removeItem'
};

export const logout = () => {
  removeToken();
  removeUser();
  window.location.href = '/login';
};

export const isAuthenticated = () => {
  const token = getToken();
  return !!token;
};
