import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Box,
  IconButton,
  useTheme,
} from "@mui/material";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";

type SubMenuItem = {
  label: string;
  path: string;
  icon?: React.ReactNode;
};

type MenuItem = {
  label: string;
  path?: string;
  icon: React.ReactNode;
  submenu?: SubMenuItem[];
};

type MenuProps = {
  isOpen: boolean;
  closeMenu: () => void;
  menuItems: MenuItem[];
};

export default function GenericMenu({ isOpen, closeMenu, menuItems }: MenuProps) {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useTheme();
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  // Expande el submenú si el path coincide con alguno de sus hijos
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.submenu && item.submenu.some((sm) => pathname === sm.path)) {
        setOpenMenu(item.label);
      }
    });
  }, [pathname, menuItems]);

  const handleToggleMenu = (label: string) => {
    setOpenMenu((prev) => (prev === label ? null : label));
  };

  const handleNavigate = (path?: string) => {
    if (path) {
      router.push(path);
      closeMenu();
    }
  };

  return (
    <Drawer
      variant="temporary"
      anchor="left"
      open={isOpen}
      onClose={closeMenu}
      PaperProps={{
        square: true,
        sx: {
          width: 250,
          boxSizing: "border-box",
          backgroundColor: theme.palette.mode === "dark" ? "#101A24" : "#1c3958",
          borderRadius: 0, 
          color: "white",
          elevation: 0,
        },
      }}
    >
      {/* Botón para cerrar */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", padding: "10px" }}>
        <IconButton onClick={closeMenu} sx={{ color: "white" }}>
          <ChevronLeftIcon />
        </IconButton>
      </Box>

      <List component="nav">
        {menuItems.map((item) =>
          item.submenu ? (
            <React.Fragment key={item.label}>
              <ListItemButton onClick={() => handleToggleMenu(item.label)}>
                <ListItemIcon sx={{ color: "white" }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
                {openMenu === item.label ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>
              <Collapse in={openMenu === item.label} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {item.submenu.map((sm) => (
                    <ListItemButton
                      key={sm.path}
                      onClick={() => handleNavigate(sm.path)}
                      sx={{
                        pl: 4,
                        backgroundColor:
                          pathname === sm.path
                            ? theme.palette.mode === "dark"
                              ? "#214071"
                              : "#5086c1"
                            : "inherit",
                      }}
                    >
                      <ListItemIcon sx={{ color: "#e07043" }}>
                        {sm.icon}
                      </ListItemIcon>
                      <ListItemText primary={sm.label} />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>
            </React.Fragment>
          ) : (
            <ListItemButton
              key={item.path}
              onClick={() => handleNavigate(item.path)}
              sx={{
                backgroundColor:
                  pathname === item.path
                    ? theme.palette.mode === "dark"
                      ? "#214071"
                      : "#5086c1"
                    : "inherit",
              }}
            >
              <ListItemIcon sx={{ color: "white" }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          )
        )}
      </List>
    </Drawer>
  );
}
