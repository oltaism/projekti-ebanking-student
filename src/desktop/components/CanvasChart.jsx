// Simple chart drawn with the native HTML <canvas> API (no chart library).
// type "bar": grouped bars per label. type "line": one line per series.

import { useEffect, useRef, useState } from 'react';

function readCssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Rounds the maximum value up to a "nice" number for the axis. */
function niceMax(value) {
  if (value <= 0) return 100;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 2, 2.5, 5, 10];
  const step = steps.find((s) => s * magnitude >= value) || 10;
  return step * magnitude;
}

export default function CanvasChart({ labels, series, type = 'bar', height: minHeight = 260, formatValue, ariaLabel, theme }) {
  const canvasRef = useRef(null);
  const plotRef = useRef(null);
  const [{ width, height }, setSize] = useState({ width: 600, height: minHeight });

  // Redraw when the plot area is resized. The canvas is absolutely positioned,
  // so it fills the area (at least `height` px) without changing its size.
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const { width: plotWidth, height: plotHeight } = entries[0].contentRect;
      setSize({ width: Math.max(260, Math.floor(plotWidth)), height: Math.floor(plotHeight) });
    });
    observer.observe(plotRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const textColor = readCssVar('--muted');
    const gridColor = readCssVar('--line');
    const padding = { top: 16, right: 12, bottom: 32, left: 64 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const allValues = series.flatMap((item) => item.values);
    const minValue = Math.min(0, ...allValues);
    const maxValue = niceMax(Math.max(...allValues, 0));
    const lowValue = minValue < 0 ? -niceMax(-minValue) : 0;
    const range = maxValue - lowValue;
    const yFor = (value) => padding.top + chartHeight - ((value - lowValue) / range) * chartHeight;

    // Horizontal grid lines + axis labels
    ctx.font = '12px Segoe UI, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    const gridLines = 4;
    for (let i = 0; i <= gridLines; i++) {
      const value = lowValue + (range / gridLines) * i;
      const y = yFor(value);
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.fillText(formatValue(value), padding.left - 8, y);
    }

    // X axis labels
    const groupWidth = chartWidth / labels.length;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    labels.forEach((label, index) => {
      ctx.fillStyle = textColor;
      ctx.fillText(label, padding.left + groupWidth * index + groupWidth / 2, height - padding.bottom + 10);
    });

    if (type === 'bar') {
      const barGap = 6;
      const barWidth = Math.min(28, (groupWidth * 0.6 - barGap * (series.length - 1)) / series.length);
      labels.forEach((label, index) => {
        const groupStart = padding.left + groupWidth * index + (groupWidth - (barWidth * series.length + barGap * (series.length - 1))) / 2;
        series.forEach((item, seriesIndex) => {
          const value = item.values[index];
          const x = groupStart + seriesIndex * (barWidth + barGap);
          const y = yFor(Math.max(value, 0));
          const barHeight = Math.abs(yFor(value) - yFor(0));
          ctx.fillStyle = item.color;
          ctx.beginPath();
          // roundRect is supported by modern browsers; fall back to rect.
          if (ctx.roundRect) ctx.roundRect(x, y, barWidth, Math.max(barHeight, 1), [5, 5, 0, 0]);
          else ctx.rect(x, y, barWidth, Math.max(barHeight, 1));
          ctx.fill();
        });
      });
    } else {
      series.forEach((item) => {
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        item.values.forEach((value, index) => {
          const x = padding.left + groupWidth * index + groupWidth / 2;
          const y = yFor(value);
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        item.values.forEach((value, index) => {
          const x = padding.left + groupWidth * index + groupWidth / 2;
          ctx.fillStyle = readCssVar('--surface');
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, yFor(value), 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      });
      // Zero line for negative values
      if (lowValue < 0) {
        ctx.strokeStyle = textColor;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(padding.left, yFor(0));
        ctx.lineTo(width - padding.right, yFor(0));
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }, [labels, series, type, width, height, formatValue, theme]);

  return (
    <figure className="d-chart">
      <div className="d-chart-plot" ref={plotRef} style={{ minHeight }}>
        <canvas ref={canvasRef} role="img" aria-label={ariaLabel} />
      </div>
      <figcaption className="d-chart-legend">
        {series.map((item) => (
          <span key={item.name}>
            <i style={{ background: item.color }} aria-hidden="true" />
            {item.name}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
