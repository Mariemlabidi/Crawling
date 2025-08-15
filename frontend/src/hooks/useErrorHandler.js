import { useState } from 'react';
import { toast } from 'react-toastify';

export const useErrorHandler = () => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAsync = async (asyncFunction, options = {}) => {
    const { 
      successMessage, 
      errorMessage = 'An error occurred',
      showSuccessToast = false 
    } = options;

    setIsLoading(true);
    setError(null);

    try {
      const result = await asyncFunction();
      
      if (showSuccessToast && successMessage) {
        toast.success(successMessage);
      }
      
      setIsLoading(false);
      return result;
    } catch (err) {
      const errorMsg = err.response?.data?.message || errorMessage;
      setError(errorMsg);
      toast.error(errorMsg);
      setIsLoading(false);
      throw err;
    }
  };

  return { error, isLoading, handleAsync, setError };
};