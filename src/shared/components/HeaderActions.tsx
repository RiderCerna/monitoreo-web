"use client";
import React, { useState } from "react";
import {
  Box,
  Stack,
  Button,
  TextField,
  Typography,
  InputAdornment,
  useMediaQuery,
  useTheme,
  Fade,
  IconButton,
  Drawer,
  Tooltip,
  Chip,
  Divider,
  Fab,
  Zoom,
} from "@mui/material";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";
import FileDownloadIcon from "@mui/icons-material/FileDownload";

export const HeaderActions = ({
  title,
  search,
  setSearch,
  onNewClick,
  searchPlaceholder,
  filters = [],
  filterOptions = {},
  onFilterChange,
  onSort,
  onExportExcel,
  onExportPdf,
}: {
  title: string;
  search: string;
  setSearch: (value: string) => void;
  onNewClick: () => void;
  searchPlaceholder?: string;
  filters?: { label: string; key: string }[];
  filterOptions?: Record<string, { value: string | number; label: string }[]>;
  onFilterChange?: (filtros: Record<string, string | number | null>) => void;
  onSort?: () => void;
  onExportExcel?: () => void;
  onExportPdf?: () => void;
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isMobile = useMediaQuery("(max-width:600px)");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterState, setFilterState] = useState<Record<string, string | number | null>>({});

  const handleFilterChange = (key: string, value: string | number | null) => {
    const nuevo = { ...filterState, [key]: value === filterState[key] ? null : value };
    setFilterState(nuevo);
    if (onFilterChange) onFilterChange(nuevo);
  };
  const removeFilter = (key: string) => {
    handleFilterChange(key, null);
  };

  return (
    <>
      <Fade in timeout={350}>
        <Box
          sx={{
            px: { xs: 1.2, sm: 2 },
            py: { xs: 1.2, sm: 2 },
            mb: { xs: 1.2, sm: 2 },
            boxShadow: theme.shadows[isDark ? 10 : 2],
            borderRadius: theme.shape.borderRadius,
            backgroundColor: theme.palette.background.paper,
            border: `1.5px solid ${theme.palette.divider}`,
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems="center"
            justifyContent="space-between"
            spacing={isMobile ? 1.4 : 2}
            width="100%"
          >
            {/* Título */}
            <Typography
              variant={isMobile ? "h6" : "h5"}
              fontWeight="bold"
              sx={{
                color: theme.palette.text.primary,
                letterSpacing: 0.4,
                lineHeight: 1.18,
                px: { xs: 0.2, sm: 1 },
                pt: { xs: 0.5, sm: 0 },
                fontSize: { xs: 18, sm: 25 },
                flex: 2,
                textAlign: { xs: "center", sm: "left" },
              }}
            >
              {title}
            </Typography>

            {/* Filtros y acciones */}
            <Stack
              direction={isMobile ? "column" : "row"}
              alignItems="center"
              flex={3}
              spacing={isMobile ? 1.1 : 1.6}
              justifyContent="flex-end"
              sx={{ width: "100%" }}
            >
              {/* Buscador */}
              <TextField
                variant="outlined"
                placeholder={searchPlaceholder || "Buscar..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 22, color: theme.palette.primary.main }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  width: { xs: "90%", sm: 220, md: 260 },
                  bgcolor: theme.palette.background.default,
                  borderRadius: theme.shape.borderRadius,
                  "& .MuiOutlinedInput-root": {
                    fontSize: { xs: 14, sm: 16 },
                    "& fieldset": { borderColor: theme.palette.primary.light },
                    "&:hover fieldset": { borderColor: theme.palette.primary.main },
                    "&.Mui-focused fieldset": { borderColor: theme.palette.primary.main },
                    backgroundColor: theme.palette.background.paper,
                    transition: "border-color 0.18s",
                  },
                  "& input": { color: theme.palette.text.primary },
                }}
              />

              {/* Acciones */}
              <Stack direction="row" spacing={1} alignItems="center">
                {filters.length > 0 && (
                  <Tooltip title="Filtrar">
                    <IconButton color="primary" onClick={() => setDrawerOpen(true)}>
                      <FilterListIcon />
                    </IconButton>
                  </Tooltip>
                )}
                {onSort && (
                  <Tooltip title="Ordenar">
                    <IconButton color="primary" onClick={onSort}>
                      <SortIcon />
                    </IconButton>
                  </Tooltip>
                )}
                {onExportExcel && (
                  <Tooltip title="Descargar Excel">
                    <IconButton color="success" onClick={onExportExcel}>
                      <FileDownloadIcon />
                    </IconButton>
                  </Tooltip>
                )}
                {onExportPdf && (
                  <Tooltip title="Descargar PDF">
                    <IconButton color="secondary" onClick={onExportPdf}>
                      <FileDownloadIcon />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>

              {/* Botón Nuevo (solo desktop) */}
              {!isMobile && (
                <Button
                  variant="contained"
                  startIcon={
                    <AddCircleIcon
                      sx={{
                        fontSize: 24,
                        color: theme.palette.primary.contrastText,
                      }}
                    />
                  }
                  onClick={onNewClick}
                  sx={{
                    bgcolor: theme.palette.primary.main,
                    "&:hover": { bgcolor: theme.palette.primary.dark },
                    borderRadius: theme.shape.borderRadius,
                    minWidth: 120,
                    px: 2,
                    py: 1.1,
                    fontWeight: 700,
                    fontSize: "1rem",
                    boxShadow: theme.shadows[isDark ? 8 : 2],
                    transition: "all .15s",
                    alignSelf: "center",
                    order: 1,
                  }}
                >
                  Nuevo
                </Button>
              )}
            </Stack>
          </Stack>
        </Box>
      </Fade>

      {/* FAB Flotante solo en mobile */}
      {isMobile && (
        <Zoom in>
          <Fab
            color="primary"
            aria-label="nuevo"
            onClick={onNewClick}
            sx={{
              position: "fixed",
              bottom: 22,
              right: 20,
              zIndex: 1400,
              boxShadow: theme.shadows[8],
              width: 60,
              height: 60,
              bgcolor: theme.palette.primary.main,
              "&:hover": { bgcolor: theme.palette.primary.dark },
            }}
          >
            <AddCircleIcon sx={{ fontSize: 38, color: theme.palette.primary.contrastText }} />
          </Fab>
        </Zoom>
      )}

      {filters.length > 0 && (
        <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          <Box sx={{ width: 280, p: 2, pt: 4 }}>
            <Typography variant="h6" sx={{ mb: 1.5 }}>
              Filtrar por
            </Typography>
            {filters.map((f) => (
              <Box key={f.key} sx={{ mb: 2 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ color: "text.secondary", mb: 0.8, fontWeight: 600 }}
                >
                  {f.label}
                </Typography>
                <Divider sx={{ mb: 1 }} />
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {(filterOptions[f.key] || []).map((opt) => (
                    <Chip
                      key={String(opt.value)}
                      label={opt.label}
                      color={filterState?.[f.key] === opt.value ? "primary" : "default"}
                      onClick={() => handleFilterChange(f.key, opt.value)}
                      sx={{ mb: 0.5, fontSize: 14, px: 1.1 }}
                    />
                  ))}
                  {(!filterOptions[f.key] || filterOptions[f.key].length === 0) && (
                    <Typography variant="caption" sx={{ opacity: 0.5 }}>
                      Sin opciones
                    </Typography>
                  )}
                </Box>
                {filterState?.[f.key] && (
                  <Chip
                    label={`Quitar filtro`}
                    onDelete={() => removeFilter(f.key)}
                    sx={{ mt: 0.8, bgcolor: "#eee" }}
                  />
                )}
              </Box>
            ))}
          </Box>
        </Drawer>
      )}
    </>
  );
};
