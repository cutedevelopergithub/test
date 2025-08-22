async function fetchStats(fromDate, toDate) {
    try {
        const response = await fetch('/stats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fromDate, toDate })
        });
        if (!response.ok) throw new Error('Failed to fetch stats');
        return response.json();
    } catch (error) {
        console.error(error);
        return [];
    }
}

function renderCharts(data) {
    if (!Array.isArray(data) || data.length === 0) {
        document.getElementById('data-date').innerHTML = '(No data found)';
        return;
    }

    const clickDataPoints = data.map(item => ({ x: new Date(item.createdAt), y: item.clickCount }));
    const downloadDataPoints = data.map(item => ({ x: new Date(item.createdAt), y: item.downloadCount }));

    const lineChart = new CanvasJS.Chart("lineChartContainer", {
        animationEnabled: true,
        title: { text: "Clicks & Downloads Trend (Area)" },
        axisY: { title: "Count" },
        axisX: { interval: 1, labelAngle: -45 },
        legend: { cursor: "pointer", itemclick: toggleDataSeries },
        data: [
            { type: "area", name: "Clicks", showInLegend: true, dataPoints: clickDataPoints },
            { type: "area", name: "Downloads", showInLegend: true, dataPoints: downloadDataPoints }
        ]
    });

    const barChart = new CanvasJS.Chart("barChartContainer", {
        animationEnabled: true,
        title: { text: "Clicks & Downloads Trend (Bar)" },
        axisY: { title: "Count" },
        axisX: { interval: 1, labelAngle: -45 },
        legend: { cursor: "pointer", itemclick: toggleDataSeries },
        data: [
            { type: "column", name: "Clicks", showInLegend: true, dataPoints: clickDataPoints },
            { type: "column", name: "Downloads", showInLegend: true, dataPoints: downloadDataPoints }
        ]
    });

    function toggleDataSeries(e) {
        if (typeof e.dataSeries.visible === "undefined" || e.dataSeries.visible) {
            e.dataSeries.visible = false;
        } else {
            e.dataSeries.visible = true;
        }
        e.chart.render();
    }

    lineChart.render();
    barChart.render();
}

function renderTable(data) {
    if (!Array.isArray(data) || data.length === 0) {
        document.querySelector('#dataTable tbody').innerHTML = '<tr><td colspan="5" style="text-align: center;">No data found</td></tr>';
        return;
    }

    const totalClicks = data.reduce((sum, item) => sum + item.clickCount, 0);
    const totalDownloads = data.reduce((sum, item) => sum + item.downloadCount, 0);
    const conversionRate = totalDownloads > 0 ? (totalClicks / totalDownloads).toFixed(2) : "N/A";

    document.querySelector('#dataTable tbody').innerHTML = `
            <tr>
                <td>${new Date(data[0].createdAt).toLocaleDateString()} - ${new Date(data[data.length - 1].createdAt).toLocaleDateString()}</td>
                <td>${totalClicks}</td>
                <td>${totalDownloads}</td>
                <td>${conversionRate}</td>
                <td><%= user.offer %></td>
            </tr>
        `;
}

document.getElementById('filter').addEventListener('submit', async (event) => {
    event.preventDefault();
    const fromDate = document.getElementById('fromDate').value;
    const toDate = document.getElementById('toDate').value;
    document.getElementById('data-date').innerHTML = `Statistics from ${new Date(fromDate).toLocaleDateString()} to ${new Date(toDate).toLocaleDateString()}`;
    const stats = await fetchStats(fromDate, toDate);
    renderCharts(stats);
    renderTable(stats);
});

(async () => {
    const now = new Date(Date.now() + 4 * 60 * 60 * 1000);
    const formatDate = date => date.toISOString().split('T')[0];
    const currentDate = formatDate(now);
    const tenDaysAgo = formatDate(new Date(now.setDate(now.getUTCDate() - 10)));
    document.getElementById('fromDate').value = tenDaysAgo;
    document.getElementById('toDate').value = currentDate;
    try {
        const stats = await fetchStats(tenDaysAgo, currentDate);
        renderCharts(stats);
        renderTable(stats);
    } catch (error) {
        console.error(error);
    }
})();