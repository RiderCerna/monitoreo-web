import React from "react";
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  CardMedia,
  Typography,
  IconButton,
  Tooltip,
  useTheme,
} from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";

interface ProductCardProps {
  nombre: string;
  descripcion: string;
  imagen?: string;
  onEdit: () => void;
  onDelete: () => void;
}

export const ProductCard = ({
  nombre,
  descripcion,
  imagen,
  onEdit,
  onDelete,
}: ProductCardProps) => {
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
        minHeight: 280,
        boxShadow: theme.shadows[3],
        transition: "box-shadow .19s, transform .19s",
        "&:hover": {
          boxShadow: theme.shadows[6],
          transform: "scale(1.018)",
          borderColor: theme.palette.primary.main,
        },
      }}
    >
      <CardMedia
        component="img"
        image={imagen || "/images/productoDefault.jpg"}
        alt={nombre}
        sx={{
          objectFit: "cover",
          height: 150,
          width: "100%",
          borderTopLeftRadius: "inherit",
          borderTopRightRadius: "inherit",
        }}
      />
      <CardHeader
        title={nombre}
        titleTypographyProps={{
          variant: "subtitle1",
          fontWeight: 600,
          textTransform: "capitalize",
          color: theme.palette.primary.main,
          sx: { fontSize: 17 },
        }}
        sx={{
          pt: 1.2,
          pb: 0,
          px: 2,
        }}
      />
      <CardContent sx={{ pt: 0.7, pb: 0, px: 2 }}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            fontSize: 14.7,
          }}
        >
          {descripcion}
        </Typography>
      </CardContent>
      <CardActions sx={{ justifyContent: "center", px: 1, pb: 1, gap: 1 }}>
        <Tooltip title="Editar producto">
          <IconButton
            onClick={onEdit}
            size="small"
            color="success"
            sx={{
              "&:hover": {
                backgroundColor: theme.palette.success.main + (isDark ? "22" : "11"),
              },
            }}
          >
            <EditRoundedIcon fontSize="medium" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Eliminar producto">
          <IconButton
            onClick={onDelete}
            size="small"
            color="error"
            sx={{
              "&:hover": {
                backgroundColor: theme.palette.error.main + (isDark ? "22" : "11"),
              },
            }}
          >
            <DeleteRoundedIcon fontSize="medium" />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
};
