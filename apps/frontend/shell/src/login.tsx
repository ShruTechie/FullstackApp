import { useLocation } from "react-router-dom";

const Login = () => {
  const location = useLocation();
  const email = location.state?.email || "";

  return (
    <div>
      <h2>Login</h2>

      <input
        type="email"
        defaultValue={email}
        placeholder="Email"
      />

      <input
        type="password"
        placeholder="Password"
      />

      <button>Login</button>
    </div>
  );
};

export default Login;