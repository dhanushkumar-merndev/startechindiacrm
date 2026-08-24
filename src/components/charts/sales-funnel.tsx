"use client";

import { EChart } from "./e-chart";
import { useTheme } from "next-themes";

interface SalesFunnelChartProps {
  data: {
    value: number;
    name: string;
  }[];
  height?: number;
}

export function SalesFunnelChart({ data, height = 350 }: SalesFunnelChartProps) {
  const { theme, systemTheme } = useTheme();
  const currentTheme = theme === "system" ? systemTheme : theme;
  const isDark = currentTheme === "dark";

  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{a} <br/>{b} : {c}",
      backgroundColor: isDark ? "#1f2937" : "#ffffff",
      borderColor: isDark ? "#374151" : "#e5e7eb",
      textStyle: {
        color: isDark ? "#f3f4f6" : "#111827",
      }
    },
    toolbox: {
      feature: {
        saveAsImage: { show: false }
      }
    },
    series: [
      {
        name: "Sales Pipeline",
        type: "funnel",
        left: "10%",
        top: 20,
        bottom: 20,
        width: "80%",
        min: 0,
        max: Math.max(...data.map(d => d.value), 1),
        minSize: "0%",
        maxSize: "100%",
        sort: "descending",
        gap: 2,
        label: {
          show: true,
          position: "inside",
          formatter: "{c}", // Just show the number inside
          color: "#fff",
        },
        labelLine: {
          length: 10,
          lineStyle: {
            width: 1,
            type: "solid"
          }
        },
        itemStyle: {
          borderColor: isDark ? "#111827" : "#fff",
          borderWidth: 1
        },
        emphasis: {
          label: {
            fontSize: 20
          }
        },
        data: data
      }
    ]
  };

  return <EChart option={option} height={height} />;
}
