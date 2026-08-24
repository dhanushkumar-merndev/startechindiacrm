"use client";

import ReactECharts, { EChartsReactProps } from "echarts-for-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export interface EChartProps extends Omit<EChartsReactProps, "theme"> {
  height?: string | number;
}

/**
 * Reusable ECharts wrapper per §8 of AGENTS.md
 * Handles theme switching (dark/light) automatically.
 */
export function EChart({ height = 300, style, ...props }: EChartProps) {
  const { theme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch by waiting for mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = theme === "system" ? systemTheme : theme;
  const isDark = currentTheme === "dark";

  if (!mounted) {
    return <div style={{ height, ...style }} className="w-full bg-muted/20 animate-pulse rounded-md" />;
  }

  return (
    <ReactECharts
      theme={isDark ? "dark" : "light"}
      style={{ height, ...style, backgroundColor: "transparent" }}
      {...props}
    />
  );
}
