import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  PersonOutline,
  LockOutlined,
  Google,
  Apple,
  Facebook,
} from "@mui/icons-material";

const SignIn: React.FC = () => {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    if (!userId.trim() || !password.trim()) {
      return "Username and password are required";
    }
    return "";
  };

  const handleLogin = async () => {
    setError("");
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      // Try with 'username' field first
      let res = await axios.post(
        "http://127.0.0.1:8000/login",
        {
          username: userId,
          password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      // If 401, try with 'email' field as a fallback
      if (res.status === 401) {
        res = await axios.post(
          "http://127.0.0.1:8000/login",
          {
            email: userId,
            password,
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
      }

      const { access_token, refresh_token, email } = res.data;

      if (rememberMe) {
        localStorage.setItem("access_token", access_token);
        localStorage.setItem("refresh_token", refresh_token);
      } else {
        sessionStorage.setItem("access_token", access_token);
        sessionStorage.setItem("refresh_token", refresh_token);
      }
      
      localStorage.setItem("email", email);

      // Fetch user details using token
      const userRes = await axios.get("http://127.0.0.1:8000/get_user_id", {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      });

      const { user_id, username } = userRes.data;

      // Store user_id explicitly
      localStorage.setItem("user_id", user_id);
      localStorage.setItem(
        "chatUser",
        JSON.stringify({ user_id, email: username })
      );

      navigate("/chatapp", { replace: true });
    } catch (err: any) {
      console.error("Login error:", err);
      if (err.response?.status === 401) {
        setError("Invalid username or password. Please try again.");
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Login failed. Please check your connection and try again.");
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          width: "100%",
          maxWidth: 500,
          p: 4,
          borderRadius: 4,
          backgroundColor: "#ffffff",
          boxShadow: "0px 10px 25px rgba(0, 0, 0, 0.1)",
        }}
      >
        <Box textAlign="center" mb={4}>
          <Typography
            variant="h4"
            component="h1"
            fontWeight="700"
            color="#3a4374"
            gutterBottom
          >
            Welcome back
          </Typography>
          <Typography variant="body1" color="#647196">
            Sign in to continue to your account
          </Typography>
        </Box>

        <Stack spacing={3}>
          {error && (
            <Typography
              color="error"
              variant="body2"
              sx={{
                backgroundColor: "#ffeeee",
                p: 1.5,
                borderRadius: 2,
                textAlign: "center",
              }}
            >
              {error}
            </Typography>
          )}

          <TextField
            fullWidth
            variant="outlined"
            placeholder="Username or Email"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            onKeyDown={handleKeyDown}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonOutline sx={{ color: "#647196" }} />
                </InputAdornment>
              ),
              sx: {
                borderRadius: 3,
                backgroundColor: "#f7f8fd",
                "& fieldset": { border: "none" },
              },
            }}
          />

          <TextField
            fullWidth
            variant="outlined"
            placeholder="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockOutlined sx={{ color: "#647196" }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? (
                      <VisibilityOff sx={{ color: "#647196" }} />
                    ) : (
                      <Visibility sx={{ color: "#647196" }} />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
              sx: {
                borderRadius: 3,
                backgroundColor: "#f7f8fd",
                "& fieldset": { border: "none" },
              },
            }}
          />

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mt: -1 }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  sx={{
                    color: "#647196",
                    "&.Mui-checked": {
                      color: "#4661e6",
                    },
                  }}
                />
              }
              label={
                <Typography variant="body2" color="#647196">
                  Remember me
                </Typography>
              }
            />
            <Link
              href="#"
              variant="body2"
              color="#4661e6"
              fontWeight="500"
              underline="hover"
            >
              Forgot password?
            </Link>
          </Box>

          <Button
            fullWidth
            variant="contained"
            onClick={handleLogin}
            sx={{
              py: 1.5,
              borderRadius: 3,
              backgroundColor: "#4661e6",
              color: "#ffffff",
              fontWeight: "bold",
              fontSize: 16,
              textTransform: "none",
              "&:hover": {
                backgroundColor: "#7a91f7",
              },
            }}
          >
            Sign In
          </Button>

          <Divider sx={{ color: "#647196" }}>or continue with</Divider>

          <Stack direction="row" spacing={2} justifyContent="center">
            <IconButton
              sx={{
                border: "1px solid #e2e8f0",
                borderRadius: 2,
                "&:hover": { backgroundColor: "#f7f8fd" },
              }}
            >
              <Google sx={{ color: "#DB4437" }} />
            </IconButton>
            <IconButton
              sx={{
                border: "1px solid #e2e8f0",
                borderRadius: 2,
                "&:hover": { backgroundColor: "#f7f8fd" },
              }}
            >
              <Apple sx={{ color: "#000000" }} />
            </IconButton>
            <IconButton
              sx={{
                border: "1px solid #e2e8f0",
                borderRadius: 2,
                "&:hover": { backgroundColor: "#f7f8fd" },
              }}
            >
              <Facebook sx={{ color: "#4267B2" }} />
            </IconButton>
          </Stack>

          <Box textAlign="center" mt={2}>
            <Typography variant="body2" color="#647196">
              Don't have an account?{" "}
              <Link
                href="/signup"
                color="#4661e6"
                fontWeight="600"
                underline="hover"
              >
                Sign up
              </Link>
            </Typography>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
};

export default SignIn;