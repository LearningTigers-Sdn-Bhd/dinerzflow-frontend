import { Image } from "@unpic/react";
import { Star } from "lucide-react";

interface TestimonyCardProps {
	body: string;
	author: {
		name: string;
		handle: string;
		imageUrl: string;
	};
	rating?: number;
	className?: string;
	featured?: boolean;
}

export function TestimonyCard({
	body,
	author,
	rating = 5,
	className = "",
	featured = false,
}: TestimonyCardProps) {
	return (
		<div
			className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-100 bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-2 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] ${
				featured ? "md:col-span-2 md:row-span-2" : ""
			} ${className}`}
		>
			{/* Background Quote Icon */}
			<div className="pointer-events-none absolute -top-6 -right-6 select-none text-slate-50 opacity-10 transition-transform duration-700 group-hover:-rotate-12 group-hover:scale-110">
				<svg
					width="160"
					height="160"
					viewBox="0 0 24 24"
					fill="currentColor"
					xmlns="http://www.w3.org/2000/svg"
					role="img"
					aria-label="Quote decoration"
				>
					<title>Quote</title>
					<path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C20.1216 16 21.017 16.8954 21.017 18V21C21.017 22.1046 20.1216 23 19.017 23H16.017C14.9124 23 14.017 22.1046 14.017 21ZM14.017 21C14.017 13.5 16.517 10 21.017 7V10C18.517 10 17.017 12 17.017 15V16M3.0166 21L3.0166 18C3.0166 16.8954 3.91203 16 5.0166 16H8.0166C9.12117 16 10.0166 16.8954 10.0166 18V21C10.0166 22.1046 9.12117 23 8.0166 23H5.0166C3.91203 23 3.0166 22.1046 3.0166 21ZM3.0166 21C3.0166 13.5 5.5166 10 10.0166 7V10C7.5166 10 6.0166 12 6.0166 15V16" />
				</svg>
			</div>

			<div className="relative z-10">
				{/* Rating */}
				<div className="mb-6 flex gap-1 text-rose-500">
					{[...Array(rating)].map((_, i) => (
						<Star
							// biome-ignore lint/suspicious/noArrayIndexKey: Stars are static and order-dependent
							key={`${author.name}-star-${i + 1}`}
							className="h-5 w-5 fill-current transition-transform duration-500 group-hover:scale-110"
							style={{ transitionDelay: `${i * 50}ms` }}
						/>
					))}
				</div>

				{/* Body */}
				<blockquote
					className={`mb-8 font-medium text-slate-900 leading-relaxed ${
						featured ? "text-2xl tracking-tight sm:text-3xl" : "text-lg"
					}`}
				>
					"{body}"
				</blockquote>
			</div>

			{/* Author */}
			<div className="relative z-10 mt-auto flex items-center gap-4 border-slate-50 border-t pt-6">
				<div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-full ring-2 ring-rose-50 transition-transform duration-500 group-hover:scale-110">
					<Image
						src={author.imageUrl}
						layout="constrained"
						width={48}
						height={48}
						alt={author.name}
						className="h-full w-full object-cover"
					/>
				</div>
				<div>
					<div className="font-bold text-slate-900">{author.name}</div>
					<div className="font-medium text-rose-600 text-sm">
						{author.handle}
					</div>
				</div>
			</div>
		</div>
	);
}
