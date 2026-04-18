import React from "react";
import Chart from "react-apexcharts";

export default function PerformanceChart({ testSeries, assignSeries }) {
  // Chart Options configuration
  const options = {
    chart: {
      type: "area",
      height: 350,
      fontFamily: "'Segoe UI', sans-serif",
      toolbar: { show: false },
      zoom: { enabled: true }
    },
    colors: ["#3b82f6", "#10b981"], // Blue for tests, Green for assignments
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 3 },
    fill: {
      type: "gradient",
      gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.1 }
    },
    xaxis: {
      type: "datetime",
      categories: [...new Set([...testSeries.map(t => t.x), ...assignSeries.map(a => a.x)])].sort(),
      labels: { style: { colors: "#64748b", fontSize: "12px" } },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 5,
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
        formatter: (val) => `${val}%`
      }
    },
    tooltip: {
      shared: true,
      intersect: false,
      y: { formatter: (val) => `${val} Marks` }
    },
    legend: {
      position: "top",
      horizontalAlign: "left",
      fontSize: "14px",
      fontWeight: 600,
      markers: { width: 12, height: 12, radius: 3 },
      labels: { colors: "#334155" }
    },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
      xaxis: { lines: { show: false } }
    }
  };

  // Data to plot
  const series = [
    {
      name: "Test Marks",
      data: testSeries
    },
    {
      name: "Assignment Marks",
      data: assignSeries
    }
  ];

  // Fallback UI if no data exists yet
  const hasData = testSeries.length > 0 || assignSeries.length > 0;

  return (
    <div style={{ 
        background: "white", 
        padding: "24px", 
        borderRadius: "16px", 
        boxShadow: "0 4px 15px rgba(0,0,0,0.06)", 
        border: "1px solid #e2e8f0" 
    }}>
      <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#0f172a", marginBottom: "20px" }}>
        📈 Academic Performance
      </h3>
      
      {hasData ? (
        <Chart options={options} series={series} type="area" height={320} />
      ) : (
        <div style={{
          height: 320,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#94a3b8"
        }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>📊</div>
          <p style={{ margin: 0, fontWeight: 600, fontSize: "16px" }}>No performance data yet</p>
          <p style={{ margin: "6px 0 0", fontSize: "13px" }}>Complete assignments and tests to see your graph!</p>
        </div>
      )}
    </div>
  );
}