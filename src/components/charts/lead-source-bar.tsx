"use client";

import { EChart } from "./e-chart";
import { useTheme } from "next-themes";

interface LeadSourceBarChartProps {
  data: {
    source: string;
    count: number;
  }[];
  height?: number;
}

export function LeadSourceBarChart({ data, height = 300 }: LeadSourceBarChartProps) {
  const { theme, systemTheme } = useTheme();
  const currentTheme = theme === "system" ? systemTheme : theme;
  const isDark = currentTheme === "dark";

  const textColor = isDark ? "#9ca3af" : "#6b7280";
  const splitLineColor = isDark ? "#374151" : "#f3f4f6";

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow"
      },
      backgroundColor: isDark ? "#1f2937" : "#ffffff",
      borderColor: isDark ? "#374151" : "#e5e7eb",
      textStyle: {
        color: isDark ? "#f3f4f6" : "#111827",
      }
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      top: "10%",
      containLabel: true
    },
    xAxis: [
      {
        type: "category",
        data: data.map(d => d.source),
        axisTick: {
          alignWithLabel: true
        },
        axisLabel: {
          color: textColor,
          interval: 0,
          rotate: 30
        },
        axisLine: {
          lineStyle: {
            color: splitLineColor
          }
        }
      }
    ],
    yAxis: [
      {
        type: "value",
        axisLabel: {
          color: textColor
        },
        splitLine: {
          lineStyle: {
            color: splitLineColor
          }
        }
      }
    ],
    series: [
      {
        name: "Leads",
        type: "bar",
        barWidth: "60%",
        itemStyle: {
          color: "#3b82f6", // blue-500
          borderRadius: [4, 4, 0, 0]
        },
        data: data.map(d => d.count)
      }
    ]
  };

  return <EChart option={option} height={height} />;
}
