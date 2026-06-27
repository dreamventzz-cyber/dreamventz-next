import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { selectLoggedInUser, selectUserChecked } from '../UserLogin/authSlice';

function Protected({ children }) {
  const userChecked = useSelector(selectUserChecked);
  const user = useSelector(selectLoggedInUser);
  const location = useLocation();

  // If user check is complete and no user exists, redirect to login
  if (userChecked && !user) {
    return <Navigate to="/userlogin" state={{ from: location.pathname + location.search }} replace={true}></Navigate>;
  }
  
  // If user exists or check is not complete, render children
  return children;
}

export default Protected;