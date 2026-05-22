import { ref } from 'vue';
import { priceApi } from '@/api/endpoints';

export function usePriceChart() {
  const historyData = ref(null);
  const isLoading = ref(false);
  const selectedPeriod = ref(90); // days
  const periods = [
    { label: '30天', value: 30 },
    { label: '60天', value: 60 },
    { label: '90天', value: 90 },
    { label: '180天', value: 180 },
  ];

  async function fetchHistory(productId, days) {
    isLoading.value = true;
    try {
      const data = await priceApi.getHistory(productId, days || selectedPeriod.value);
      historyData.value = data;
      return data;
    } catch (err) {
      console.error('Fetch price history error:', err);
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function changePeriod(productId, days) {
    selectedPeriod.value = days;
    fetchHistory(productId, days);
  }

  // Format data for uCharts
  function getChartData(history) {
    if (!history?.snapshots?.length) return null;

    const platforms = [...new Set(history.snapshots.map(s => s.platform))];
    const dates = [...new Set(history.snapshots.map(s => s.date))].sort();

    const series = platforms.map(platform => ({
      name: platformName(platform),
      data: dates.map(date => {
        const snapshot = history.snapshots.find(
          s => s.date === date && s.platform === platform,
        );
        return snapshot ? snapshot.price : null;
      }),
    }));

    return {
      categories: dates,
      series,
    };
  }

  function getTrendInfo(stats) {
    if (!stats) return null;
    return {
      current: stats.current,
      lowest: stats.min,
      highest: stats.max,
      average: stats.avg,
      trend: stats.trend,
      trendText: trendText(stats.trend),
      advice: priceAdvice(stats),
    };
  }

  function platformName(platform) {
    const names = { taobao: '淘宝', jd: '京东', pdd: '拼多多' };
    return names[platform] || platform;
  }

  function trendText(trend) {
    const texts = { up: '上涨中', down: '下降中', stable: '保持稳定' };
    return texts[trend] || '未知';
  }

  function priceAdvice(stats) {
    if (stats.trend === 'down') return '价格下降中，可观望';
    if (stats.trend === 'up') return '价格近期上涨，建议尽快入手';
    if (stats.current <= stats.min * 1.05) return '接近历史最低价，建议入手';
    return '价格稳定，可随时购买';
  }

  return {
    historyData,
    isLoading,
    selectedPeriod,
    periods,
    fetchHistory,
    changePeriod,
    getChartData,
    getTrendInfo,
  };
}
