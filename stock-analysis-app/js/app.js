// Main Application Logic
class StockAnalysisApp {
    constructor() {
        this.currentData = null;
        this.analysisResults = null;
        this.charts = {};
        
        this.initializeEventListeners();
        this.loadFromCache();
    }

    initializeEventListeners() {
        document.getElementById('analyzeBtn').addEventListener('click', () => this.analyzeStock());
        document.getElementById('stockSymbol').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.analyzeStock();
        });
    }

    async analyzeStock() {
        const symbol = document.getElementById('stockSymbol').value.trim().toUpperCase();
        const period = document.getElementById('period').value;
        const interval = document.getElementById('interval').value;

        if (!symbol) {
            this.showError('Masukkan kode saham terlebih dahulu');
            return;
        }

        this.showLoading(true);

        try {
            // Get stock data
            const stockData = await YahooFinanceAPI.getHistoricalData(symbol, period, interval);
            
            if (!stockData || stockData.length === 0) {
                throw new Error('Data saham tidak ditemukan');
            }

            this.currentData = stockData;
            
            // Perform technical analysis
            this.analysisResults = TechnicalAnalyzer.analyze(stockData);
            
            // Update UI with results
            this.updateResultsUI();
            this.renderCharts();
            
            // Cache results
            this.saveToCache();
            
        } catch (error) {
            this.showError(`Error: ${error.message}`);
        } finally {
            this.showLoading(false);
        }
    }

    updateResultsUI() {
        const { signals, probability, risk, recommendation, technicals } = this.analysisResults;
        
        // Update signal cards
        document.getElementById('signalValue').textContent = signals.action;
        document.getElementById('signalDescription').textContent = signals.description;
        
        // Update probability
        document.getElementById('probabilityValue').textContent = `${probability}%`;
        document.getElementById('probabilityFill').style.width = `${probability}%`;
        
        // Update risk
        document.getElementById('riskValue').textContent = risk.level;
        document.getElementById('riskDescription').textContent = risk.description;
        
        // Update analysis details
        this.updateAnalysisDetails(technicals);
        
        // Update recommendation
        this.updateRecommendation(recommendation);
        
        // Show results section
        document.getElementById('resultsSection').style.display = 'block';
        
        // Add visual feedback
        document.getElementById('resultsSection').classList.add('fade-in');
    }

    updateAnalysisDetails(technicals) {
        const analysisGrid = document.getElementById('analysisGrid');
        
        const analysisItems = [
            {
                title: 'Moving Average (20)',
                value: `$${technicals.ma20?.toFixed(2) || 'N/A'}`,
                status: technicals.maSignal,
                description: technicals.maDescription
            },
            {
                title: 'RSI (14)',
                value: technicals.rsi?.toFixed(2) || 'N/A',
                status: technicals.rsiSignal,
                description: technicals.rsiDescription
            },
            {
                title: 'MACD',
                value: technicals.macd?.histogram?.toFixed(4) || 'N/A',
                status: technicals.macdSignal,
                description: technicals.macdDescription
            },
            {
                title: 'Support Level',
                value: `$${technicals.support?.toFixed(2) || 'N/A'}`,
                status: 'neutral',
                description: 'Level support terdekat'
            },
            {
                title: 'Resistance Level',
                value: `$${technicals.resistance?.toFixed(2) || 'N/A'}`,
                status: 'neutral',
                description: 'Level resistance terdekat'
            },
            {
                title: 'Trend',
                value: technicals.trend,
                status: technicals.trend === 'Uptrend' ? 'bullish' : 
                       technicals.trend === 'Downtrend' ? 'bearish' : 'neutral',
                description: 'Arah trend utama'
            }
        ];

        analysisGrid.innerHTML = analysisItems.map(item => `
            <div class="analysis-item">
                <h4>${item.title}</h4>
                <div class="value">${item.value}</div>
                <div class="status ${item.status}">${item.description}</div>
            </div>
        `).join('');
    }

    updateRecommendation(recommendation) {
        const content = document.getElementById('recommendationContent');
        content.innerHTML = `
            <p><strong>Action:</strong> ${recommendation.action}</p>
            <p><strong>Confidence:</strong> ${recommendation.confidence}</p>
            <p><strong>Timeframe:</strong> ${recommendation.timeframe}</p>
            <p><strong>Reasoning:</strong> ${recommendation.reasoning}</p>
            ${recommendation.notes ? `<p><strong>Catatan:</strong> ${recommendation.notes}</p>` : ''}
        `;
    }

    renderCharts() {
        const priceCtx = document.getElementById('priceChart').getContext('2d');
        const technicalCtx = document.getElementById('technicalChart').getContext('2d');
        
        // Destroy existing charts
        if (this.charts.priceChart) {
            this.charts.priceChart.destroy();
        }
        if (this.charts.technicalChart) {
            this.charts.technicalChart.destroy();
        }
        
        // Create new charts
        this.charts.priceChart = StockCharts.createPriceChart(priceCtx, this.currentData, this.analysisResults);
        this.charts.technicalChart = StockCharts.createTechnicalChart(technicalCtx, this.currentData, this.analysisResults);
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        const button = document.getElementById('analyzeBtn');
        const buttonText = button.querySelector('.btn-text');
        const spinner = button.querySelector('.loading-spinner');
        
        if (show) {
            overlay.style.display = 'flex';
            button.disabled = true;
            buttonText.style.display = 'none';
            spinner.style.display = 'inline';
            
            // Simulate progress
            let progress = 0;
            const progressInterval = setInterval(() => {
                progress += Math.random() * 10;
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(progressInterval);
                }
                document.getElementById('progressFill').style.width = `${progress}%`;
            }, 200);
            
        } else {
            overlay.style.display = 'none';
            button.disabled = false;
            buttonText.style.display = 'inline';
            spinner.style.display = 'none';
            document.getElementById('progressFill').style.width = '0%';
        }
    }

    showError(message) {
        alert(message); // Bisa diganti dengan modal yang lebih elegant
    }

    saveToCache() {
        if (this.currentData && this.analysisResults) {
            const cache = {
                data: this.currentData,
                analysis: this.analysisResults,
                timestamp: Date.now()
            };
            localStorage.setItem('stockAnalysisCache', JSON.stringify(cache));
        }
    }

    loadFromCache() {
        try {
            const cached = localStorage.getItem('stockAnalysisCache');
            if (cached) {
                const { data, analysis, timestamp } = JSON.parse(cached);
                
                // Cache valid untuk 1 jam
                if (Date.now() - timestamp < 3600000) {
                    this.currentData = data;
                    this.analysisResults = analysis;
                    this.updateResultsUI();
                    this.renderCharts();
                }
            }
        } catch (error) {
            console.warn('Failed to load cache:', error);
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.stockApp = new StockAnalysisApp();
});