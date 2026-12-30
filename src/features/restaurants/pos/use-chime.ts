import { useCallback, useEffect, useRef, useState } from "react";

const NOTES = [523.25, 659.25, 783.99];
const NOTE_SECONDS = 0.18;
const RING_SECONDS = 0.6;

/** A short three-note chime. Browsers keep a page silent until someone clicks or presses a key on it. */
export function useChime() {
	const audio = useRef<AudioContext | null>(null);
	const [isOn, setIsOn] = useState(false);

	useEffect(() => {
		const context = new AudioContext();
		audio.current = context;
		const update = () => setIsOn(context.state === "running");
		const resume = () => context.resume().catch(() => {});
		update();
		context.addEventListener("statechange", update);
		window.addEventListener("click", resume);
		window.addEventListener("keydown", resume);
		return () => {
			context.removeEventListener("statechange", update);
			window.removeEventListener("click", resume);
			window.removeEventListener("keydown", resume);
			context.close();
		};
	}, []);

	const play = useCallback(() => {
		const context = audio.current;
		// Notes queued while silent would all sound at the first click.
		if (context?.state !== "running") return;
		NOTES.forEach((frequency, index) => {
			const start = context.currentTime + index * NOTE_SECONDS;
			const note = context.createOscillator();
			const volume = context.createGain();
			note.frequency.value = frequency;
			volume.gain.setValueAtTime(0.4, start);
			volume.gain.exponentialRampToValueAtTime(0.001, start + RING_SECONDS);
			note.connect(volume).connect(context.destination);
			note.start(start);
			note.stop(start + RING_SECONDS);
		});
	}, []);

	return { isOn, play };
}
