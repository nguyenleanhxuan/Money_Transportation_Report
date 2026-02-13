import React, { useState, useEffect } from "react";
import {
  Paper,
  Typography,
  Grid,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
} from "@mui/material";
import ChartComponent from "./ChartComponent";

const Dashboard = ({ data }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("Dashboard data received:", data?.length || 0, "records");
    if (data && data.length > 0) {
      calculateStats();
    } else {
      setLoading(false);
    }
  }, [data]);

  const calculateStats = () => {
    try {
      console.log("Calculating stats for", data.length, "records");

      // Tính toán thống kê tổng quan
      const totalTransactions = data.length;

      // Tính tổng credit và debit
      const totalCredit = data.reduce((sum, item) => {
        const creditValue = parseFloat(
          item.credit?.replace(/[,\s₫]/g, "") || 0
        );
        return sum + (isNaN(creditValue) ? 0 : creditValue);
      }, 0);

      const totalDebit = data.reduce((sum, item) => {
        const debitValue = parseFloat(item.debit?.replace(/[,\s₫]/g, "") || 0);
        return sum + (isNaN(debitValue) ? 0 : debitValue);
      }, 0);

      // Tính số lượng giao dịch có credit và debit
      const creditTransactions = data.filter((item) => {
        const creditValue = parseFloat(
          item.credit?.replace(/[,\s₫]/g, "") || 0
        );
        return !isNaN(creditValue) && creditValue > 0;
      }).length;

      const debitTransactions = data.filter((item) => {
        const debitValue = parseFloat(item.debit?.replace(/[,\s₫]/g, "") || 0);
        return !isNaN(debitValue) && debitValue > 0;
      }).length;

      // Tính top donors (người gửi tiền nhiều nhất)
      const donors = {};
      data.forEach((item) => {
        const creditValue = parseFloat(
          item.credit?.replace(/[,\s₫]/g, "") || 0
        );
        if (!isNaN(creditValue) && creditValue > 0) {
          // Trích xuất tên từ detail (giả sử format: "Từ: [Tên] - [Nội dung]")
          const detail = item.detail || "";
          const nameMatch = detail.match(/Từ:\s*([^-]+)/);
          const name = nameMatch ? nameMatch[1].trim() : "Không xác định";

          if (donors[name]) {
            donors[name] += creditValue;
          } else {
            donors[name] = creditValue;
          }
        }
      });

      const topDonors = Object.entries(donors)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([name, amount]) => ({ name, amount }));

      // Tính top recipients (người nhận tiền nhiều nhất)
      const recipients = {};
      data.forEach((item) => {
        const debitValue = parseFloat(item.debit?.replace(/[,\s₫]/g, "") || 0);
        if (!isNaN(debitValue) && debitValue > 0) {
          const detail = item.detail || "";
          const nameMatch = detail.match(/Đến:\s*([^-]+)/);
          const name = nameMatch ? nameMatch[1].trim() : "Không xác định";

          if (recipients[name]) {
            recipients[name] += debitValue;
          } else {
            recipients[name] = debitValue;
          }
        }
      });

      const topRecipients = Object.entries(recipients)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([name, amount]) => ({ name, amount }));

      // Tính thống kê theo tháng
      const monthlyStats = {};
      data.forEach((item) => {
        const dateStr = item.date_time?.split("_")[0]; // Lấy phần ngày
        if (dateStr) {
          const dateParts = dateStr.split("/");
          if (dateParts.length === 3) {
            const month = `${dateParts[1]}/${dateParts[2]}`; // MM/YYYY
            const creditValue = parseFloat(
              item.credit?.replace(/[,\s₫]/g, "") || 0
            );
            const debitValue = parseFloat(
              item.debit?.replace(/[,\s₫]/g, "") || 0
            );

            if (!monthlyStats[month]) {
              monthlyStats[month] = { credit: 0, debit: 0, count: 0 };
            }

            monthlyStats[month].credit += isNaN(creditValue) ? 0 : creditValue;
            monthlyStats[month].debit += isNaN(debitValue) ? 0 : debitValue;
            monthlyStats[month].count += 1;
          }
        }
      });

      const monthlyData = Object.entries(monthlyStats)
        .sort(([a], [b]) => {
          const [aMonth, aYear] = a.split("/");
          const [bMonth, bYear] = b.split("/");
          return new Date(aYear, aMonth - 1) - new Date(bYear, bMonth - 1);
        })
        .map(([month, stats]) => ({
          month,
          credit: stats.credit,
          debit: stats.debit,
          count: stats.count,
        }));

      const finalStats = {
        totalTransactions,
        totalCredit,
        totalDebit,
        creditTransactions,
        debitTransactions,
        topDonors,
        topRecipients,
        monthlyData,
      };

      console.log("Stats calculated:", finalStats);
      setStats(finalStats);
    } catch (error) {
      console.error("Error calculating stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat("vi-VN").format(num);
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!stats) {
    return (
      <Paper elevation={3} sx={{ p: 3, textAlign: "center" }}>
        <Typography variant="h6" color="text.secondary">
          Không có dữ liệu để hiển thị
        </Typography>
      </Paper>
    );
  }

  return (
    <Box sx={{ mb: 4 }}>
      <Typography
        variant="h4"
        sx={{ fontWeight: "bold", color: "#b71c1c", mb: 3 }}
      >
        📊 Dashboard Thống Kê
      </Typography>

      {/* Thống kê tổng quan */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: "#e3f2fd" }}>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Box sx={{ fontSize: 40, color: "#1976d2", mr: 2 }}>🏦</Box>
                <Box>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: "bold", color: "#1976d2" }}
                  >
                    {formatNumber(stats.totalTransactions)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Tổng giao dịch
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: "#e8f5e8" }}>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Box sx={{ fontSize: 40, color: "#2e7d32", mr: 2 }}>📈</Box>
                <Box>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: "bold", color: "#2e7d32" }}
                  >
                    {formatCurrency(stats.totalCredit)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Tổng thu ({stats.creditTransactions} giao dịch)
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: "#fff3e0" }}>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Box sx={{ fontSize: 40, color: "#f57c00", mr: 2 }}>📉</Box>
                <Box>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: "bold", color: "#f57c00" }}
                  >
                    {formatCurrency(stats.totalDebit)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Tổng chi ({stats.debitTransactions} giao dịch)
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: "#f3e5f5" }}>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Box sx={{ fontSize: 40, color: "#7b1fa2", mr: 2 }}>💰</Box>
                <Box>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: "bold", color: "#7b1fa2" }}
                  >
                    {formatCurrency(stats.totalCredit - stats.totalDebit)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Số dư hiện tại
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Donors và Recipients */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", mb: 2, color: "#2e7d32" }}
              >
                🏆 Top 5 Người Gửi Tiền
              </Typography>
              <List>
                {stats.topDonors.map((donor, index) => (
                  <React.Fragment key={donor.name}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: "#2e7d32" }}>{index + 1}</Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={donor.name}
                        secondary={formatCurrency(donor.amount)}
                      />
                      <Chip
                        label={`#${index + 1}`}
                        size="small"
                        color="success"
                        variant="outlined"
                      />
                    </ListItem>
                    {index < stats.topDonors.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", mb: 2, color: "#f57c00" }}
              >
                🏆 Top 5 Người Nhận Tiền
              </Typography>
              <List>
                {stats.topRecipients.map((recipient, index) => (
                  <React.Fragment key={recipient.name}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: "#f57c00" }}>{index + 1}</Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={recipient.name}
                        secondary={formatCurrency(recipient.amount)}
                      />
                      <Chip
                        label={`#${index + 1}`}
                        size="small"
                        color="warning"
                        variant="outlined"
                      />
                    </ListItem>
                    {index < stats.topRecipients.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Biểu đồ giao dịch theo tháng */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
            📈 Biểu Đồ Giao Dịch Theo Tháng
          </Typography>
          <ChartComponent data={stats.monthlyData} />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 2, display: "block" }}
          >
            Dữ liệu: {stats.monthlyData.length} tháng
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;
