// Yahoo Finance API Wrapper
class YahooFinanceAPI {
    static async getHistoricalData(symbol, period = '6mo', interval = '1d') {
        try {
            // Gunakan CORS proxy untuk menghindari CORS issues
            const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
            const targetUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=${period}&interval=${interval}`;
            
            const response = await fetch(proxyUrl + targetUrl, {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (!data.chart?.result?.[0]) {
                throw new Error('Data tidak ditemukan untuk simbol tersebut');
            }

            const result = data.chart.result[0];
            const timestamps = result.timestamp;
            const quotes = result.indicators.quote[0];
            
            // Format data menjadi array yang mudah diproses
            const formattedData = timestamps.map((timestamp, index) => ({
                date: new Date(timestamp * 1000),
                timestamp: timestamp,
                open: quotes.open[index],
                high: quotes.high[index],
                low: quotes.low[index],
                close: quotes.close[index],
                volume: quotes.volume[index]
            })).filter(item => item.close !== null); // Hapus data null

            return formattedData;

        } catch (error) {
            console.error('Error fetching data:', error);
            
            // Fallback: Coba alternatif API atau return sample data
            return await this.getFallbackData(symbol);
        }
    }

    static async getFallbackData(symbol) {
        // Fallback ke API alternatif atau sample data
        try {
            // Coba Alpha Vantage sebagai fallback
            const apiKey = 'demo'; // Ganti dengan API key Anda
            const response = await fetch(
                `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}&outputsize=compact`
            );
            
            const data = await response.json();
            
            if (data['Time Series (Daily)']) {
                return Object.entries(data['Time Series (Daily)']).map(([date, values]) => ({
                    date: new Date(date),
                    open: parseFloat(values['1. open']),
                    high: parseFloat(values['2. high']),
                    low: parseFloat(values['3. low']),
                    close: parseFloat(values['4. close']),
                    volume: parseFloat(values['5. volume'])
                })).reverse();
            }
            
        } catch (fallbackError) {
            console.warn('Fallback juga gagal:', fallbackError);
        }

        // Ultimate fallback: return sample data untuk demo
        return this.generateSampleData();
    }

    static generateSampleData() {
        const data = [];
        let price = 100;
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 6);

        for (let i = 0; i < 126; i++) { // ~6 bulan data
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            
            // Random price movement
            const change = (Math.random() - 0.5) * 4;
            price += change;
            price = Math.max(50, Math.min(200, price)); // Keep within reasonable range

            data.push({
                date: date,
                open: price + (Math.random() - 0.5) * 2,
                high: price + Math.random() * 3,
                low: price - Math.random() * 3,
                close: price,
                volume: 1000000 + Math.random() * 5000000
            });
        }

        return data;
    }
}