import { useEffect, useRef, useState } from 'react'
import { createChart, CandlestickSeries, type IChartApi, type ISeriesApi, type DeepPartial, type ChartOptions, type CandlestickData, type Time } from 'lightweight-charts'

interface UseChartOptions {
  width?: number
  height?: number
  layout?: DeepPartial<ChartOptions['layout']>
  grid?: DeepPartial<ChartOptions['grid']>
  timeScale?: DeepPartial<ChartOptions['timeScale']>
  rightPriceScale?: DeepPartial<ChartOptions['rightPriceScale']>
  crosshair?: DeepPartial<ChartOptions['crosshair']>
}

const defaultOptions: UseChartOptions = {
  height: 400,
  layout: {
    background: { color: 'transparent' },
    textColor: '#93A29B',
    fontSize: 11,
  },
  grid: {
    vertLines: { color: 'rgba(212, 175, 55, 0.04)' },
    horzLines: { color: 'rgba(212, 175, 55, 0.04)' },
  },
  timeScale: {
    borderColor: 'rgba(212, 175, 55, 0.1)',
    timeVisible: true,
    secondsVisible: false,
  },
  rightPriceScale: {
    borderColor: 'rgba(212, 175, 55, 0.1)',
  },
  crosshair: {
    vertLine: {
      color: 'rgba(212, 175, 55, 0.3)',
      width: 1,
      style: 2,
    },
    horzLine: {
      color: 'rgba(212, 175, 55, 0.3)',
      width: 1,
      style: 2,
    },
  },
}

export function useChart<T extends CandlestickData>(
  containerRef: React.RefObject<HTMLDivElement | null>,
  data: T[],
  options: UseChartOptions = {},
) {
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const [isReady, setIsReady] = useState(false)

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    layout: { ...defaultOptions.layout, ...options.layout },
    grid: { ...defaultOptions.grid, ...options.grid },
    timeScale: { ...defaultOptions.timeScale, ...options.timeScale },
    rightPriceScale: { ...defaultOptions.rightPriceScale, ...options.rightPriceScale },
    crosshair: { ...defaultOptions.crosshair, ...options.crosshair },
  }

  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: mergedOptions.height,
      layout: mergedOptions.layout,
      grid: mergedOptions.grid,
      timeScale: mergedOptions.timeScale,
      rightPriceScale: mergedOptions.rightPriceScale,
      crosshair: mergedOptions.crosshair,
    })

    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#18b76b',
      downColor: '#DC2626',
      borderUpColor: '#18b76b',
      borderDownColor: '#DC2626',
      wickUpColor: '#18b76b',
      wickDownColor: '#DC2626',
    })

    chartRef.current = chart
    seriesRef.current = series

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect
        chart.applyOptions({ width })
      }
    })
    resizeObserver.observe(containerRef.current)

    setIsReady(true)

    return () => {
      resizeObserver.disconnect()
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
      setIsReady(false)
    }
  }, [])

  useEffect(() => {
    if (seriesRef.current && data.length > 0) {
      seriesRef.current.setData(data as CandlestickData<Time>[])
    }
  }, [data])

  return { chart: chartRef.current, series: seriesRef.current, isReady }
}
