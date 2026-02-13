import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Box } from "@mui/material";

// Import components
import Header from "./components/Header";
import SearchForm from "./components/SearchForm";
import ResultsTable from "./components/ResultsTable";
import Dashboard from "./components/Dashboard";
import Toast from "./components/Toast";
import TransactionDetail from "./components/TransactionDetail";
import SearchHistory from "./components/SearchHistory";

const resolveApiBaseUrl = () => {
  const envUrl = process.env.REACT_APP_API_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.trim();
  }

  const { hostname } = window.location;
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return "http://127.0.0.1:10000";
  }

  return "https://transation-report.onrender.com";
};

function App() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [allData, setAllData] = useState([]);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  // Load all data when dashboard is shown
  useEffect(() => {
    if (showDashboard) {
      handleLoadAllData();
    }
  }, [showDashboard]);

  const showToast = (message, severity = "info") => {
    setToast({
      open: true,
      message,
      severity,
    });
  };

  const hideToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  const handleRowClick = (transaction) => {
    setSelectedTransaction(transaction);
    setDetailModalOpen(true);
  };

  const handleCloseDetail = () => {
    setDetailModalOpen(false);
    setSelectedTransaction(null);
  };

  const handleShowHistory = () => {
    setHistoryModalOpen(true);
  };

  const handleCloseHistory = () => {
    setHistoryModalOpen(false);
  };

  const handleLoadSearchFromHistory = (searchParams) => {
    // Trigger search with loaded parameters
    handleSearch(searchParams);
  };

  const handleToggleDashboard = () => {
    setShowDashboard(!showDashboard);
  };

  const handleLoadAllData = async () => {
    setLoading(true);
    try {
      const API_URL = resolveApiBaseUrl();
      console.log("Loading dashboard data from:", `${API_URL}/api/query`);

      const response = await axios.get(`${API_URL}/api/query`, {
        timeout: 10000,
      });

      console.log("Dashboard data loaded:", response.data.length, "records");
      setAllData(response.data);

      if (response.data.length === 0) {
        showToast("Không có dữ liệu để hiển thị trong dashboard", "warning");
      } else {
        showToast(
          `Đã tải ${response.data.length} giao dịch cho dashboard`,
          "success",
        );
      }
    } catch (error) {
      console.error("Error loading all data:", error);
      showToast("Không thể tải dữ liệu cho dashboard", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (searchParams) => {
    setLoading(true);

    try {
      const API_URL = resolveApiBaseUrl();
      const response = await axios.get(`${API_URL}/api/query`, {
        params: searchParams,
        timeout: 10000, // 10 seconds timeout
      });

      setResults(response.data);

      if (response.data.length === 0) {
        showToast("Không tìm thấy kết quả nào", "warning");
      } else {
        showToast(`Tìm thấy ${response.data.length} kết quả`, "success");
      }
    } catch (error) {
      console.error("Search error:", error);

      let errorMessage = "Có lỗi xảy ra khi tìm kiếm";

      if (error.response) {
        // Server responded with error status
        if (error.response.status === 400) {
          errorMessage =
            error.response.data.error || "Dữ liệu tìm kiếm không hợp lệ";
        } else if (error.response.status === 404) {
          errorMessage = "Không tìm thấy dữ liệu";
        } else if (error.response.status === 500) {
          errorMessage = "Lỗi server, vui lòng thử lại sau";
        } else {
          errorMessage = error.response.data.error || "Lỗi server";
        }
      } else if (error.request) {
        // Network error
        errorMessage =
          "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng";
      } else if (error.code === "ECONNABORTED") {
        errorMessage = "Yêu cầu tìm kiếm bị timeout. Vui lòng thử lại";
      }

      showToast(errorMessage, "error");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ background: "#f5f6fa", minHeight: "100vh" }}>
      <Header
        onToggleDashboard={handleToggleDashboard}
        showDashboard={showDashboard}
      />

      <Container maxWidth="lg">
        {showDashboard ? (
          <Dashboard data={allData} />
        ) : (
          <>
            <SearchForm
              onSearch={handleSearch}
              loading={loading}
              onShowHistory={handleShowHistory}
            />

            <ResultsTable
              results={results}
              loading={loading}
              onRowClick={handleRowClick}
            />
          </>
        )}
      </Container>

      <Toast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={hideToast}
      />

      <TransactionDetail
        open={detailModalOpen}
        transaction={selectedTransaction}
        onClose={handleCloseDetail}
      />

      <SearchHistory
        open={historyModalOpen}
        onClose={handleCloseHistory}
        onLoadSearch={handleLoadSearchFromHistory}
      />
    </Box>
  );
}

export default App;
