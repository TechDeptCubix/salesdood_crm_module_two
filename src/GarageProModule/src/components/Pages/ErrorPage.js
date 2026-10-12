import { Link } from "react-router-dom";
import { Home } from "@mui/icons-material";

const ErrorPage = ({ error }) => {
  const status = error?.status;
  const message =
    error?.statusText ||
    error?.message ||
    "Something went wrong.";

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md text-center">
        <h1 className="text-5xl font-bold text-red-500 mb-4">Oops!</h1>

        <p className="text-xl text-gray-700 mb-2">
          {status === 404
            ? "The page you're looking for doesn't exist."
            : "An unexpected error occurred."}
        </p>

        <p className="text-gray-500 mb-6">
          {status
            ? `Error ${status}: ${message}`
            : message}
        </p>

        <div className="flex justify-center">
          <Link
            // to="/"
            to="/gatePassIn"
            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
          >
            <Home fontSize="small" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;