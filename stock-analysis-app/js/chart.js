// Chart Rendering Utilities
class StockCharts {
    static createPriceChart(ctx, data, analysis) {
        const dates = data.map(d => d.date.toLocaleDateString());
        const prices = data.map(d => d.close);
        const ma20 = analysis.technicals.ma20 ? 
            TechnicalAnalyzer.calculateMA(prices, 20) : null;
        const ma50 = analysis.technicals.ma50 ? 
            TechnicalAnalyzer.calculateMA(prices, 50) : null;

        const datasets = [
            {
                label: 'Harga Penutupan',
                data: prices,
                borderColor: '#3182ce',
                backgroundColor: 'rgba(49, 130, 206, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.1
            }
        ];

        if (ma20) {
            datasets.push({
                label: 'MA 20',
                data: ma20,
                borderColor: '#e53e3e',
                borderWidth: 1,
                borderDash: [5, 5],
                tension: 0.1,
                pointRadius: 0
            });
        }

        if (ma50) {
            datasets.push({
                label: 'MA 50',
                data: ma50,
                borderColor: '#38a169',
                borderWidth: 1,
                borderDash: [5, 5],
                tension: 0.1,
                pointRadius: 0
            });
        }

        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: dates,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Grafik Harga & Moving Average'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Tanggal'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Harga ($)'
                        }
                    }
                }
            }
        });
    }

    static createTechnicalChart(ctx, data, analysis) {
        const dates = data.map(d => d.date.toLocaleDateString());
        const prices = data.map(d => d.close);
        
        const rsi = TechnicalAnalyzer.calculateRSI(prices, 14);
        const macd = TechnicalAnalyzer.calculateMACD(prices);

        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: dates,
                datasets: [
                    {
                        label: 'RSI',
                        data: rsi,
                        borderColor: '#805ad5',
                        borderWidth: 2,
                        yAxisID: 'y',
                        tension: 0.1
                    },
                    {
                        label: 'MACD',
                        data: macd.macdLine,
                        borderColor: '#dd6b20',
                        borderWidth: 2,
                        yAxisID: 'y1',
                        tension: 0.1
                    },
                    {
                        label: 'Signal Line',
                        data: macd.signalLine,
                        borderColor: '#38a169',
                        borderWidth: 1,
                        yAxisID: 'y1',
                        tension: 0.1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Indikator Teknikal (RSI & MACD)'
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Tanggal'
                        }
                    },
                    y: {
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'RSI'
                        },
                        min: 0,
                        max: 100
                    },
                    y1: {
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'MACD'
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                }
            }
        });
    }
}