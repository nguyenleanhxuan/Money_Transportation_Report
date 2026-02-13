import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Typography,
  Box,
  Chip,
  Divider,
} from "@mui/material";

const SearchHistory = ({ open, onClose, onLoadSearch }) => {
  const [searchHistory, setSearchHistory] = useState([]);

  useEffect(() => {
    if (open) {
      loadSearchHistory();
    }
  }, [open]);

  const loadSearchHistory = () => {
    try {
      const history = JSON.parse(localStorage.getItem("searchHistory") || "[]");
      setSearchHistory(history);
    } catch (error) {
      console.error("Error loading search history:", error);
      setSearchHistory([]);
    }
  };

  const saveSearchToHistory = (searchParams) => {
    try {
      const history = JSON.parse(localStorage.getItem("searchHistory") || "[]");
      const newSearch = {
        id: Date.now(),
        params: searchParams,
        timestamp: new Date().toISOString(),
        displayName: generateDisplayName(searchParams),
      };

      // Remove duplicate searches (same parameters)
      const filteredHistory = history.filter(
        (item) => JSON.stringify(item.params) !== JSON.stringify(searchParams)
      );

      // Add new search to the beginning
      const updatedHistory = [newSearch, ...filteredHistory].slice(0, 10); // Keep only last 10 searches

      localStorage.setItem("searchHistory", JSON.stringify(updatedHistory));
      setSearchHistory(updatedHistory);
    } catch (error) {
      console.error("Error saving search history:", error);
    }
  };

  const generateDisplayName = (params) => {
    const parts = [];

    if (params.name) parts.push(`Tên: ${params.name}`);
    if (params.content) parts.push(`Nội dung: ${params.content}`);
    if (params.amount) parts.push(`Số tiền: ${params.amount}`);
    if (params.dateFrom) parts.push(`Từ: ${params.dateFrom}`);
    if (params.dateTo) parts.push(`Đến: ${params.dateTo}`);

    return parts.length > 0 ? parts.join(", ") : "Tìm kiếm tất cả";
  };

  const handleLoadSearch = (searchItem) => {
    onLoadSearch(searchItem.params);
    onClose();
  };

  const handleDeleteSearch = (searchId) => {
    try {
      const history = JSON.parse(localStorage.getItem("searchHistory") || "[]");
      const updatedHistory = history.filter((item) => item.id !== searchId);
      localStorage.setItem("searchHistory", JSON.stringify(updatedHistory));
      setSearchHistory(updatedHistory);
    } catch (error) {
      console.error("Error deleting search history:", error);
    }
  };

  const handleClearHistory = () => {
    try {
      localStorage.removeItem("searchHistory");
      setSearchHistory([]);
    } catch (error) {
      console.error("Error clearing search history:", error);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxHeight: "80vh",
        },
      }}
    >
      <DialogTitle
        sx={{
          background: "#b71c1c",
          color: "white",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          Lịch sử tìm kiếm
        </Typography>
        <Button onClick={onClose} sx={{ color: "white", minWidth: "auto" }}>
          ✕
        </Button>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        {searchHistory.length === 0 ? (
          <Box sx={{ p: 3, textAlign: "center" }}>
            <Typography color="text.secondary">
              Chưa có lịch sử tìm kiếm
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {searchHistory.map((searchItem, index) => (
              <React.Fragment key={searchItem.id}>
                <ListItem
                  sx={{
                    cursor: "pointer",
                    "&:hover": { background: "#f5f5f5" },
                  }}
                  onClick={() => handleLoadSearch(searchItem)}
                >
                  <ListItemText
                    primary={
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Typography
                          variant="body1"
                          sx={{ fontWeight: "medium" }}
                        >
                          {searchItem.displayName}
                        </Typography>
                        <Chip
                          label={formatDate(searchItem.timestamp)}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: "0.7rem" }}
                        />
                      </Box>
                    }
                    secondary={
                      <Typography variant="body2" color="text.secondary">
                        {Object.entries(searchItem.params).map(
                          ([key, value]) => (
                            <span key={key} style={{ marginRight: "8px" }}>
                              <strong>{key}:</strong> {value}
                            </span>
                          )
                        )}
                      </Typography>
                    }
                  />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSearch(searchItem.id);
                      }}
                      sx={{ color: "error.main" }}
                    >
                      🗑️
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
                {index < searchHistory.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button
          onClick={handleClearHistory}
          variant="outlined"
          color="error"
          disabled={searchHistory.length === 0}
        >
          Xóa tất cả
        </Button>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            background: "#b71c1c",
            "&:hover": { background: "#8e0000" },
          }}
        >
          Đóng
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SearchHistory;
