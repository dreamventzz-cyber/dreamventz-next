import React from "react";
import { useSelector } from "react-redux";
import { selectLoggedInUser, selectUserChecked } from "../../component/UserLogin/authSlice";
import { Navigate, useLocation } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  const user = useSelector(selectLoggedInUser);
  const userChecked = useSelector(selectUserChecked);
  const location = useLocation();

  if (!userChecked) {
    return (
      <div className="text-center">
        <span className="loading loading-dots loading-lg"></span>
      </div>
    );
  }

  if (user) {
    return children;
  }
  return <Navigate state={{ from: location.pathname }} to="/userlogin" />;
};

export default PrivateRoute;
