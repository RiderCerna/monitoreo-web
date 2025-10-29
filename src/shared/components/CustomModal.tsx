"use client";
import React, { useState } from "react";
import {
  Modal,
  Box,
  Typography,
  Button,
  Backdrop,
  Fade,
  CircularProgress,
  IconButton,
  DialogContent,
  useTheme,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

type CustomModalProps = {
  isOpen: boolean;
  closeModal: () => void;
  action: () => Promise<void> | void;
  width?: string | number;
  children?: React.ReactNode;
  title: string;
  cerrarAlGuardar?: boolean;
  textButtons?: { confirm: string; denied: string };
  validButton?: { confirm: boolean; denied: boolean };
  loadingText?: string;
  maxHeight?: string | number;
  showDivider?: boolean;
};

export const CustomModal = ({
  isOpen,
  closeModal,
  action,
  width = 420,
  children,
  title,
  cerrarAlGuardar = false,
  textButtons = { confirm: "Guardar", denied: "Cancelar" },
  validButton = { confirm: true, denied: true },
  loadingText = "Procesando...",
  maxHeight = 500,
  showDivider = true,
}: CustomModalProps) => {
  const [loading, setLoading] = useState(false);
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const handleAction = async () => {
    setLoading(true);
    try {
      await action();
      if (cerrarAlGuardar) closeModal();
    } catch (e: unknown) {
      if (e instanceof Error) {
        console.error("No se pudo ejecutar la accion", e.message);
      } else {
        console.error("No se pudo ejecutar la accion", e);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={!loading ? closeModal : undefined}
      closeAfterTransition
      slots={{ backdrop: Backdrop }}
      slotProps={{
        backdrop: {
          timeout: 350,
          sx: {
            backgroundColor: isDark
              ? "rgba(14, 22, 35, 0.76)"
              : "rgba(31, 31, 31, 0.46)",
            backdropFilter: "blur(2.5px)",
          },
        },
      }}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1300,
      }}
    >
      <Fade in={isOpen}>
        <Box
          sx={{
            width: { xs: "97%", sm: width },
            maxWidth: "96vw",
            bgcolor: isDark ? "background.default" : "background.paper",
            borderRadius: 1,
            boxShadow: isDark
              ? "0 6px 32px 0 #20355a55"
              : "0 10px 32px 0 #f6682f22",
            border: isDark
              ? "1.2px solid #233059"
              : "1.2px solid #e5eaf0",
            outline: "none",
            transform: "translateZ(0)",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              px: 3,
              py: 2.2,
              bgcolor: isDark ? "#172339" : "#f7fafc",
              borderBottom: showDivider ? `1.5px solid ${isDark ? "#25345a" : "#e3e6ed"}` : "none",
              minHeight: 56,
            }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              color={isDark ? "#ffa726" : theme.palette.primary.main}
              sx={{
                letterSpacing: 0.4,
                fontSize: 20,
                lineHeight: 1.22,
                pr: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </Typography>
            <IconButton
              onClick={closeModal}
              disabled={loading}
              sx={{
                color: isDark ? "#ffd580" : theme.palette.primary.main,
                background: isDark
                  ? "rgba(255,183,77,0.07)"
                  : "rgba(30,57,88,0.06)",
                "&:hover": {
                  background: isDark
                    ? "rgba(255,183,77,0.19)"
                    : "rgba(30,57,88,0.13)",
                  color: isDark ? "#fff3e0" : theme.palette.secondary.main,
                },
                borderRadius: 2,
                ml: 1,
                transition: "background .2s,color .15s",
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Body */}
          <DialogContent
            sx={{
              p: 3,
              maxHeight: maxHeight,
              overflowY: "auto",
              bgcolor: isDark ? "background.default" : "#fff",
              "&::-webkit-scrollbar": { width: "7px" },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: isDark
                  ? "#ffa72622"
                  : "rgba(30,57,88,0.09)",
                borderRadius: "4px",
              },
              fontSize: 16.2,
            }}
          >
            {children}
          </DialogContent>

          {/* Divider */}
          {showDivider && <Divider sx={{ mx: 2, borderColor: "#ffe0b2" }} />}

          {/* Footer */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              px: 3,
              py: 2,
              bgcolor: isDark ? "#1b2435" : "#f9fafc",
              borderBottomLeftRadius: 3,
              borderBottomRightRadius: 3,
              borderTop: showDivider ? `1.5px solid ${isDark ? "#25345a" : "#e3e6ed"}` : "none",
              minHeight: 60,
            }}
          >
            {validButton?.denied && (
              <Button
                variant="outlined"
                color={isDark ? "warning" : "inherit"}
                onClick={closeModal}
                disabled={loading}
                sx={{
                  textTransform: "none",
                  fontSize: 15,
                  fontWeight: 700,
                  minWidth: 108,
                  borderColor: isDark ? "#ffa726" : "#e0e0e0",
                  color: isDark ? "#ffa726" : "text.secondary",
                  background: isDark ? "rgba(255,183,77,0.07)" : "none",
                  "&:hover": {
                    borderColor: "#ffa726",
                    background: isDark
                      ? "rgba(255,183,77,0.19)"
                      : "rgba(246,104,47,0.07)",
                    color: "#fff",
                  },
                }}
              >
                {textButtons.denied}
              </Button>
            )}
            {validButton?.confirm && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleAction}
                disabled={loading}
                sx={{
                  textTransform: "none",
                  fontSize: 15,
                  fontWeight: 700,
                  minWidth: 108,
                  borderRadius: 2,
                  boxShadow: isDark
                    ? "0 2px 16px #ffa72633"
                    : "0 2px 10px #f6682f11",
                  background: theme.palette.primary.main,
                  "&:hover": {
                    background: theme.palette.primary.dark,
                  },
                  transition: "background .18s, box-shadow .18s",
                }}
              >
                {loading ? (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CircularProgress size={20} sx={{ color: "#fff" }} />
                    {loadingText}
                  </Box>
                ) : (
                  textButtons.confirm
                )}
              </Button>
            )}
          </Box>
        </Box>
      </Fade>
    </Modal>
  );
};
