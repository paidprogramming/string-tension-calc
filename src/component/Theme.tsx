import {useLayoutEffect} from 'react';
import * as c from '~/model/consts';
import useStore from '~/model/useStore';

export default function Theme() {
	const theme = useStore(s => s.theme);
	const setTheme = useStore(s => s.setTheme);

	const idx = c.THEMES.findIndex(t => t.name === theme);
	const next = c.THEMES[(idx + 1) % c.THEMES.length];

	useLayoutEffect(() => {
		document.documentElement.dataset.theme = theme;
	}, [theme]);

	return <button type='button'
		className='Theme-button'
		onClick={() => setTheme(next.name)}
		title={'Theme: ' + theme}>
		{c.THEMES[idx].icon}
	</button>;
}
