"use client";

import {
  TextField,
  IconButton,
  InputAdornment,
  Button,
  Box,
  Paper,
  useMediaQuery,
  Typography,
  Snackbar,
  useTheme,
  Stack,
  Alert,
  CircularProgress,
} from "@mui/material";
import { Visibility, VisibilityOff, Person, Lock } from "@mui/icons-material";
import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import { useLogin } from "@/shared/hooks/useLogin";
import { Loading } from "@/shared/components/Loading";

interface LoginHook {
  mostrarLoading: boolean;
  ingresar: (e: React.FormEvent<HTMLFormElement>) => void;
  user: string;
  password: string;
  setUser: (u: string) => void;
  setPassword: (p: string) => void;
  inputUsuario: React.RefObject<HTMLInputElement>;
  error?: string;
  mensajeError?: string;
}

export default function LoginPage() {
  const login = useLogin() as LoginHook;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [open, setOpen] = useState(false);

  const disabledSubmit = useMemo(
    () => login.mostrarLoading || !login.user?.trim() || !login.password?.trim(),
    [login.mostrarLoading, login.user, login.password]
  );

  const handleTogglePassword = useCallback(() => {
    setMostrarContrasena((prev) => !prev);
  }, []);

  const handleMouseDownPassword = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  const handleContact = useCallback(() => setOpen(true), []);
  const handleCloseSnack = useCallback(() => setOpen(false), []);

  return (
    <Box
      component="main"
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        px: 2,
        py: 4,
        position: "relative",
        overflow: "hidden",
        bgcolor: theme.palette.background.default,
      }}
    >
      {login.mostrarLoading && <Loading />}

      <Paper
        elevation={theme.palette.mode === "dark" ? 12 : 8}
        sx={{
          width: "100%",
          maxWidth: 440,
          borderRadius: 3,
          px: { xs: 3, sm: 4 },
          py: { xs: 3, sm: 4 },
          backdropFilter: "blur(12px)",
          position: "relative",
          zIndex: 1,
        }}
      >
        <Stack spacing={3}>
          <Box sx={{ display: "grid", placeItems: "center", mt: 1 }}>
            <Image
              src="/images/logoPrometheus.fw.png"
              width={isMobile ? 120 : 140}
              height={isMobile ? 160 : 180}
              alt="Logo Prometheus"
              priority
              style={{ objectFit: "contain" }}
            />
          </Box>

          <Box textAlign="center">
            <Typography
              variant={isMobile ? "h6" : "h5"}
              fontWeight={800}
              sx={{
                letterSpacing: 1.1,
                textTransform: "uppercase",
                color: theme.palette.primary.main,
              }}
            >
              Iniciar sesión
            </Typography>
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
              Ingresa tus credenciales para continuar
            </Typography>
          </Box>

          {login.error || login.mensajeError ? (
            <Alert severity="error">{login.mensajeError ?? login.error}</Alert>
          ) : null}

          <Box
            component="form"
            noValidate
            autoComplete="on"
            onSubmit={login.ingresar}
          >
            <Stack spacing={2.25}>
              <TextField
                fullWidth
                required
                inputRef={login.inputUsuario}
                label="Usuario"
                autoComplete="username"
                value={login.user}
                onChange={(e) => login.setUser(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: theme.palette.primary.main }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                required
                label="Contraseña"
                type={mostrarContrasena ? "text" : "password"}
                autoComplete="current-password"
                value={login.password}
                onChange={(e) => login.setPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: theme.palette.primary.main }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
                        onClick={handleTogglePassword}
                        onMouseDown={handleMouseDownPassword}
                        edge="end"
                        sx={{ color: theme.palette.primary.main }}
                      >
                        {mostrarContrasena ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                fullWidth
                size="large"
                variant="contained"
                disabled={disabledSubmit}
              >
                {login.mostrarLoading ? (
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <CircularProgress size={20} thickness={5} />
                    <span>Ingresando…</span>
                  </Stack>
                ) : (
                  "Ingresar"
                )}
              </Button>

              <Button
                type="button"
                fullWidth
                variant="outlined"
                onClick={handleContact}
              >
                Contáctanos
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Paper>

      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={handleCloseSnack}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        message="Pronto habilitaremos esta opción de contacto"
      />
    </Box>
  );
}
