import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store/store.ts';
import { fetchMe } from '../store/asyncThunk/userThunk.ts';

// the saved login may hold an old role , so the profile is read again once
export default function useFreshProfile() {
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector((state: RootState) => state.auth.accessToken);

  useEffect(() => {
    if (token) {
      dispatch(fetchMe(token));
    }
  }, [token]);
}
