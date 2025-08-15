export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export const isTokenExpiredError = (error) => {
  return error.response?.status === 401 || 
         error.response?.data?.message?.includes('token');
};

export const isNetworkError = (error) => {
  return !error.response && error.request;
};