export function ScratchingHead({ className = "" }: { className?: string }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 400 400"
			className={className}
			fill="none"
			role="img"
			aria-label="Illustration of a person scratching their head in confusion"
		>
			<title>Scratching Head</title>
			{/* Left Arm (Background arm reaching up) */}
			<path
				d="M 140 240 L 80 160 L 140 80"
				stroke="#e0a325"
				strokeWidth="45"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>

			{/* Left Hand */}
			<path
				d="M 120 70 C 100 50 140 10 160 30 C 180 50 150 90 120 70 Z"
				fill="#df8a69"
			/>
			{/* Fingers */}
			<path
				d="M 130 30 C 150 20 170 40 150 50"
				stroke="#412117"
				strokeWidth="3"
				strokeLinecap="round"
			/>
			<path
				d="M 135 40 C 155 30 175 50 155 60"
				stroke="#412117"
				strokeWidth="3"
				strokeLinecap="round"
			/>
			<path
				d="M 140 50 C 160 40 180 60 160 70"
				stroke="#412117"
				strokeWidth="3"
				strokeLinecap="round"
			/>

			{/* Back Hair */}
			<path
				d="M 150 120 C 130 90 150 50 180 50 C 190 30 230 30 250 50 C 270 40 300 60 290 90 C 310 110 290 140 270 140 C 260 150 240 140 230 130 C 210 150 180 140 170 120 Z"
				fill="#bc4c28"
			/>

			{/* Body */}
			<path
				d="M 80 400 L 80 280 C 80 240 110 220 140 220 L 260 220 C 290 220 320 240 320 280 L 320 400 Z"
				fill="#f8b934"
			/>

			{/* Neck */}
			<rect x="180" y="140" width="40" height="50" fill="#df8a69" />
			<path
				d="M 180 160 C 200 170 220 160 220 140 L 220 190 L 180 190 Z"
				fill="#652e1c"
				opacity="0.2"
			/>

			{/* Turtleneck */}
			<rect x="160" y="180" width="80" height="40" rx="15" fill="#f8b934" />
			<path
				d="M 160 200 C 200 210 240 200 240 200"
				stroke="#412117"
				strokeWidth="3"
				strokeLinecap="round"
			/>

			{/* Head Base */}
			<path
				d="M 155 120 C 155 60 245 60 245 120 C 245 170 220 185 200 185 C 180 185 155 170 155 120 Z"
				fill="#df8a69"
			/>

			{/* Ear */}
			<path d="M 155 120 C 140 115 135 140 155 145 Z" fill="#df8a69" />
			<path
				d="M 145 125 C 155 130 145 140 155 140"
				stroke="#412117"
				strokeWidth="3"
				strokeLinecap="round"
			/>

			{/* Front Hair Bangs */}
			<path
				d="M 155 90 C 160 80 180 90 190 70 C 210 80 210 100 230 100 C 250 100 250 80 260 90 C 265 100 250 110 240 110 C 220 110 210 90 190 100 C 170 110 160 100 150 90 Z"
				fill="#bc4c28"
			/>
			<path d="M 155 120 L 155 100 L 165 110 Z" fill="#bc4c28" />

			{/* Face details */}
			<path
				d="M 180 100 Q 190 95 200 105"
				stroke="#412117"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<path
				d="M 215 105 Q 225 95 235 100"
				stroke="#412117"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<circle cx="190" cy="115" r="4" fill="#412117" />
			<circle cx="225" cy="115" r="4" fill="#412117" />
			<path
				d="M 215 125 L 215 145 L 205 145"
				stroke="#412117"
				strokeWidth="4"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M 195 165 C 205 155 210 165 220 160"
				stroke="#412117"
				strokeWidth="4"
				strokeLinecap="round"
			/>

			{/* Right Arm */}
			<path
				d="M 280 240 L 340 300 L 340 200"
				stroke="#f8b934"
				strokeWidth="45"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M 315 275 L 335 295"
				stroke="#e0a325"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<path
				d="M 260 220 L 260 400"
				stroke="#e0a325"
				strokeWidth="4"
				strokeLinecap="round"
			/>

			{/* Right Hand */}
			<path
				d="M 325 175 C 310 175 310 205 325 215 C 350 225 370 205 360 175 C 355 165 335 165 325 175 Z"
				fill="#df8a69"
			/>
			{/* Thumb */}
			<path d="M 320 180 C 310 150 330 150 335 180 Z" fill="#df8a69" />
			<path
				d="M 318 175 C 318 155 330 155 330 175"
				stroke="#412117"
				strokeWidth="3"
				strokeLinecap="round"
			/>
			{/* Fingers */}
			<path
				d="M 350 185 C 365 185 365 195 350 195"
				stroke="#412117"
				strokeWidth="3"
				strokeLinecap="round"
			/>
			<path
				d="M 355 195 C 370 195 370 205 355 205"
				stroke="#412117"
				strokeWidth="3"
				strokeLinecap="round"
			/>
			<path
				d="M 350 205 C 365 205 365 215 350 215"
				stroke="#412117"
				strokeWidth="3"
				strokeLinecap="round"
			/>
		</svg>
	);
}
