import {ChangeEvent, useRef} from 'react';
import {reviveTension} from '~/model/funcs';
import useStore from '~/model/useStore';

export default function ImportExport() {
	const guitars = useStore(s => s.guitars);
	const importGuitars = useStore(s => s.importGuitars);
	const fileInput = useRef<HTMLInputElement | null>(null);

	async function importFile(ev: ChangeEvent<HTMLInputElement>): Promise<void> {
		const file = ev.target.files![0];
		ev.target.value = ''; // so the same file can be picked again
		try {
			importGuitars(JSON.parse(await file.text(), reviveTension).guitars);
		} catch {
			alert('This file has no valid guitars.');
		}
	}

	function exportFile(): void {
		const json = JSON.stringify({guitars}, null, '\t');
		const link = document.createElement('a');
		link.href = URL.createObjectURL(new Blob([json], {type: 'application/json'}));
		link.download = 'guitars.json';
		link.click();
		URL.revokeObjectURL(link.href);
	}

	return <div className='ImportExport-row'>
		<input type='file' accept='.json' hidden ref={fileInput} onChange={importFile} />
		<button type='button' onClick={() => fileInput.current!.click()}>Import</button>
		<button type='button' onClick={exportFile} disabled={guitars.length === 0}>Export</button>
	</div>;
}
