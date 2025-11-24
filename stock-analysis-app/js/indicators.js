// Technical Analysis Indicators
class TechnicalAnalyzer {
    static analyze(data) {
        const prices = data.map(d => d.close);
        const volumes = data.map(d => d.volume);
        
        // Calculate indicators
        const ma20 = this.calculateMA(prices, 20);
        const ma50 = this.calculateMA(prices, 50);
        const rsi = this.calculateRSI(prices, 14);
        const macd = this.calculateMACD(prices);
        const { support, resistance } = this.calculateSupportResistance(prices);
        const trend = this.determineTrend(prices);
        
        // Generate signals
        const maSignal = this.generateMASignal(ma20, ma50);
        const rsiSignal = this.generateRSISignal(rsi);
        const macdSignal = this.generateMACDSignal(macd);
        const volumeSignal = this.generateVolumeSignal(volumes);
        
        // Calculate overall probability
        const probability = this.calculateProbability([maSignal, rsiSignal, macdSignal, volumeSignal]);
        
        // Generate final signals and recommendations
        return {
            signals: this.generateTradingSignal(maSignal, rsiSignal, macdSignal, probability),
            probability: probability,
            risk: this.assessRisk(probability, trend),
            recommendation: this.generateRecommendation(probability, trend),
            technicals: {
                ma20: ma20[ma20.length - 1],
                ma50: ma50[ma50.length - 1],
                rsi: rsi[rsi.length - 1],
                macd: macd,
                support: support,
                resistance: resistance,
                trend: trend,
                maSignal: maSignal.signal,
                maDescription: maSignal.description,
                rsiSignal: rsiSignal.signal,
                rsiDescription: rsiSignal.description,
                macdSignal: macdSignal.signal,
                macdDescription: macdSignal.description
            }
        };
    }

    static calculateMA(prices, period) {
        const ma = [];
        for (let i = period - 1; i < prices.length; i++) {
            const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
            ma.push(sum / period);
        }
        // Pad dengan null untuk awal array
        return [...Array(period - 1).fill(null), ...ma];
    }

    static calculateRSI(prices, period = 14) {
        const rsi = [];
        const gains = [];
        const losses = [];
        
        // Calculate price changes
        for (let i = 1; i < prices.length; i++) {
            const change = prices[i] - prices[i - 1];
            gains.push(change > 0 ? change : 0);
            losses.push(change < 0 ? Math.abs(change) : 0);
        }
        
        // Calculate RSI
        for (let i = period; i < gains.length; i++) {
            const avgGain = gains.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
            const avgLoss = losses.slice(i - period, i).reduce((a, b) => a + b, 0) / period;
            
            if (avgLoss === 0) {
                rsi.push(100);
            } else {
                const rs = avgGain / avgLoss;
                rsi.push(100 - (100 / (1 + rs)));
            }
        }
        
        // Pad dengan null
        return [...Array(period).fill(null), ...rsi];
    }

    static calculateMACD(prices, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
        const ema12 = this.calculateEMA(prices, fastPeriod);
        const ema26 = this.calculateEMA(prices, slowPeriod);
        
        const macdLine = ema12.map((ema, i) => ema && ema26[i] ? ema - ema26[i] : null);
        const signalLine = this.calculateEMA(macdLine.filter(v => v !== null), signalPeriod);
        const histogram = macdLine.map((macd, i) => 
            macd && signalLine[i - (macdLine.length - signalLine.length)] ? 
            macd - signalLine[i - (macdLine.length - signalLine.length)] : null
        );
        
        return {
            macdLine: macdLine,
            signalLine: [...Array(macdLine.length - signalLine.length).fill(null), ...signalLine],
            histogram: histogram
        };
    }

    static calculateEMA(prices, period) {
        const multiplier = 2 / (period + 1);
        const ema = [prices[0]]; // Start dengan harga pertama
        
        for (let i = 1; i < prices.length; i++) {
            ema.push((prices[i] - ema[i - 1]) * multiplier + ema[i - 1]);
        }
        
        return ema;
    }

    static calculateSupportResistance(prices, lookback = 20) {
        const support = Math.min(...prices.slice(-lookback));
        const resistance = Math.max(...prices.slice(-lookback));
        
        return { support, resistance };
    }

    static determineTrend(prices, shortPeriod = 20, longPeriod = 50) {
        const shortMA = this.calculateMA(prices, shortPeriod);
        const longMA = this.calculateMA(prices, longPeriod);
        
        const currentShort = shortMA[shortMA.length - 1];
        const currentLong = longMA[longMA.length - 1];
        
        if (currentShort > currentLong) return 'Uptrend';
        if (currentShort < currentLong) return 'Downtrend';
        return 'Sideways';
    }

    static generateMASignal(ma20, ma50) {
        const currentMA20 = ma20[ma20.length - 1];
        const currentMA50 = ma50[ma50.length - 1];
        const prevMA20 = ma20[ma20.length - 2];
        const prevMA50 = ma50[ma50.length - 2];
        
        if (currentMA20 > currentMA50 && prevMA20 <= prevMA50) {
            return { signal: 'bullish', description: 'Golden Cross', score: 1 };
        } else if (currentMA20 < currentMA50 && prevMA20 >= prevMA50) {
            return { signal: 'bearish', description: 'Death Cross', score: -1 };
        } else if (currentMA20 > currentMA50) {
            return { signal: 'bullish', description: 'MA20 > MA50', score: 0.5 };
        } else {
            return { signal: 'bearish', description: 'MA20 < MA50', score: -0.5 };
        }
    }

    static generateRSISignal(rsi) {
        const currentRSI = rsi[rsi.length - 1];
        if (!currentRSI) return { signal: 'neutral', description: 'Data tidak cukup', score: 0 };
        
        if (currentRSI < 30) {
            return { signal: 'bullish', description: 'Oversold', score: 1 };
        } else if (currentRSI > 70) {
            return { signal: 'bearish', description: 'Overbought', score: -1 };
        } else if (currentRSI < 45) {
            return { signal: 'bullish', description: 'Mendekati oversold', score: 0.5 };
        } else if (currentRSI > 55) {
            return { signal: 'bearish', description: 'Mendekati overbought', score: -0.5 };
        } else {
            return { signal: 'neutral', description: 'Netral', score: 0 };
        }
    }

    static generateMACDSignal(macd) {
        const currentMACD = macd.macdLine[macd.macdLine.length - 1];
        const currentSignal = macd.signalLine[macd.signalLine.length - 1];
        const prevMACD = macd.macdLine[macd.macdLine.length - 2];
        const prevSignal = macd.signalLine[macd.signalLine.length - 2];
        
        if (currentMACD > currentSignal && prevMACD <= prevSignal) {
            return { signal: 'bullish', description: 'Bullish Crossover', score: 1 };
        } else if (currentMACD < currentSignal && prevMACD >= prevSignal) {
            return { signal: 'bearish', description: 'Bearish Crossover', score: -1 };
        } else if (currentMACD > currentSignal) {
            return { signal: 'bullish', description: 'MACD di atas Signal', score: 0.5 };
        } else {
            return { signal: 'bearish', description: 'MACD di bawah Signal', score: -0.5 };
        }
    }

    static generateVolumeSignal(volumes, period = 20) {
        const recentVolumes = volumes.slice(-period);
        const avgVolume = recentVolumes.reduce((a, b) => a + b, 0) / period;
        const currentVolume = volumes[volumes.length - 1];
        
        if (currentVolume > avgVolume * 1.5) {
            return { signal: 'bullish', description: 'Volume tinggi', score: 0.5 };
        } else {
            return { signal: 'neutral', description: 'Volume normal', score: 0 };
        }
    }

    static calculateProbability(signals) {
        const totalScore = signals.reduce((sum, signal) => sum + signal.score, 0);
        const maxScore = signals.length;
        
        // Convert to percentage (0-100%)
        let probability = ((totalScore + maxScore) / (2 * maxScore)) * 100;
        probability = Math.max(0, Math.min(100, probability)); // Clamp between 0-100
        
        return Math.round(probability);
    }

    static generateTradingSignal(maSignal, rsiSignal, macdSignal, probability) {
        let action = 'HOLD';
        let description = 'Tunggu konfirmasi lebih lanjut';
        
        if (probability >= 70) {
            action = 'STRONG BUY';
            description = 'Banyak indikator menunjukkan sinyal bullish';
        } else if (probability >= 60) {
            action = 'BUY';
            description = 'Indikator cenderung bullish';
        } else if (probability >= 40) {
            action = 'HOLD';
            description = 'Market dalam kondisi netral';
        } else if (probability >= 30) {
            action = 'SELL';
            description = 'Indikator cenderung bearish';
        } else {
            action = 'STRONG SELL';
            description = 'Banyak indikator menunjukkan sinyal bearish';
        }
        
        return { action, description };
    }

    static assessRisk(probability, trend) {
        if (probability >= 70 || probability <= 30) {
            return { level: 'RENDAH', description: 'Sinyal kuat, risiko terkendali' };
        } else if (probability >= 60 || probability <= 40) {
            return { level: 'SEDANG', description: 'Risiko moderat, perlu konfirmasi' };
        } else {
            return { level: 'TINGGI', description: 'Market volatile, hati-hati' };
        }
    }

    static generateRecommendation(probability, trend) {
        const recommendations = {
            highBullish: {
                action: 'BELI',
                confidence: 'TINGGI',
                timeframe: '1-2 minggu',
                reasoning: 'Trend bullish kuat dengan konfirmasi multiple indikator',
                notes: 'Consider averaging in pada pullback'
            },
            moderateBullish: {
                action: 'BELI',
                confidence: 'SEDANG', 
                timeframe: '2-4 minggu',
                reasoning: 'Kondisi bullish dengan beberapa konfirmasi',
                notes: 'Wait for minor dip untuk entry yang更好'
            },
            neutral: {
                action: 'TUNGGU',
                confidence: 'RENDAH',
                timeframe: '1 minggu',
                reasoning: 'Market dalam konsolidasi',
                notes: 'Cari konfirmasi breakout'
            },
            moderateBearish: {
                action: 'JUAL',
                confidence: 'SEDANG',
                timeframe: '1-3 minggu', 
                reasoning: 'Tekanan jual mulai muncul',
                notes: 'Consider partial profit taking'
            },
            highBearish: {
                action: 'JUAL',
                confidence: 'TINGGI',
                timeframe: '3-7 hari',
                reasoning: 'Trend bearish kuat',
                notes: 'Hindari averaging down'
            }
        };

        if (probability >= 70) return recommendations.highBullish;
        if (probability >= 60) return recommendations.moderateBullish;
        if (probability >= 40) return recommendations.neutral;
        if (probability >= 30) return recommendations.moderateBearish;
        return recommendations.highBearish;
    }
}