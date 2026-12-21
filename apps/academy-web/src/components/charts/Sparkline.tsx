import { useEffect, useRef } from 'react'
import { createChart, AreaSeries, type IChartApi, ColorType } from 'lightweight-charts'

interface SparklineProps {
  data: Array<{ time: string; value: number }>
  width?: number
  height?: number
  color?: string
  className?: string
}

export function Sparkline({ data, width = 80, height = 24, color = '#18b76b', className = '' }: SparklineProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)

  useEffect(() => {
    if (!containerRef.current || data.length === 0) return

    const chart = createChart(containerRef.current, {
      width,
      height,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: 'transparent',
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { visible: false },
      },
      timeScale: {
        visible: false,
      },
      rightPriceScale: {
        visible: false,
      },
      crosshair: {
        vertLine: { visible: false },
        horzLine: { visible: false },
      },
      handleScroll: false,
      handleScale: false,
    })

    const series = chart.addSeries(AreaSeries, {
      lineColor: color,
      topColor: `${color}40`,
      bottomColor: `${color}05`,
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    })

    series.setData(data.map(d => ({ time: d.time as any, value: d.value })))
    chart.timeScale().fitContent()

    chartRef.current = chart

    return () => {
      chart.remove()
      chartRef.current = null
    }
  }, [data, width, height, color])

  return <div ref={containerRef} className={className} />
}
