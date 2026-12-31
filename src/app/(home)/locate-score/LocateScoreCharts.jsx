"use client";

import { BarChart } from "@mui/x-charts/BarChart";
import { PieChart } from "@mui/x-charts/PieChart";
import { Gauge, gaugeClasses } from "@mui/x-charts/Gauge";
import styles from "./NewLocateScore.module.css";

const CHART_COLORS = [
  "#0d5834",
  "#166534",
  "#15803d",
  "#22c55e",
  "#4ade80",
  "#86efac",
];

export function LocateScoreGauge({ value, labelledBy = "score-location" }) {
  return (
    <Gauge
      value={value}
      valueMin={0}
      valueMax={100}
      startAngle={-110}
      endAngle={110}
      innerRadius="78%"
      outerRadius="100%"
      className={styles.gauge}
      sx={{
        [`& .${gaugeClasses.valueArc}`]: { fill: "#0d5834" },
        [`& .${gaugeClasses.referenceArc}`]: {
          fill: "rgba(13, 88, 52, 0.12)",
        },
        [`& .${gaugeClasses.valueText}`]: {
          fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
          fontWeight: 700,
          fill: "#0c2e23",
        },
      }}
      text={({ value: v }) => (v != null ? `${v}` : "")}
      aria-labelledby={labelledBy}
    />
  );
}

export function LocateScoreChartsGrid({ chartData }) {
  if (!chartData) return null;
  return (
    <div className={styles.chartsRow}>
      <div className={styles.chartCard}>
        <h4 className={styles.chartTitle}>Category scores</h4>
        <div className={styles.chartInner}>
          <BarChart
            xAxis={chartData.bar.xAxis}
            series={chartData.bar.series}
            width={340}
            height={280}
            margin={{ top: 20, right: 20, bottom: 50, left: 40 }}
            colors={CHART_COLORS}
            borderRadius={6}
            barLabel="value"
            slotProps={{
              legend: { hidden: true },
            }}
            sx={{
              "& .MuiChartsAxis-tickLabel": { fontSize: "0.8rem" },
              "& .MuiChartsAxis-label": { fontSize: "0.85rem" },
            }}
          />
        </div>
      </div>
      <div className={styles.chartCard}>
        <h4 className={styles.chartTitle}>Score distribution</h4>
        <div className={styles.chartInner}>
          <PieChart
            series={[
              {
                data: chartData.pie,
                innerRadius: 50,
                outerRadius: 90,
                paddingAngle: 2,
                cornerRadius: 4,
                highlightScope: {
                  fade: "global",
                  highlight: "item",
                },
              },
            ]}
            width={260}
            height={220}
            slotProps={{
              legend: { hidden: true },
            }}
            sx={{
              "& .MuiChartsLegend-root": { display: "none" },
            }}
          />
          <div className={styles.pieLegend}>
            {chartData.pie.map((item) => (
              <span key={item.id} className={styles.pieLegendItem}>
                <span
                  className={styles.pieLegendDot}
                  style={{ background: item.color }}
                />
                {item.label} {item.value}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
