import {RefObject, useEffect, useMemo, useRef} from 'react';
import {Chart, ChartData} from 'chart.js/auto';
import * as c from '~/model/consts';
import {countValidStrings} from '~/model/funcs';
import {IGuitar} from '~/model/types';
import useStore from '~/model/useStore';

// Neutral grays, visible on both light and dark themes.
Chart.defaults.color = '#777';
Chart.defaults.scale.grid.color = '#80808033';

export default function LineChart() {
	const guitars = useStore(s => s.guitars);
	const chartData = useChartData(guitars);
	const canvas = useRef<HTMLCanvasElement | null>(null);
	useChart(chartData, canvas);

	return <div className='LineChart-chart'>
		<canvas ref={canvas} />
	</div>;
}

function useChartData(guitars: IGuitar[]) {
	return useMemo(() => {
		const maxNumStrs = Math.max(...guitars.filter(gtr => !gtr.hidden).map(gtr => countValidStrings(gtr)));
		const labels = c.STRING_NAMES.slice(0, maxNumStrs).reverse();
		const datasets = guitars.map((gtr, gtrIdx) => ({
			label: gtr.name || 'Guitar #' + (gtrIdx + 1),
			borderColor: c.GUITAR_COLORS[gtrIdx % 7],
			backgroundColor: c.GUITAR_COLORS[gtrIdx % 7] + '80',
			data: gtr.strings.map(str => str.tension).slice(0, maxNumStrs).reverse(),
			tension: .1,
			pointRadius: 8,
			pointHoverRadius: 6,
		})).filter((_, gtrIdx) => !guitars[gtrIdx].hidden);
		return {labels, datasets};
	}, [guitars]);
}

function useChart(
	chartData: ChartData<'line', number[], string>,
	canvas: RefObject<HTMLCanvasElement | null>,
) {
	const chart = useRef<Chart<'line', number[], string> | null>(null);

	useEffect(() => {
		if (chartData.datasets.length === 0) {
			chart.current?.destroy();
			chart.current = null;
		} else {
			chart.current ??= new Chart(canvas.current!, {
				type: 'line',
				data: {labels: [], datasets: []},
				options: {
					scales: {
						y: {min: 0},
					},
				},
			});
			chart.current.data = chartData;
			chart.current.update('none');
		}
	}, [canvas, chartData]);
}
