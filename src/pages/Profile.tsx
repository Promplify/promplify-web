import { Navigate } from "react-router-dom";

export default function Profile() {
  return <Navigate to="/settings?tab=profile" replace />;
}
