import React, { useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  Link,
  Paper,
  useTheme,
  useMediaQuery,
  Divider,
  Stack,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  MailOutline,
  LockOutlined,
  PersonOutline,
  Google,
  Apple,
  Facebook,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const SignUp: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [emailError, setEmailError] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [agree, setAgree] = useState(false);
  const [agreeError, setAgreeError] = useState("");

  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const validateInputs = () => {
    let valid = true;
    setEmailError("");
    setUsernameError("");
    setPasswordError("");
    setConfirmError("");
    setAgreeError("");

    const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
    if (!email) {
      setEmailError("Email is required");
      valid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      valid = false;
    }

    if (!username) {
      setUsernameError("Username is required");
      valid = false;
    } else if (username.length < 3) {
      setUsernameError("Username must be at least 3 characters");
      valid = false;
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;
    if (!password) {
      setPasswordError("Password is required");
      valid = false;
    } else if (!passwordRegex.test(password)) {
      setPasswordError(
        "Password must have at least 6 characters with uppercase, lowercase, number and special character"
      );
      valid = false;
    }

    if (!confirm) {
      setConfirmError("Please confirm your password");
      valid = false;
    } else if (password !== confirm) {
      setConfirmError("Passwords don't match");
      valid = false;
    }

    if (!agree) {
      setAgreeError("You must agree to the terms and privacy policy");
      valid = false;
    }

    return valid;
  };

  const handleSignUp = async () => {
    if (!validateInputs()) return;

    try {
      const res = await axios.post("http://localhost:8000/register", {
        username,
        email,
        password,
      });

      const token = res.data.access_token;
      localStorage.setItem("access_token", token);

      const userData = await axios.get("http://localhost:8000/get_user_id", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const userId = userData.data.user_id;
      const userName = userData.data.username;

      localStorage.setItem("user_id", userId);
      localStorage.setItem("username", userName);

      navigate("/signin");
    } catch (err: any) {
      if (err.response && err.response.data.detail) {
        const detail = err.response.data.detail;
        if (detail.includes("email")) setEmailError(detail);
        else if (detail.includes("Username")) setUsernameError(detail);
        else console.error("Signup error", detail);
      } else {
        console.error("Signup error", err);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSignUp();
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
      onKeyDown={handleKeyPress}
    >
      <Paper
        elevation={isMobile ? 0 : 6}
        sx={{
          width: "100%",
          maxWidth: 500,
          p: isMobile ? 3 : 4,
          borderRadius: 4,
          background: isMobile ? "transparent" : "#ffffff",
          boxShadow: isMobile ? "none" : "0px 10px 25px rgba(0, 0, 0, 0.1)",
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
            Create your account
          </Typography>
          <Typography variant="body1" color="#647196">
            Join our community today
          </Typography>
        </Box>

        <Stack spacing={3}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={!!usernameError}
            helperText={usernameError}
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
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={!!emailError}
            helperText={emailError}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MailOutline sx={{ color: "#647196" }} />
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
            error={!!passwordError}
            helperText={passwordError}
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

          <TextField
            fullWidth
            variant="outlined"
            placeholder="Confirm password"
            type={showConfirm ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={!!confirmError}
            helperText={confirmError}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockOutlined sx={{ color: "#647196" }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirm(!showConfirm)}
                    edge="end"
                  >
                    {showConfirm ? (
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

          <FormControlLabel
            control={
              <Checkbox
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                sx={{
                  color: "#647196",
                  "&.Mui-checked": {
                    color: "#4661e6",
                  },
                }}
              />
            }
            label={
              <Typography variant="body2" color="#647196" marginTop={1.5}>
                I agree to the{" "}
                <Link href="#" color="#4661e6" underline="hover">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="#" color="#4661e6" underline="hover">
                  Privacy Policy
                </Link>
              </Typography>
            }
            sx={{ alignItems: "flex-start" }}
          />
          {agreeError && (
            <Typography color="error" variant="caption">
              {agreeError}
            </Typography>
          )}

          <Button
            fullWidth
            variant="contained"
            onClick={handleSignUp}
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
            Sign Up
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
              Already have an account?{" "}
              <Link
                href="/signin"
                color="#4661e6"
                fontWeight="600"
                underline="hover"
              >
                Sign in
              </Link>
            </Typography>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
};

export default SignUp;