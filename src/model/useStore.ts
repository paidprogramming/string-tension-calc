import {create} from 'zustand';
import {combine, createJSONStorage, persist} from 'zustand/middleware';
import {immer} from 'zustand/middleware/immer';
import * as c from '~/model/consts';
import {calcTension, countValidStrings, genStrings, nextId} from './funcs';
import {IGuitar, IScale, IString, TGauge, TNote, TPackName, TTheme, TTuningName, TUnit} from './types';

const useStore = create(persist(immer(
	combine({
		unit: 'kg/cm' as TUnit,
		guitars: [] as IGuitar[],
		theme: 'auto' as TTheme,
	},
	set => ({
		setUnit(u: TUnit): void {
			set(state => {
				state.unit = u;
				state.guitars.forEach(guitar => {
					guitar.strings.forEach((str, strIdx) => {
						const numValidStrs = countValidStrings(guitar);
						str.tension = calcTension(strIdx, numValidStrs,
							str.gauge, str.note, guitar.scale, state.unit);
					});
				});
			});
		},
		setTheme(t: TTheme): void {
			set(state => {
				state.theme = t;
			});
		},

		addGuitar(): void {
			set(state => {
				state.guitars.push({
					_id: nextId(),
					scale: c.DEFAULT_SCALE,
					packName: c.DEFAULT_PACK_NAME,
					tuningName: c.DEFAULT_TUNING_NAME,
					strings: genStrings(c.DEFAULT_PACK_NAME, c.DEFAULT_TUNING_NAME, c.DEFAULT_SCALE, state.unit),
				});
			});
		},
		moveLeft(guitar: IGuitar): void {
			set(state => {
				const idx = state.guitars.findIndex(g => g._id === guitar._id)!;
				const tmp = state.guitars[idx];
				state.guitars[idx] = state.guitars[idx - 1];
				state.guitars[idx - 1] = tmp;
			});
		},
		remove(guitar: IGuitar): void {
			set(state => {
				state.guitars = state.guitars.filter(g => g._id !== guitar._id);
			});
		},
		toggleHidden(guitar: IGuitar): void {
			set(state => {
				const ourGtr = state.guitars.find(g => g._id === guitar._id)!;
				ourGtr.hidden = !ourGtr.hidden;
			});
		},
		changeName(guitar: IGuitar, name: string): void {
			set(state => {
				const ourGtr = state.guitars.find(g => g._id === guitar._id)!;
				ourGtr.name = name;
			});
		},
		changeScale(guitar: IGuitar, scale: IScale): void {
			set(state => {
				const ourGtr = state.guitars.find(g => g._id === guitar._id)!;
				const numValidStrs = countValidStrings(ourGtr);
				ourGtr.scale = scale;
				ourGtr.strings.forEach((str, strIdx) =>
					str.tension = calcTension(strIdx, numValidStrs,
						str.gauge, str.note, scale, state.unit),
				);
			});
		},
		changePack(guitar: IGuitar, name: TPackName): void {
			set(state => {
				const ourGtr = state.guitars.find(g => g._id === guitar._id)!;
				ourGtr.packName = name;
				ourGtr.strings = genStrings(name, ourGtr.tuningName, ourGtr.scale, state.unit);
			});
		},
		changeTuning(guitar: IGuitar, name: TTuningName): void {
			set(state => {
				const ourGtr = state.guitars.find(g => g._id === guitar._id)!;
				ourGtr.tuningName = name;
				ourGtr.strings = genStrings(ourGtr.packName, name, ourGtr.scale, state.unit);
			});
		},
		changeGauge(guitar: IGuitar, str: IString, gauge: TGauge): void {
			set(state => {
				const ourGtr = state.guitars.find(g => g._id === guitar._id)!;
				const numValidStrs = countValidStrings(ourGtr);
				const strIdx = ourGtr.strings.findIndex(s => s._id === str._id);
				const ourStr = ourGtr.strings[strIdx];
				ourStr.gauge = gauge;
				ourStr.tension = calcTension(strIdx, numValidStrs,
					gauge, ourStr.note, guitar.scale, state.unit);
			});
		},
		changeNote(guitar: IGuitar, str: IString, note: TNote): void {
			set(state => {
				const ourGtr = state.guitars.find(g => g._id === guitar._id)!;
				const numValidStrs = countValidStrings(ourGtr);
				const strIdx = ourGtr.strings.findIndex(s => s._id === str._id);
				const ourStr = ourGtr.strings[strIdx];
				ourStr.note = note;
				ourStr.tension = calcTension(strIdx, numValidStrs,
					str.gauge, note, guitar.scale, state.unit);
			});
		},
	})),
), {
	name: 'string-tension-calc',
	storage: createJSONStorage(() => localStorage, {
		// JSON has no NaN, so the tension of an empty string is saved as null.
		reviver: (key, value) => key === 'tension' ? value ?? NaN : value,
	}),
}));

export default useStore;
