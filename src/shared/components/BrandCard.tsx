import React from "react";
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Tooltip,
  useTheme,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

interface BrandCardProps {
  nombre: string;
  descripcion: string;
  onEdit: () => void;
  onDelete: () => void;
  children?: React.ReactNode;
}

export const BrandCard = ({
  nombre,
  descripcion,
  onEdit,
  onDelete,
  children,
}: BrandCardProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        transition: "transform .2s, box-shadow .2s",  
        "&:hover": {
          boxShadow: theme.shadows[6],
          transform: "translateY(-2px)",
          borderColor: theme.palette.primary.main,
        },
      }}
    >
      <CardHeader
        title={nombre}
        titleTypographyProps={{
          variant: "subtitle1",
          fontWeight: 600,
          textTransform: "capitalize",
        }}
        sx={{
          px: 2,
          pt: 2,
          ".MuiCardHeader-title": {
            color: theme.palette.primary.main,
          },
        }}
      />

      <CardContent sx={{ pb: 0, px: 2 }}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {descripcion}
        </Typography>
        {children && <div style={{ marginTop: theme.spacing(2) }}>{children}</div>}
      </CardContent>

      <CardActions sx={{ justifyContent: "flex-end", px: 1, pb: 1 }}>
        <Tooltip title="Editar">
          <IconButton
            onClick={onEdit}
            size="small"
            sx={{
              color: theme.palette.primary.main,
              "&:hover": {
                backgroundColor: theme.palette.action.hover + (isDark ? "22" : "11"),
              },
            }}
            aria-label="editar marca"
          >
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Eliminar">
          <IconButton
            onClick={onDelete}
            size="small"
            sx={{
              color: theme.palette.error.main,
              "&:hover": {
                backgroundColor: theme.palette.error.main + (isDark ? "22" : "11"),
              },
            }}
            aria-label="eliminar marca"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
};
