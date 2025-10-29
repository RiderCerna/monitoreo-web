import React from "react";
import { Box, Fade, Typography } from "@mui/material";
import "../../styles/scrollstyle.css";

type WithId = { id?: string | number };

type CardsContainerProps<T extends WithId> = {
  data: T[];
  renderCard: (item: T) => React.ReactNode;
  emptyText?: string;
  gridCols?: { xs?: number; sm?: number; md?: number; lg?: number };
};

export function CardsContainer<T extends WithId>({
  data,
  renderCard,
  emptyText = "No hay resultados para mostrar",
  // gridCols = { xs: 1, sm: 3, md: 4, lg: 5 },
}: CardsContainerProps<T>) {
  return (
    <Fade in timeout={350}>
      <Box
        className="custom-scroll"
        sx={{
          flex: "1 1 auto",
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(3, 1fr)",
            md: "repeat(4, 1fr)",
            lg: "repeat(6, 1fr)",
          },
          overflowY: "auto",
          overflowX: "hidden",
          maxHeight: "calc(98vh - 210px)",
          padding: 1,
          gap: 3,
          mt: 1,
          minHeight: 110,
          width: "100%",
          position: "relative",
        }}
      >
        {data.length === 0 ? (
          <Typography
            variant="subtitle1"
            sx={{
              gridColumn: "1/-1",
              textAlign: "center",
              opacity: 0.7,
              mt: 6,
            }}
          >
            {emptyText}
          </Typography>
        ) : (
          data.map((item, idx) => (
            <React.Fragment key={item.id ?? idx}>
              {renderCard(item)}
            </React.Fragment>
          ))
        )}
      </Box>
    </Fade>
  );
}
